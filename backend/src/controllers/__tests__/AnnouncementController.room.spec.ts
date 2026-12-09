import { Request, Response } from "express";
import { store, update, remove } from "../AnnouncementController";
import CreateService from "../../services/AnnouncementService/CreateService";
import UpdateService from "../../services/AnnouncementService/UpdateService";
import DeleteService from "../../services/AnnouncementService/DeleteService";
import Announcement from "../../models/Announcement";

jest.mock("../../services/AnnouncementService/CreateService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/AnnouncementService/UpdateService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/AnnouncementService/DeleteService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/AnnouncementService/ListService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/AnnouncementService/ListForUserService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/AnnouncementService/ShowService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/AnnouncementService/FindService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../models/Announcement", () => ({
  __esModule: true,
  default: { findByPk: jest.fn() }
}));

const mockRoomEmit = jest.fn();
const mockTo = jest.fn(() => ({ emit: mockRoomEmit }));
const mockGlobalEmit = jest.fn();

jest.mock("../../libs/socket", () => ({
  getIO: jest.fn(() => ({ to: mockTo, emit: mockGlobalEmit }))
}));

// Registro com campos além dos usados pela tela.
const announcement = (
  id: number,
  companyId: number | null,
  isGlobal = false
) => ({
  id,
  companyId,
  isGlobal,
  title: "Aviso",
  text: "Texto do aviso",
  priority: 1,
  status: true,
  mediaPath: "arquivo.png",
  mediaName: "arquivo.png",
  audienceMode: "ALL",
  profiles: []
});

const request = (companyId: number, isSuper = false, body = {}) =>
  ({
    params: { id: "3" },
    body: { title: "Aviso", ...body },
    user: { id: "1", companyId, profile: "admin", isSuper }
  }) as unknown as Request;

const response = () => {
  const res = { status: jest.fn(), json: jest.fn() };
  res.status.mockReturnValue(res);
  res.json.mockReturnValue(res);
  return res as unknown as Response;
};

describe("AnnouncementController: escopo do evento company-announcement", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (CreateService as jest.Mock).mockImplementation(async data =>
      announcement(3, data.companyId, data.isGlobal)
    );
    (UpdateService as jest.Mock).mockImplementation(async data =>
      announcement(3, data.companyId, data.isGlobal)
    );
    (DeleteService as jest.Mock).mockResolvedValue(undefined);
  });

  it("aviso da empresa 1 vai só para a sala da empresa 1", async () => {
    await store(request(1), response());
    await store(request(2), response());

    expect(mockTo.mock.calls).toEqual([
      ["company-1-mainchannel"],
      ["company-2-mainchannel"]
    ]);
    expect(mockRoomEmit.mock.calls).toEqual([
      ["company-announcement", { action: "create", id: "3" }],
      ["company-announcement", { action: "create", id: "3" }]
    ]);
    expect(mockGlobalEmit).not.toHaveBeenCalled();
  });

  it("aviso global de super usuário é enviado a todos só com ação e id", async () => {
    await store(request(1, true, { isGlobal: true }), response());

    expect(mockTo).not.toHaveBeenCalled();
    expect(mockGlobalEmit).toHaveBeenCalledTimes(1);
    const [event, body] = mockGlobalEmit.mock.calls[0];
    expect(event).toBe("company-announcement");
    expect(Object.keys(body).sort()).toEqual(["action", "id"]);
    expect(body).toEqual({ action: "create", id: "3" });
  });

  it("admin comum não consegue tornar o aviso global", async () => {
    await store(request(2, false, { isGlobal: true }), response());

    expect(mockGlobalEmit).not.toHaveBeenCalled();
    expect(mockTo).toHaveBeenCalledWith("company-2-mainchannel");
  });

  it("update e remove mantêm a sala da empresa dona do aviso", async () => {
    (Announcement.findByPk as jest.Mock).mockResolvedValue(announcement(3, 2));

    await update(request(2), response());
    await remove(request(2), response());

    expect(mockTo.mock.calls).toEqual([
      ["company-2-mainchannel"],
      ["company-2-mainchannel"]
    ]);
    expect(mockRoomEmit.mock.calls).toEqual([
      ["company-announcement", { action: "update", id: "3" }],
      ["company-announcement", { action: "delete", id: "3" }]
    ]);
    expect(mockGlobalEmit).not.toHaveBeenCalled();
  });

  it("aviso sem empresa válida e não global não emite nada", async () => {
    (Announcement.findByPk as jest.Mock).mockResolvedValue(
      announcement(3, null)
    );

    await remove(request(1, true), response());

    expect(mockTo).not.toHaveBeenCalled();
    expect(mockRoomEmit).not.toHaveBeenCalled();
    expect(mockGlobalEmit).not.toHaveBeenCalled();
  });
});
