import fs from "fs";
import path from "path";
import {
  emitWhatsappSession,
  serializeWhatsappSession
} from "../emitWhatsappSession";

const mockRoomEmit = jest.fn();
const mockTo = jest.fn(() => ({ emit: mockRoomEmit }));
const mockGlobalEmit = jest.fn();

jest.mock("../../libs/socket", () => ({
  getIO: jest.fn(() => ({ to: mockTo, emit: mockGlobalEmit }))
}));

const SESSION_KEYS = ["id", "qrcode", "retries", "status", "updatedAt"];

// Registro com campos além dos usados pela tela.
const connection = (id: number, companyId: number) => ({
  id,
  companyId,
  name: `Conexão ${id}`,
  status: "qrcode",
  qrcode: `2@codigo-${id}`,
  retries: 1,
  updatedAt: "2026-12-09T10:00:00.000Z",
  session: "conteudo-interno",
  greetingMessage: "Olá",
  isDefault: true
});

describe("emitWhatsappSession", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("serializa apenas os campos usados pela tela", () => {
    const payload = serializeWhatsappSession(connection(5, 1));
    expect(Object.keys(payload).sort()).toEqual(SESSION_KEYS);
  });

  it("evento da empresa 1 vai só para os admins da empresa 1", () => {
    emitWhatsappSession(connection(5, 1));
    emitWhatsappSession(connection(6, 2));

    expect(mockTo.mock.calls).toEqual([
      ["company-1-admin"],
      ["company-2-admin"]
    ]);
    expect(mockRoomEmit).toHaveBeenCalledTimes(2);

    const [event1, body1] = mockRoomEmit.mock.calls[0];
    expect(event1).toBe("company-1-whatsappSession");
    expect(Object.keys(body1).sort()).toEqual(["action", "session"]);
    expect(body1.action).toBe("update");
    expect(Object.keys(body1.session).sort()).toEqual(SESSION_KEYS);
    expect(body1.session.id).toBe(5);

    const [event2, body2] = mockRoomEmit.mock.calls[1];
    expect(event2).toBe("company-2-whatsappSession");
    expect(body2.session.id).toBe(6);

    expect(mockGlobalEmit).not.toHaveBeenCalled();
  });

  it("companyId explícito tem precedência sobre o do registro", () => {
    emitWhatsappSession(connection(5, 1), 2);
    expect(mockTo).toHaveBeenCalledWith("company-2-admin");
    expect(mockRoomEmit).toHaveBeenCalledWith(
      "company-2-whatsappSession",
      expect.anything()
    );
  });

  it.each([undefined, Number.NaN])(
    "companyId inválido (%p) não emite nada",
    companyId => {
      const record = { ...connection(5, 1), companyId };
      expect(emitWhatsappSession(record)).toBe(false);
      expect(mockTo).not.toHaveBeenCalled();
      expect(mockRoomEmit).not.toHaveBeenCalled();
      expect(mockGlobalEmit).not.toHaveBeenCalled();
    }
  );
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
