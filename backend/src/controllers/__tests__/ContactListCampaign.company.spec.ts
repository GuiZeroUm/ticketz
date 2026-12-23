import express, { Request, Response } from "express";
import request from "supertest";
import * as ContactListController from "../ContactListController";
import * as ContactListItemController from "../ContactListItemController";
import * as CampaignController from "../CampaignController";
import ContactList from "../../models/ContactList";
import ContactListItem from "../../models/ContactListItem";
import Campaign from "../../models/Campaign";
import { ImportContacts } from "../../services/ContactListService/ImportContacts";
import ContactListFindService from "../../services/ContactListService/FindService";

// Registros da empresa 1; quem chama nos testes negativos e a empresa 2.
const OWNER_COMPANY = 1;
const OTHER_COMPANY = 2;

type Where = { id?: unknown; companyId?: unknown };

const makeRecord = (fields: Record<string, unknown>) => ({
  ...fields,
  companyId: OWNER_COMPANY,
  get: () => ({ ...fields, companyId: OWNER_COMPANY }),
  update: jest.fn().mockResolvedValue(undefined),
  destroy: jest.fn().mockResolvedValue(undefined),
  save: jest.fn().mockResolvedValue(undefined),
  reload: jest.fn().mockResolvedValue(undefined)
});

const ownedFindOne =
  (record: () => unknown) =>
  async ({ where }: { where: Where }) =>
    Number(where.id) === 10 && where.companyId === OWNER_COMPANY
      ? record()
      : null;

// Consultam o banco direto; o escopo por empresa delas e coberto a parte.
jest.mock("../../services/ContactListService/audience", () => ({
  audienceOptions: jest.fn(),
  previewAudience: jest.fn(),
  normalizeFilters: jest.fn()
}));
jest.mock("../../services/ContactListService/RefreshContactList", () => ({
  __esModule: true,
  default: jest.fn(),
  isListInUse: jest.fn().mockResolvedValue(false)
}));

jest.mock("../../models/ContactList", () => ({
  __esModule: true,
  default: { findOne: jest.fn(), findByPk: jest.fn(), findAll: jest.fn() }
}));

jest.mock("../../models/ContactListItem", () => ({
  __esModule: true,
  default: {
    findOne: jest.fn(),
    findByPk: jest.fn(),
    findOrCreate: jest.fn(),
    count: jest.fn()
  }
}));

jest.mock("../../models/Campaign", () => ({
  __esModule: true,
  default: { findOne: jest.fn(), findByPk: jest.fn(), create: jest.fn() }
}));

jest.mock("../../models/CampaignShipping", () => ({
  __esModule: true,
  default: { count: jest.fn().mockResolvedValue(0), findAll: jest.fn() }
}));

jest.mock("../../models/Whatsapp", () => ({
  __esModule: true,
  default: { findOne: jest.fn().mockResolvedValue(null) }
}));

jest.mock("../../models/Company", () => ({ __esModule: true, default: {} }));

jest.mock("../../services/ContactListService/ImportContacts", () => ({
  ImportContacts: jest.fn().mockResolvedValue([])
}));

jest.mock("../../services/ContactListService/FindService", () => ({
  __esModule: true,
  default: jest.fn().mockResolvedValue([])
}));

jest.mock("../../services/WbotServices/CheckNumber", () => ({
  __esModule: true,
  default: jest.fn().mockResolvedValue(null)
}));

jest.mock("../../queues/campaign", () => ({
  campaignQueue: { add: jest.fn(), getJob: jest.fn() }
}));

const mockRoomEmit = jest.fn();
jest.mock("../../libs/socket", () => ({
  getIO: jest.fn(() => ({
    to: jest.fn(() => ({ emit: mockRoomEmit })),
    emit: jest.fn()
  }))
}));

type Handler = (req: Request, res: Response) => Promise<unknown>;

const appFor = (companyId: number) => {
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => {
    req.user = { id: "5", companyId, profile: "admin", isSuper: false };
    next();
  });
  const wrap = (handler: Handler) => (req, res, next) => {
    handler(req, res).catch(next);
  };
  app.get("/contact-lists/list", wrap(ContactListController.findList));
  app.get("/contact-lists/:id", wrap(ContactListController.show));
  app.put("/contact-lists/:id", wrap(ContactListController.update));
  app.delete("/contact-lists/:id", wrap(ContactListController.remove));
  app.post("/contact-lists/:id/upload", wrap(ContactListController.upload));
  app.post("/contact-list-items", wrap(ContactListItemController.store));
  app.get("/contact-list-items/:id", wrap(ContactListItemController.show));
  app.put("/contact-list-items/:id", wrap(ContactListItemController.update));
  app.delete("/contact-list-items/:id", wrap(ContactListItemController.remove));
  app.post("/campaigns", wrap(CampaignController.store));
  app.get("/campaigns/:id", wrap(CampaignController.show));
  app.put("/campaigns/:id", wrap(CampaignController.update));
  app.delete("/campaigns/:id", wrap(CampaignController.remove));
  app.post("/campaigns/:id/cancel", wrap(CampaignController.cancel));
  app.post("/campaigns/:id/restart", wrap(CampaignController.restart));
  app.post("/campaigns/:id/media-upload", wrap(CampaignController.mediaUpload));
  app.delete(
    "/campaigns/:id/media-upload",
    wrap(CampaignController.deleteMedia)
  );
  app.use((error, _req, res, _next) => {
    res.status(error.statusCode || 500).json({ error: error.message });
  });
  return app;
};

