import React from "react";
import "@testing-library/jest-dom";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import CampaignRecipients from "./CampaignRecipients";
import api from "../../services/api";

const mockTexts = {
  "campaigns.report.reasons.OPTED_OUT": "pediu para não receber"
};
jest.mock("../../translate/i18n", () => ({
  i18n: {
    t: (key, opts) =>
      mockTexts[key] || (opts ? `${key}:${JSON.stringify(opts)}` : key)
  }
}));
jest.mock("../../services/api", () => ({ get: jest.fn() }));
jest.mock("../../errors/toastError", () => jest.fn());

const page = (extra = {}) => ({
  data: {
    records: [
      { id: 1, number: "5568999990001", status: "READ" },
      {
        id: 2,
        number: "5568999990003",
        status: "FAILED",
        failureCode: 131026,
        failureReason: "Message undeliverable"
      },
      {
        id: 3,
        number: "5568999990005",
        status: "SKIPPED",
        failureReason: "OPTED_OUT"
      }
    ],
    counters: { READ: 1, FAILED: 1, SKIPPED: 1 },
    hasMore: false,
    haltReason: null,
    ...extra
  }
});

beforeEach(() => {
  jest.clearAllMocks();
  api.get.mockResolvedValue(page());
});

describe("CampaignRecipients", () => {
  it("lista destinatarios com estado e motivo, incluindo o codigo da Meta", async () => {
    render(<CampaignRecipients campaignId="7" campaignStatus="FINALIZADA" />);

    expect(await screen.findByText("5568999990003")).toBeInTheDocument();
    expect(
      screen.getByText("Message undeliverable (131026)")
    ).toBeInTheDocument();
    expect(screen.getByText("pediu para não receber")).toBeInTheDocument();
    expect(api.get).toHaveBeenCalledWith("/campaigns/7/shipping", {
      params: { status: undefined, pageNumber: 1 }
    });
  });

  it("filtra pelo estado clicado", async () => {
    render(<CampaignRecipients campaignId="7" campaignStatus="FINALIZADA" />);
    await screen.findByText("5568999990003");

    fireEvent.click(screen.getByText(/campaigns.report.statuses.FAILED: 1/));

    await waitFor(() =>
      expect(api.get).toHaveBeenLastCalledWith("/campaigns/7/shipping", {
        params: { status: "FAILED", pageNumber: 1 }
      })
    );
  });

  it("mostra o motivo da parada automatica", async () => {
    api.get.mockResolvedValue(page({ haltReason: "QUALITY_RED" }));

    render(<CampaignRecipients campaignId="7" campaignStatus="CANCELADA" />);

    expect(
      await screen.findByText(/campaigns.report.haltReasons.QUALITY_RED/)
    ).toBeInTheDocument();
  });

  it("atualiza sozinho enquanto a campanha esta em andamento", async () => {
    render(
      <CampaignRecipients
        campaignId="7"
        campaignStatus="EM_ANDAMENTO"
        pollMs={30}
      />
    );

    await waitFor(() =>
      expect(api.get.mock.calls.length).toBeGreaterThanOrEqual(3)
    );
  });

  it("nao atualiza sozinho quando a campanha terminou", async () => {
    render(
      <CampaignRecipients
        campaignId="7"
        campaignStatus="FINALIZADA"
        pollMs={30}
      />
    );
    await screen.findByText("5568999990003");
    await new Promise(resolve => setTimeout(resolve, 150));

    expect(api.get).toHaveBeenCalledTimes(1);
  });

  it("sem destinatarios mostra o aviso", async () => {
    api.get.mockResolvedValue(page({ records: [], counters: {} }));

    render(<CampaignRecipients campaignId="7" campaignStatus="INATIVA" />);

    expect(
      await screen.findByText("campaigns.report.empty")
    ).toBeInTheDocument();
  });
});
