import Whatsapp from "../../../models/Whatsapp";
import { getMetaGraphApiClient } from "../MetaGraphApiClient";
import SendMetaTemplateMessageService from "../SendMetaTemplateMessageService";

jest.mock("../MetaGraphApiClient", () => ({
  getMetaGraphApiClient: jest.fn(),
  withAuth: jest.fn(() => ({ headers: { Authorization: "Bearer t" } }))
}));

const post = jest.fn();
const connection = {
  metaPhoneNumberId: "555",
  metaAccessToken: "token"
} as unknown as Whatsapp;

const sent = () => post.mock.calls[0][1].template;

describe("SendMetaTemplateMessageService", () => {
  beforeEach(() => {
    post.mockReset();
    post.mockResolvedValue({ data: { messages: [{ id: "wamid.1" }] } });
    (getMetaGraphApiClient as jest.Mock).mockReturnValue({ post });
  });

  it("envia cabecalho de imagem por id de midia", async () => {
    const wamid = await SendMetaTemplateMessageService({
      whatsapp: connection,
      to: "5568999990000",
      name: "troca_app",
      parameters: ["Maria"],
      header: { type: "image", id: "media-1" }
    });

    expect(wamid).toBe("wamid.1");
    expect(post.mock.calls[0][0]).toBe("/555/messages");
    expect(sent().components).toEqual([
      {
        type: "header",
        parameters: [{ type: "image", image: { id: "media-1" } }]
      },
      { type: "body", parameters: [{ type: "text", text: "Maria" }] }
    ]);
  });

  it("envia cabecalho de video", async () => {
    await SendMetaTemplateMessageService({
      whatsapp: connection,
      to: "5568999990000",
      name: "troca_app",
      parameters: [],
      header: { type: "video", id: "media-2" }
    });

    expect(sent().components).toEqual([
      {
        type: "header",
        parameters: [{ type: "video", video: { id: "media-2" } }]
      }
    ]);
  });

  it("inclui o nome do arquivo no cabecalho de documento", async () => {
    await SendMetaTemplateMessageService({
      whatsapp: connection,
      to: "5568999990000",
      name: "troca_app",
      parameters: [],
      header: { type: "document", id: "media-3", filename: "guia.pdf" }
    });

    expect(sent().components[0].parameters[0].document).toEqual({
      id: "media-3",
      filename: "guia.pdf"
    });
  });

  it("mantem o caminho `document` da cobranca", async () => {
    await SendMetaTemplateMessageService({
      whatsapp: connection,
      to: "5568999990000",
      name: "cobranca_vencimento_identificada_v2",
      parameters: ["a"],
      document: { id: "doc-1", filename: "boleto-ac-norte.pdf" }
    });

    expect(sent().components[0]).toEqual({
      type: "header",
      parameters: [
        {
          type: "document",
          document: { id: "doc-1", filename: "boleto-ac-norte.pdf" }
        }
      ]
    });
  });

  it("nao envia componentes quando nao ha cabecalho nem variaveis", async () => {
    await SendMetaTemplateMessageService({
      whatsapp: connection,
      to: "5568999990000",
      name: "simples",
      parameters: []
    });

    expect(sent()).toEqual({ name: "simples", language: { code: "pt_BR" } });
  });
});