const otherCompany = appFor(OTHER_COMPANY);
const ownerCompany = appFor(OWNER_COMPANY);

const lastWhere = (mock: jest.Mock): Where =>
  mock.mock.calls[mock.mock.calls.length - 1][0].where;

let listRecord: ReturnType<typeof makeRecord>;
let itemRecord: ReturnType<typeof makeRecord>;
let campaignRecord: ReturnType<typeof makeRecord>;

beforeEach(() => {
  jest.clearAllMocks();
  listRecord = makeRecord({ id: 10, name: "Lista A" });
  itemRecord = makeRecord({
    id: 10,
    name: "Item A",
    number: "5500000000000",
    contactListId: 10
  });
  campaignRecord = makeRecord({
    id: 10,
    name: "Campanha A",
    status: "INATIVA",
    contactListId: 10
  });
  (ContactList.findOne as jest.Mock).mockImplementation(
    ownedFindOne(() => listRecord)
  );
  (ContactListItem.findOne as jest.Mock).mockImplementation(
    ownedFindOne(() => itemRecord)
  );
  (Campaign.findOne as jest.Mock).mockImplementation(
    ownedFindOne(() => campaignRecord)
  );
  (ContactListItem.findOrCreate as jest.Mock).mockResolvedValue([itemRecord]);
  (ContactListItem.count as jest.Mock).mockResolvedValue(0);
  (Campaign.create as jest.Mock).mockResolvedValue(campaignRecord);
});

describe("ContactList por empresa", () => {
  it("retorna 404 para lista fora do escopo em show", async () => {
    await request(otherCompany).get("/contact-lists/10").expect(404);
    expect(lastWhere(ContactList.findOne as jest.Mock)).toEqual({
      id: "10",
      companyId: OTHER_COMPANY
    });
  });

  it("retorna 404 para lista fora do escopo em update", async () => {
    await request(otherCompany)
      .put("/contact-lists/10")
      .send({ name: "Outra", companyId: OWNER_COMPANY })
      .expect(404);
    expect(lastWhere(ContactList.findOne as jest.Mock)).toMatchObject({
      companyId: OTHER_COMPANY
    });
    expect(listRecord.update).not.toHaveBeenCalled();
  });

  it("retorna 404 para lista fora do escopo em delete", async () => {
    await request(otherCompany).delete("/contact-lists/10").expect(404);
    expect(lastWhere(ContactList.findOne as jest.Mock)).toMatchObject({
      companyId: OTHER_COMPANY
    });
    expect(listRecord.destroy).not.toHaveBeenCalled();
  });

  it("retorna 404 e não importa em lista fora do escopo", async () => {
    await request(otherCompany).post("/contact-lists/10/upload").expect(404);
    expect(lastWhere(ContactList.findOne as jest.Mock)).toEqual({
      id: 10,
      companyId: OTHER_COMPANY
    });
    expect(ImportContacts).not.toHaveBeenCalled();
    expect(mockRoomEmit).not.toHaveBeenCalled();
  });

  it("dona da lista continua com show, update, delete e upload", async () => {
    await request(ownerCompany).get("/contact-lists/10").expect(200);
    await request(ownerCompany)
      .put("/contact-lists/10")
      .send({ name: "Lista nova" })
      .expect(200);
    expect(listRecord.update).toHaveBeenCalledWith({ name: "Lista nova" });
    await request(ownerCompany).post("/contact-lists/10/upload").expect(200);
    expect(ImportContacts).toHaveBeenCalledWith(10, OWNER_COMPANY, undefined);
    await request(ownerCompany).delete("/contact-lists/10").expect(200);
    expect(listRecord.destroy).toHaveBeenCalled();
  });

  it("findList usa a empresa do usuário e ignora a da query", async () => {
    await request(otherCompany)
      .get("/contact-lists/list")
      .query({ companyId: OWNER_COMPANY })
      .expect(200);
    expect(ContactListFindService).toHaveBeenCalledWith({
      companyId: String(OTHER_COMPANY)
    });
  });
});

