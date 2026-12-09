import React, { useEffect, useRef, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { timeZonesNames } from "@vvo/tzdb";
import SchedulesForm from "../../../components/SchedulesForm";
import { i18n } from "../../../translate/i18n";
import "./horarios.css";

const T = (k, o) => i18n.t(`rebrand.horarios.${k}`, o);

const DIAS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

// Fusos do design; qualquer outro fuso ja salvo continua selecionavel.
const FUSOS = [
  ["America/Rio_Branco", "Rio Branco (UTC-5)"],
  ["America/Manaus", "Manaus (UTC-4)"],
  ["America/Sao_Paulo", "Brasília (UTC-3)"]
];

const HORA_PADRAO = { from: "09:00", to: "18:00" };

const formatoNovo = schedules => {
  if (!schedules || Object.keys(schedules).length === 0) return true;
  return (
    typeof schedules === "object" &&
    Array.isArray(schedules.weeklyRules) &&
    Array.isArray(schedules.overrides)
  );
};

const minutos = t => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(t || "");
  return m ? Math.min(1440, Number(m[1]) * 60 + Number(m[2])) : null;
};

const dataLegivel = iso => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  if (!m) return iso || "";
  return new Date(
    Number(m[1]),
    Number(m[2]) - 1,
    Number(m[3])
  ).toLocaleDateString();
};

const EXCECAO_VAZIA = {
  date: "",
  label: "",
  repeat: "none",
  closed: true,
  from: "08:00",
  to: "12:00"
};

