import Whatsapp from "../../../models/Whatsapp";
import ListCampaignTemplatesService from "../../MetaWhatsAppServices/ListCampaignTemplatesService";
import assertCampaignConnection from "../assertCampaignConnection";

jest.mock("../../MetaWhatsAppServices/ListCampaignTemplatesService");

const templates = ListCampaignTemplatesService as jest.Mock;

const approved = (extra = {}) => ({
  name: "troca_app",
  language: "pt_BR",
  variables: 1,
  headerType: "IMAGE",
  supported: true,
  ...extra
});

const base = {
  whatsappId: 16,
  companyId: 9,
  templateName: "troca_app",
  templateLanguage: "pt_BR",
  templateParams: [{ source: "name" as const }]
};

describe("assertCampaignConnection", () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest.spyOn(Whatsapp, "findOne").mockResolvedValue({
      id: 16,
      apiMode: "official",
      status: "CONNECTED"
    } as never);
    templates.mockResolvedValue([approved()]);
  });

  it("nao valida nada para conexao Baileys", async () => {
    jest
      .spyOn(Whatsapp, "findOne")
      .mockResolvedValue({ id: 3, apiMode: "baileys" } as never);

    await expect(
      assertCampaignConnection({ whatsappId: 3, companyId: 9 })
    ).resolves.toBeNull();
    expect(templates).not.toHaveBeenCalled();
  });

  it("aceita template aprovado e devolve o cabecalho vindo do servidor", async () => {
    await expect(assertCampaignConnection(base)).resolves.toEqual({
      headerType: "IMAGE"
    });
  });

  it("recusa sem template", async () => {
    await expect(
      assertCampaignConnection({ ...base, templateName: undefined })
    ).rejects.toMatchObject({
      message: "ERR_CAMPAIGN_TEMPLATE_REQUIRED"
    });
  });

  it("recusa template que nao esta aprovado na conta", async () => {
    templates.mockResolvedValue([]);

    await expect(assertCampaignConnection(base)).rejects.toMatchObject({
      message: "ERR_META_TEMPLATE_NOT_APPROVED"
    });
  });

  it("recusa template com recurso nao suportado", async () => {
    templates.mockResolvedValue([approved({ supported: false })]);

    await expect(assertCampaignConnection(base)).rejects.toMatchObject({
      message: "ERR_CAMPAIGN_TEMPLATE_UNSUPPORTED"
    });
  });

  it("recusa quantidade de variaveis diferente do template", async () => {
    await expect(
      assertCampaignConnection({ ...base, templateParams: [] })
    ).rejects.toMatchObject({
      message: "ERR_CAMPAIGN_TEMPLATE_PARAMS"
    });
  });

  it("recusa variavel fixa vazia", async () => {
    await expect(
      assertCampaignConnection({
        ...base,
        templateParams: [{ source: "fixed", value: "  " }]
      })
    ).rejects.toMatchObject({ message: "ERR_CAMPAIGN_TEMPLATE_PARAMS" });
  });

  it("recusa confirmacao em conexao oficial", async () => {
    await expect(
      assertCampaignConnection({ ...base, confirmation: true })
    ).rejects.toMatchObject({
      message: "ERR_CAMPAIGN_CONFIRMATION_OFFICIAL"
    });
  });

  it("recusa conexao oficial desconectada", async () => {
    jest.spyOn(Whatsapp, "findOne").mockResolvedValue({
      id: 16,
      apiMode: "official",
      status: "DISCONNECTED"
    } as never);

    await expect(assertCampaignConnection(base)).rejects.toMatchObject({
      message: "ERR_WAPP_NOT_INITIALIZED"
    });
  });

  it("filtra a conexao pela empresa", async () => {
    await assertCampaignConnection(base);

    expect(Whatsapp.findOne).toHaveBeenCalledWith({
      where: { id: 16, companyId: 9 }
    });
  });
});
