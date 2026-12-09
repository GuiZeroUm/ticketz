import React, { useContext, useEffect, useRef, useState } from "react";
import { Building2, RefreshCw, Search, X } from "lucide-react";
import { toast } from "react-toastify";
import { AuthContext } from "../../context/Auth/AuthContext";
import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import "./agent-context.css";

const t = (key, options) => i18n.t(`agentManagement.${key}`, options);
const stateLabel = state =>
  t(
    `documentStates.${["pending", "ready", "partial", "error", "blocked", "disabled"].includes(state) ? state : "unknown"}`
  );
const configuration = value => ({
  enabled: value.enabled,
  modules: value.modules || {},
  businessContext: value.businessContext || "",
  revision: value.revision
});
const signature = value => JSON.stringify(configuration(value));
const cancelled = error =>
  error?.code === "ERR_CANCELED" || error?.name === "AbortError";
const requestError = (error, fallback) =>
  error?.response?.status === 403 ? t("forbidden") : t(fallback);

// React renders every fragment as text. Customer Markdown cannot insert HTML,
// load remote images or run scripts in this administrative preview.
export function BusinessMarkdownPreview({ value }) {
  if (!value?.trim())
    return <p className="agent-context-muted">{t("previewEmpty")}</p>;
  const lines = value.replace(/\r\n/g, "\n").split("\n");
  const nodes = [];
  let code = null;
  const inline = text =>
    text
      .split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
      .map((part, index) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <strong key={index}>{part.slice(2, -2)}</strong>
        ) : part.startsWith("`") && part.endsWith("`") ? (
          <code key={index}>{part.slice(1, -1)}</code>
        ) : (
          part
        )
      );
  lines.forEach((line, index) => {
    if (line.startsWith("```")) {
      if (code === null) code = [];
      else {
        nodes.push(
          <pre key={`code-${index}`}>
            <code>{code.join("\n")}</code>
          </pre>
        );
        code = null;
      }
      return;
    }
    if (code !== null) {
      code.push(line);
      return;
    }
    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      nodes.push(
        React.createElement(
          `h${heading[1].length}`,
          { key: index },
          inline(heading[2])
        )
      );
      return;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      nodes.push(
        <ul key={index}>
          <li>{inline(line.replace(/^\s*[-*]\s+/, ""))}</li>
        </ul>
      );
      return;
    }
    if (line.startsWith("> ")) {
      nodes.push(<blockquote key={index}>{inline(line.slice(2))}</blockquote>);
      return;
    }
    if (line.trim()) nodes.push(<p key={index}>{inline(line)}</p>);
  });
  if (code !== null)
    nodes.push(
      <pre key="unfinished-code">
        <code>{code.join("\n")}</code>
      </pre>
    );
  return <div className="agent-context-markdown">{nodes}</div>;
}

