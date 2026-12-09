import { Request, Response } from "express";
import { store, update, remove } from "../QuickMessageController";
import CreateService from "../../services/QuickMessageService/CreateService";
import UpdateService from "../../services/QuickMessageService/UpdateService";
import DeleteService from "../../services/QuickMessageService/DeleteService";

jest.mock("../../services/QuickMessageService/CreateService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/QuickMessageService/UpdateService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/QuickMessageService/DeleteService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/QuickMessageService/ListService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/QuickMessageService/ShowService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/QuickMessageService/FindService", () => ({
  __esModule: true,
  default: jest.fn()
}));

const mockRoomEmit = jest.fn();
const mockTo = jest.fn(() => ({ emit: mockRoomEmit }));
const mockGlobalEmit = jest.fn();

jest.mock("../../libs/socket", () => ({
  getIO: jest.fn(() => ({ to: mockTo, emit: mockGlobalEmit }))
}));

const record = (id: number, companyId: number) => ({
  id,
  companyId,
  userId: 1,
  shortcode: "atalho",
  message: "Texto da mensagem rápida",
  createdAt: "2026-12-09T10:00:00.000Z",
  updatedAt: "2026-12-09T10:00:00.000Z"
});

const request = (companyId: number) =>
  ({
    params: { id: "42" },
    body: { shortcode: "atalho", message: "Texto da mensagem rápida" },
    user: { id: "1", companyId, profile: "admin", isSuper: false }
  }) as unknown as Request;

const response = () => {
  const res = { status: jest.fn(), json: jest.fn() };
  res.status.mockReturnValue(res);
  res.json.mockReturnValue(res);
  return res as unknown as Response;
};

describe("QuickMessageController: eventos na sala da empresa", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (CreateService as jest.Mock).mockImplementation(async data =>
      record(42, data.companyId)
    );
    (UpdateService as jest.Mock).mockImplementation(async data =>
      record(42, data.companyId)
    );
    (DeleteService as jest.Mock).mockResolvedValue(undefined);
  });

  it("store: empresa 1 e empresa 2 recebem só o próprio evento", async () => {
    await store(request(1), response());
    await store(request(2), response());

    expect(mockTo.mock.calls).toEqual([
      ["company-1-mainchannel"],
      ["company-2-mainchannel"]
    ]);
    expect(mockRoomEmit.mock.calls).toEqual([
      ["company-1-quickmessage", { action: "create", id: 42 }],
      ["company-2-quickmessage", { action: "create", id: 42 }]
    ]);
    expect(mockGlobalEmit).not.toHaveBeenCalled();
  });

  it("update envia apenas ação e id", async () => {
    await update(request(1), response());

    expect(mockTo).toHaveBeenCalledWith("company-1-mainchannel");
    const [event, body] = mockRoomEmit.mock.calls[0];
    expect(event).toBe("company-1-quickmessage");
    expect(Object.keys(body).sort()).toEqual(["action", "id"]);
    expect(body).toEqual({ action: "update", id: 42 });
    expect(mockGlobalEmit).not.toHaveBeenCalled();
  });

  it("remove envia apenas ação e id", async () => {
    await remove(request(2), response());

    expect(mockTo).toHaveBeenCalledWith("company-2-mainchannel");
    expect(mockRoomEmit).toHaveBeenCalledWith("company-2-quickmessage", {
      action: "delete",
      id: "42"
    });
    expect(mockGlobalEmit).not.toHaveBeenCalled();
  });
});
