import express from "express";
import request from "supertest";
import fs from "fs";
import path from "path";
import { store, update, deleteMedia } from "../CampaignController";
import Whatsapp from "../../models/Whatsapp";
import Campaign from "../../models/Campaign";

jest.mock("../../models/Whatsapp", () => ({
  __esModule: true,
  default: { findOne: jest.fn() }
}));

jest.mock("../../models/Campaign", () => ({
  __esModule: true,
  default: { create: jest.fn(), findByPk: jest.fn(), findOne: jest.fn() }
}));

jest.mock("../../models/ContactList", () => ({
  __esModule: true,
  default: { findOne: jest.fn().mockResolvedValue({ id: 1 }) }
}));

jest.mock("../../services/CampaignService/ListService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/CampaignService/ShowService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/CampaignService/DeleteService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/CampaignService/FindService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/CampaignService/CancelService", () => ({
  CancelService: jest.fn()
}));
jest.mock("../../services/CampaignService/RestartService", () => ({
  RestartService: jest.fn()
}));

const mockEmit = jest.fn();
jest.mock("../../libs/socket", () => ({
  getIO: jest.fn(() => ({ to: jest.fn(() => ({ emit: mockEmit })) }))
}));

const app = express();
app.use(express.json());
app.use((req, _res, next) => {
  req.user = { id: "7", companyId: 3, profile: "admin", isSuper: false };
  next();
});
app.post("/campaigns", (req, res, next) => {
  store(req, res).catch(next);
});
app.put("/campaigns/:id", (req, res, next) => {
  update(req, res).catch(next);
});
app.delete("/campaigns/:id/media-upload", (req, res, next) => {
  deleteMedia(req, res).catch(next);
});
app.use((error, _req, res, _next) => {
  res.status(error.statusCode || 500).json({ error: error.message });
});

const UUID = "0f8fad5b-d9cb-469f-a165-70867728950e";
const VALID_MEDIA = `1700000000000-${UUID}.png`;

type MockRecord = {
  [key: string]: unknown;
  mediaPath: string | null;
  mediaName: string | null;
  update: jest.Mock;
  reload: jest.Mock;
  save: jest.Mock;
};

const makeRecord = (fields: Record<string, unknown> = {}): MockRecord => {
  const record: MockRecord = {
    id: 10,
    companyId: 3,
    mediaPath: null,
    mediaName: null,
    update: jest.fn(async () => record),
    reload: jest.fn(async () => record),
    save: jest.fn(async () => record),
    ...fields
  };
  return record;
};

const findOne = Whatsapp.findOne as jest.Mock;
const create = Campaign.create as jest.Mock;
const findByPk = Campaign.findByPk as jest.Mock;
const campaignFindOne = Campaign.findOne as jest.Mock;

describe("CampaignController - conexão da empresa", () => {
  let record: MockRecord;

  beforeEach(() => {
    jest.clearAllMocks();
    record = makeRecord({ status: "INATIVA" });
    create.mockResolvedValue(record);
    findByPk.mockResolvedValue(record);
    campaignFindOne.mockResolvedValue(record);
  });

  it("store recusa conexão fora do escopo da empresa do usuário", async () => {
    findOne.mockResolvedValue(null);

    await request(app)
      .post("/campaigns")
      .send({ name: "Campanha", whatsappId: 55, companyId: 9 })
      .expect(404);

    expect(findOne).toHaveBeenCalledTimes(1);
    expect(findOne.mock.calls[0][0].where).toEqual({ id: 55, companyId: 3 });
    expect(create).not.toHaveBeenCalled();
  });

  it("update recusa conexão fora do escopo da empresa do usuário", async () => {
    findOne.mockResolvedValue(null);

    await request(app)
      .put("/campaigns/10")
      .send({
        name: "Campanha",
        status: "INATIVA",
        whatsappId: 55,
        companyId: 9
      })
      .expect(404);

    expect(findOne).toHaveBeenCalledTimes(1);
    expect(findOne.mock.calls[0][0].where).toEqual({ id: 55, companyId: 3 });
    expect(record.update).not.toHaveBeenCalled();
  });

  it("update usa a empresa do usuário mesmo com companyId no corpo", async () => {
    findOne.mockResolvedValue({ id: 5, apiMode: "baileys" });

    await request(app)
      .put("/campaigns/10")
      .send({
        name: "Campanha",
        status: "INATIVA",
        whatsappId: 5,
        companyId: 9
      })
      .expect(200);

    expect(findOne.mock.calls[0][0].where).toEqual({ id: 5, companyId: 3 });
    expect(record.update.mock.calls[0][0].companyId).toBe(3);
  });

  it("update sem whatsappId recusa conexão gravada fora do escopo da empresa", async () => {
    record.whatsappId = 77;
    findOne.mockResolvedValue(null);

    const res = await request(app)
      .put("/campaigns/10")
      .send({ name: "Campanha", status: "INATIVA" })
      .expect(404);

    expect(res.body.error).toBe("ERR_NO_WAPP_FOUND");
    expect(findOne).toHaveBeenCalledTimes(1);
    expect(findOne.mock.calls[0][0].where).toEqual({ id: 77, companyId: 3 });
    expect(record.update).not.toHaveBeenCalled();
  });

  it("update sem whatsappId aceita conexão gravada da própria empresa", async () => {
    record.whatsappId = 5;
    findOne.mockResolvedValue({ id: 5, apiMode: "baileys" });

    await request(app)
      .put("/campaigns/10")
      .send({ name: "Campanha", status: "INATIVA" })
      .expect(200);

    expect(findOne.mock.calls[0][0].where).toEqual({ id: 5, companyId: 3 });
    expect(record.update).toHaveBeenCalledTimes(1);
  });

  it("update com whatsappId da própria empresa substitui conexão gravada de fora", async () => {
    record.whatsappId = 77;
    findOne.mockImplementation(async ({ where }) =>
      where.id === 5 && where.companyId === 3
        ? { id: 5, apiMode: "baileys" }
        : null
    );

    await request(app)
      .put("/campaigns/10")
      .send({ name: "Campanha", status: "INATIVA", whatsappId: 5 })
      .expect(200);

    expect(findOne).toHaveBeenCalledTimes(1);
    expect(findOne.mock.calls[0][0].where).toEqual({ id: 5, companyId: 3 });
    expect(record.update.mock.calls[0][0].whatsappId).toBe(5);
  });

  it("update com whatsappId null limpa a conexão sem conferir a gravada", async () => {
    record.whatsappId = 77;
    findOne.mockResolvedValue(null);

    await request(app)
      .put("/campaigns/10")
      .send({ name: "Campanha", status: "INATIVA", whatsappId: null })
      .expect(200);

    expect(findOne).not.toHaveBeenCalled();
    expect(record.update.mock.calls[0][0].whatsappId).toBeNull();
  });

  it("store aceita conexão da própria empresa", async () => {
    findOne.mockResolvedValue({ id: 5, apiMode: "baileys" });

    await request(app)
      .post("/campaigns")
      .send({ name: "Campanha", whatsappId: 5, companyId: 9 })
      .expect(200);

    expect(findOne.mock.calls[0][0].where).toEqual({ id: 5, companyId: 3 });
    expect(create).toHaveBeenCalledTimes(1);
    expect(create.mock.calls[0][0].companyId).toBe(3);
  });

  it("conexão oficial da própria empresa continua recusada com 400", async () => {
    findOne.mockResolvedValue({ id: 5, apiMode: "official" });

    const res = await request(app)
      .post("/campaigns")
      .send({ name: "Campanha", whatsappId: 5 })
      .expect(400);

    expect(res.body.error).toBe("ERR_WAPP_OFFICIAL_MODE_NOT_SUPPORTED");
    expect(create).not.toHaveBeenCalled();
  });
});