// Horario de atendimento (ReHorarios). Mesmo formato de dados do
// OpenHoursEditor ({ weeklyRules, overrides, timezone }); salva por
// onSubmitSchedules (PUT da empresa), como a aba antiga.
const Horarios = ({
  company = {},
  schedules,
  setSchedules,
  onSubmitSchedules,
  saving
}) => {
  const [aba, setAba] = useState(0);
  const [regras, setRegras] = useState([
    { days: ["mon", "tue", "wed", "thu", "fri"], hours: [{ ...HORA_PADRAO }] }
  ]);
  const [excecoes, setExcecoes] = useState([]);
  const [fuso, setFuso] = useState(
    company.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone
  );
  const [novaExc, setNovaExc] = useState(null);
  const iniciado = useRef(false);

  const novo = formatoNovo(schedules);

  useEffect(() => {
    if (iniciado.current || !company?.id) return;
    iniciado.current = true;
    if (novo) {
      if (Array.isArray(schedules?.weeklyRules)) {
        setRegras(JSON.parse(JSON.stringify(schedules.weeklyRules)));
      }
      if (Array.isArray(schedules?.overrides)) {
        setExcecoes(JSON.parse(JSON.stringify(schedules.overrides)));
      }
    }
    setFuso(
      schedules?.timezone ||
        company.timezone ||
        Intl.DateTimeFormat().resolvedOptions().timeZone
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [company?.id]);

  const editarRegras = fn => {
    const copia = JSON.parse(JSON.stringify(regras));
    fn(copia);
    setRegras(copia);
  };

  const salvar = () =>
    onSubmitSchedules({
      weeklyRules: regras,
      overrides: excecoes,
      timezone: fuso
    });

  const blocosDoDia = dia => {
    const blocos = [];
    regras.forEach(r => {
      if (!r.days.includes(dia)) return;
      r.hours.forEach(h => {
        const a = minutos(h.from);
        const b = minutos(h.to);
        if (a !== null && b !== null && b > a) {
          blocos.push([a, b, `${h.from} ${T("as")} ${h.to}`]);
        }
      });
    });
    return blocos.sort((x, y) => x[0] - y[0]);
  };

  const confirmarExcecao = () => {
    if (!novaExc.date) return;
    const item = {
      date: novaExc.date,
      label: novaExc.label,
      repeat: novaExc.repeat,
      closed: novaExc.closed
    };
    if (!novaExc.closed) item.hours = [{ from: novaExc.from, to: novaExc.to }];
    setExcecoes([item, ...excecoes]);
    setNovaExc(null);
    setAba(1);
  };

  const listaFusos = FUSOS.some(([v]) => v === fuso)
    ? FUSOS
    : [[fuso, fuso.replace(/_/g, " ")], ...FUSOS];

  const botaoSalvar = (
    <button
      type="button"
      className="r-btn pri"
      onClick={salvar}
      disabled={saving || !novo}
    >
      {saving ? T("salvando") : T("salvar")}
    </button>
  );

  return (
    <div className="r-page">
      <header className="r-head">
        <div>
          <h1 className="r-title">
            {i18n.t("rebrand.config.secoes.horarios.titulo")}
          </h1>
          <p className="r-lead">
            {i18n.t("rebrand.config.secoes.horarios.descricao")}
          </p>
        </div>
        <div className="r-actions">
          <select
            className="r-sel re-hr-fuso"
            aria-label={T("fuso")}
            value={fuso}
            disabled={!novo}
            onChange={e => setFuso(e.target.value)}
          >
            {listaFusos.map(([v, nome]) => (
              <option key={v} value={v}>
                {nome}
              </option>
            ))}
            <optgroup label={T("fusoOutros")}>
              {timeZonesNames
                .filter(tz => !listaFusos.some(([v]) => v === tz))
                .map(tz => (
                  <option key={tz} value={tz}>
                    {tz.replace(/_/g, " ")}
                  </option>
                ))}
            </optgroup>
          </select>
          {botaoSalvar}
        </div>
      </header>

      {!novo && (
        <div className="r-note warn" role="status">
          <span>{T("formatoAntigo")}</span>
          <button
            type="button"
            className="r-btn sm"
            disabled={saving}
            onClick={() => {
              setRegras([
                {
                  days: ["mon", "tue", "wed", "thu", "fri"],
                  hours: [{ ...HORA_PADRAO }]
                }
              ]);
              setExcecoes([]);
              setSchedules({
                weeklyRules: [
                  {
                    days: ["mon", "tue", "wed", "thu", "fri"],
                    hours: [{ ...HORA_PADRAO }]
                  }
                ],
                overrides: [],
                timezone: fuso
              });
            }}
          >
            {i18n.t("settings.schedules.updateToNewFormat")}
          </button>
        </div>
      )}

      {!novo && (
        <div className="re-hr-legado">
          <SchedulesForm
            loading={saving}
            onSubmit={onSubmitSchedules}
            initialValues={schedules}
          />
        </div>
      )}

      {novo && (
        <>
          <div className="r-toolbar">
            <div
              className="r-seg"
              style={{ "--n": 2, "--i": aba }}
              role="tablist"
              aria-label={T("abas")}
            >
              <span className="r-seg-ind" />
              <button
                type="button"
                role="tab"
                aria-selected={aba === 0}
                className={aba === 0 ? "on" : ""}
                onClick={() => setAba(0)}
              >
                {T("abaSemana")}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={aba === 1}
                className={aba === 1 ? "on" : ""}
                onClick={() => setAba(1)}
              >
                {T("abaExcecoes")}
              </button>
            </div>
          </div>

          {aba === 0 && (
            <div className="r-cols">
              <section
                style={{
                  flex: "1.3 1 440px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 14
                }}
              >
                {regras.map((r, i) => (
                  <div className="r-card re-hr-card" key={i}>
                    <div className="r-f">
                      <b className="r-sp" style={{ fontWeight: 500 }}>
                        {T("regra", { n: i + 1 })}
                      </b>
                      <button
                        type="button"
                        className="r-ib"
                        aria-label={T("removerRegra")}
                        onClick={() => editarRegras(x => x.splice(i, 1))}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="r-f" style={{ gap: 6, flexWrap: "wrap" }}>
                      {DIAS.map((d, j) => {
                        const on = r.days.includes(d);
                        return (
                          <button
                            type="button"
                            key={d}
                            className={`r-chipbtn${on ? " on" : ""}`}
                            aria-pressed={on}
                            onClick={() =>
                              editarRegras(x => {
                                x[i].days = on
                                  ? x[i].days.filter(k => k !== d)
                                  : [...x[i].days, d];
                              })
                            }
                          >
                            {T("dias", { returnObjects: true })[j]}
                          </button>
                        );
                      })}
                    </div>
                    {r.hours.map((h, j) => (
                      <div className="r-f" style={{ gap: 8 }} key={j}>
                        <span className="r-sub" style={{ width: 28 }}>
                          {T("de")}
                        </span>
                        <input
                          className="r-in num re-hr-hora"
                          type="time"
                          aria-label={T("inicio")}
                          value={h.from}
                          onChange={e =>
                            editarRegras(x => {
                              x[i].hours[j].from = e.target.value;
                            })
                          }
                        />
                        <span className="r-sub">{T("ate")}</span>
                        <input
                          className="r-in num re-hr-hora"
                          type="time"
                          aria-label={T("fim")}
                          value={h.to}
                          onChange={e =>
                            editarRegras(x => {
                              x[i].hours[j].to = e.target.value;
                            })
                          }
                        />
                        <button
                          type="button"
                          className="r-ib"
                          aria-label={T("removerHorario")}
                          onClick={() =>
                            editarRegras(x => x[i].hours.splice(j, 1))
                          }
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      className="r-btn sm"
                      style={{ alignSelf: "flex-start" }}
                      onClick={() =>
                        editarRegras(x => x[i].hours.push({ ...HORA_PADRAO }))
                      }
                    >
                      <Plus size={14} />
                      {T("addHorario")}
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="r-ghost-row"
                  onClick={() =>
                    editarRegras(x =>
                      x.push({ days: [], hours: [{ ...HORA_PADRAO }] })
                    )
                  }
                >
                  <Plus size={16} />
                  {T("addRegra")}
                </button>
              </section>
              <aside style={{ flex: "1 1 340px" }}>
                <h2 className="r-h3" style={{ marginBottom: 16 }}>
                  {T("suaSemana")}
                </h2>
                <div className="r-col" style={{ gap: 14 }}>
                  {DIAS.map((d, j) => {
                    const blocos = blocosDoDia(d);
                    return (
                      <div key={d}>
                        <div
                          className="r-f"
                          style={{
                            justifyContent: "space-between",
                            fontSize: 13.5,
                            marginBottom: 6
                          }}
                        >
                          <span>
                            {T("diasLongos", { returnObjects: true })[j]}
                          </span>
                          <span className="r-sub num">
                            {blocos.length
                              ? blocos.map(b => b[2]).join(", ")
                              : T("fechado")}
                          </span>
                        </div>
                        <div className="re-hr-track">
                          {blocos.map((b, k) => (
                            <i
                              key={k}
                              style={{
                                left: `${(b[0] / 1440) * 100}%`,
                                width: `${((b[1] - b[0]) / 1440) * 100}%`
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div
                  className="r-f r-sub num"
                  style={{
                    justifyContent: "space-between",
                    fontSize: 12,
                    marginTop: 8
                  }}
                >
                  <span>0h</span>
                  <span>6h</span>
                  <span>12h</span>
                  <span>18h</span>
                  <span>24h</span>
                </div>
              </aside>
            </div>
          )}

          {aba === 1 && (
            <div>
              {novaExc && (
                <div className="r-card" style={{ marginBottom: 14 }}>
                  <h2 className="r-h2" style={{ marginBottom: 2 }}>
                    {T("novaExcecao")}
                  </h2>
                  <p className="r-sub" style={{ marginBottom: 14 }}>
                    {T("novaExcecaoLead")}
                  </p>
                  <div className="re-hr-form">
                    <label className="r-field">
                      {T("data")}
                      <input
                        className="r-in"
                        type="date"
                        value={novaExc.date}
                        onChange={e =>
                          setNovaExc({ ...novaExc, date: e.target.value })
                        }
                      />
                    </label>
                    <label className="r-field">
                      {T("repeticao")}
                      <select
                        className="r-sel"
                        value={novaExc.repeat}
                        onChange={e =>
                          setNovaExc({ ...novaExc, repeat: e.target.value })
                        }
                      >
                        <option value="none">{T("naoRepetir")}</option>
                        <option value="yearly">{T("todoAno")}</option>
                      </select>
                    </label>
                    <label className="r-field re-hr-full">
                      {T("descricao")}
                      <input
                        className="r-in"
                        type="text"
                        placeholder={T("descricaoDica")}
                        value={novaExc.label}
                        onChange={e =>
                          setNovaExc({ ...novaExc, label: e.target.value })
                        }
                      />
                    </label>
                    <div className="r-f re-hr-full">
                      <span className="r-sp">
                        <span
                          style={{
                            display: "block",
                            fontSize: 13.5,
                            fontWeight: 500
                          }}
                        >
                          {T("fechadoNoDia")}
                        </span>
                        <span className="r-hint">{T("fechadoNoDiaDica")}</span>
                      </span>
                      <button
                        type="button"
                        className={`r-sw${novaExc.closed ? " on" : ""}`}
                        role="switch"
                        aria-checked={novaExc.closed}
                        aria-label={T("fechadoNoDia")}
                        onClick={() =>
                          setNovaExc({ ...novaExc, closed: !novaExc.closed })
                        }
                      />
                    </div>
                    {!novaExc.closed && (
                      <>
                        <label className="r-field">
                          {T("abre")}
                          <input
                            className="r-in num"
                            type="time"
                            value={novaExc.from}
                            onChange={e =>
                              setNovaExc({ ...novaExc, from: e.target.value })
                            }
                          />
                        </label>
                        <label className="r-field">
                          {T("fecha")}
                          <input
                            className="r-in num"
                            type="time"
                            value={novaExc.to}
                            onChange={e =>
                              setNovaExc({ ...novaExc, to: e.target.value })
                            }
                          />
                        </label>
                      </>
                    )}
                  </div>
                  <div
                    className="r-actions"
                    style={{ justifyContent: "flex-end" }}
                  >
                    <button
                      type="button"
                      className="r-btn ghost"
                      onClick={() => setNovaExc(null)}
                    >
                      {T("cancelar")}
                    </button>
                    <button
                      type="button"
                      className="r-btn pri"
                      disabled={!novaExc.date}
                      onClick={confirmarExcecao}
                    >
                      {T("adicionar")}
                    </button>
                  </div>
                </div>
              )}

              {excecoes.length === 0 && !novaExc && (
                <p className="r-sub" style={{ marginBottom: 14 }}>
                  {T("semExcecoes")}
                </p>
              )}
              <div className="r-list div">
                {excecoes.map((e, i) => (
                  <div className="r-row" style={{ gap: 18 }} key={i}>
                    <time
                      className="num"
                      style={{ flex: "0 0 110px", fontWeight: 500 }}
                    >
                      {dataLegivel(e.date)}
                    </time>
                    <span className="r-sp">
                      <b style={{ display: "block", fontWeight: 500 }}>
                        {e.label || "—"}
                      </b>
                      <span className="r-sub">
                        {e.repeat === "yearly"
                          ? T("repeteAno")
                          : T("soNesteAno")}
                      </span>
                    </span>
                    <span className={`r-badge${e.closed ? "" : " acc"}`}>
                      {e.closed
                        ? T("fechado")
                        : (e.hours || [])
                            .map(h => `${h.from} ${T("as")} ${h.to}`)
                            .join(", ")}
                    </span>
                    <button
                      type="button"
                      className="r-ib"
                      aria-label={T("removerExcecao")}
                      onClick={() =>
                        setExcecoes(excecoes.filter((_, j) => j !== i))
                      }
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
              {!novaExc && (
                <button
                  type="button"
                  className="r-ghost-row"
                  style={{ marginTop: 14 }}
                  onClick={() => setNovaExc({ ...EXCECAO_VAZIA })}
                >
                  <Plus size={16} />
                  {T("addExcecao")}
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Horarios;
