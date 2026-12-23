import React from "react";
import "@testing-library/jest-dom";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor
} from "@testing-library/react";
import { toast } from "react-toastify";

import CampaignModal from ".";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { AuthContext } from "../../context/Auth/AuthContext";

jest.mock("../../translate/i18n", () => ({
  i18n: { t: key => key, exists: () => true }
}));
jest.mock("../../services/api", () => ({
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  delete: jest.fn()
}));
jest.mock("../../services/config", () => ({ getBackendURL: () => "http://b" }));
jest.mock("../../errors/toastError", () => jest.fn());
jest.mock("react-toastify", () => ({
  toast: { success: jest.fn(), info: jest.fn(), error: jest.fn() }
}));
jest.mock("../../context/Auth/AuthContext", () => {
  const { createContext } = require("react");
  return { AuthContext: createContext({}) };
});

const base = {
  id: 7,
  name: "Natal",
  message1: "Feliz Natal, {nome}! Abraços",
  status: "INATIVA",
  composed: true,
  optOutButton: true,
  sendWindowMinutes: 180,
  scheduledAt: "2099-12-24T13:00:00.000Z",
  whatsappId: 16,
  contactListId: 3,
  approvalStatus: null
};

const open = async campaign => {
  api.get.mockImplementation(url => {
    if (url === "/contact-lists/list")
      return Promise.resolve({ data: [{ id: 3, name: "Clientes" }] });
    if (url === "/whatsapp")
      return Promise.resolve({
        data: [{ id: 16, name: "AC NORTE", apiMode: "official" }]
      });
    if (url === "/campaigns/health")
      return Promise.resolve({
        data: {
          qualityRating: "GREEN",
          messagingLimit: 2000,
          usedLast24h: 0,
          recipients: 3029
        }
      });
    if (url === "/campaigns/templates") return Promise.resolve({ data: [] });
    return Promise.resolve({ data: { campaign } });
  });
  const onClose = jest.fn();
  render(
    <AuthContext.Provider value={{ user: { id: 1, companyId: 9 } }}>
      <CampaignModal
        open
        onClose={onClose}
        campaignId={campaign.id}
        resetPagination={jest.fn()}
      />
    </AuthContext.Provider>
  );
  await waitFor(() =>
    expect(screen.getByDisplayValue(campaign.message1)).toBeInTheDocument()
  );
  await act(async () => {});
  return onClose;
};

const submitButton = () =>
  screen.getByRole("button", { name: "campaigns.approval.submit" });

beforeEach(() => {
  jest.clearAllMocks();
  api.put.mockResolvedValue({ data: {} });
  api.post.mockResolvedValue({ data: { id: 7, status: "EM_APROVACAO" } });
});

describe("campanha escrita na tela", () => {
  it("salva, envia para a Meta e avisa que esta em analise", async () => {
    const onClose = await open(base);
    expect(
      screen.getByText("campaigns.official.health.overLimit")
    ).toBeInTheDocument();

    fireEvent.click(submitButton());

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    const [url, body] = api.put.mock.calls[0];
    expect(url).toBe("/campaigns/7");
    expect(body.scheduledAt).toBe("2099-12-24T13:00:00.000Z");
    expect(body.composed).toBe(true);
    expect(api.post).toHaveBeenCalledWith("/campaigns/7/submit");
    expect(toast.info).toHaveBeenCalledWith("campaigns.approval.submitted");
  });

  it("nao salva nada com horario passado", async () => {
    await open({ ...base, scheduledAt: "2020-01-01T13:00:00.000Z" });
    fireEvent.click(submitButton());
    await waitFor(() =>
      expect(toastError).toHaveBeenCalledWith("ERR_CAMPAIGN_SCHEDULE_REQUIRED")
    );
    expect(api.put).not.toHaveBeenCalled();
  });

  it("mantem a janela aberta quando a submissao falha", async () => {
    api.post.mockRejectedValue(new Error("x"));
    const onClose = await open(base);
    fireEvent.click(submitButton());
    await waitFor(() => expect(toastError).toHaveBeenCalled());
    expect(onClose).not.toHaveBeenCalled();
  });

  it("em analise trava o texto e nao submete de novo", async () => {
    const onClose = await open({ ...base, status: "EM_APROVACAO" });
    expect(screen.getByDisplayValue(base.message1)).toBeDisabled();
    fireEvent.click(
      screen.getByRole("button", { name: "campaigns.dialog.buttons.edit" })
    );
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(api.post).not.toHaveBeenCalled();
  });

  it("reprovada mostra o motivo e permite corrigir", async () => {
    await open({
      ...base,
      status: "REPROVADA",
      approvalStatus: "REJECTED",
      approvalReason: "Texto explicado pela Meta"
    });
    expect(screen.getByText(/Texto explicado pela Meta/)).toBeInTheDocument();
    expect(screen.getByDisplayValue(base.message1)).toBeEnabled();
    expect(submitButton()).toBeEnabled();
  });
});
