import express from "express";
import request from "supertest";
import { createServer, Server as HttpServer } from "http";
import { AddressInfo } from "net";
import { Server as IOServer } from "socket.io";
import { io as ioClient, Socket as ClientSocket } from "socket.io-client";
import {
  store,
  update,
  remove,
  saveMessage,
  checkAsRead
} from "../ChatController";
import CreateService from "../../services/ChatService/CreateService";
import UpdateService from "../../services/ChatService/UpdateService";
import DeleteService from "../../services/ChatService/DeleteService";
import ShowService from "../../services/ChatService/ShowService";
import CreateMessageService from "../../services/ChatService/CreateMessageService";
import Chat from "../../models/Chat";
import ChatUser from "../../models/ChatUser";
import User from "../../models/User";
import { getIO } from "../../libs/socket";
import { store as externalStore } from "../ExternalApiV1/ChatsController";

jest.mock("../../services/ChatService/CreateService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/ChatService/UpdateService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/ChatService/DeleteService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/ChatService/ShowService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/ChatService/CreateMessageService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/ChatService/ListService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/ChatService/ShowFromUuidService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/ChatService/FindMessages", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../models/Chat", () => ({
  __esModule: true,
  default: { findByPk: jest.fn() }
}));
jest.mock("../../models/ChatUser", () => ({
  __esModule: true,
  default: {
    count: jest.fn(),
    findOne: jest.fn(),
    destroy: jest.fn(),
    create: jest.fn()
  }
}));
jest.mock("../../models/User", () => ({
  __esModule: true,
  default: { modelName: "User", count: jest.fn() }
}));

const mockRoomEmit = jest.fn();
const mockTo = jest.fn(() => ({ emit: mockRoomEmit }));
const mockGlobalEmit = jest.fn();

jest.mock("../../libs/socket", () => ({
  getIO: jest.fn(() => ({ to: mockTo, emit: mockGlobalEmit }))
}));

const internalUser = {
  id: 7,
  name: "Ana",
  profilePicUrl: "",
  email: "ana@example.com",
  tokenVersion: 3
};
const publicUser = { id: 7, name: "Ana", profilePicUrl: "" };

const buildApp = (companyId: number, userId = "7") => {
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => {
    req.user = { id: userId, companyId, profile: "user", isSuper: false };
    next();
  });
  app.post("/chats", (req, res, next) => {
    store(req, res).catch(next);
  });
  app.put("/chats/:id", (req, res, next) => {
    update(req, res).catch(next);
  });
  app.delete("/chats/:id", (req, res, next) => {
    remove(req, res).catch(next);
  });
  app.post("/chats/:id/messages", (req, res, next) => {
    saveMessage(req, res).catch(next);
  });
  app.post("/chats/:id/read", (req, res, next) => {
    checkAsRead(req, res).catch(next);
  });
  app.use((error, _req, res, _next) => {
    res.status(error.statusCode || 500).json({ error: error.message });
  });
  return app;
};

const allEmitted = () => [
  ...mockRoomEmit.mock.calls.map(c => JSON.stringify(c[1])),
  ...mockGlobalEmit.mock.calls.map(c => JSON.stringify(c[1]))
];

