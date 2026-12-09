import { Request, Response } from "express";
import { store, update, reorder, remove } from "../QueueController";
import CreateQueueService from "../../services/QueueService/CreateQueueService";
import UpdateQueueService from "../../services/QueueService/UpdateQueueService";
import ReorderQueuesService from "../../services/QueueService/ReorderQueuesService";
import DeleteQueueService from "../../services/QueueService/DeleteQueueService";

jest.mock("../../services/QueueService/CreateQueueService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/QueueService/UpdateQueueService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/QueueService/ReorderQueuesService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/QueueService/DeleteQueueService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/QueueService/ListQueuesService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/QueueService/ShowQueueService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../helpers/saveMediaFile", () => ({
  __esModule: true,
  default: jest.fn()
}));

const mockRoomEmit = jest.fn();
const mockTo = jest.fn(() => ({ emit: mockRoomEmit }));
const mockGlobalEmit = jest.fn();

jest.mock("../../libs/socket", () => ({
  getIO: jest.fn(() => ({ to: mockTo, emit: mockGlobalEmit }))
}));

const QUEUE_KEYS = [
  "color",
  "greetingMessage",
  "id",
  "name",
  "optionsCount",
  "order"
];

// Registro com campos além dos usados pela tela.
const queueRecord = (id: number, companyId: number) => ({
  id,
  companyId,
  name: `Fila ${id}`,
  color: "#123456",
  greetingMessage: "Olá",
  outOfHoursMessage: "Fora do horário",
  schedules: [{ weekday: "monday" }],
  order: 0,
  flowLayout: { nodes: [] },
  mediaPath: "arquivo.png",
  mediaName: "arquivo.png",
  whatsapps: [{ id: 9, name: "Conexão" }],
  createdAt: "2026-12-09T10:00:00.000Z",
  updatedAt: "2026-12-09T10:00:00.000Z"
});

const request = (companyId: number, extra: Partial<Request> = {}) =>
  ({
    params: { queueId: "11" },
    body: { name: "Fila", color: "#123456" },
    user: { id: "1", companyId, profile: "admin", isSuper: false },
    ...extra
  }) as unknown as Request;

const response = () => {
  const res = { status: jest.fn(), json: jest.fn(), send: jest.fn() };
  res.status.mockReturnValue(res);
  res.json.mockReturnValue(res);
  res.send.mockReturnValue(res);
  return res as unknown as Response;
};

describe("QueueController: eventos de fila na sala da empresa", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (CreateQueueService as jest.Mock).mockImplementation(async data =>
      queueRecord(11, data.companyId)
    );
    (UpdateQueueService as jest.Mock).mockImplementation(
      async (_id, _data, companyId) => queueRecord(11, companyId)
    );
    (ReorderQueuesService as jest.Mock).mockImplementation(
      async ({ companyId }) => [
        queueRecord(11, companyId),
        queueRecord(12, companyId)
      ]
    );
    (DeleteQueueService as jest.Mock).mockResolvedValue(undefined);
  });

  it("store: empresa 1 e empresa 2 recebem só o próprio evento", async () => {
    await store(request(1), response());
    await store(request(2), response());

    expect(mockTo.mock.calls).toEqual([
      ["company-1-mainchannel"],
      ["company-2-mainchannel"]
    ]);
    expect(mockRoomEmit.mock.calls.map(call => call[0])).toEqual([
      "company-1-queue",
      "company-2-queue"
    ]);
    const body = mockRoomEmit.mock.calls[0][1];
    expect(Object.keys(body).sort()).toEqual(["action", "queue"]);
    expect(body.action).toBe("update");
    expect(Object.keys(body.queue).sort()).toEqual(QUEUE_KEYS);
    expect(mockGlobalEmit).not.toHaveBeenCalled();
  });

  it("update envia apenas os campos usados pela tela", async () => {
    await update(request(1), response());

    expect(mockTo).toHaveBeenCalledWith("company-1-mainchannel");
    const [event, body] = mockRoomEmit.mock.calls[0];
    expect(event).toBe("company-1-queue");
    expect(Object.keys(body.queue).sort()).toEqual(QUEUE_KEYS);
    expect(mockGlobalEmit).not.toHaveBeenCalled();
  });

  it("reorder envia a lista reduzida para a sala da empresa", async () => {
    await reorder(
      request(2, { body: { items: [{ id: 11, order: 0 }] } }),
      response()
    );

    expect(mockTo).toHaveBeenCalledWith("company-2-mainchannel");
    const [event, body] = mockRoomEmit.mock.calls[0];
    expect(event).toBe("company-2-queue");
    expect(body.action).toBe("reorder");
    expect(body.queues).toHaveLength(2);
    body.queues.forEach(queue =>
      expect(Object.keys(queue).sort()).toEqual(QUEUE_KEYS)
    );
    expect(mockGlobalEmit).not.toHaveBeenCalled();
  });

  it("remove envia apenas o id para a sala da empresa", async () => {
    await remove(request(1), response());

    expect(mockTo).toHaveBeenCalledWith("company-1-mainchannel");
    expect(mockRoomEmit).toHaveBeenCalledWith("company-1-queue", {
      action: "delete",
      queueId: 11
    });
    expect(mockGlobalEmit).not.toHaveBeenCalled();
  });
});
