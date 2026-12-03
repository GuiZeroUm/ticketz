import React from "react";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within
} from "@testing-library/react";
import ApiKeys from "./index";
import { AuthContext } from "../../context/Auth/AuthContext";
import api from "../../services/api";
import {
  apiKeyStatus,
  availableRoles,
  buildCreatePayload,
  canManageApiKeys,
  maskedPrefix,
  normalizeApiKeys
} from "./apiKeysHelpers";
import { apiKeysMessages } from "../../translate/languages/apiKeys";

jest.mock("../../services/api", () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn(), delete: jest.fn() }
}));
jest.mock("../../translate/i18n", () => ({
  i18n: { t: key => key, language: "pt" }
}));
jest.mock("../../errors/toastError", () => jest.fn());
jest.mock("react-toastify", () => ({
  toast: { success: jest.fn(), error: jest.fn() }
}));

const admin = {
  id: 2,
  profile: "admin",
  super: false,
  companyId: 5,
  company: { whatsappMode: "normal" }
};
const superUser = { ...admin, id: 1, super: true, companyId: 1 };

const keys = [
  {
    id: 10,
    name: "Integração CRM",
    prefix: "ewk_ab12cd",
    role: "admin",
    expiresAt: null,
    lastUsedAt: "2026-11-30T12:00:00.000Z",
    revokedAt: null,
    companyId: 5
  },
  {
    id: 11,
    name: "Bot antigo",
    prefix: "ewk_zz99yy",
    role: "user",
    expiresAt: null,
    lastUsedAt: null,
    revokedAt: "2026-11-01T10:00:00.000Z",
    companyId: 5
  }
];

const renderPage = user =>
  render(
    <AuthContext.Provider value={{ user }}>
      <ApiKeys />
    </AuthContext.Provider>
  );

beforeEach(() => {
  jest.clearAllMocks();
  api.get.mockResolvedValue({ data: keys });
});

test("lista as chaves com prefixo, papel, status e botão de revogar", async () => {
  renderPage(admin);
  const rows = await screen.findAllByTestId("api-key-row");
  expect(api.get).toHaveBeenCalledWith("/api-keys");
  expect(rows).toHaveLength(2);

  const active = within(rows[0]);
  expect(active.getByText("Integração CRM")).toBeTruthy();
  expect(active.getByText("ewk_ab12cd…")).toBeTruthy();
  expect(active.getByText("apiKeys.roles.admin")).toBeTruthy();
  expect(active.getByText("apiKeys.status.active")).toBeTruthy();
  expect(active.getByText("apiKeys.never")).toBeTruthy();
  expect(
    active.getByRole("button", { name: "apiKeys.revoke.button" }).disabled
  ).toBe(false);

  const revoked = within(rows[1]);
  expect(revoked.getByText("apiKeys.status.revoked")).toBeTruthy();
  expect(revoked.getByText("apiKeys.neverUsed")).toBeTruthy();
  expect(
    revoked.getByRole("button", { name: "apiKeys.revoke.button" }).disabled
  ).toBe(true);

  expect(
    screen.getByRole("link", { name: "apiKeys.links.api" }).getAttribute("href")
  ).toBe("/api");
  expect(
    screen.getByRole("link", { name: "apiKeys.links.mcp" }).getAttribute("href")
  ).toBe("/documentacao#servidor-mcp");
});

const roleOptions = () =>
  within(screen.getByLabelText("apiKeys.create.role"))
    .getAllByRole("option")
    .map(option => option.value);

test("admin comum não vê a opção superadmin", async () => {
  renderPage(admin);
  await screen.findAllByTestId("api-key-row");
  fireEvent.click(screen.getByRole("button", { name: "apiKeys.new" }));
  expect(roleOptions()).toEqual(["user", "admin"]);
});

test("usuário com super === true pode escolher superadmin", async () => {
  renderPage(superUser);
  await screen.findAllByTestId("api-key-row");
  fireEvent.click(screen.getByRole("button", { name: "apiKeys.new" }));
  expect(roleOptions()).toEqual(["user", "admin", "superadmin"]);
});

