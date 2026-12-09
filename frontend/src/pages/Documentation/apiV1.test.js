import React from "react";
import { render, screen, within } from "@testing-library/react";
import {
  MCP_URL,
  V1_BASE_URL,
  claudeCodeCommand,
  mcpHttpConfig,
  mcpRemoteConfig,
  mcpTools,
  mcpToolsListCurl,
  roleAllows,
  roleMatrix,
  v1Curl,
  v1Groups
} from "./apiV1";
import ApiV1Reference from "./ApiV1Reference";
import McpGuide from "./McpGuide";
import { initialApiView } from "./index";
import { documentationApiV1Messages } from "../../translate/languages/documentationApiV1";

const texts = documentationApiV1Messages.pt.documentation;
const allEndpoints = v1Groups.flatMap(group => group.endpoints);

test("URLs oficiais da API v1 e do MCP", () => {
  expect(V1_BASE_URL).toBe("https://espacowhats.com.br/backend/api/v1");
  expect(MCP_URL).toBe("https://espacowhats.com.br/backend/mcp");
});

test("documenta todos os grupos de endpoints pedidos", () => {
  const paths = allEndpoints.map(endpoint => endpoint.path);
  [
    "/me",
    "/tickets",
    "/tickets/:id/messages",
    "/messages/:id",
    "/messages/:id/forward",
    "/chats",
    "/contacts",
    "/schedules",
    "/queues",
    "/queues/:id/options",
    "/queues/:id/flow",
    "/tags",
    "/quick-messages",
    "/whatsapps",
    "/users",
    "/settings",
    "/admin/companies",
    "/admin/plans"
  ].forEach(path => expect(paths).toContain(path));
  allEndpoints
    .filter(endpoint => endpoint.path.startsWith("/admin/"))
    .forEach(endpoint => expect(endpoint.role).toBe("superadmin"));
  expect(roleMatrix.map(row => row.group)).toEqual(
    v1Groups.map(group => group.id)
  );
});

test("cada endpoint tem texto e exemplo cURL válido", () => {
  allEndpoints.forEach(endpoint => {
    expect(texts.v1.endpoints[endpoint.id]).toBeTruthy();
    const curl = v1Curl(endpoint);
    expect(curl).toContain(`--request ${endpoint.method}`);
    expect(curl).toContain(`'${V1_BASE_URL}/`);
    expect(curl).toContain("Authorization: Bearer ewk_SEU_TOKEN");
    expect(curl).not.toContain(":id");
    expect(curl).not.toContain("undefined");
    const options = curl
      .split("\n")
      .filter(line => /^(curl| {2}--)/.test(line));
    options
      .slice(0, -1)
      .forEach(line => expect(line.endsWith(" \\")).toBe(true));
  });
  allEndpoints
    .filter(endpoint => endpoint.body)
    .forEach(endpoint =>
      expect(v1Curl(endpoint)).toContain("Content-Type: application/json")
    );
  v1Groups.forEach(group => {
    expect(texts.v1.groups[group.id].title).toBeTruthy();
    expect(texts.v1.groups[group.id].text).toBeTruthy();
  });
});

test("modos oficial e não oficial nos endpoints certos", () => {
  const byId = Object.fromEntries(allEndpoints.map(item => [item.id, item]));
  [
    "messagesEdit",
    "messagesDelete",
    "messagesForward",
    "schedulesCreate"
  ].forEach(id => expect(byId[id].mode).toBe("normal"));
  expect(byId.ticketMessagesTemplate.mode).toBe("meta");
  const codes = texts.v1.errors.map(item => item.code);
  expect(codes).toContain("ERR_META_WINDOW_CLOSED");
  expect(codes).toContain("ERR_WAPP_OFFICIAL_MODE_NOT_SUPPORTED");
});

test("exemplos de conexão do Claude", () => {
  expect(claudeCodeCommand).toBe(
    'claude mcp add --transport http espaco-whats https://espacowhats.com.br/backend/mcp --header "Authorization: Bearer ewk_SEU_TOKEN"'
  );
  const http = JSON.parse(mcpHttpConfig).mcpServers["espaco-whats"];
  expect(http.url).toBe(MCP_URL);
  expect(http.headers.Authorization).toBe("Bearer ewk_SEU_TOKEN");
  const remote = JSON.parse(mcpRemoteConfig).mcpServers["espaco-whats"];
  expect(remote.args).toContain(MCP_URL);
  expect(mcpToolsListCurl).toContain('"method":"tools/list"');
});

test("ferramentas MCP agrupadas por papel, sem repetição e com descrição", () => {
  const names = Object.values(mcpTools).flatMap(tools =>
    tools.map(tool => tool.name)
  );
  expect(new Set(names).size).toBe(names.length);
  names.forEach(name => expect(texts.mcp.tools[name]).toBeTruthy());
  const areas = role => new Set(mcpTools[role].map(tool => tool.area));
  [
    "tickets",
    "messages",
    "chats",
    "contacts",
    "schedules",
    "queues",
    "tags",
    "quickMessages",
    "whatsapps"
  ].forEach(area => expect(areas("user").has(area)).toBe(true));
  ["users", "settings"].forEach(area =>
    expect(areas("admin").has(area)).toBe(true)
  );
  ["companies", "plans"].forEach(area => {
    expect(areas("superadmin").has(area)).toBe(true);
    expect(areas("admin").has(area)).toBe(false);
    expect(areas("user").has(area)).toBe(false);
  });
  expect(roleAllows("admin", "user")).toBe(false);
  expect(roleAllows("admin", "superadmin")).toBe(true);
});

test("/api abre a v1; links antigos de módulo continuam no OpenAPI", () => {
  expect(initialApiView("", "")).toBe("v1");
  expect(initialApiView("?visao=openapi", "")).toBe("openapi");
  expect(initialApiView("?modulo=message", "")).toBe("openapi");
  expect(initialApiView("", "#tag/Mensagens/operation/x")).toBe("openapi");
});

test("referência v1 renderiza matriz de papéis, modos e link para o MCP", () => {
  render(<ApiV1Reference />);
  expect(
    screen.getByRole("heading", { level: 1, name: texts.v1.title })
  ).toBeTruthy();
  const matrix = screen.getAllByRole("table")[0];
  expect(within(matrix).getAllByRole("row")).toHaveLength(
    roleMatrix.length + 1
  );
  expect(screen.getAllByText("ERR_META_WINDOW_CLOSED").length).toBeGreaterThan(
    0
  );
  expect(
    screen
      .getAllByRole("link", { name: /Servidor MCP/ })
      .map(link => link.getAttribute("href"))
  ).toContain("/documentacao#servidor-mcp");
});

test("guia MCP mostra comando do Claude Code, JSON e as três tabelas de papéis", () => {
  render(<McpGuide />);
  expect(screen.getByText(claudeCodeCommand)).toBeTruthy();
  expect(
    screen.getByText(/"url": "https:\/\/espacowhats.com.br\/backend\/mcp"/)
  ).toBeTruthy();
  expect(screen.getAllByRole("table")).toHaveLength(3);
  expect(screen.getByText("list_companies")).toBeTruthy();
  expect(screen.getByText("send_message")).toBeTruthy();
});
