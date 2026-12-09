import QuickMessage from "../../models/QuickMessage";
import { McpAuthContext } from "../../services/McpServices/OAuthService";
import CreateService from "../../services/QuickMessageService/CreateService";
import FindService from "../../services/QuickMessageService/FindService";
import UpdateService from "../../services/QuickMessageService/UpdateService";
import {
  createQuickMessage,
  updateQuickMessage
} from "../../services/McpServices/McpQuickMessageService";

jest.mock("../../services/QuickMessageService/CreateService");
jest.mock("../../services/QuickMessageService/FindService");
jest.mock("../../services/QuickMessageService/UpdateService");
// A fábrica precisa já devolver uma promise: o i18nService chama
// GetCompanySetting no carregamento do módulo, antes de qualquer beforeEach.
jest.mock("../../helpers/CheckSettings", () => ({
  __esModule: true,
  GetCompanySetting: jest.fn().mockResolvedValue("individual"),
  default: jest.fn().mockResolvedValue("")
}));

const mockRoomEmit = jest.fn();
const mockTo = jest.fn(() => ({ emit: mockRoomEmit }));
const mockGlobalEmit = jest.fn();

jest.mock("../../libs/socket", () => ({
  getIO: jest.fn(() => ({ to: mockTo, emit: mockGlobalEmit }))
}));

const authFor = (companyId: number): McpAuthContext => ({
  grantId: "grant-1",
  userId: 7,
  companyId,
  clientId: "ticketz_test",
  scopes: ["quick_messages:read", "quick_messages:write"],
  expiresAt: 0
});

const record = (fields: Partial<QuickMessage>): QuickMessage =>
  ({
    id: 1,
    shortcode: "especialidade",
    message: "Somos especializados em X.",
    companyId: 1,
    userId: 7,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...fields
  }) as QuickMessage;

describe("MCP mensagens rápidas: eventos na sala da empresa", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (FindService as jest.Mock).mockResolvedValue([]);
    (CreateService as jest.Mock).mockImplementation(async data =>
      record({ id: 99, ...data })
    );
    (UpdateService as jest.Mock).mockImplementation(async data =>
      record({ ...data })
    );
  });

  it("create: empresa 1 e empresa 2 recebem só o próprio evento", async () => {
    await createQuickMessage(authFor(1), {
      shortcode: "atalho",
      message: "Texto da mensagem."
    });
    await createQuickMessage(authFor(2), {
      shortcode: "atalho",
      message: "Texto da mensagem."
    });

    expect(mockTo.mock.calls).toEqual([
      ["company-1-mainchannel"],
      ["company-2-mainchannel"]
    ]);
    expect(mockRoomEmit.mock.calls).toEqual([
      ["company-1-quickmessage", { action: "create", id: 99 }],
      ["company-2-quickmessage", { action: "create", id: 99 }]
    ]);
    expect(mockGlobalEmit).not.toHaveBeenCalled();
  });

  it("update envia apenas ação e id", async () => {
    (FindService as jest.Mock).mockResolvedValue([
      record({ id: 5, companyId: 2 })
    ]);

    await updateQuickMessage(authFor(2), {
      quick_message_id: 5,
      message: "Outro texto qualquer."
    });

    expect(mockTo).toHaveBeenCalledWith("company-2-mainchannel");
    const [event, body] = mockRoomEmit.mock.calls[0];
    expect(event).toBe("company-2-quickmessage");
    expect(Object.keys(body).sort()).toEqual(["action", "id"]);
    expect(body).toEqual({ action: "update", id: 5 });
    expect(mockGlobalEmit).not.toHaveBeenCalled();
  });
});
