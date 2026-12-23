import Whatsapp from "../../../models/Whatsapp";
import {
  assertMediaEditable,
  composedCreateData,
  composedUpdateData,
  normalizeSendWindow,
  stripSystemFields
} from "../composedCampaignData";

jest.mock("../../../models/Whatsapp", () => ({
  __esModule: true,
  default: { findOne: jest.fn() }
}));

const findConnection = Whatsapp.findOne as jest.Mock;
const now = new Date("2026-12-23T12:00:00Z").getTime();
const future = "2026-12-24T12:00:00Z";
const past = "2026-12-22T12:00:00Z";

const input = (over = {}) => ({
  name: "Natal",
  companyId: 9,
  contactListId: 3,
  whatsappId: 16,
  scheduledAt: future,
  message1: "Feliz Natal!",
  ...over
});
const record = (over = {}) => ({ composed: true, ...over }) as never;

describe("campanha escrita na tela", () => {
  beforeEach(() =>
    findConnection.mockResolvedValue({ id: 16, apiMode: "official" })
  );

  it("nasce INATIVA mesmo com data, para o agendador nao disparar sem template", async () => {
    const data = await composedCreateData(input());
    expect(data).toMatchObject({ status: "INATIVA", composed: true });
  });

  it("recusa conexao que nao e oficial", async () => {
    findConnection.mockResolvedValue({ id: 1, apiMode: "baileys" });
    await expect(composedCreateData(input())).rejects.toMatchObject({
      message: "ERR_CAMPAIGN_COMPOSED_OFFICIAL_ONLY"
    });
  });

  it("em analise so muda nome, publico e horario", async () => {
    const values = await composedUpdateData(
      record({ status: "EM_APROVACAO" }),
      input({ message1: "outro texto" }),
      now
    );
    expect(values).not.toHaveProperty("message1");
    expect(values).not.toHaveProperty("status");
    expect(values.scheduledAt).toBe(future);
  });

  it("aprovada com nova data volta a ficar agendada, sem mudar o texto", async () => {
    const values = await composedUpdateData(
      record({ status: "INATIVA", approvalStatus: "APPROVED" }),
      input({ message1: "outro texto" }),
      now
    );
    expect(values.status).toBe("PROGRAMADA");
    expect(values).not.toHaveProperty("message1");
  });

  it("recusa horario passado e edicao de campanha ja iniciada", async () => {
    await expect(
      composedUpdateData(
        record({ status: "INATIVA", approvalStatus: "APPROVED" }),
        input({ scheduledAt: past }),
        now
      )
    ).rejects.toMatchObject({ message: "ERR_CAMPAIGN_SCHEDULE_REQUIRED" });
    await expect(
      composedUpdateData(record({ status: "EM_ANDAMENTO" }), input(), now)
    ).rejects.toMatchObject({ message: "ERR_CAMPAIGN_NOT_EDITABLE" });
  });

  it("reprovada pode ter o texto corrigido", async () => {
    const values = await composedUpdateData(
      record({ status: "REPROVADA", approvalStatus: "REJECTED" }),
      input({ message1: "corrigido" }),
      now
    );
    expect(values.message1).toBe("corrigido");
  });

  it("ignora estado de aprovacao vindo do navegador", () => {
    expect(
      stripSystemFields({
        name: "x",
        approvalStatus: "APPROVED",
        approvalTemplateId: "1",
        haltReason: "y"
      })
    ).toEqual({ name: "x" });
  });

  it("trava a midia que a Meta ja viu", () => {
    expect(() =>
      assertMediaEditable(record({ status: "EM_APROVACAO" }))
    ).toThrow();
    expect(() =>
      assertMediaEditable(record({ status: "REPROVADA" }))
    ).not.toThrow();
  });

  it("valida a janela de envio", () => {
    expect(normalizeSendWindow("")).toBeNull();
    expect(normalizeSendWindow("180")).toBe(180);
    expect(() => normalizeSendWindow(0)).toThrow();
    expect(() => normalizeSendWindow(5000)).toThrow();
  });
});
