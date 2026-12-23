import Campaign from "../../../models/Campaign";
import NotifyCampaignApproval from "../NotifyCampaignApproval";
import { applyApprovalDecision } from "../ResolveCampaignApproval";

jest.mock("../../../models/Campaign", () => ({
  __esModule: true,
  default: { update: jest.fn(), findAll: jest.fn() }
}));
jest.mock("../../../models/Whatsapp", () => ({
  __esModule: true,
  default: { findOne: jest.fn() }
}));
jest.mock("../NotifyCampaignApproval", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../MetaWhatsAppServices/ListCampaignTemplatesService", () => ({
  clearCampaignTemplatesCache: jest.fn()
}));

const update = Campaign.update as unknown as jest.Mock;
const notify = NotifyCampaignApproval as jest.Mock;
const now = new Date("2026-12-24T12:00:00Z");
const campaign = (scheduledAt: string) =>
  ({
    id: 1,
    whatsappId: 16,
    approvalTemplateId: "77",
    scheduledAt: new Date(scheduledAt),
    reload: jest.fn()
  }) as never;

describe("applyApprovalDecision", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    update.mockResolvedValue([1]);
  });

  it("aprovada antes do horario: agenda na data escolhida e avisa", async () => {
    await applyApprovalDecision(
      campaign("2026-12-24T13:00:00Z"),
      { status: "APPROVED" },
      now
    );
    expect(update.mock.calls[0][0]).toMatchObject({
      status: "PROGRAMADA",
      approvalStatus: "APPROVED"
    });
    expect(update.mock.calls[0][0]).not.toHaveProperty("scheduledAt");
    expect(notify).toHaveBeenCalledTimes(1);
  });

  it("aprovada com pouco atraso: sai em um minuto", async () => {
    await applyApprovalDecision(
      campaign("2026-12-24T11:30:00Z"),
      { status: "APPROVED" },
      now
    );
    expect(update.mock.calls[0][0]).toMatchObject({
      status: "PROGRAMADA",
      scheduledAt: new Date("2026-12-24T12:01:00Z")
    });
  });

  it("aprovada muito depois: nao dispara sozinha", async () => {
    await applyApprovalDecision(
      campaign("2026-12-24T09:00:00Z"),
      { status: "APPROVED" },
      now
    );
    expect(update.mock.calls[0][0]).toMatchObject({ status: "INATIVA" });
    expect(notify).toHaveBeenCalledTimes(1);
  });

  it("reprovada: guarda o motivo e avisa", async () => {
    await applyApprovalDecision(
      campaign("2026-12-24T13:00:00Z"),
      { status: "REJECTED", reason: "INVALID_FORMAT" },
      now
    );
    expect(update.mock.calls[0][0]).toMatchObject({
      status: "REPROVADA",
      approvalReason: "INVALID_FORMAT"
    });
    expect(notify).toHaveBeenCalledTimes(1);
  });

  it("pendente nao muda nada", async () => {
    await expect(
      applyApprovalDecision(
        campaign("2026-12-24T13:00:00Z"),
        { status: "PENDING" },
        now
      )
    ).resolves.toBe(false);
    expect(update).not.toHaveBeenCalled();
  });

  it("webhook e consulta ao mesmo tempo: so o primeiro avisa", async () => {
    update.mockResolvedValue([0]);
    await expect(
      applyApprovalDecision(
        campaign("2026-12-24T13:00:00Z"),
        { status: "APPROVED" },
        now
      )
    ).resolves.toBe(false);
    expect(notify).not.toHaveBeenCalled();
  });
});