describe("ContactListItem por empresa", () => {
  it("retorna 404 para item fora do escopo em show", async () => {
    await request(otherCompany).get("/contact-list-items/10").expect(404);
    expect(lastWhere(ContactListItem.findOne as jest.Mock)).toEqual({
      id: "10",
      companyId: OTHER_COMPANY
    });
  });

  it("retorna 404 para item fora do escopo em update", async () => {
    await request(otherCompany)
      .put("/contact-list-items/10")
      .send({ name: "Outro", number: "5511", contactListId: 10 })
      .expect(404);
    expect(lastWhere(ContactListItem.findOne as jest.Mock)).toMatchObject({
      companyId: OTHER_COMPANY
    });
    expect(itemRecord.update).not.toHaveBeenCalled();
  });

  it("retorna 404 para item fora do escopo em delete", async () => {
    await request(otherCompany).delete("/contact-list-items/10").expect(404);
    expect(lastWhere(ContactListItem.findOne as jest.Mock)).toMatchObject({
      companyId: OTHER_COMPANY
    });
    expect(itemRecord.destroy).not.toHaveBeenCalled();
  });

  it("retorna 404 ao criar item em lista fora do escopo", async () => {
    await request(otherCompany)
      .post("/contact-list-items")
      .send({ name: "Novo item", number: "5511", contactListId: 10 })
      .expect(404);
    expect(lastWhere(ContactList.findOne as jest.Mock)).toEqual({
      id: 10,
      companyId: OTHER_COMPANY
    });
    expect(ContactListItem.findOrCreate).not.toHaveBeenCalled();
  });

  it("retorna 404 ao mover item próprio para lista fora do escopo", async () => {
    const ownItem = makeRecord({ id: 20, name: "Item B", number: "5511" });
    (ContactListItem.findOne as jest.Mock).mockResolvedValueOnce(ownItem);
    await request(otherCompany)
      .put("/contact-list-items/20")
      .send({ name: "Item B", number: "5511", contactListId: 10 })
      .expect(404);
    expect(lastWhere(ContactList.findOne as jest.Mock)).toEqual({
      id: 10,
      companyId: OTHER_COMPANY
    });
    expect(ownItem.update).not.toHaveBeenCalled();
  });

  it("dona do item continua criando, editando e removendo", async () => {
    await request(ownerCompany)
      .post("/contact-list-items")
      .send({ name: "Novo item", number: "5511", contactListId: 10 })
      .expect(200);
    await request(ownerCompany).get("/contact-list-items/10").expect(200);
    await request(ownerCompany)
      .put("/contact-list-items/10")
      .send({ name: "Item A", number: "5511", contactListId: 10 })
      .expect(200);
    expect(itemRecord.update).toHaveBeenCalled();
    await request(ownerCompany).delete("/contact-list-items/10").expect(200);
    expect(itemRecord.destroy).toHaveBeenCalled();
  });
});

describe("Campaign por empresa", () => {
  it("retorna 404 para campanha fora do escopo em show", async () => {
    await request(otherCompany).get("/campaigns/10").expect(404);
    expect(lastWhere(Campaign.findOne as jest.Mock)).toEqual({
      id: "10",
      companyId: OTHER_COMPANY
    });
  });

  it("retorna 404 para campanha fora do escopo em update", async () => {
    await request(otherCompany)
      .put("/campaigns/10")
      .send({ name: "Outra", status: "INATIVA", companyId: OWNER_COMPANY })
      .expect(404);
    expect(lastWhere(Campaign.findOne as jest.Mock)).toEqual({
      id: 10,
      companyId: OTHER_COMPANY
    });
    expect(campaignRecord.update).not.toHaveBeenCalled();
  });

  it("retorna 404 para campanha fora do escopo em delete", async () => {
    await request(otherCompany).delete("/campaigns/10").expect(404);
    expect(lastWhere(Campaign.findOne as jest.Mock)).toMatchObject({
      companyId: OTHER_COMPANY
    });
    expect(campaignRecord.destroy).not.toHaveBeenCalled();
  });

  it.each([
    ["post", "/campaigns/10/cancel"],
    ["post", "/campaigns/10/restart"],
    ["post", "/campaigns/10/media-upload"],
    ["delete", "/campaigns/10/media-upload"]
  ])(
    "retorna 404 para campanha fora do escopo em %s %s",
    async (method, url) => {
      await request(otherCompany)[method](url).expect(404);
      expect(lastWhere(Campaign.findOne as jest.Mock)).toMatchObject({
        companyId: OTHER_COMPANY
      });
      expect(campaignRecord.update).not.toHaveBeenCalled();
      expect(campaignRecord.save).not.toHaveBeenCalled();
    }
  );

  it("retorna 404 ao criar campanha com lista fora do escopo", async () => {
    await request(otherCompany)
      .post("/campaigns")
      .send({ name: "Campanha B", contactListId: 10 })
      .expect(404);
    expect(lastWhere(ContactList.findOne as jest.Mock)).toEqual({
      id: 10,
      companyId: OTHER_COMPANY
    });
    expect(Campaign.create).not.toHaveBeenCalled();
  });

  it("update não troca a empresa da campanha pelo corpo", async () => {
    await request(ownerCompany)
      .put("/campaigns/10")
      .send({
        name: "Campanha A",
        status: "INATIVA",
        contactListId: 10,
        companyId: OTHER_COMPANY
      })
      .expect(200);
    expect(campaignRecord.update).toHaveBeenCalledWith(
      expect.objectContaining({ companyId: OWNER_COMPANY })
    );
  });
});