describe("ChatController escopo de eventos", () => {
  const app = buildApp(3);

  beforeEach(() => {
    jest.clearAllMocks();
    (getIO as jest.Mock).mockImplementation(() => ({
      to: mockTo,
      emit: mockGlobalEmit
    }));
    (ShowService as jest.Mock).mockResolvedValue({ id: 10, companyId: 3 });
    (ChatUser.count as jest.Mock).mockResolvedValue(1);
    (User.count as jest.Mock).mockResolvedValue(1);
  });

  it("store emite para a sala de cada participante", async () => {
    (CreateService as jest.Mock).mockResolvedValue({
      id: 10,
      users: [{ userId: 7 }, { userId: 8 }]
    });

    await request(app)
      .post("/chats")
      .send({ title: "t", users: [{ id: 8 }] })
      .expect(200);

    expect(mockTo).toHaveBeenCalledWith("user-7");
    expect(mockTo).toHaveBeenCalledWith("user-8");
    expect(mockRoomEmit).toHaveBeenCalledWith(
      "company-3-chat-user-8",
      expect.objectContaining({ action: "create" })
    );
    expect(mockGlobalEmit).not.toHaveBeenCalled();
  });

  it("update emite para a sala de cada participante", async () => {
    (UpdateService as jest.Mock).mockResolvedValue({
      id: 10,
      users: [{ userId: 7, user: publicUser }]
    });

    await request(app).put("/chats/10").send({ title: "t" }).expect(200);

    expect(mockTo).toHaveBeenCalledTimes(1);
    expect(mockTo).toHaveBeenCalledWith("user-7");
    expect(mockRoomEmit).toHaveBeenCalledWith(
      "company-3-chat-user-7",
      expect.objectContaining({ action: "update" })
    );
    expect(mockGlobalEmit).not.toHaveBeenCalled();
  });

  it("update de chat de outra empresa é recusado", async () => {
    (ShowService as jest.Mock).mockResolvedValue({ id: 10, companyId: 4 });

    await request(app).put("/chats/10").send({ title: "t" }).expect(403);

    expect(UpdateService).not.toHaveBeenCalled();
    expect(mockTo).not.toHaveBeenCalled();
    expect(mockGlobalEmit).not.toHaveBeenCalled();
  });

  it("remove emite para a sala da empresa", async () => {
    await request(app).delete("/chats/10").expect(200);

    expect(mockTo).toHaveBeenCalledWith("company-3-mainchannel");
    expect(mockRoomEmit).toHaveBeenCalledWith("company-3-chat", {
      action: "delete",
      id: "10"
    });
    expect(mockGlobalEmit).not.toHaveBeenCalled();
  });

  it("remove de chat de outra empresa é recusado", async () => {
    (ShowService as jest.Mock).mockResolvedValue({ id: 10, companyId: 4 });

    await request(app).delete("/chats/10").expect(403);

    expect(DeleteService).not.toHaveBeenCalled();
    expect(mockGlobalEmit).not.toHaveBeenCalled();
  });

  it("saveMessage em chat de outra empresa é recusado", async () => {
    (ShowService as jest.Mock).mockResolvedValue({ id: 10, companyId: 4 });

    await request(app)
      .post("/chats/10/messages")
      .send({ message: "oi" })
      .expect(403);

    expect(CreateMessageService).not.toHaveBeenCalled();
  });

  it("saveMessage de quem não participa do chat é recusado", async () => {
    (ChatUser.count as jest.Mock).mockResolvedValue(0);

    await request(app)
      .post("/chats/10/messages")
      .send({ message: "oi" })
      .expect(403);

    expect(CreateMessageService).not.toHaveBeenCalled();
  });

  it("saveMessage com lista de salas vazia não emite", async () => {
    (CreateMessageService as jest.Mock).mockResolvedValue({ id: 1 });
    (Chat.findByPk as jest.Mock).mockResolvedValue({ id: 10, users: [] });

    await request(app)
      .post("/chats/10/messages")
      .send({ message: "oi" })
      .expect(200);

    expect(mockTo).not.toHaveBeenCalled();
    expect(mockRoomEmit).not.toHaveBeenCalled();
    expect(mockGlobalEmit).not.toHaveBeenCalled();
  });

  it("saveMessage carrega owner com atributos restritos", async () => {
    (CreateMessageService as jest.Mock).mockResolvedValue({ id: 1 });
    (Chat.findByPk as jest.Mock).mockResolvedValue({
      id: 10,
      owner: publicUser,
      users: [{ userId: 7 }]
    });

    await request(app)
      .post("/chats/10/messages")
      .send({ message: "oi" })
      .expect(200);

    const options = (Chat.findByPk as jest.Mock).mock.calls[0][1];
    const owner = options.include.find(i => i.as === "owner");
    expect(owner.attributes).toEqual(["id", "name", "profilePicUrl"]);
    expect(mockTo).toHaveBeenCalledWith(["user-7"]);
    expect(mockGlobalEmit).not.toHaveBeenCalled();
  });

  it("checkAsRead com lista de salas vazia não emite", async () => {
    (ChatUser.findOne as jest.Mock).mockResolvedValue({
      update: jest.fn().mockResolvedValue(undefined)
    });
    (Chat.findByPk as jest.Mock).mockResolvedValue({ id: 10, users: [] });

    await request(app).post("/chats/10/read").send({ userId: 7 }).expect(200);

    const options = (Chat.findByPk as jest.Mock).mock.calls[0][1];
    const owner = options.include.find(i => i.as === "owner");
    expect(owner.attributes).toEqual(["id", "name", "profilePicUrl"]);
    expect(mockTo).not.toHaveBeenCalled();
    expect(mockGlobalEmit).not.toHaveBeenCalled();
  });

  it("checkAsRead de chat de outra empresa é recusado", async () => {
    (ShowService as jest.Mock).mockResolvedValue({ id: 10, companyId: 4 });

    await request(app).post("/chats/10/read").send({ userId: 7 }).expect(403);

    expect(ChatUser.findOne).not.toHaveBeenCalled();
  });

  it("store com participante de outra empresa é recusado", async () => {
    (User.count as jest.Mock).mockResolvedValue(1);

    await request(app)
      .post("/chats")
      .send({ title: "t", users: [{ id: 8 }, { id: 99 }] })
      .expect(400);

    const where = (User.count as jest.Mock).mock.calls[0][0].where;
    expect(where.companyId).toBe(3);
    expect(CreateService).not.toHaveBeenCalled();
    expect(mockTo).not.toHaveBeenCalled();
  });

  it("store com id de participante inválido é recusado", async () => {
    await request(app)
      .post("/chats")
      .send({ title: "t", users: [{ id: "x" }] })
      .expect(400);

    expect(User.count).not.toHaveBeenCalled();
    expect(CreateService).not.toHaveBeenCalled();
  });

  it("update com participante de outra empresa é recusado", async () => {
    (User.count as jest.Mock).mockResolvedValue(0);

    await request(app)
      .put("/chats/10")
      .send({ title: "t", users: [{ id: 99 }] })
      .expect(400);

    expect(UpdateService).not.toHaveBeenCalled();
    expect(mockTo).not.toHaveBeenCalled();
  });

  it("update com participantes da mesma empresa segue normalmente", async () => {
    (User.count as jest.Mock).mockResolvedValue(1);
    (UpdateService as jest.Mock).mockResolvedValue({
      id: 10,
      users: [{ userId: 7 }, { userId: 8 }]
    });

    await request(app)
      .put("/chats/10")
      .send({ title: "t", users: [{ id: 8 }] })
      .expect(200);

    expect(UpdateService).toHaveBeenCalled();
  });

  it("checkAsRead usa o usuário autenticado e ignora userId do body", async () => {
    (ChatUser.findOne as jest.Mock).mockResolvedValue({
      update: jest.fn().mockResolvedValue(undefined)
    });
    (Chat.findByPk as jest.Mock).mockResolvedValue({ id: 10, users: [] });

    await request(app).post("/chats/10/read").send({ userId: 99 }).expect(200);

    expect(ChatUser.findOne).toHaveBeenCalledWith({
      where: { chatId: "10", userId: 7 }
    });
  });

  it("checkAsRead sem participação retorna 403", async () => {
    (ChatUser.findOne as jest.Mock).mockResolvedValue(null);

    await request(app).post("/chats/10/read").send({}).expect(403);

    expect(Chat.findByPk).not.toHaveBeenCalled();
    expect(mockTo).not.toHaveBeenCalled();
  });

  it("payload emitido não inclui campos internos do usuário", async () => {
    (UpdateService as jest.Mock).mockResolvedValue({
      id: 10,
      users: [{ userId: 7, user: publicUser }],
      owner: publicUser
    });

    await request(app).put("/chats/10").send({ title: "t" }).expect(200);

    const emitted = allEmitted();
    expect(emitted.length).toBeGreaterThan(0);
    emitted.forEach(payload => {
      expect(payload).not.toContain("passwordHash");
      expect(payload).not.toContain("tokenVersion");
      expect(payload).not.toContain("email");
    });
  });
});

