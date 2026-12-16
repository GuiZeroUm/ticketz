import CampaignOptOut from "../../../models/CampaignOptOut";
import { postMetaText } from "../../MetaWhatsAppServices/SendMetaTextMessageService";
import HandleCampaignOptOut, {
  isCampaignOptOut,
  OPT_OUT_PAYLOAD
} from "../HandleCampaignOptOut";

jest.mock("../../MetaWhatsAppServices/SendMetaTextMessageService", () => ({
  postMetaText: jest.fn()
}));
jest.mock("../OfficialCampaignDispatch", () => ({
  optOutKey: (n: string) => String(n).replace(/\D/g, "")
}));

describe("isCampaignOptOut", () => {
  it("reconhece o payload do botao", () => {
    expect(
      isCampaignOptOut({
        type: "button",
        button: { payload: OPT_OUT_PAYLOAD, text: "x" }
      })
    ).toBe(true);
  });

  it("reconhece o rotulo do botao mesmo sem payload", () => {
    expect(
      isCampaignOptOut({
        type: "button",
        button: { text: "Não quero receber" }
      })
    ).toBe(true);
  });

  it.each(["SAIR", " sair ", "Parar!", "STOP"])(
    "reconhece texto exato %p",
    body => {
      expect(isCampaignOptOut({ type: "text", text: { body } })).toBe(true);
    }
  );

  it.each(["quero sair do plano", "preciso parar o rastreador", "ok", ""])(
    "nao descadastra frase comum %p",
    body => {
      expect(isCampaignOptOut({ type: "text", text: { body } })).toBe(false);
    }
  );

  it("ignora outros tipos", () => {
    expect(isCampaignOptOut({ type: "image" })).toBe(false);
  });
});

describe("HandleCampaignOptOut", () => {
  beforeEach(() => jest.resetAllMocks());

  it("grava por empresa e confirma ao cliente", async () => {
    const create = jest
      .spyOn(CampaignOptOut, "findOrCreate")
      .mockResolvedValue([{}, true] as never);

    await HandleCampaignOptOut(
      { id: 16, companyId: 9 } as never,
      "5568999990000"
    );

    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { companyId: 9, number: "5568999990000" }
      })
    );
    expect(postMetaText).toHaveBeenCalledWith(
      expect.anything(),
      "5568999990000",
      expect.any(String)
    );
  });

  it("falha na confirmacao nao desfaz o descadastro", async () => {
    jest
      .spyOn(CampaignOptOut, "findOrCreate")
      .mockResolvedValue([{}, true] as never);
    (postMetaText as jest.Mock).mockRejectedValue(new Error("down"));

    await expect(
      HandleCampaignOptOut({ id: 16, companyId: 9 } as never, "5568999990000")
    ).resolves.toBeUndefined();
  });
});