describe("CampaignController - mídia vinda do corpo", () => {
  const values = [
    "../../outro/arquivo.txt",
    "/tmp/arquivo-fora.txt",
    "sub/dir/arquivo.png",
    VALID_MEDIA
  ];
  let record: MockRecord;

  beforeEach(() => {
    jest.clearAllMocks();
    record = makeRecord({ status: "INATIVA", mediaPath: VALID_MEDIA });
    create.mockResolvedValue(record);
    findByPk.mockResolvedValue(record);
    campaignFindOne.mockResolvedValue(record);
  });

  it.each(values)("store ignora mediaPath/mediaName do corpo (%s)", async v => {
    await request(app)
      .post("/campaigns")
      .send({ name: "Campanha", mediaPath: v, mediaName: "x.png" })
      .expect(200);

    const created = create.mock.calls[0][0];
    expect(created).not.toHaveProperty("mediaPath");
    expect(created).not.toHaveProperty("mediaName");
  });

  it.each(values)(
    "update ignora mediaPath/mediaName do corpo (%s)",
    async v => {
      await request(app)
        .put("/campaigns/10")
        .send({
          name: "Campanha",
          status: "INATIVA",
          mediaPath: v,
          mediaName: "x.png"
        })
        .expect(200);

      const updated = record.update.mock.calls[0][0];
      expect(updated).not.toHaveProperty("mediaPath");
      expect(updated).not.toHaveProperty("mediaName");
    }
  );
});

describe("CampaignController.deleteMedia", () => {
  let existsSpy: jest.SpyInstance;
  let unlinkSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    existsSpy = jest.spyOn(fs, "existsSync").mockReturnValue(true);
    unlinkSpy = jest.spyOn(fs, "unlinkSync").mockImplementation(() => {});
  });

  afterEach(() => {
    existsSpy.mockRestore();
    unlinkSpy.mockRestore();
  });

  it.each(["../x", "/tmp/arquivo-fora.txt", `sub/${VALID_MEDIA}`, ".."])(
    "não remove arquivo com mediaPath fora do formato (%s) e limpa o registro",
    async mediaPath => {
      const record = makeRecord({ mediaPath, mediaName: "x.png" });
      findByPk.mockResolvedValue(record);
      campaignFindOne.mockResolvedValue(record);

      await request(app).delete("/campaigns/10/media-upload").expect(200);

      expect(unlinkSpy).not.toHaveBeenCalled();
      expect(record.mediaPath).toBeNull();
      expect(record.mediaName).toBeNull();
      expect(record.save).toHaveBeenCalled();
    }
  );

  it("remove arquivo com mediaPath no formato do upload", async () => {
    const record = makeRecord({ mediaPath: VALID_MEDIA, mediaName: "x.png" });
    findByPk.mockResolvedValue(record);
    campaignFindOne.mockResolvedValue(record);

    await request(app).delete("/campaigns/10/media-upload").expect(200);

    const expected = path.resolve("public", VALID_MEDIA);
    expect(existsSpy).toHaveBeenCalledWith(expected);
    expect(unlinkSpy).toHaveBeenCalledWith(expected);
    expect(record.mediaPath).toBeNull();
    expect(record.mediaName).toBeNull();
  });
});
