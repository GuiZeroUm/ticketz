import React from "react";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { i18n } from "../../translate/i18n";
import CodeBlock from "./CodeBlock";
import { ModeBadge, RoleBadge } from "./ApiV1Reference";
import {
  MCP_URL,
  ROLES,
  claudeCodeCommand,
  mcpHttpConfig,
  mcpRemoteConfig,
  mcpToolsListCurl,
  mcpTools
} from "./apiV1";

const t = (key, options) =>
  i18n.t(`documentation.${key}`, {
    interpolation: { escapeValue: false },
    ...options
  });
const list = key => t(key, { returnObjects: true });

function ToolTable({ role }) {
  const header = list("mcp.toolHeader");
  return (
    <section className="docs-mcp-role" id={`mcp-ferramentas-${role}`}>
      <h3>
        <RoleBadge role={role} />
        <span>{t(`roles.${role}`)}</span>
      </h3>
      {role !== "user" && (
        <p className="docs-mcp-inherit">
          {t("mcp.toolsInherit", {
            role: ROLES[ROLES.indexOf(role) - 1]
          })}
        </p>
      )}
      <div className="docs-table-wrap">
        <table className="docs-table docs-mcp-tools">
          <thead>
            <tr>
              <th scope="col">{header[0]}</th>
              <th scope="col">{header[1]}</th>
              <th scope="col">{header[2]}</th>
            </tr>
          </thead>
          <tbody>
            {mcpTools[role].map(tool => (
              <tr key={tool.name} data-area={tool.area}>
                <th scope="row">
                  <code>{tool.name}</code>
                  <small>{t(`mcp.areas.${tool.area}`)}</small>
                </th>
                <td>{t(`mcp.tools.${tool.name}`)}</td>
                <td>
                  <ModeBadge mode={tool.mode} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function McpGuide() {
  return (
    <>
      <h1>{t("mcp.title")}</h1>
      <p className="docs-lead">{t("mcp.lead")}</p>
      <h2>{t("mcp.urlTitle")}</h2>
      <p>{t("mcp.urlText")}</p>
      <CodeBlock value={MCP_URL} label="Streamable HTTP" />

      <h2>{t("mcp.stepsTitle")}</h2>
      <ol className="docs-guide-steps">
        {list("mcp.steps").map(item => (
          <li key={item.title}>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </li>
        ))}
      </ol>

      <h2 id="mcp-claude-code">{t("mcp.claudeCodeTitle")}</h2>
      <p>{t("mcp.claudeCodeText")}</p>
      <CodeBlock value={claudeCodeCommand} label="bash" />

      <h2 id="mcp-claude-desktop">{t("mcp.desktopTitle")}</h2>
      <p>{t("mcp.desktopText")}</p>
      <CodeBlock value={mcpHttpConfig} label="JSON" />
      <p>{t("mcp.desktopRemoteText")}</p>
      <CodeBlock value={mcpRemoteConfig} label="claude_desktop_config.json" />

      <h2>{t("mcp.testTitle")}</h2>
      <p>{t("mcp.testText")}</p>
      <CodeBlock value={mcpToolsListCurl} />

      <h2 id="mcp-ferramentas">{t("mcp.toolsTitle")}</h2>
      <p>{t("mcp.toolsLead")}</p>
      {ROLES.map(role => (
        <ToolTable key={role} role={role} />
      ))}

      <aside className="docs-note">
        <ShieldCheck size={22} />
        <div>
          <h3>{t("mcp.safetyTitle")}</h3>
          <ul className="docs-checklist">
            {list("mcp.safety").map(item => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p>{t("mcp.chatgptNote")}</p>
        </div>
      </aside>
      <a className="docs-text-link" href="/api">
        {t("mcp.apiLink")}
        <ArrowRight size={16} />
      </a>
    </>
  );
}
