import Queue from "../../../models/Queue";
import { GetCompanySetting } from "../../../helpers/CheckSettings";
import RouteCampaignAccessRequest, {
  ACCESS_REQUEST_PAYLOAD,
  isCampaignAccessRequest
} from "../RouteCampaignAccessRequest";

jest.mock("../../../models/Queue", () => ({
  __esModule: true,
  default: { findOne: jest.fn() }
}));
jest.mock("../../../helpers/CheckSettings", () => ({
  GetCompanySetting: jest.fn()
}));

const getSetting = GetCompanySetting as jest.Mock;
const findQueue = Queue.findOne as jest.Mock;

const makeTicket = (over: Record<string, unknown> = {}) =>
  ({
    id: 7,
    userId: null,
    queueId: null,
    update: jest.fn().mockResolvedValue(undefined),
    $set: jest.fn(),
    ...over
  }) as never;

describe("isCampaignAccessRequest", () => {
  it("reconhece o payload e o rotulo do botao", () => {
    expect(
      isCampaignAccessRequest({
        type: "button",
        button: { payload: ACCESS_REQUEST_PAYLOAD }
      })
    ).toBe(true);
    expect(
      isCampaignAccessRequest({
        type: "button",
        button: { text: "Quero meu acesso" }
      })
    ).toBe(true);
  });

  it("ignora a mesma frase digitada e outros botoes", () => {
    expect(isCampaignAccessRequest({ type: "text" })).toBe(false);
    expect(
      isCampaignAccessRequest({
        type: "button",
        button: { text: "Não quero receber" }
      })
    ).toBe(false);
  });
});

describe("RouteCampaignAccessRequest", () => {
  beforeEach(() => jest.resetAllMocks());

  it("coloca o ticket na fila configurada e desliga o chatbot", async () => {
    getSetting.mockResolvedValue("17");
    findQueue.mockResolvedValue({ id: 17 });
    const ticket = makeTicket();

    await expect(RouteCampaignAccessRequest(ticket, 9)).resolves.toBe(true);

    expect(findQueue).toHaveBeenCalledWith({ where: { id: 17, companyId: 9 } });
    expect((ticket as any).update).toHaveBeenCalledWith({
      queueId: 17,
      chatbot: false
    });
    expect((ticket as any).$set).toHaveBeenCalledWith("queue", { id: 17 });
  });

  it("nao mexe em ticket que ja tem atendente ou fila", async () => {
    getSetting.mockResolvedValue("17");
    const withUser = makeTicket({ userId: 3 });
    const withQueue = makeTicket({ queueId: 4 });

    await expect(RouteCampaignAccessRequest(withUser, 9)).resolves.toBe(false);
    await expect(RouteCampaignAccessRequest(withQueue, 9)).resolves.toBe(false);
    expect((withUser as any).update).not.toHaveBeenCalled();
    expect((withQueue as any).update).not.toHaveBeenCalled();
  });

  it("sem configuracao ou com fila de outra empresa, segue o fluxo normal", async () => {
    getSetting.mockResolvedValue("");
    await expect(RouteCampaignAccessRequest(makeTicket(), 9)).resolves.toBe(
      false
    );

    getSetting.mockResolvedValue("17");
    findQueue.mockResolvedValue(null);
    const ticket = makeTicket();
    await expect(RouteCampaignAccessRequest(ticket, 9)).resolves.toBe(false);
    expect((ticket as any).update).not.toHaveBeenCalled();
  });

  it("falha de banco nao propaga e nao perde a mensagem", async () => {
    getSetting.mockRejectedValue(new Error("db"));
    await expect(RouteCampaignAccessRequest(makeTicket(), 9)).resolves.toBe(
      false
    );
  });
});
