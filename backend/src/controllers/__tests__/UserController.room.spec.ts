import express, { Request, Response } from "express";
import request from "supertest";
import { createServer, Server as HttpServer } from "http";
import { AddressInfo } from "net";
import { Server as IOServer } from "socket.io";
import { io as ioClient, Socket as ClientSocket } from "socket.io-client";
import * as UserController from "../UserController";
import * as ExternalUsersController from "../ExternalApiV1/UsersController";
import CreateUserService from "../../services/UserServices/CreateUserService";
import UpdateUserService from "../../services/UserServices/UpdateUserService";
import DeleteUserService from "../../services/UserServices/DeleteUserService";
import User from "../../models/User";
import { getIO } from "../../libs/socket";

jest.mock("../../services/UserServices/CreateUserService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/UserServices/UpdateUserService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/UserServices/DeleteUserService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/UserServices/ShowUserService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/UserServices/ListUsersService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/UserServices/SimpleListService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../models/User", () => ({
  __esModule: true,
  default: { findByPk: jest.fn(), findOne: jest.fn() }
}));
jest.mock("../../models/Contact", () => ({ __esModule: true, default: {} }));
jest.mock("../../models/Queue", () => ({
  __esModule: true,
  default: { count: jest.fn() }
}));
jest.mock("../../helpers/platformSuper", () => ({
  isPlatformSuper: jest.fn(() => false)
}));
jest.mock("../../libs/socket", () => ({ getIO: jest.fn() }));

const company = {
  id: 1,
  name: "Empresa A",
  slug: "empresa-a",
  extraField: "x",
  dueDate: "2030-01-01"
};

const serviceUser = {
  id: 9,
  name: "Usuária",
  email: "usuaria@example.com",
  profile: "user",
  profilePicUrl: null,
  super: false,
  companyId: 1,
  visibleScreens: null,
  groupAccessIds: null,
  canUseBillingConsole: false,
  company,
  queues: [{ id: 3, name: "Fila", color: "#fff", greetingMessage: "oi" }]
};

const expectedUser = {
  id: 9,
  name: "Usuária",
  email: "usuaria@example.com",
  profile: "user",
  profilePicUrl: null,
  super: false,
  companyId: 1,
  visibleScreens: null,
  groupAccessIds: null,
  queues: [{ id: 3, name: "Fila", color: "#fff" }]
};

type Handler = (req: Request, res: Response) => Promise<unknown>;

const appFor = (companyId: number) => {
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => {
    req.user = { id: "2", companyId, profile: "admin", isSuper: false };
    next();
  });
  const wrap = (handler: Handler) => (req, res, next) => {
    handler(req, res).catch(next);
  };
  app.post("/users", wrap(UserController.store));
  app.put("/users/:userId", wrap(UserController.update));
  app.delete("/users/:userId", wrap(UserController.remove));
  app.put("/api/v1/users/:id", wrap(ExternalUsersController.update));
  app.use((error, _req, res, _next) => {
    res.status(error.statusCode || 500).json({ error: error.message });
  });
  return app;
};

describe("eventos company-X-user", () => {
  let httpServer: HttpServer;
  let ioServer: IOServer;
  let clientA: ClientSocket;
  let clientB: ClientSocket;
  const receivedA: { event: string; payload: unknown }[] = [];
  const receivedB: { event: string; payload: unknown }[] = [];

  const connect = (port: number, companyId: number): Promise<ClientSocket> =>
    new Promise((resolve, reject) => {
      const client = ioClient(`http://127.0.0.1:${port}`, {
        query: { companyId: String(companyId) },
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
      const { companyId } = socket.handshake.query;
      socket.join(`company-${companyId}-mainchannel`);
      socket.emit("joined");
    });
    await new Promise<void>(resolve => {
      httpServer.listen(0, "127.0.0.1", () => resolve());
    });
    const { port } = httpServer.address() as AddressInfo;
    clientA = await connect(port, 1);
    clientB = await connect(port, 2);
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
    receivedA.length = 0;
    receivedB.length = 0;
    (getIO as jest.Mock).mockReturnValue(ioServer);
    (CreateUserService as jest.Mock).mockResolvedValue(serviceUser);
    (UpdateUserService as jest.Mock).mockResolvedValue(serviceUser);
    (DeleteUserService as jest.Mock).mockResolvedValue(undefined);
    (User.findByPk as jest.Mock).mockResolvedValue({ id: 2, companyId: 1 });
  });

  it("evento de usuário restringe o payload ao allowlist no create", async () => {
    await request(appFor(1))
      .post("/users")
      .send({ name: "Usuária", email: "u@example.com", profile: "user" })
      .expect(200);
    await settle();

    expect(receivedA).toEqual([
      {
        event: "company-1-user",
        payload: { action: "create", user: expectedUser }
      }
    ]);
    const eventUser = (receivedA[0].payload as { user: object }).user;
    expect(Object.keys(eventUser).sort()).toEqual(
      Object.keys(expectedUser).sort()
    );
    expect(eventUser).not.toHaveProperty("company");
    expect(receivedB).toEqual([]);
  });

  it("evento de usuário restringe o payload ao allowlist no update", async () => {
    await request(appFor(1)).put("/users/9").send({ name: "x" }).expect(200);
    await settle();

    expect(receivedA).toEqual([
      {
        event: "company-1-user",
        payload: { action: "update", user: expectedUser }
      }
    ]);
    expect(receivedB).toEqual([]);
  });

  it("delete chega só à empresa do usuário", async () => {
    await request(appFor(1)).delete("/users/9").expect(200);
    await settle();

    expect(receivedA).toEqual([
      {
        event: "company-1-user",
        payload: { action: "delete", userId: "9" }
      }
    ]);
    expect(receivedB).toEqual([]);
  });

  it("api externa emite update só para a empresa do usuário", async () => {
    const target = {
      id: 9,
      name: "Usuária",
      email: "usuaria@example.com",
      profile: "user",
      companyId: 1,
      profilePicUrl: null,
      super: false,
      queues: []
    };
    (User.findOne as jest.Mock).mockResolvedValue(target);
    (User.findByPk as jest.Mock).mockResolvedValue(target);

    const app = express();
    app.use(express.json());
    app.use((req, _res, next) => {
      (req as unknown as { apiKey: unknown }).apiKey = {
        companyId: 1,
        userId: 2,
        effectiveRole: "admin"
      };
      req.user = { id: "2", companyId: 1, profile: "admin", isSuper: false };
      next();
    });
    app.put("/api/v1/users/:id", (req, res, next) => {
      ExternalUsersController.update(req, res).catch(next);
    });
    app.use((error, _req, res, _next) => {
      res.status(error.statusCode || 500).json({ error: error.message });
    });

    await request(app)
      .put("/api/v1/users/9")
      .send({ name: "Nova" })
      .expect(200);
    await settle();

    expect(receivedB).toEqual([]);
    expect(receivedA.map(item => item.event)).toEqual(["company-1-user"]);
    expect(JSON.stringify(receivedA)).not.toMatch(/platformBilling/);
  });
});
