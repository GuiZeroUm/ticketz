import { getIO } from "../../libs/socket";
import { emitToCompany, normalizeCompanyId } from "../emitToCompany";

const mockRoomEmit = jest.fn();
const mockTo = jest.fn(() => ({ emit: mockRoomEmit }));
const mockGlobalEmit = jest.fn();

jest.mock("../../libs/socket", () => ({
  getIO: jest.fn(() => ({ to: mockTo, emit: mockGlobalEmit }))
}));

describe("emitToCompany", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("evento da empresa 1 vai só para a sala da empresa 1", () => {
    expect(
      emitToCompany(1, id => `company-${id}-queue`, { action: "delete" })
    ).toBe(true);
    expect(
      emitToCompany(2, id => `company-${id}-queue`, { action: "delete" })
    ).toBe(true);

    expect(mockTo.mock.calls).toEqual([
      ["company-1-mainchannel"],
      ["company-2-mainchannel"]
    ]);
    expect(mockRoomEmit.mock.calls).toEqual([
      ["company-1-queue", { action: "delete" }],
      ["company-2-queue", { action: "delete" }]
    ]);
    expect(mockGlobalEmit).not.toHaveBeenCalled();
  });

  it("usa a sala de admins quando pedido", () => {
    emitToCompany(3, id => `company-${id}-x`, {}, "admin");
    expect(mockTo).toHaveBeenCalledWith("company-3-admin");
  });

  it("aceita id numérico em texto", () => {
    emitToCompany("4", id => `company-${id}-x`, {});
    expect(mockTo).toHaveBeenCalledWith("company-4-mainchannel");
    expect(mockRoomEmit).toHaveBeenCalledWith("company-4-x", {});
  });

  it.each([undefined, null, Number.NaN, 0, -1, 1.5, "", "1a", [], {}])(
    "companyId inválido (%p) não emite nada",
    companyId => {
      expect(emitToCompany(companyId, id => `company-${id}-x`, {})).toBe(false);
      expect(getIO).not.toHaveBeenCalled();
      expect(mockTo).not.toHaveBeenCalled();
      expect(mockRoomEmit).not.toHaveBeenCalled();
      expect(mockGlobalEmit).not.toHaveBeenCalled();
    }
  );

  it("normalizeCompanyId devolve apenas inteiros positivos", () => {
    expect(normalizeCompanyId(7)).toBe(7);
    expect(normalizeCompanyId("7")).toBe(7);
    expect(normalizeCompanyId(Number.NaN)).toBeNull();
    expect(normalizeCompanyId(undefined)).toBeNull();
  });
});