export default function AgentContextManager() {
  const { user } = useContext(AuthContext);
  const superAdmin = Boolean(user?.super);
  const [search, setSearch] = useState("");
  const [companies, setCompanies] = useState([]);
  const [companyPage, setCompanyPage] = useState(null);
  const [companiesLoading, setCompaniesLoading] = useState(false);
  const [companiesError, setCompaniesError] = useState("");
  const [listVersion, setListVersion] = useState(0);
  const [selected, setSelected] = useState(null);
  const [policy, setPolicy] = useState(null);
  const [baseline, setBaseline] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [conflict, setConflict] = useState(false);
  const [saving, setSaving] = useState(false);
  const [rebuilding, setRebuilding] = useState(false);
  const [preview, setPreview] = useState(false);
  const [pendingSelection, setPendingSelection] = useState(null);
  const [contextVersion, setContextVersion] = useState(0);
  const mounted = useRef(true);
  const searchRef = useRef(search);
  searchRef.current = search;
  const dirty = Boolean(policy && baseline !== signature(policy));
  const documentState = policy?.documentStatus?.state;
  const busy = saving || rebuilding;

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (!superAdmin) return undefined;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setCompaniesLoading(true);
      setCompaniesError("");
      try {
        const { data } = await api.get("/agent/admin/companies", {
          params: { search },
          signal: controller.signal
        });
        if (controller.signal.aborted) return;
        setCompanies(Array.isArray(data) ? data : data.companies || []);
        setCompanyPage(Array.isArray(data) ? null : data.nextCursor || null);
      } catch (failure) {
        if (!cancelled(failure) && !controller.signal.aborted)
          setCompaniesError(requestError(failure, "loadError"));
      } finally {
        if (!controller.signal.aborted) setCompaniesLoading(false);
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, listVersion, superAdmin]);

  useEffect(() => {
    if (!superAdmin || !selected) return undefined;
    const controller = new AbortController();
    setLoading(true);
    setError("");
    setConflict(false);
    setPolicy(null);
    api
      .get(`/agent/admin/companies/${selected.id}/context`, {
        signal: controller.signal
      })
      .then(({ data }) => {
        if (!controller.signal.aborted) {
          setPolicy(data);
          setBaseline(signature(data));
        }
      })
      .catch(failure => {
        if (!cancelled(failure) && !controller.signal.aborted)
          setError(requestError(failure, "loadError"));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [selected, contextVersion, superAdmin]);

  useEffect(() => {
    if (!superAdmin || !selected || documentState !== "pending")
      return undefined;
    const controller = new AbortController();
    const poll = setInterval(() => {
      api
        .get(`/agent/admin/companies/${selected.id}/context`, {
          signal: controller.signal
        })
        .then(({ data }) => {
          if (!controller.signal.aborted)
            setPolicy(
              current =>
                current && { ...current, documentStatus: data.documentStatus }
            );
        })
        .catch(() => {
          /* Polling failures keep the last known status visible. */
        });
    }, 5000);
    return () => {
      clearInterval(poll);
      controller.abort();
    };
  }, [selected, documentState, superAdmin]);

  const selectCompany = company => {
    if (company.id === selected?.id) return;
    if (dirty) setPendingSelection(company);
    else setSelected(company);
  };
  const reload = () => {
    if (dirty) setPendingSelection({ reload: true });
    else setContextVersion(value => value + 1);
  };
  const save = async () => {
    setSaving(true);
    setError("");
    try {
      const { data } = await api.put(
        `/agent/admin/companies/${selected.id}/context`,
        configuration(policy)
      );
      if (!mounted.current) return;
      const next = { ...policy, ...data };
      setPolicy(next);
      setBaseline(signature(next));
      setConflict(false);
      window.dispatchEvent(new Event("agent-availability-changed"));
      setCompanies(current =>
        current.map(company =>
          company.id === selected.id
            ? { ...company, enabled: data.enabled }
            : company
        )
      );
      toast.success(t("saved"));
    } catch (failure) {
      if (!mounted.current) return;
      const isConflict = failure?.response?.status === 409;
      setConflict(isConflict);
      setError(isConflict ? t("conflict") : requestError(failure, "saveError"));
    } finally {
      if (mounted.current) setSaving(false);
    }
  };
  const rebuild = async () => {
    setRebuilding(true);
    setError("");
    try {
      await api.post(`/agent/admin/companies/${selected.id}/context/rebuild`);
      if (mounted.current) {
        setPolicy(current => ({
          ...current,
          documentStatus: { ...current.documentStatus, state: "pending" }
        }));
        toast.success(t("rebuildRequested"));
      }
    } catch (failure) {
      if (mounted.current) setError(requestError(failure, "rebuildError"));
    } finally {
      if (mounted.current) setRebuilding(false);
    }
  };
  const loadMore = async () => {
    const requestedSearch = search;
    setCompaniesLoading(true);
    try {
      const { data } = await api.get("/agent/admin/companies", {
        params: { search, cursor: companyPage }
      });
      if (mounted.current && searchRef.current === requestedSearch) {
        setCompanies(current =>
          [...current, ...(data.companies || [])].filter(
            (company, index, list) =>
              list.findIndex(item => item.id === company.id) === index
          )
        );
        setCompanyPage(data.nextCursor || null);
      }
    } catch (failure) {
      if (mounted.current && searchRef.current === requestedSearch)
        setCompaniesError(requestError(failure, "loadError"));
    } finally {
      if (mounted.current && searchRef.current === requestedSearch)
        setCompaniesLoading(false);
    }
  };

  if (!superAdmin) return null;
  const catalog = policy?.catalog || [];
  const available = policy?.enabled
    ? catalog.filter(module => policy.modules[module.key] !== false).length
    : 0;
  const setEnabled = checked =>
    setPolicy(current => ({ ...current, enabled: checked }));
  const setModule = (key, checked) =>
    setPolicy(current => ({
      ...current,
      modules: { ...current.modules, [key]: checked }
    }));
  return (
    <section
      className="r-cols agent-context-manager"
      aria-label={i18n.t("centralConfig.itens.luizaAgent.titulo")}
    >
      <aside
        className="agent-context-companies"
        aria-label={t("companies")}
        style={{
          flex: "1 1 280px",
          display: "flex",
          flexDirection: "column",
          gap: 12
        }}
      >
        <h2 className="r-h2">{t("companies")}</h2>
        <label className="r-search">
          <Search size={16} aria-hidden="true" />
          <input
            aria-label={t("search")}
            placeholder={t("search")}
            value={search}
            onChange={event => setSearch(event.target.value)}
          />
        </label>
        {companiesError && (
          <div className="r-note warn" role="alert">
            <span className="r-sp">{companiesError}</span>
            <button
              type="button"
              className="r-btn sm"
              onClick={() => setListVersion(value => value + 1)}
            >
              {t("retry")}
            </button>
          </div>
        )}
        <div className="r-col agent-context-company-list">
          {companies.map(company => (
            <button
              key={company.id}
              type="button"
              disabled={busy}
              aria-pressed={company.id === selected?.id}
              className={`r-row${company.id === selected?.id ? " on" : ""}`}
              onClick={() => selectCompany(company)}
            >
              <span className="r-av m" style={{ borderRadius: 12 }}>
                <Building2 size={18} aria-hidden="true" />
              </span>
              <span className="r-sp">
                <b style={{ display: "block", fontWeight: 500 }}>
                  {company.name}
                </b>
                <span className="r-sub">
                  {company.slug || t("companyId", { id: company.id })}
                </span>
              </span>
              <span className={`r-badge${company.enabled ? " ok" : ""}`}>
                {company.enabled ? t("enabled") : t("disabled")}
              </span>
            </button>
          ))}
        </div>
        {companiesLoading ? (
          <p role="status" className="r-sub">
            {t("loading")}
          </p>
        ) : !companies.length && !companiesError ? (
          <p className="r-sub">{t("noCompanies")}</p>
        ) : null}
        {companyPage && (
          <button
            type="button"
            className="r-btn sm ghost"
            onClick={loadMore}
            disabled={companiesLoading}
          >
            {t("more")}
          </button>
        )}
      </aside>

      <section
        className="agent-context-details"
        style={{
          flex: "1.5 1 460px",
          display: "flex",
          flexDirection: "column",
          gap: 22
        }}
      >
        {!selected && !loading && (
          <div className="r-note">
            <Building2 size={16} aria-hidden="true" />
            <span>{t("selectCompany")}</span>
          </div>
        )}
        {loading && (
          <p className="r-f r-sub" role="status">
            <span className="r-spin" />
            {t("loading")}
          </p>
        )}
        {error && (
          <div className="r-note warn" role="alert">
            <span className="r-sp">{error}</span>
            {(!policy || conflict) && (
              <button type="button" className="r-btn sm" onClick={reload}>
                {conflict ? t("reload") : t("retry")}
              </button>
            )}
          </div>
        )}
        {policy && (
          <>
            <div className="r-f" style={{ gap: 14, flexWrap: "wrap" }}>
              <div className="r-sp">
                <h2 className="r-h2">{selected.name}</h2>
                <p className="r-sub">{t("companyId", { id: selected.id })}</p>
              </div>
              <span className="r-sub">
                {policy.enabled ? t("enabled") : t("disabled")}
              </span>
              <button
                type="button"
                role="switch"
                className={`r-sw${policy.enabled ? " on" : ""}`}
                aria-checked={policy.enabled}
                aria-label={t("agentEnabled")}
                disabled={busy}
                onClick={() => setEnabled(!policy.enabled)}
              />
            </div>
            <p className="r-hint">{t("immediate")}</p>

            <div>
              <div className="r-f">
                <h2 className="r-h2 r-sp">{t("modules")}</h2>
                <span className="r-sub num">
                  {t("moduleCount", {
                    allowed: available,
                    total: catalog.length
                  })}
                </span>
              </div>
              <p className="r-hint" style={{ marginTop: 4 }}>
                {t("modulesDescription")}
              </p>
              {catalog.map(module => (
                <div key={module.key} className="r-set">
                  <div>
                    <b>{module.title}</b>
                    <p>{module.description}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    className={`r-sw${
                      policy.modules[module.key] !== false ? " on" : ""
                    }`}
                    aria-checked={policy.modules[module.key] !== false}
                    aria-label={module.title}
                    disabled={busy || !policy.enabled}
                    onClick={() =>
                      setModule(
                        module.key,
                        policy.modules[module.key] === false
                      )
                    }
                  />
                </div>
              ))}
            </div>

            <div className="r-field">
              <div className="r-f" style={{ flexWrap: "wrap" }}>
                <span className="r-sp">{t("business")}</span>
                <div
                  className="r-seg"
                  role="group"
                  aria-label={t("business")}
                  style={{ "--n": 2, "--i": preview ? 1 : 0 }}
                >
                  <span className="r-seg-ind" />
                  <button
                    type="button"
                    className={preview ? "" : "on"}
                    aria-pressed={!preview}
                    onClick={() => setPreview(false)}
                  >
                    {t("editor")}
                  </button>
                  <button
                    type="button"
                    className={preview ? "on" : ""}
                    aria-pressed={preview}
                    onClick={() => setPreview(true)}
                  >
                    {t("preview")}
                  </button>
                </div>
              </div>
              {preview ? (
                <div className="r-soft agent-context-preview">
                  <BusinessMarkdownPreview value={policy.businessContext} />
                </div>
              ) : (
                <textarea
                  className="r-ta mono agent-context-editor"
                  rows={10}
                  value={policy.businessContext}
                  disabled={busy}
                  placeholder={t("businessPlaceholder")}
                  maxLength={50000}
                  aria-label={t("business")}
                  onChange={event => {
                    const value = event.target.value;
                    setPolicy(current => ({
                      ...current,
                      businessContext: value
                    }));
                  }}
                />
              )}
              <span className="r-hint">{t("businessDescription")}</span>
              <span className="r-f r-hint">
                <span className="r-sp">{t("privacy")}</span>
                <span className="num">
                  {t("characterCount", {
                    count: policy.businessContext.length.toLocaleString(
                      i18n.language
                    )
                  })}
                </span>
              </span>
            </div>

            <div>
              <div className="r-f">
                <h2 className="r-h2 r-sp">{t("documents")}</h2>
                <span className="r-badge">{stateLabel(documentState)}</span>
              </div>
              <p className="r-hint" style={{ marginTop: 4 }}>
                {t("documentsDescription")}
              </p>
              <p className="r-sub" style={{ marginTop: 4 }}>
                {policy.documentStatus?.updatedAt
                  ? t("lastUpdate", {
                      date: new Date(
                        policy.documentStatus.updatedAt
                      ).toLocaleString(i18n.language)
                    })
                  : t("neverUpdated")}
              </p>
              {catalog.map(module => {
                const status = policy.documentStatus?.modules?.[module.key];
                const effectiveState = !policy.enabled
                  ? "disabled"
                  : policy.modules[module.key] === false
                    ? "blocked"
                    : status?.state;
                const active =
                  effectiveState !== "blocked" && effectiveState !== "disabled";
                return (
                  <div key={module.key} className="r-set">
                    <div>
                      <b>{module.title}</b>
                      {typeof status?.recordCount === "number" && active && (
                        <p className="num">
                          {t("records", { count: status.recordCount })}
                        </p>
                      )}
                      {status?.failures?.length > 0 && active && (
                        <p style={{ color: "var(--signal-ink)" }}>
                          {t("failures", {
                            sources: status.failures.join(", ")
                          })}
                        </p>
                      )}
                    </div>
                    <span className="r-sub">{stateLabel(effectiveState)}</span>
                  </div>
                );
              })}
              <button
                type="button"
                className="r-btn sm"
                style={{ marginTop: 14 }}
                onClick={rebuild}
                disabled={
                  busy || !policy.enabled || documentState === "pending"
                }
              >
                <RefreshCw size={14} aria-hidden="true" />
                {documentState === "pending" || rebuilding
                  ? t("rebuilding")
                  : t("rebuild")}
              </button>
            </div>

            <div className="r-f" style={{ flexWrap: "wrap" }}>
              <span className="r-sub r-sp">{dirty ? t("unsaved") : ""}</span>
              <button
                type="button"
                className="r-btn pri lg"
                disabled={!dirty || busy || conflict}
                onClick={save}
              >
                {saving ? t("saving") : t("save")}
              </button>
            </div>
          </>
        )}
      </section>

      {pendingSelection && (
        <div className="r-scrim" style={{ position: "fixed", zIndex: 1300 }}>
          <div
            className="r-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="agent-context-discard-title"
          >
            <div className="r-dialog-head">
              <div className="r-sp">
                <h2 id="agent-context-discard-title">{t("discardTitle")}</h2>
                <p>{t("discardDescription")}</p>
              </div>
              <button
                type="button"
                className="r-ib"
                aria-label={i18n.t("common.close")}
                onClick={() => setPendingSelection(null)}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
            <div className="r-dialog-foot">
              <button
                type="button"
                className="r-btn ghost"
                onClick={() => setPendingSelection(null)}
              >
                {t("cancel")}
              </button>
              <button
                type="button"
                className="r-btn bad"
                onClick={() => {
                  if (pendingSelection.reload)
                    setContextVersion(value => value + 1);
                  else setSelected(pendingSelection);
                  setPendingSelection(null);
                }}
              >
                {t("discard")}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
