import React, { useState } from "react";
import "@testing-library/jest-dom";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import OfficialCampaignFields, {
  defaultParams,
  previewParams
} from "./OfficialCampaignFields";
import api from "../../services/api";

jest.mock("../../translate/i18n", () => ({
  i18n: { t: (key, opts) => (opts ? `${key}:${JSON.stringify(opts)}` : key) }
}));
jest.mock("../../services/api", () => ({ get: jest.fn() }));
jest.mock("../../errors/toastError", () => jest.fn());

const approved = {
  name: "troca_app",
  language: "pt_BR",
  category: "MARKETING",
  body: "Olá {{1}}, o novo app está em {{2}}.",
  variables: 2,
  headerType: "IMAGE",
  headerText: null,
  footer: "AC Norte",
  buttons: [{ type: "QUICK_REPLY", text: "Não quero receber" }],
  supported: true,
  unsupportedReason: null
};

const blocked = {
  ...approved,
  name: "com_carrossel",
  supported: false,
  unsupportedReason: "CAROUSEL"
};

const health = {
  qualityRating: "GREEN",
  messagingLimit: 250,
  usedLast24h: 25,
  status: "CONNECTED"
};

// Mantem o estado como o Formik faria, sem arrastar o Formik para o teste.
const Harness = ({ initial = {}, onTemplate = jest.fn() }) => {
  const [values, setValues] = useState({
    templateName: "",
    templateLanguage: "",
    templateParams: [],
    confirmation: true,
    ...initial
  });
  const setFieldValue = (field, value) =>
    setValues(prev => ({ ...prev, [field]: value }));

  return (
    <>
      <OfficialCampaignFields
        whatsapp={{ id: 16, apiMode: "official" }}
        values={values}
        setFieldValue={setFieldValue}
        onTemplateChange={onTemplate}
      />
      <output data-testid="state">{JSON.stringify(values)}</output>
    </>
  );
};

const state = () => JSON.parse(screen.getByTestId("state").textContent);

beforeEach(() => {
  jest.clearAllMocks();
  api.get.mockImplementation(url =>
    Promise.resolve({
      data: url === "/campaigns/templates" ? [approved, blocked] : health
    })
  );
});

describe("helpers", () => {
  it("defaultParams usa o nome na 1a variavel e texto fixo nas demais", () => {
    expect(defaultParams(3)).toEqual([
      { source: "name" },
      { source: "fixed", value: "" },
      { source: "fixed", value: "" }
    ]);
    expect(defaultParams(0)).toEqual([]);
  });

  it("previewParams usa dados de exemplo e o texto fixo", () => {
    expect(
      previewParams([
        { source: "name" },
        { source: "fixed", value: "https://x.y" }
      ])
    ).toEqual(["Maria", "https://x.y"]);
  });
});

describe("OfficialCampaignFields", () => {
  it("busca templates e saude da conexao escolhida", async () => {
    render(<Harness />);

    await waitFor(() =>
      expect(api.get).toHaveBeenCalledWith("/campaigns/templates", {
        params: { whatsappId: 16 }
      })
    );
    expect(api.get).toHaveBeenCalledWith("/campaigns/health", {
      params: { whatsappId: 16 }
    });
    expect(await screen.findByTestId("campaign-health")).toHaveTextContent(
      "GREEN"
    );
    expect(screen.getByTestId("campaign-health")).toHaveTextContent(
      "remaining: 200"
    );
  });

  it("ao escolher o template preenche campos, variaveis e desliga a confirmacao", async () => {
    render(<Harness />);
    await screen.findByTestId("campaign-health");

    fireEvent.mouseDown(
      document.querySelector('[role="button"][aria-haspopup="listbox"]')
    );
    fireEvent.click(await screen.findByText("troca_app (pt_BR)"));

    await waitFor(() => expect(state().templateName).toBe("troca_app"));
    expect(state()).toMatchObject({
      templateLanguage: "pt_BR",
      confirmation: false,
      templateParams: [{ source: "name" }, { source: "fixed", value: "" }]
    });
  });

  it("template com recurso nao suportado aparece desabilitado com o motivo", async () => {
    render(<Harness />);
    await screen.findByTestId("campaign-health");

    fireEvent.mouseDown(
      document.querySelector('[role="button"][aria-haspopup="listbox"]')
    );
    const option = await screen.findByText(/com_carrossel/);

    expect(option).toHaveTextContent(
      "campaigns.official.unsupportedReason.CAROUSEL"
    );
    expect(option).toHaveAttribute("aria-disabled", "true");
  });

  it("mostra a previa com as variaveis aplicadas e avisa do cabecalho de midia", async () => {
    const onTemplate = jest.fn();
    render(
      <Harness
        onTemplate={onTemplate}
        initial={{
          templateName: "troca_app",
          templateLanguage: "pt_BR",
          templateParams: [
            { source: "name" },
            { source: "fixed", value: "https://app.exemplo" }
          ]
        }}
      />
    );

    expect(
      await screen.findByTestId("campaign-template-preview")
    ).toHaveTextContent("Olá Maria, o novo app está em https://app.exemplo.");
    expect(
      screen.getByText(/campaigns.official.headerMedia/)
    ).toBeInTheDocument();
    expect(screen.getByText(/Não quero receber/)).toBeInTheDocument();
    await waitFor(() =>
      expect(onTemplate).toHaveBeenLastCalledWith(
        expect.objectContaining({ headerType: "IMAGE" })
      )
    );
  });

  it("avisa quando a qualidade do numero e vermelha", async () => {
    api.get.mockImplementation(url =>
      Promise.resolve({
        data:
          url === "/campaigns/templates"
            ? [approved]
            : { ...health, qualityRating: "RED" }
      })
    );

    render(<Harness />);

    expect(
      await screen.findByText("campaigns.official.health.red")
    ).toBeInTheDocument();
  });

  it("falha ao ler a saude nao impede de escolher template", async () => {
    api.get.mockImplementation(url =>
      url === "/campaigns/templates"
        ? Promise.resolve({ data: [approved] })
        : Promise.reject(new Error("boom"))
    );

    render(<Harness />);

    expect(
      await screen.findByText("campaigns.official.health.error")
    ).toBeInTheDocument();
    expect(
      screen.queryByText("campaigns.official.noTemplates")
    ).not.toBeInTheDocument();
  });

  it("sem templates aprovados orienta a criar no WhatsApp Manager", async () => {
    api.get.mockImplementation(url =>
      Promise.resolve({ data: url === "/campaigns/templates" ? [] : health })
    );

    render(<Harness />);

    expect(
      await screen.findByText("campaigns.official.noTemplates")
    ).toBeInTheDocument();
  });
});
