import React, { useContext, useEffect, useReducer, useState } from "react";
import { CircularProgress, Tooltip } from "@material-ui/core";
import { ChevronDown, ChevronUp, Info, Pencil, Plus } from "lucide-react";

import { toast } from "react-toastify";
import { i18n } from "../../translate/i18n";
import toastError from "../../errors/toastError";
import api from "../../services/api";
import QueueModal from "../../components/QueueModal";
import AbasSecao from "../../layout/AbasSecao";
import StardewEmblem from "../../components/StardewEmblem";
import JanelaContatos from "../Contacts/JanelaContatos";
import { SocketContext } from "../../context/Socket/SocketContext";
import { WhatsAppsContext } from "../../context/WhatsApp/WhatsAppsContext";
import { isOfficialApiConnection } from "../../helpers/officialApiRestriction";
import { classeAvatar, iniciais } from "../Dashboard/inicioDados";
import { partesHora, resumoHorario, usuariosDaFila } from "./filasDados";
import "./filas.css";

const t = (chave, opcoes) => i18n.t(`rebrand.filas.${chave}`, opcoes);

const MAX_AVATARES = 3;

const reducer = (state, action) => {
  if (action.type === "SET_QUEUES") {
    return action.payload;
  }

  if (action.type === "UPDATE_QUEUES") {
    const queue = action.payload;
    const queueIndex = state.findIndex(u => u.id === queue.id);

    if (queueIndex === -1) {
      return [...state, queue];
    }

    return state.map(item => (item.id === queue.id ? queue : item));
  }

  if (action.type === "DELETE_QUEUE") {
    return state.filter(queue => queue.id !== action.payload);
  }

  return state;
};

const move = (list, from, to) => {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};

// "08:00" -> "8h" / "8h30" (pt, fr) ou "08:00" (demais), conforme o idioma.
const hora = texto => {
  const p = partesHora(texto);
  return p.m === "00" ? t("horario.cheia", p) : t("horario.minuto", p);
};
const faixa = (de, ate) => t("horario.faixa", { de, ate });

const textoHorario = fila => {
  const r = resumoHorario(fila.schedules);
  if (r.tipo === "faixa") {
    return {
      texto: r.faixas.map(f => faixa(hora(f.from), hora(f.to))).join(", "),
      dica: null
    };
  }
  if (r.tipo === "varia") {
    return {
      texto: t("horario.varia"),
      dica: r.hoje
        ? t("horario.hoje", {
            faixa: r.hoje.map(f => faixa(hora(f.from), hora(f.to))).join(", ")
          })
        : t("horario.hojeFechado")
    };
  }
  return { texto: t("horario.sem"), dica: null };
};

