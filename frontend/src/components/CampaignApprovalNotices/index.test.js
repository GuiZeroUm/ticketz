import React from "react";
import { act, render, waitFor } from "@testing-library/react";
import { toast } from "react-toastify";

import CampaignApprovalNotices, { readSeen } from ".";
import api from "../../services/api";
import { AuthContext } from "../../context/Auth/AuthContext";
import { SocketContext } from "../../context/Socket/SocketContext";

jest.mock("../../translate/i18n", () => ({
  i18n: { t: key => key, exists: () => true }
}));
jest.mock("../../services/api", () => ({ get: jest.fn() }));
jest.mock("../../services/config", () => ({ getBackendURL: () => "" }));
jest.mock("../../services/pushNotifications", () => ({
  showLocalNotification: jest.fn()
}));
jest.mock("react-toastify", () => ({
  toast: { success: jest.fn(), warning: jest.fn(), error: jest.fn() }
}));
jest.mock("react-router-dom", () => ({
  useHistory: () => ({ push: jest.fn() })
}));
jest.mock("../../context/Auth/AuthContext", () => {
  const { createContext } = require("react");
  return { AuthContext: createContext({}) };
});
jest.mock("../../context/Socket/SocketContext", () => {
  const { createContext } = require("react");
  return { SocketContext: createContext({}) };
});

const notice = {
  id: 5,
  name: "Natal",
  outcome: "APPROVED",
  scheduledAt: "2026-12-24T13:00:00Z",
  requestedBy: 1,
  resolvedAt: "2026-12-23T22:00:00Z"
};

const mount = async (user, stored = []) => {
  let handler;
  const manager = {
    GetSocket: () => ({
      on: (_event, fn) => {
        handler = fn;
      },
      disconnect: jest.fn()
    })
  };
  api.get.mockResolvedValue({ data: stored });
  render(
    <AuthContext.Provider value={{ user }}>
      <SocketContext.Provider value={manager}>
        <CampaignApprovalNotices />
      </SocketContext.Provider>
    </AuthContext.Provider>
  );
  await waitFor(() => expect(api.get).toHaveBeenCalled());
  await act(async () => {});
  return data => act(() => handler(data));
};

beforeEach(() => {
  jest.clearAllMocks();
  localStorage.clear();
});

it("avisa ao entrar o que foi decidido fora do sistema, uma vez so", async () => {
  const user = { id: 1, companyId: 9, profile: "user" };
  await mount(user, [notice]);
  expect(toast.success).toHaveBeenCalledTimes(1);
  toast.success.mock.calls[0][1].onClose();
  expect(readSeen(1)).toHaveLength(1);

  await mount(user, [notice]);
  expect(toast.success).toHaveBeenCalledTimes(1);
});

it("avisa na hora quem pediu e os administradores, e mais ninguem", async () => {
  const rejected = { ...notice, outcome: "REJECTED", reason: "SCAM" };
  const emitOther = await mount({ id: 2, companyId: 9, profile: "user" });
  emitOther({ action: "approval", notice: rejected });
  expect(toast.error).not.toHaveBeenCalled();

  const emitAdmin = await mount({ id: 3, companyId: 9, profile: "admin" });
  emitAdmin({ action: "approval", notice: rejected });
  expect(toast.error).toHaveBeenCalledTimes(1);
});