test("POST /api-keys exibe o token uma única vez e copia", async () => {
  const writeText = jest.fn().mockResolvedValue();
  Object.assign(navigator, { clipboard: { writeText } });
  api.post.mockResolvedValue({
    data: {
      apiKey: {
        id: 12,
        name: "Plataforma",
        prefix: "ewk_new123",
        role: "superadmin",
        expiresAt: null,
        lastUsedAt: null,
        revokedAt: null,
        companyId: 1
      },
      token: "ewk_new123_segredo-de-exemplo"
    }
  });
  renderPage(superUser);
  await screen.findAllByTestId("api-key-row");

  fireEvent.click(screen.getByRole("button", { name: "apiKeys.new" }));
  fireEvent.change(screen.getByLabelText(/apiKeys.create.name/), {
    target: { value: "  Plataforma " }
  });
  fireEvent.change(screen.getByLabelText("apiKeys.create.role"), {
    target: { value: "superadmin" }
  });
  fireEvent.click(
    screen.getByRole("button", { name: "apiKeys.create.submit" })
  );

  const token = await screen.findByTestId("api-key-token");
  expect(api.post).toHaveBeenCalledWith("/api-keys", {
    name: "Plataforma",
    role: "superadmin"
  });
  expect(token.textContent).toBe("ewk_new123_segredo-de-exemplo");
  expect(screen.getByText("apiKeys.token.warning")).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "apiKeys.token.copy" }));
  expect(
    await screen.findByRole("button", { name: "apiKeys.token.copiedButton" })
  ).toBeTruthy();
  expect(writeText).toHaveBeenCalledWith("ewk_new123_segredo-de-exemplo");

  // A nova chave entra na tabela só com o prefixo.
  expect(screen.getAllByTestId("api-key-row")).toHaveLength(3);
  expect(screen.getByText("ewk_new123…")).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "apiKeys.token.close" }));
  await waitFor(() => expect(screen.queryByTestId("api-key-token")).toBeNull());
  expect(screen.queryByText("ewk_new123_segredo-de-exemplo")).toBeNull();
});

test("revoga a chave via DELETE /api-keys/:id após confirmação", async () => {
  api.delete.mockResolvedValue({ data: {} });
  renderPage(admin);
  const rows = await screen.findAllByTestId("api-key-row");
  fireEvent.click(
    within(rows[0]).getByRole("button", { name: "apiKeys.revoke.button" })
  );
  expect(screen.getByText("apiKeys.revoke.message")).toBeTruthy();
  expect(api.delete).not.toHaveBeenCalled();
  api.get.mockResolvedValueOnce({
    data: [{ ...keys[0], revokedAt: "2026-12-02T10:00:00.000Z" }, keys[1]]
  });
  fireEvent.click(
    screen.getByRole("button", { name: "confirmationModal.buttons.confirm" })
  );
  await waitFor(() => expect(api.delete).toHaveBeenCalledWith("/api-keys/10"));
  await waitFor(() => expect(api.get).toHaveBeenCalledTimes(2));
  await waitFor(() =>
    expect(screen.getAllByText("apiKeys.status.revoked")).toHaveLength(2)
  );
});

test("atendente não acessa a tela nem chama a API", () => {
  renderPage({ ...admin, profile: "user" });
  expect(screen.getByText("apiKeys.forbidden")).toBeTruthy();
  expect(api.get).not.toHaveBeenCalled();
});

test("mostra o aviso do modo oficial para empresas meta", async () => {
  renderPage({ ...admin, company: { whatsappMode: "meta" } });
  await screen.findAllByTestId("api-key-row");
  expect(screen.getByText("apiKeys.mode.meta")).toBeTruthy();
});

describe("helpers", () => {
  test("papéis e permissão", () => {
    expect(availableRoles({ super: false })).toEqual(["user", "admin"]);
    expect(availableRoles({ super: "true" })).toEqual(["user", "admin"]);
    expect(availableRoles({ super: true })).toContain("superadmin");
    expect(canManageApiKeys({ profile: "user" })).toBe(false);
    expect(canManageApiKeys({ profile: "admin" })).toBe(true);
  });

  test("status, prefixo e normalização da resposta", () => {
    const now = Date.parse("2026-12-02T00:00:00Z");
    expect(apiKeyStatus({ revokedAt: "x" }, now)).toBe("revoked");
    expect(apiKeyStatus({ expiresAt: "2026-12-01T00:00:00Z" }, now)).toBe(
      "expired"
    );
    expect(apiKeyStatus({ expiresAt: "2027-01-01T00:00:00Z" }, now)).toBe(
      "active"
    );
    expect(maskedPrefix({ prefix: "ab12" })).toBe("ewk_ab12…");
    expect(normalizeApiKeys({ apiKeys: [1] })).toEqual([1]);
    expect(normalizeApiKeys(null)).toEqual([]);
  });

  test("payload só leva expiresAt quando informado", () => {
    expect(buildCreatePayload({ name: " A ", role: "user" })).toEqual({
      name: "A",
      role: "user"
    });
    expect(
      buildCreatePayload({ name: "A", role: "admin", expiresAt: "2027-01-31" })
        .expiresAt
    ).toMatch(/^2027-0[12]-\d\dT/);
  });
});

test("todas as línguas têm as mesmas chaves de tradução", () => {
  const flatten = (obj, prefix = "") =>
    Object.entries(obj).flatMap(([key, value]) =>
      value && typeof value === "object"
        ? flatten(value, `${prefix}${key}.`)
        : [`${prefix}${key}`]
    );
  const reference = flatten(apiKeysMessages.pt).sort();
  ["pt_PT", "en", "es", "fr", "de", "it", "id"].forEach(language =>
    expect(flatten(apiKeysMessages[language]).sort()).toEqual(reference)
  );
});