describe("API externa de chats", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getIO as jest.Mock).mockImplementation(() => ({
      to: mockTo,
      emit: mockGlobalEmit
    }));
  });

  it("store emite para a sala de cada participante", async () => {
    (User.count as jest.Mock).mockResolvedValue(1);
    (CreateService as jest.Mock).mockResolvedValue({
      id: 10,
      users: [{ userId: 7 }, { userId: 8 }]
    });
    const app = express();
    app.use(express.json());
    app.use((req, _res, next) => {
      req.apiKey = { userId: 7, companyId: 3, effectiveRole: "user" } as never;
      next();
    });
    app.post("/chats", (req, res, next) => {
      externalStore(req, res).catch(next);
    });

    await request(app)
      .post("/chats")
      .send({ title: "t", users: [8] })
      .expect(201);

    expect(mockTo).toHaveBeenCalledWith("user-7");
    expect(mockTo).toHaveBeenCalledWith("user-8");
    expect(mockRoomEmit).toHaveBeenCalledWith(
      "company-3-chat-user-8",
      expect.objectContaining({ action: "create" })
    );
    expect(mockGlobalEmit).not.toHaveBeenCalled();
  });
});

describe("UpdateService atributos do usuário", () => {
  const RealUpdateService = jest.requireActual(
    "../../services/ChatService/UpdateService"
  ).default;

  it("não inclui campos internos do usuário ao recarregar o chat", async () => {
    const reload = jest.fn().mockResolvedValue(undefined);
    const record = {
      id: 10,
      ownerId: 7,
      update: jest.fn().mockResolvedValue(undefined),
      reload
    };
    (Chat.findByPk as jest.Mock).mockResolvedValue(record);

    await RealUpdateService({ id: 10, title: "t" });

    const { include } = reload.mock.calls[0][0];
    const owner = include.find(i => i.as === "owner");
    const users = include.find(i => i.as === "users");
    const userInclude = users.include.find(i => i.as === "user");

    expect(owner.model).toBe(User);
    expect(owner.attributes).toEqual(["id", "name", "profilePicUrl"]);
    expect(userInclude.attributes).toEqual(["id", "name", "profilePicUrl"]);
    [owner.attributes, userInclude.attributes].forEach(attributes => {
      expect(attributes).not.toContain("passwordHash");
      expect(attributes).not.toContain("tokenVersion");
      expect(attributes).not.toContain("email");
    });
  });
});

