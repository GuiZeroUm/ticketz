import { noticeText } from ".";

jest.mock("../../services/api", () => ({ get: jest.fn() }));
jest.mock("../../services/config", () => ({ getBackendURL: () => "" }));
jest.mock("../../services/pushNotifications", () => ({}));
jest.mock("../../context/Auth/AuthContext", () => ({ AuthContext: {} }));
jest.mock("../../context/Socket/SocketContext", () => ({ SocketContext: {} }));

it("mostra data e motivo sem codigo HTML", () => {
  const approved = noticeText({
    outcome: "APPROVED",
    scheduledAt: new Date(2026, 11, 24, 8, 0)
  });
  expect(approved).toContain("24/12/2026 08:00");

  const rejected = noticeText({
    outcome: "REJECTED",
    reason: 'Texto "x" / y'
  });
  expect(rejected).toContain('Texto "x" / y');
});
