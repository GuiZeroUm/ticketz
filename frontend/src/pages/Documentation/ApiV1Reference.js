import React from "react";
import { ArrowRight, ArrowUpRight, KeyRound, ShieldCheck } from "lucide-react";
import { i18n } from "../../translate/i18n";
import CodeBlock from "./CodeBlock";
import {
  API_KEYS_PANEL_PATH,
  MCP_GUIDE_LINK,
  ROLES,
  TOKEN_PLACEHOLDER,
  V1_BASE_URL,
  groupAnchor,
  meCurl,
  roleMatrix,
  v1Curl,
  v1Groups
} from "./apiV1";

const t = (key, options) =>
  i18n.t(`documentation.${key}`, {
    interpolation: { escapeValue: false },
    ...options
  });
const list = key => t(key, { returnObjects: true });

export function RoleBadge({ role }) {
  return (
    <span className={`docs-role docs-role-${role}`}>
      {t(`roleShort.${role}`)}
    </span>
  );
}

export function ModeBadge({ mode }) {
  return (
    <span className={`docs-mode docs-mode-${mode}`}>{t(`modes.${mode}`)}</span>
  );
}

function Endpoint({ endpoint, open }) {
  return (
    <details className="docs-v1-endpoint" open={open}>
      <summary>
        <span
          className={`docs-method docs-method-${endpoint.method.toLowerCase()}`}
        >
          {endpoint.method}
        </span>
        <code>{endpoint.path}</code>
        <span className="docs-v1-summary">
          {t(`v1.endpoints.${endpoint.id}`)}
        </span>
        <RoleBadge role={endpoint.role} />
        {endpoint.mode !== "both" && <ModeBadge mode={endpoint.mode} />}
      </summary>
      <div className="docs-v1-endpoint-body">
        <CodeBlock value={v1Curl(endpoint)} label={t("v1.request")} />
        {endpoint.response && (
          <CodeBlock
            label={t("v1.response")}
            value={JSON.stringify(endpoint.response, null, 2)}
          />
        )}
      </div>
    </details>
  );
}

export default function ApiV1Reference() {
  return (
    <div className="docs-v1">
      <nav className="docs-v1-nav" aria-label={t("v1.endpointsTitle")}>
        <a href="#v1-inicio">{t("v1.title")}</a>
        <a href="#v1-papeis">{t("v1.rolesTitle")}</a>
        <a href="#v1-modos">{t("v1.modesTitle")}</a>
        <p className="docs-nav-label">{t("v1.endpointsTitle")}</p>
        {v1Groups.map(group => (
          <a key={group.id} href={`#${groupAnchor(group.id)}`}>
            <code>{t(`v1.groups.${group.id}.title`)}</code>
          </a>
        ))}
        <a className="docs-v1-nav-mcp" href={MCP_GUIDE_LINK}>
          {t("chapters.servidor-mcp")}
          <ArrowRight size={14} />
        </a>
      </nav>
      <article className="docs-article docs-v1-article">
        <section id="v1-inicio">
          <h1>{t("v1.title")}</h1>
          <p className="docs-lead">{t("v1.lead")}</p>
          <h2>{t("v1.baseTitle")}</h2>
          <p>{t("v1.baseText")}</p>
          <CodeBlock value={V1_BASE_URL} label="URL" />
          <h2>{t("v1.authTitle")}</h2>
          <p>{t("v1.authText")}</p>
          <CodeBlock
            value={`Authorization: Bearer ${TOKEN_PLACEHOLDER}`}
            label="HTTP"
          />
          <p>{t("v1.authErrors")}</p>
          <h3>{t("v1.firstCall")}</h3>
          <CodeBlock value={meCurl} />
          <div className="docs-actions">
            <a className="docs-button" href={API_KEYS_PANEL_PATH}>
              <KeyRound size={17} />
              {t("v1.panelLink")}
            </a>
            <a className="docs-text-link" href={MCP_GUIDE_LINK}>
              {t("v1.mcpLink")}
              <ArrowUpRight size={16} />
            </a>
          </div>
          <aside className="docs-note">
            <ShieldCheck size={22} />
            <div>
              <h3>{t("chapters.servidor-mcp")}</h3>
              <p>{t("v1.mcpCallout")}</p>
              <a className="docs-text-link" href={MCP_GUIDE_LINK}>
                {t("v1.mcpLink")}
                <ArrowRight size={15} />
              </a>
            </div>
          </aside>
        </section>

        <section id="v1-papeis">
          <h2>{t("v1.rolesTitle")}</h2>
          <p>{t("v1.rolesLead")}</p>
          <div className="docs-table-wrap">
            <table className="docs-table docs-role-matrix">
              <thead>
                <tr>
                  <th scope="col">{t("v1.rolesHeader")}</th>
                  {ROLES.map(role => (
                    <th scope="col" key={role}>
                      <RoleBadge role={role} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {roleMatrix.map(row => (
                  <tr key={row.group}>
                    <th scope="row">
                      <code>{t(`v1.groups.${row.group}.title`)}</code>
                    </th>
                    {ROLES.map(role => (
                      <td key={role} data-access={row[role]}>
                        {t(`v1.access.${row[role]}`)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="docs-checklist">
            {list("v1.roleNotes").map(item => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <h3>{t("v1.tenantTitle")}</h3>
          <p>{t("v1.tenant")}</p>
          <p>{t("v1.sessionNote")}</p>
        </section>

        <section id="v1-modos">
          <h2>{t("v1.modesTitle")}</h2>
          <p>{t("v1.modesLead")}</p>
          <div className="docs-table-wrap">
            <table className="docs-table">
              <thead>
                <tr>
                  {list("v1.modesHeader").map(item => (
                    <th scope="col" key={item}>
                      {item}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {list("v1.modesRows").map(row => (
                  <tr key={row[0]}>
                    <th scope="row">{row[0]}</th>
                    <td>{row[1]}</td>
                    <td>{row[2]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h3>{t("v1.errorsTitle")}</h3>
          <dl className="docs-responses">
            {list("v1.errors").map(item => (
              <div key={item.code}>
                <dt>
                  <code>{item.code}</code>
                </dt>
                <dd>{item.text}</dd>
              </div>
            ))}
          </dl>
          <h3>{t("v1.antiBanTitle")}</h3>
          <ul className="docs-checklist">
            {list("v1.antiBan").map(item => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section id="v1-endpoints">
          <h2>{t("v1.endpointsTitle")}</h2>
          <p>{t("v1.endpointsLead")}</p>
          {v1Groups.map(group => (
            <section
              key={group.id}
              id={groupAnchor(group.id)}
              className="docs-v1-group"
            >
              <h3>
                <code>{t(`v1.groups.${group.id}.title`)}</code>
              </h3>
              <p>{t(`v1.groups.${group.id}.text`)}</p>
              {group.endpoints.map((endpoint, index) => (
                <Endpoint
                  key={`${endpoint.id}`}
                  endpoint={endpoint}
                  open={index === 0}
                />
              ))}
            </section>
          ))}
          <p className="docs-v1-contract">{t("v1.contractNote")}</p>
        </section>
      </article>
    </div>
  );
}
