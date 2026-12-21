import Campaign from "../../models/Campaign";
import CampaignShipping from "../../models/CampaignShipping";
import Whatsapp from "../../models/Whatsapp";
import GetWhatsappWbot from "../../helpers/GetWhatsappWbot";
import { CancelService } from "../../services/CampaignService/CancelService";
import { handleDispatchCampaign } from "../campaign";

jest.mock("bull", () => {
  const queue = {
    add: jest.fn(),
    process: jest.fn(),
    getJob: jest.fn()
  };
  return jest.fn(() => queue);
});
jest.mock("../../models/Campaign", () => ({
  __esModule: true,
  default: { findByPk: jest.fn() }
}));
jest.mock("../../models/ContactList", () => ({
  __esModule: true,
  default: {}
}));
jest.mock("../../models/ContactListItem", () => ({
  __esModule: true,
  default: {}
}));
jest.mock("../../models/CampaignSetting", () => ({
  __esModule: true,
  default: {}
}));
jest.mock("../../models/CampaignShipping", () => ({
  __esModule: true,
  default: { findByPk: jest.fn() }
}));
jest.mock("../../models/Whatsapp", () => ({
  __esModule: true,
  default: { findOne: jest.fn() }
}));
jest.mock("../../models/OutOfTicketMessages", () => ({
  __esModule: true,
  default: { create: jest.fn() }
}));
jest.mock("../../services/WbotServices/SendWhatsAppMedia", () => ({
  getMessageFileOptions: jest.fn()
}));
jest.mock("../../services/WbotServices/getJidOf", () => ({
  getJidOf: jest.fn((n: string) => `${n}@s.whatsapp.net`)
}));
jest.mock("../../libs/socket", () => ({
  getIO: jest.fn(() => ({ to: jest.fn(() => ({ emit: jest.fn() })) }))
}));
jest.mock("../../services/CampaignService/ShowService", () => ({
  __esModule: true,
  default: jest.fn().mockResolvedValue({ valids: 2, delivered: 1 })
}));
jest.mock("../../services/CampaignService/CancelService", () => ({
  CancelService: jest.fn()
}));
jest.mock("../../services/CampaignService/resolveCampaignMediaFile", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../database", () => ({
  __esModule: true,
  default: { query: jest.fn() }
}));
jest.mock("../../utils/logger", () => ({
  logger: { info: jest.fn(), warn: jest.fn(), error: jest.fn() }
}));
jest.mock("../../helpers/GetWhatsappWbot", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../helpers/NormalizePhone", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../helpers/tenantRuntime", () => ({
  runtimeOwnsCompany: jest.fn(() => true),
  runtimeQueueOptions: jest.fn(() => ({ prefix: "bull" }))
}));

const campaignFindByPk = Campaign.findByPk as jest.Mock;
const shippingFindByPk = CampaignShipping.findByPk as jest.Mock;
const whatsappFindOne = Whatsapp.findOne as jest.Mock;
const getWbot = GetWhatsappWbot as jest.Mock;
const cancel = CancelService as jest.Mock;

const job = {
  data: { campaignId: 1, campaignShippingId: 2, contactListItemId: 3 }
};

const makeCampaign = (fields: Record<string, unknown> = {}) => ({
  id: 1,
  companyId: 3,
  whatsappId: 50,
  whatsapp: { id: 50, companyId: 3, apiMode: "baileys" },
  confirmation: false,
  mediaPath: null,
  update: jest.fn(),
  ...fields
});

describe("handleDispatchCampaign - conexão da campanha", () => {
  let sendMessage: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    sendMessage = jest.fn().mockResolvedValue({ key: { id: "m1" } });
    getWbot.mockResolvedValue({ sendMessage, cacheMessage: jest.fn() });
    shippingFindByPk.mockResolvedValue({
      number: "5511999999999",
      message: "oi",
      confirmation: null,
      contact: { name: "Contato" },
      update: jest.fn()
    });
  });

  it("não envia quando a conexão está fora do escopo da empresa da campanha", async () => {
    campaignFindByPk.mockResolvedValue(makeCampaign());
    whatsappFindOne.mockResolvedValue(null);

    await handleDispatchCampaign(job);

    expect(whatsappFindOne).toHaveBeenCalledTimes(1);
    expect(whatsappFindOne.mock.calls[0][0].where).toEqual({
      id: 50,
      companyId: 3
    });
    expect(getWbot).not.toHaveBeenCalled();
    expect(sendMessage).not.toHaveBeenCalled();
    expect(shippingFindByPk).not.toHaveBeenCalled();
    expect(cancel).not.toHaveBeenCalled();
  });

  it("não envia quando a campanha não tem conexão", async () => {
    campaignFindByPk.mockResolvedValue(
      makeCampaign({ whatsappId: null, whatsapp: null })
    );

    await handleDispatchCampaign(job);

    expect(whatsappFindOne).not.toHaveBeenCalled();
    expect(getWbot).not.toHaveBeenCalled();
    expect(sendMessage).not.toHaveBeenCalled();
    expect(shippingFindByPk).not.toHaveBeenCalled();
  });

  it("envia pela conexão da própria empresa da campanha", async () => {
    const campaign = makeCampaign();
    campaignFindByPk.mockResolvedValue(campaign);
    whatsappFindOne.mockResolvedValue({ id: 50 });

    await handleDispatchCampaign(job);

    expect(whatsappFindOne.mock.calls[0][0].where).toEqual({
      id: 50,
      companyId: 3
    });
    expect(getWbot).toHaveBeenCalledWith(campaign.whatsapp);
    expect(sendMessage).toHaveBeenCalledWith("5511999999999@s.whatsapp.net", {
      text: "oi"
    });
  });
});