describe("ChatController com socket.io real", () => {
  let httpServer: HttpServer;
  let ioServer: IOServer;
  let clientA: ClientSocket;
  let clientB: ClientSocket;

  const connect = (
    port: number,
    companyId: number,
    userId: number
  ): Promise<ClientSocket> =>
    new Promise((resolve, reject) => {
      const client = ioClient(`http://127.0.0.1:${port}`, {
        query: { companyId: String(companyId), userId: String(userId) },
        transports: ["websocket"],
        forceNew: true
      });
      client.once("joined", () => resolve(client));
      client.once("connect_error", reject);
    });

  beforeAll(async () => {
    httpServer = createServer();
    ioServer = new IOServer(httpServer);
    ioServer.on("connection", socket => {
      const { companyId, userId } = socket.handshake.query;
      socket.join(`company-${companyId}-mainchannel`);
      socket.join(`user-${userId}`);
      socket.emit("joined");
    });
    await new Promise<void>(resolve => {
      httpServer.listen(0, "127.0.0.1", () => resolve());
    });
    const { port } = httpServer.address() as AddressInfo;
    clientA = await connect(port, 1, 7);
    clientB = await connect(port, 2, 9);
  });

  afterAll(async () => {
    clientA?.disconnect();
    clientB?.disconnect();
    await new Promise<void>(resolve => {
      ioServer.close(() => resolve());
    });
  });

  beforeEach(() => {
    jest.clearAllMocks();
    (getIO as jest.Mock).mockReturnValue(ioServer);
    (ShowService as jest.Mock).mockResolvedValue({ id: 10, companyId: 1 });
    (ChatUser.count as jest.Mock).mockResolvedValue(1);
  });

  const collect = () => {
    const receivedA: { event: string; payload: unknown }[] = [];
    const receivedB: { event: string; payload: unknown }[] = [];
    clientA.removeAllListeners();
    clientB.removeAllListeners();
    clientA.offAny();
    clientB.offAny();
    clientA.onAny((event, payload) => receivedA.push({ event, payload }));
    clientB.onAny((event, payload) => receivedB.push({ event, payload }));
    return { receivedA, receivedB };
  };

  const settle = () =>
    new Promise(resolve => {
      setTimeout(resolve, 100);
    });

  it("evento de update da empresa 1 chega somente ao participante da empresa 1", async () => {
    (UpdateService as jest.Mock).mockResolvedValue({
      id: 10,
      users: [{ userId: 7, user: publicUser }],
      owner: publicUser
    });
    const { receivedA, receivedB } = collect();
    const arrived = new Promise<void>(resolve => {
      clientA.once("company-1-chat-user-7", () => resolve());
    });

    await request(buildApp(1))
      .put("/chats/10")
      .send({ title: "t" })
      .expect(200);

    await arrived;
    await settle();

    expect(receivedA).toHaveLength(1);
    expect(receivedA[0].event).toBe("company-1-chat-user-7");
    const serialized = JSON.stringify(receivedA[0].payload);
    expect(serialized).not.toContain("passwordHash");
    expect(serialized).not.toContain("tokenVersion");
    expect(receivedB).toEqual([]);
  });

  it("evento de remoção da empresa 1 não chega à empresa 2", async () => {
    const { receivedA, receivedB } = collect();
    const arrived = new Promise<void>(resolve => {
      clientA.once("company-1-chat", () => resolve());
    });

    await request(buildApp(1)).delete("/chats/10").expect(200);

    await arrived;
    await settle();

    expect(receivedA).toEqual([
      { event: "company-1-chat", payload: { action: "delete", id: "10" } }
    ]);
    expect(receivedB).toEqual([]);
  });

  it("lista vazia de salas não emite para ninguém", async () => {
    (CreateMessageService as jest.Mock).mockResolvedValue({ id: 1 });
    (Chat.findByPk as jest.Mock).mockResolvedValue({
      id: 10,
      owner: internalUser,
      users: []
    });
    const { receivedA, receivedB } = collect();

    await request(buildApp(1))
      .post("/chats/10/messages")
      .send({ message: "oi" })
      .expect(200);

    await settle();

    expect(receivedA).toEqual([]);
    expect(receivedB).toEqual([]);
  });
});
