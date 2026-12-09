import fs from "fs";
import path from "path";
import { createServer, Server as HttpServer } from "http";
import { AddressInfo } from "net";
import { Server as IOServer } from "socket.io";
import { io as ioClient, Socket as ClientSocket } from "socket.io-client";
import { getIO } from "../../libs/socket";
import {
  emitWhatsappSession,
  serializeWhatsappSession
} from "../emitWhatsappSession";

jest.mock("../../libs/socket", () => ({ getIO: jest.fn() }));

const SESSION_KEYS = ["id", "qrcode", "retries", "status", "updatedAt"];

const whatsappModel = {
  id: 5,
  companyId: 1,
  name: "Conexão",
  status: "qrcode",
  qrcode: "2@abc",
  retries: 1,
  updatedAt: "2026-12-09T10:00:00.000Z",
  session: "conteudo-da-sessao",
  token: "tk",
  metaAccessToken: "meta-tk",
  metaAppSecret: "meta-app"
};

describe("serializeWhatsappSession", () => {
  it("mantém apenas os campos usados pelo frontend", () => {
    const payload = serializeWhatsappSession(whatsappModel);
    expect(Object.keys(payload).sort()).toEqual(SESSION_KEYS);
    expect(payload).toEqual({
      id: 5,
      status: "qrcode",
      qrcode: "2@abc",
      retries: 1,
      updatedAt: "2026-12-09T10:00:00.000Z"
    });
  });
});

describe("emitWhatsappSession com socket.io real", () => {
  let httpServer: HttpServer;
  let ioServer: IOServer;
  const clients: ClientSocket[] = [];
  const received: Record<string, { event: string; payload: unknown }[]> = {};

  const connect = (
    port: number,
    name: string,
    rooms: string[]
  ): Promise<ClientSocket> =>
    new Promise((resolve, reject) => {
      const client = ioClient(`http://127.0.0.1:${port}`, {
        query: { rooms: rooms.join(",") },
        transports: ["websocket"],
        forceNew: true
      });
      received[name] = [];
      client.once("joined", () => {
        client.onAny((event, payload) =>
          received[name].push({ event, payload })
        );
        resolve(client);
      });
      client.once("connect_error", reject);
    });

  beforeAll(async () => {
    httpServer = createServer();
    ioServer = new IOServer(httpServer);
    ioServer.on("connection", socket => {
      String(socket.handshake.query.rooms)
        .split(",")
        .forEach(room => socket.join(room));
      socket.emit("joined");
    });
    await new Promise<void>(resolve => {
      httpServer.listen(0, "127.0.0.1", () => resolve());
    });
    const { port } = httpServer.address() as AddressInfo;
    clients.push(
      await connect(port, "adminA", [
        "company-1-mainchannel",
        "company-1-admin"
      ])
    );
    clients.push(await connect(port, "userA", ["company-1-mainchannel"]));
    clients.push(
      await connect(port, "adminB", [
        "company-2-mainchannel",
        "company-2-admin"
      ])
    );
  });

  afterAll(async () => {
    clients.forEach(client => client.disconnect());
    await new Promise<void>(resolve => {
      ioServer.close(() => resolve());
    });
  });

  it("evento chega somente ao admin da empresa da conexão", async () => {
    (getIO as jest.Mock).mockReturnValue(ioServer);

    emitWhatsappSession(whatsappModel);
    await new Promise(resolve => {
      setTimeout(resolve, 150);
    });

    expect(received.adminA).toHaveLength(1);
    expect(received.adminA[0].event).toBe("company-1-whatsappSession");
    const { action, session } = received.adminA[0].payload as {
      action: string;
      session: Record<string, unknown>;
    };
    expect(action).toBe("update");
    expect(Object.keys(session).sort()).toEqual(SESSION_KEYS);
    expect(received.userA).toEqual([]);
    expect(received.adminB).toEqual([]);
  });
});

describe("emissores de whatsappSession", () => {
  const files = [
    "libs/wbot.ts",
    "controllers/WhatsAppSessionController.ts",
    "services/MetaWhatsAppServices/ConnectMetaWhatsAppService.ts",
    "services/MetaWhatsAppServices/ConnectMetaWhatsAppManualService.ts"
  ];

  it.each(files)("%s usa emitWhatsappSession", file => {
    const source = fs.readFileSync(path.join(__dirname, "../..", file), "utf8");
    expect(source).toContain("emitWhatsappSession(");
    expect(source).not.toMatch(/whatsappSession["`]\s*,/);
  });
});