const Queues = () => {
  const [queues, dispatch] = useReducer(reducer, []);
  const [loading, setLoading] = useState(false);
  const [usuarios, setUsuarios] = useState([]);
  const [schedulesPorFila, setSchedulesPorFila] = useState(false);
  // "Guardar a conversa na fila" = setting outOfHoursAction da empresa
  // (pending mantém na fila; closed fecha a conversa).
  const [guardarNaFila, setGuardarNaFila] = useState(true);
  const [guardarOriginal, setGuardarOriginal] = useState(true);

  const [queueModalOpen, setQueueModalOpen] = useState(false);
  const [selectedQueue, setSelectedQueue] = useState(null);
  const [announcement, setAnnouncement] = useState("");

  const [ausenciaAberta, setAusenciaAberta] = useState(false);
  const [ausenciaFilaId, setAusenciaFilaId] = useState("");
  const [ausenciaTexto, setAusenciaTexto] = useState("");
  const [ausenciaSalvando, setAusenciaSalvando] = useState(false);

  const socketManager = useContext(SocketContext);
  const { whatsApps = [] } = useContext(WhatsAppsContext) || {};

  const fetchQueues = async () => {
    const { data } = await api.get("/queue");
    dispatch({ type: "SET_QUEUES", payload: data });
  };

  // Atendentes por fila: /users ja devolve `queues` de cada usuario.
  const fetchUsuarios = async () => {
    try {
      const { data } = await api.get("/users/", { params: { pageNumber: 1 } });
      setUsuarios(Array.isArray(data?.users) ? data.users : []);
    } catch (err) {
      setUsuarios([]);
    }
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        await fetchQueues();
      } catch (err) {
        toastError(err);
      } finally {
        setLoading(false);
      }
    })();
    fetchUsuarios();
    api
      .get("/settings")
      .then(({ data }) => {
        const lista = Array.isArray(data) ? data : [];
        const tipo = lista.find(d => d.key === "scheduleType");
        setSchedulesPorFila(tipo?.value === "queue");
        const acao = lista.find(d => d.key === "outOfHoursAction");
        const guardar = (acao?.value || "pending") !== "closed";
        setGuardarNaFila(guardar);
        setGuardarOriginal(guardar);
      })
      .catch(() => setSchedulesPorFila(false));
  }, []);

  useEffect(() => {
    const companyId = localStorage.getItem("companyId");
    const socket = socketManager.GetSocket(companyId);

    const onQueue = data => {
      if (data.action === "update" || data.action === "create") {
        dispatch({ type: "UPDATE_QUEUES", payload: data.queue });
      }

      if (data.action === "reorder") {
        dispatch({ type: "SET_QUEUES", payload: data.queues });
      }

      if (data.action === "delete") {
        dispatch({ type: "DELETE_QUEUE", payload: data.queueId });
      }
    };

    socket.on(`company-${companyId}-queue`, onQueue);

    return () => {
      // Antes chamava socket.disconnect(), derrubando o socket compartilhado
      // da aplicação inteira ao sair desta tela.
      socket.off(`company-${companyId}-queue`, onQueue);
    };
  }, [socketManager]);

  const handleOpenQueueModal = () => {
    setSelectedQueue(null);
    setQueueModalOpen(true);
  };

  const handleCloseQueueModal = () => {
    setQueueModalOpen(false);
    setSelectedQueue(null);
    fetchQueues().catch(toastError);
    fetchUsuarios();
  };

  const handleEditQueue = queue => {
    setSelectedQueue(queue);
    setQueueModalOpen(true);
  };

  const handleMove = async (from, to) => {
    if (to < 0 || to >= queues.length) return;
    const previous = queues;
    const next = move(queues, from, to);

    setAnnouncement(
      i18n.t("queues.moved", {
        name: queues[from]?.name || "",
        position: to + 1,
        total: queues.length
      })
    );
    dispatch({ type: "SET_QUEUES", payload: next });

    try {
      await api.put("/queue/reorder", {
        items: next.map((queue, index) => ({ id: queue.id, order: index }))
      });
    } catch (err) {
      dispatch({ type: "SET_QUEUES", payload: previous });
      toastError(err);
    }
  };

  const abrirAusencia = () => {
    const primeira = queues[0];
    setAusenciaFilaId(primeira ? primeira.id : "");
    setAusenciaTexto(primeira?.outOfHoursMessage || "");
    setGuardarNaFila(guardarOriginal);
    setAusenciaAberta(true);
  };

  const trocarFilaAusencia = id => {
    const fila = queues.find(q => q.id === id);
    setAusenciaFilaId(id);
    setAusenciaTexto(fila?.outOfHoursMessage || "");
  };

  const salvarAusencia = async () => {
    const fila = queues.find(q => q.id === ausenciaFilaId);
    if (!fila) return;
    setAusenciaSalvando(true);
    try {
      await api.put(`/queue/${fila.id}`, {
        name: fila.name,
        color: fila.color,
        greetingMessage: fila.greetingMessage,
        outOfHoursMessage: ausenciaTexto
      });
      dispatch({
        type: "UPDATE_QUEUES",
        payload: { ...fila, outOfHoursMessage: ausenciaTexto }
      });
      if (guardarNaFila !== guardarOriginal) {
        await api.put("/settings/outOfHoursAction", {
          value: guardarNaFila ? "pending" : "closed"
        });
        setGuardarOriginal(guardarNaFila);
      }
      toast.success(t("ausencia.salva"));
      setAusenciaAberta(false);
    } catch (err) {
      toastError(err);
    } finally {
      setAusenciaSalvando(false);
    }
  };

  const conexaoPadrao =
    whatsApps.find(w => w.isDefault) ||
    (whatsApps.length ? whatsApps[0] : null);
  const saudacao = conexaoPadrao?.greetingMessage?.trim() || "";
  const temOficial = whatsApps.some(isOfficialApiConnection);

  const renderLinha = (queue, index) => {
    const gente = usuariosDaFila(usuarios, queue.id);
    const horario = textoHorario(queue);
    return (
      <div key={queue.id} className="r-row ew-filas-row sv-queue-card">
        <span className="ew-filas-ud sv-queue-handle">
          <button
            type="button"
            className="r-ib"
            aria-label={t("subir")}
            disabled={index === 0}
            onClick={() => handleMove(index, index - 1)}
          >
            <ChevronUp size={14} />
          </button>
          <button
            type="button"
            className="r-ib"
            aria-label={t("descer")}
            disabled={index === queues.length - 1}
            onClick={() => handleMove(index, index + 1)}
          >
            <ChevronDown size={14} />
          </button>
        </span>
        <kbd className="r-kbd ew-filas-n sv-queue-count">{index + 1}</kbd>
        <span
          className="r-dot ew-filas-cor sv-queue-stripe"
          style={{ background: queue.color }}
        />
        <span className="r-sp">
          <b className="ew-filas-nome">{queue.name}</b>
          <span className="r-sub r-trunc ew-filas-sub">
            {queue.greetingMessage || t("semSaudacao")}
          </span>
        </span>
        <span
          className="r-avs"
          aria-label={
            gente.length
              ? t("atendentes", {
                  nomes: gente.map(u => u.name).join(", "),
                  interpolation: { escapeValue: false }
                })
              : t("semAtendentes")
          }
          title={gente.map(u => u.name).join(", ") || undefined}
        >
          {gente.slice(0, MAX_AVATARES).map(u => (
            <span key={u.id} className={`r-av s ${classeAvatar(u.id)}`}>
              {iniciais(u.name)}
            </span>
          ))}
        </span>
        <Tooltip
          title={horario.dica || ""}
          disableHoverListener={!horario.dica}
        >
          <span className="r-sub num ew-filas-hora">{horario.texto}</span>
        </Tooltip>
        <button
          type="button"
          className="r-ib"
          aria-label={t("editar")}
          onClick={() => handleEditQueue(queue)}
        >
          <Pencil size={16} />
        </button>
      </div>
    );
  };

  return (
    <div className="r-page sv-operations sv-screen-queues">
      <QueueModal
        open={queueModalOpen}
        onClose={handleCloseQueueModal}
        queueId={selectedQueue?.id}
      />

      <header className="r-head">
        <div>
          <StardewEmblem item="chest" />
          <h1 className="r-title">{t("titulo")}</h1>
          <p className="r-lead">{t("lead")}</p>
        </div>
        <div className="r-actions">
          <button
            type="button"
            className="r-btn pri"
            onClick={handleOpenQueueModal}
          >
            <Plus size={16} />
            {t("nova")}
          </button>
        </div>
      </header>
      <AbasSecao naPagina />

      <div className="r-cols">
        <section className="ew-filas-sec">
          {loading && (
            <div className="ew-filas-carga">
              <CircularProgress size={28} />
            </div>
          )}
          {!loading && queues.length === 0 && (
            <div className="ew-filas-vazio">{t("vazio")}</div>
          )}
          <div className="r-list div">{queues.map(renderLinha)}</div>

          <div className="r-set ew-filas-set">
            <div>
              <b>{t("fallback.titulo")}</b>
              <p>{t("fallback.texto")}</p>
            </div>
            <Tooltip title={t("fallback.motivo")}>
              <span>
                <button
                  type="button"
                  className="r-sw ew-filas-sw"
                  role="switch"
                  aria-checked="false"
                  aria-label={t("fallback.rotulo")}
                  disabled
                />
              </span>
            </Tooltip>
          </div>
          <div className="r-set">
            <div>
              <b>{t("ausencia.titulo")}</b>
              <p>{t("ausencia.texto")}</p>
            </div>
            <Tooltip title={queues.length ? "" : t("ausencia.semFila")}>
              <span>
                <button
                  type="button"
                  className="r-btn sm"
                  onClick={abrirAusencia}
                  disabled={!queues.length}
                >
                  {t("ausencia.botao")}
                </button>
              </span>
            </Tooltip>
          </div>
        </section>

        <aside className="ew-filas-aside">
          <h2 className="r-h3">{t("previa.titulo")}</h2>
          <div className="r-phone">
            <div className="r-msg me ew-filas-msg">{t("previa.cliente")}</div>
            <div className="r-msg ew-filas-msg">
              {saudacao || (
                <span className="ew-filas-apagado">
                  {t("previa.semSaudacao")}
                </span>
              )}
            </div>
            <div className="r-msg ew-filas-msg ew-filas-menu">
              {queues.map((queue, index) => (
                <span key={queue.id}>
                  <b>{index + 1}</b> {queue.name}
                </span>
              ))}
            </div>
            <span className="r-msg-meta">{t("previa.responda")}</span>
          </div>
        </aside>
      </div>

      <div className="ew-filas-live" aria-live="polite">
        {announcement}
      </div>

      <JanelaContatos
        aberta={ausenciaAberta}
        aoFechar={() => setAusenciaAberta(false)}
        titulo={t("ausencia.titulo")}
        lead={t("ausencia.texto")}
        okTxt={t("ausencia.salvar")}
        okDesabilitado={!ausenciaFilaId}
        ocupado={ausenciaSalvando}
        aoConfirmar={salvarAusencia}
        cancelarTxt={t("cancelar")}
      >
        {queues.length > 1 && (
          <label className="r-field" style={{ flex: "1 1 100%" }}>
            {t("ausencia.fila")}
            <select
              className="r-sel"
              value={ausenciaFilaId}
              onChange={e => trocarFilaAusencia(Number(e.target.value))}
            >
              {queues.map(queue => (
                <option key={queue.id} value={queue.id}>
                  {queue.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="r-field" style={{ flex: "1 1 100%" }}>
          {t("ausencia.mensagem")}
          <textarea
            className="r-ta"
            rows={3}
            value={ausenciaTexto}
            onChange={e => setAusenciaTexto(e.target.value)}
          />
        </label>
        <div className="r-f" style={{ flex: "1 1 100%" }}>
          <span className="r-sp">
            <span className="ew-filas-chave">{t("ausencia.guardar")}</span>
            <span className="r-hint">{t("ausencia.guardarDica")}</span>
          </span>
          <button
            type="button"
            className={"r-sw" + (guardarNaFila ? " on" : "")}
            role="switch"
            aria-checked={guardarNaFila}
            aria-label={t("ausencia.guardar")}
            onClick={() => setGuardarNaFila(v => !v)}
          />
        </div>
        {!schedulesPorFila && (
          <div className="r-note" style={{ flex: "1 1 100%" }}>
            <Info size={16} aria-hidden="true" className="ew-filas-nota-ic" />
            <span>{t("ausencia.avisoHorario")}</span>
          </div>
        )}
        {temOficial && (
          <div className="r-note" style={{ flex: "1 1 100%" }}>
            <Info size={16} aria-hidden="true" className="ew-filas-nota-ic" />
            <span>{t("ausencia.avisoOficial")}</span>
          </div>
        )}
      </JanelaContatos>
    </div>
  );
};

export default Queues;
