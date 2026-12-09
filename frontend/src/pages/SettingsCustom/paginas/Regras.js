import React, { useState } from "react";
import { toast } from "react-toastify";
import { Tooltip } from "@material-ui/core";
import { ChevronRight } from "lucide-react";
import Options from "../../../components/Settings/Options";
import useSettings from "../../../hooks/useSettings";
import useWhatsApps from "../../../hooks/useWhatsApps";
import { isOfficialApiConnection } from "../../../helpers/officialApiRestriction";
import { i18n } from "../../../translate/i18n";
import "./regras.css";

const T = (k, o) => i18n.t(`rebrand.regras.${k}`, o);

// Chaves ja exibidas nesta tela (nao repetir no bloco "Avancado").
const CHAVES_DA_TELA = [
  "userRating",
  "call",
  "CheckMsgIsGroup",
  "ticketAcceptedMessage",
  "transferMessage"
];

const ligado = v => v === "enabled";

// Regras de atendimento (ReConfiguracoes). Rascunho + barra "alteracoes nao
// salvas"; salva em lote com PUT /settings/:key (um por chave alterada).
const Regras = ({
  settings,
  settingsStatus,
  onSettingSaved,
  retrySettings,
  scheduleTypeChanged
}) => {
  const { update } = useSettings();
  const { whatsApps } = useWhatsApps();
  const [rascunho, setRascunho] = useState({});
  const [salvando, setSalvando] = useState(false);
  const [msgAberta, setMsgAberta] = useState({});

  const lista = Array.isArray(settings) ? settings : [];
  const salvo = (chave, padrao) =>
    lista.find(s => s.key === chave)?.value ?? padrao;

  // So conexoes oficiais: a central de voz (Baileys) nao existe.
  const soOficial =
    Array.isArray(whatsApps) &&
    whatsApps.length > 0 &&
    whatsApps.every(isOfficialApiConnection);

  const motivoBackend = T("motivoBackend");

  const grupos = [
    {
      id: "distribuicao",
      itens: [
        {
          id: "ver",
          tipo: "escolha",
          opcoes: T("opcoes.ver", { returnObjects: true }),
          off: motivoBackend
        },
        {
          id: "limite",
          tipo: "escolha",
          opcoes: T("opcoes.limite", { returnObjects: true }),
          off: motivoBackend
        },
        { id: "fila", tipo: "chave", off: motivoBackend },
        { id: "transferir", tipo: "chave", off: motivoBackend }
      ]
    },
    {
      id: "mensagens",
      itens: [
        {
          id: "saudacao",
          tipo: "texto",
          chave: "ticketAcceptedMessage",
          padrao: "",
          placeholder: i18n.t("settings.ticketAcceptedMessage.placeholder")
        },
        {
          id: "aviso",
          tipo: "texto",
          chave: "transferMessage",
          padrao: "",
          placeholder: i18n.t("settings.transferMessage.placeholder")
        },
        {
          // Existe como "gestao de horario" (scheduleType): ligado = por
          // empresa (ou o modo atual), desligado = disabled.
          id: "fora",
          tipo: "chave",
          chave: "scheduleType",
          padrao: "disabled",
          estaOn: v => v !== "disabled",
          alternar: v => (v === "disabled" ? "company" : "disabled")
        },
        {
          id: "avaliacao",
          tipo: "chave",
          chave: "userRating",
          padrao: "disabled",
          estaOn: ligado,
          alternar: v => (ligado(v) ? "disabled" : "enabled")
        }
      ]
    },
    {
      id: "privacidade",
      itens: [
        { id: "numero", tipo: "chave", off: motivoBackend },
        { id: "assinatura", tipo: "chave", off: motivoBackend },
        { id: "apagar", tipo: "chave", off: T("motivoApagadas") }
      ]
    },
    {
      id: "ligacoes",
      itens: [
        {
          id: "ligacao",
          tipo: "escolha",
          chave: "call",
          padrao: "disabled",
          // valor gravado de cada opcao ("central de voz" nao tem valor).
          valores: ["disabled", "enabled", null],
          opcoes: T("opcoes.ligacao", { returnObjects: true }),
          opcaoOff: { 2: T("motivoVoz") },
          off: undefined
        },
        {
          id: "grupos",
          tipo: "chave",
          chave: "CheckMsgIsGroup",
          padrao: "enabled",
          estaOn: ligado,
          alternar: v => (ligado(v) ? "disabled" : "enabled")
        }
      ]
    }
  ];

  const valorAtual = it =>
    Object.prototype.hasOwnProperty.call(rascunho, it.id)
      ? rascunho[it.id]
      : it.chave
        ? salvo(it.chave, it.padrao)
        : undefined;

  const mudar = (it, valor) => {
    const original = it.chave ? salvo(it.chave, it.padrao) : undefined;
    setRascunho(r => {
      const novo = { ...r };
      if (valor === original) delete novo[it.id];
      else novo[it.id] = valor;
      return novo;
    });
  };

  const itensPorId = {};
  grupos.forEach(g => g.itens.forEach(it => (itensPorId[it.id] = it)));
  const pendentes = Object.keys(rascunho).filter(id => itensPorId[id]?.chave);
  const sujo = pendentes.length > 0;

  const descartar = () => {
    setRascunho({});
    setMsgAberta({});
  };

  const salvar = async () => {
    setSalvando(true);
    const restante = { ...rascunho };
    try {
      for (const id of pendentes) {
        const it = itensPorId[id];
        const valor = rascunho[id];
        await update({ key: it.chave, value: valor });
        if (typeof onSettingSaved === "function") {
          onSettingSaved(it.chave, valor);
        }
        if (it.chave === "scheduleType" && scheduleTypeChanged) {
          scheduleTypeChanged(valor);
        }
        delete restante[id];
      }
      toast.success(i18n.t("settings.success"));
    } catch (e) {
      toast.error(i18n.t("settings.saveError", { defaultValue: "Error" }));
    } finally {
      setRascunho(restante);
      setSalvando(false);
    }
  };

  const envolver = (motivo, filho) =>
    motivo ? (
      <Tooltip title={motivo} arrow>
        <span className="re-regras-ctl">{filho}</span>
      </Tooltip>
    ) : (
      filho
    );

  const controle = it => {
    const nome = T(`itens.${it.id}.nome`);
    const v = valorAtual(it);
    const bloqueado = !!it.off;

    if (it.tipo === "chave") {
      const on = it.chave ? it.estaOn(v) : false;
      return envolver(
        it.off,
        <button
          type="button"
          className={`r-sw${on ? " on" : ""}${bloqueado ? " re-regras-off" : ""}`}
          role="switch"
          aria-checked={on}
          aria-label={nome}
          disabled={bloqueado}
          onClick={() => mudar(it, it.alternar(v))}
        />
      );
    }

    if (it.tipo === "escolha") {
      const indice = it.valores ? Math.max(0, it.valores.indexOf(v)) : 0;
      return envolver(
        it.off,
        <select
          className={`r-sel${bloqueado ? " re-regras-off" : ""}`}
          style={{ width: 250 }}
          aria-label={nome}
          disabled={bloqueado}
          value={indice}
          onChange={e => {
            const novo = it.valores?.[Number(e.target.value)];
            if (novo) mudar(it, novo);
          }}
        >
          {it.opcoes.map((o, i) => {
            const motivo =
              (it.opcaoOff && it.opcaoOff[i]) ||
              (it.id === "ligacao" && i === 2 && soOficial && T("motivoVoz"));
            const sem = it.valores && it.valores[i] === null;
            return (
              <option
                key={o}
                value={i}
                disabled={sem || !!motivo}
                title={motivo || undefined}
              >
                {o}
              </option>
            );
          })}
        </select>
      );
    }

    // texto: mensagem editavel em linha
    const aberta = !!msgAberta[it.id];
    return (
      <div className="re-regras-msg">
        <button
          type="button"
          className="r-btn sm"
          aria-expanded={aberta}
          onClick={() => setMsgAberta(m => ({ ...m, [it.id]: !aberta }))}
        >
          {aberta ? T("fecharMsg") : T("editarMsg")}
        </button>
        {aberta && (
          <>
            <textarea
              className="r-ta"
              rows={4}
              aria-label={nome}
              placeholder={it.placeholder}
              value={v}
              onChange={e => mudar(it, e.target.value)}
            />
            <span className="r-hint">
              {i18n.t("settings.mustacheVariables.title")}{" "}
              {"{{firstname}} {{name}} {{user}} {{queue}}"}
            </span>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="r-page r-narrow">
      <header className="r-head">
        <div>
          <h1 className="r-title">
            {i18n.t("rebrand.config.secoes.regras.titulo")}
          </h1>
          <p className="r-lead">
            {i18n.t("rebrand.config.secoes.regras.descricao")}
          </p>
        </div>
        {sujo && (
          <div
            className="r-actions"
            style={{ animation: "r-rise .3s var(--ease) both" }}
          >
            <span className="r-badge warn">
              {pendentes.length === 1
                ? T("sujoUm")
                : T("sujoVarios", { count: pendentes.length })}
            </span>
            <button
              type="button"
              className="r-btn ghost"
              onClick={descartar}
              disabled={salvando}
            >
              {T("descartar")}
            </button>
            <button
              type="button"
              className="r-btn pri"
              onClick={salvar}
              disabled={salvando}
            >
              {salvando ? T("salvando") : T("salvar")}
            </button>
          </div>
        )}
      </header>

      {settingsStatus === "error" && (
        <div className="r-note warn" role="alert">
          <span>{i18n.t("loginExperience.settingsLoadError")}</span>
          {retrySettings && (
            <button type="button" className="r-btn sm" onClick={retrySettings}>
              {i18n.t("loginExperience.retrySettings")}
            </button>
          )}
        </div>
      )}

      {grupos.map(g => (
        <section key={g.id}>
          <h2 className="r-h2">{T(`grupos.${g.id}`)}</h2>
          {g.itens.map(it => (
            <div className="r-set" key={it.id}>
              <div>
                <b>{T(`itens.${it.id}.nome`)}</b>
                <p>{T(`itens.${it.id}.sobre`)}</p>
              </div>
              {controle(it)}
            </div>
          ))}
        </section>
      ))}

      {settingsStatus === "ready" && (
        <details className="re-regras-adv">
          <summary>
            <h2 className="r-h2">
              <ChevronRight size={16} aria-hidden="true" />
              {T("grupos.avancado")}
            </h2>
            <p>{T("avancadoSobre")}</p>
          </summary>
          <div className="re-regras-adv-body">
            <Options
              settings={settings}
              scheduleTypeChanged={scheduleTypeChanged}
              ocultar={CHAVES_DA_TELA}
            />
          </div>
        </details>
      )}
    </div>
  );
};

export default Regras;
