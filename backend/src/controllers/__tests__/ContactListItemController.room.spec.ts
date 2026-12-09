import express from "express";
import request from "supertest";
import { createServer, Server as HttpServer } from "http";
import { AddressInfo } from "net";
import { Server as IOServer } from "socket.io";
import { io as ioClient, Socket as ClientSocket } from "socket.io-client";
import { store, update, remove } from "../ContactListItemController";
import CreateService from "../../services/ContactListItemService/CreateService";
import UpdateService from "../../services/ContactListItemService/UpdateService";
import DeleteService from "../../services/ContactListItemService/DeleteService";
import { getIO } from "../../libs/socket";

jest.mock("../../services/ContactListItemService/CreateService", () => ({
  __esModule: true,
  default: jest.fn()
}));

jest.mock("../../services/ContactListItemService/UpdateService", () => ({
  __esModule: true,
  default: jest.fn()
}));

jest.mock("../../services/ContactListItemService/DeleteService", () => ({
  __esModule: true,
  default: jest.fn()
}));

const mockRoomEmit = jest.fn();
const mockTo = jest.fn(() => ({ emit: mockRoomEmit }));
const mockGlobalEmit = jest.fn();

jest.mock("../../libs/socket", () => ({
  getIO: jest.fn(() => ({ to: mockTo, emit: mockGlobalEmit }))
}));

const app = express();
app.use(express.json());
app.use((req, _res, next) => {
  req.user = { id: "7", companyId: 3, profile: "user", isSuper: false };
  next();
});
app.post("/contact-list-items", (req, res, next) => {
  store(req, res).catch(next);
});
app.put("/contact-list-items/:id", (req, res, next) => {
  update(req, res).catch(next);
});
app.delete("/contact-list-items/:id", (req, res, next) => {
  remove(req, res).catch(next);
});
app.use((error, _req, res, _next) => {
  res.status(error.statusCode || 500).json({ error: error.message });
});

describe("ContactListItemController socket room", () => {
  const record = { id: 21, name: "Item", number: "5500000000000" };

  beforeEach(() => {
    jest.clearAllMocks();
    (CreateService as jest.Mock).mockResolvedValue(record);
    (UpdateService as jest.Mock).mockResolvedValue(record);
    (DeleteService as jest.Mock).mockResolvedValue(undefined);
  });

  it("store emite para a sala da empresa", async () => {
    await request(app)
      .post("/contact-list-items")
      .send({ name: "Item", number: "5500000000000", contactListId: 1 })
      .expect(200);

    expect(mockTo).toHaveBeenCalledTimes(1);
    expect(mockTo).toHaveBeenCalledWith("company-3-mainchannel");
    expect(mockRoomEmit).toHaveBeenCalledWith("company-3-ContactListItem", {
      action: "create",
      record
    });
    expect(mockGlobalEmit).not.toHaveBeenCalled();
  });

  it("update emite para a sala da empresa", async () => {
    await request(app)
      .put("/contact-list-items/21")
      .send({ name: "Item", number: "5500000000000", contactListId: 1 })
      .expect(200);

    expect(mockTo).toHaveBeenCalledTimes(1);
    expect(mockTo).toHaveBeenCalledWith("company-3-mainchannel");
    expect(mockRoomEmit).toHaveBeenCalledWith("company-3-ContactListItem", {
      action: "update",
      record
    });
    expect(mockGlobalEmit).not.toHaveBeenCalled();
  });

  it("remove emite para a sala da empresa", async () => {
    await request(app).delete("/contact-list-items/21").expect(200);

    expect(mockTo).toHaveBeenCalledTimes(1);
    expect(mockTo).toHaveBeenCalledWith("company-3-mainchannel");
    expect(mockRoomEmit).toHaveBeenCalledWith("company-3-ContactListItem", {
      action: "delete",
      id: "21"
    });
    expect(mockGlobalEmit).not.toHaveBeenCalled();
  });
});

describe("ContactListItemController com socket.io real", () => {
  let httpServer: HttpServer;
  let ioServer: IOServer;
  let clientA: ClientSocket;
  let clientB: ClientSocket;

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
  });

  afterAll(async () => {
    clientA?.disconnect();
    clientB?.disconnect();
    await new Promise<void>(resolve => {
      ioServer.close(() => resolve());
    });
  });

  it("evento da empresa 1 chega somente ao cliente da empresa 1", async () => {
    (getIO as jest.Mock).mockReturnValue(ioServer);
    (CreateService as jest.Mock).mockResolvedValue({ id: 5, name: "Item" });

    const receivedA: unknown[] = [];
    const receivedB: unknown[] = [];
    clientA.onAny((event, payload) => receivedA.push({ event, payload }));
    clientB.onAny((event, payload) => receivedB.push({ event, payload }));

    const appCompany1 = express();
    appCompany1.use(express.json());
    appCompany1.use((req, _res, next) => {
      req.user = { id: "1", companyId: 1, profile: "user", isSuper: false };
      next();
    });
    appCompany1.post("/contact-list-items", (req, res, next) => {
      store(req, res).catch(next);
    });

    const arrived = new Promise<void>(resolve => {
      clientA.once("company-1-ContactListItem", () => resolve());
    });

    await request(appCompany1)
      .post("/contact-list-items")
      .send({ name: "Item", number: "5500000000000", contactListId: 1 })
      .expect(200);

    await arrived;
    // dá tempo para qualquer entrega indevida ao outro cliente
    await new Promise(resolve => {
      setTimeout(resolve, 100);
    });

    expect(receivedA).toEqual([
      {
        event: "company-1-ContactListItem",
        payload: { action: "create", record: { id: 5, name: "Item" } }
      }
    ]);
    expect(receivedB).toEqual([]);
  });
});
