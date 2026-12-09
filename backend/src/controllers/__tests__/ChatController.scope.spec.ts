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
import CreateMessageService from "../../services/ChatService/CreateMessageService";
import Chat from "../../models/Chat";
import ChatUser from "../../models/ChatUser";
import User from "../../models/User";
import { getIO } from "../../libs/socket";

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
jest.mock("../../services/ChatService/FindOrCreateDirectChatService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/ChatService/ListChatContactsService", () => ({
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
    findAll: jest.fn(),
    destroy: jest.fn(),
    bulkCreate: jest.fn()
  }
}));
jest.mock("../../models/User", () => ({
  __esModule: true,
  default: { modelName: "User", count: jest.fn() }
}));
jest.mock("../../libs/socket", () => ({ getIO: jest.fn() }));

const PUBLIC_USER_KEYS = ["id", "name", "profilePicUrl"];
const publicUser = { id: 7, name: "Ana", profilePicUrl: "" };

const buildApp = (companyId: number, userId = "7") => {
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => {
    req.user = { id: userId, companyId, profile: "user", isSuper: false };
    next();
  });
  const wrap = handler => (req, res, next) => {
    handler(req, res).catch(next);
  };
  app.post("/chats", wrap(store));
  app.put("/chats/:id", wrap(update));
  app.delete("/chats/:id", wrap(remove));
  app.post("/chats/:id/messages", wrap(saveMessage));
  app.post("/chats/:id/read", wrap(checkAsRead));
  app.use((error, _req, res, _next) => {
    res.status(error.statusCode || 500).json({ error: error.message });
  });
  return app;
};

describe("ChatController escopo por empresa", () => {
  let httpServer: HttpServer;
  let ioServer: IOServer;
  let clientA: ClientSocket;
  let clientB: ClientSocket;
  let receivedA: { event: string; payload: unknown }[] = [];
  let receivedB: { event: string; payload: unknown }[] = [];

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

  const settle = () =>
    new Promise(resolve => {
      setTimeout(resolve, 100);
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
    clientA.onAny((event, payload) => receivedA.push({ event, payload }));
    clientB.onAny((event, payload) => receivedB.push({ event, payload }));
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
    receivedA = [];
    receivedB = [];
    (getIO as jest.Mock).mockReturnValue(ioServer);
    (Chat.findByPk as jest.Mock).mockResolvedValue({
      id: 10,
      companyId: 1,
      ownerId: 7,
      owner: publicUser,
      users: [{ userId: 7 }]
    });
    (ChatUser.count as jest.Mock).mockResolvedValue(1);
    (ChatUser.findAll as jest.Mock).mockResolvedValue([{ userId: 7 }]);
    (User.count as jest.Mock).mockResolvedValue(1);
  });

  it("update chega somente ao participante da empresa do chat", async () => {
    (UpdateService as jest.Mock).mockResolvedValue({
      id: 10,
      users: [{ userId: 7, user: publicUser }],
      owner: publicUser
    });

    await request(buildApp(1))
      .put("/chats/10")
      .send({ title: "t" })
      .expect(200);
    await settle();

    expect(receivedA.map(item => item.event)).toEqual([
      "company-1-chat-user-7"
    ]);
    const { record } = receivedA[0].payload as {
      record: { owner: object; users: { user: object }[] };
    };
    expect(Object.keys(record.owner).sort()).toEqual(
      [...PUBLIC_USER_KEYS].sort()
    );
    expect(Object.keys(record.users[0].user).sort()).toEqual(
      [...PUBLIC_USER_KEYS].sort()
    );
    expect(receivedB).toEqual([]);
  });

  it("update de chat fora do escopo é recusado sem emitir", async () => {
    await request(buildApp(2, "9"))
      .put("/chats/10")
      .send({ title: "t" })
      .expect(404);
    await settle();

    expect(UpdateService).not.toHaveBeenCalled();
    expect(receivedA).toEqual([]);
    expect(receivedB).toEqual([]);
  });

  it("remoção da empresa 1 não chega à empresa 2", async () => {
    await request(buildApp(1)).delete("/chats/10").expect(200);
    await settle();

    expect(receivedA).toEqual([
      { event: "company-1-chat", payload: { action: "delete", id: 10 } }
    ]);
    expect(receivedB).toEqual([]);
  });

  it("remoção de chat fora do escopo é recusada", async () => {
    await request(buildApp(2, "9")).delete("/chats/10").expect(404);
    expect(DeleteService).not.toHaveBeenCalled();
  });

  it("mensagem em chat sem participantes não emite para ninguém", async () => {
    (CreateMessageService as jest.Mock).mockResolvedValue({ id: 1 });
    (Chat.findByPk as jest.Mock).mockResolvedValue({
      id: 10,
      companyId: 1,
      ownerId: 7,
      owner: publicUser,
      users: []
    });

    await request(buildApp(1))
      .post("/chats/10/messages")
      .send({ message: "oi" })
      .expect(200);
    await settle();

    expect(receivedA).toEqual([]);
    expect(receivedB).toEqual([]);
  });

  it("checkAsRead usa o usuário autenticado e ignora userId do body", async () => {
    const chatUser = { update: jest.fn().mockResolvedValue(undefined) };
    (ChatUser.findOne as jest.Mock).mockResolvedValue(chatUser);

    await request(buildApp(1))
      .post("/chats/10/read")
      .send({ userId: 9 })
      .expect(200);
    await settle();

    expect(ChatUser.findOne).toHaveBeenCalledWith({
      where: { chatId: 10, userId: 7 }
    });
    expect(receivedB).toEqual([]);
  });

  it("checkAsRead de chat fora do escopo é recusado", async () => {
    await request(buildApp(2, "9")).post("/chats/10/read").expect(404);
    expect(ChatUser.findOne).not.toHaveBeenCalled();
  });

  it("criação com participante fora do escopo retorna 400", async () => {
    (User.count as jest.Mock).mockResolvedValue(1);

    const res = await request(buildApp(1))
      .post("/chats")
      .send({ title: "t", users: [{ id: 7 }, { id: 9 }] })
      .expect(400);

    expect(res.body.error).toBe("ERR_INVALID_CHAT_USERS");
    expect(CreateService).not.toHaveBeenCalled();
  });
});

describe("UpdateService atributos do usuário", () => {
  const RealUpdateService = jest.requireActual(
    "../../services/ChatService/UpdateService"
  ).default;

  it("recarrega owner e participantes apenas com campos públicos", async () => {
    const reload = jest.fn().mockResolvedValue(undefined);
    (Chat.findByPk as jest.Mock).mockResolvedValue({
      id: 10,
      ownerId: 7,
      users: [],
      update: jest.fn().mockResolvedValue(undefined),
      reload
    });

    await RealUpdateService({ id: 10, title: "t" });

    const { include } = reload.mock.calls[0][0];
    const owner = include.find(i => i.as === "owner");
    const users = include.find(i => i.as === "users");
    const userInclude = users.include.find(i => i.as === "user");

    expect(owner.attributes).toEqual(PUBLIC_USER_KEYS);
    expect(userInclude.attributes).toEqual(PUBLIC_USER_KEYS);
  });
});
