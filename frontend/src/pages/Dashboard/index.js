// Início (ReMain): tela de ação do sistema logado.
// Só usa dados e APIs que já existem; o que não tem dado real fica visível
// com estado vazio/desabilitado e o motivo, nunca com número fictício.
import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";
import { useHistory } from "react-router-dom";
import Tooltip from "@material-ui/core/Tooltip";
import {
  Inbox,
  MessageCircle,
  UserPlus,
  Megaphone,
  Download,
  Star
} from "lucide-react";

import { i18n } from "../../translate/i18n";
import api from "../../services/api.js";
import toastError from "../../errors/toastError";
import { AuthContext } from "../../context/Auth/AuthContext";
import { SocketContext } from "../../context/Socket/SocketContext.js";
import { WhatsAppsContext } from "../../context/WhatsApp/WhatsAppsContext";
import { canSeeScreen } from "../../helpers/screenAccess";
import { isOfficialApiConnection } from "../../helpers/officialApiRestriction";
import NewTicketModal from "../../components/NewTicketModal";
import ContactModal from "../../components/ContactModal";
import QrcodeModal from "../../components/QrcodeModal";
import ContactFlowReportDialog from "./ContactFlowReportDialog";
import { LINHAS_ESPERANDO, LINHAS_EQUIPE } from "./inicioLimiares";
import {
  COR_SEM_FILA,
  PERIODOS,
  barrasPorHora,
  classeAvatar,
  comparar,
  escalaCarga,
  esperaAtrasada,
  formatarDataHoje,
  formatarMin,
  formatarNumero,
  iniciais,
  minutosDesde,
  paramsDoPeriodo,
  periodoDoDia,
  primeiroNome,
  segundosParaMin,
  temContagemPorHora
} from "./inicioDados";
import "./inicio.css";

// Zero usa a forma plural ("0 conversas", como o design escreve "N conversas"):
// no i18next 19 a regra de pt/fr trata 0 como singular. Nas demais línguas
// 0 já é plural, então o resultado não muda.
const t = (chave, opcoes) => {
  const k = `rebrand.inicio.${chave}`;
  if (opcoes && opcoes.count === 0 && i18n.exists(`${k}_plural`))
    return i18n.t(`${k}_plural`, opcoes);
  return i18n.t(k, opcoes);
};

// "12 minutos" / "2 horas" / "3 dias" para a frase-resumo.
const tempoLongo = minutos => {
  if (minutos < 60) return t("tempoLongo.minuto", { count: minutos });
  if (minutos < 1440)
    return t("tempoLongo.hora", { count: Math.floor(minutos / 60) });
  return t("tempoLongo.dia", { count: Math.floor(minutos / 1440) });
};

// Ignora atalhos quando o foco está num campo ou há janela aberta.
const focoEmCampo = () => {
  const el = document.activeElement;
  if (!el) return false;
  const tag = el.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    el.isContentEditable
  );
};

const STATUS_CONECTADO = "CONNECTED";
const STATUS_CONECTANDO = "OPENING";

const Inicio = () => {
  const history = useHistory();
  const { user } = useContext(AuthContext);
  const socketManager = useContext(SocketContext);
  const { whatsApps = [] } = useContext(WhatsAppsContext) || {};
  const idioma = i18n.language;

  const [aba, setAba] = useState("agora");
  const [periodo, setPeriodo] = useState("hoje");
  const [agora, setAgora] = useState(() => new Date());

  const [status, setStatus] = useState(null);
  const [pendentes, setPendentes] = useState([]);
  const [stats, setStats] = useState({ atual: null, anterior: null });
  const [usuarios, setUsuarios] = useState({ carregando: false, lista: [] });

  const [novaConversaAberta, setNovaConversaAberta] = useState(false);
  const [novoContatoAberto, setNovoContatoAberto] = useState(false);
  const [exportarAberto, setExportarAberto] = useState(false);
  const [qrWhatsAppId, setQrWhatsAppId] = useState(null);
  const [atendendo, setAtendendo] = useState(null);

  const periodoAtivo = aba === "agora" ? "hoje" : periodo;
  const ctxComparar = periodoAtivo === "hoje" ? "hoje" : "periodo";

  // Mesma regra de visibilidade de Campanhas do menu (MainListItems.js).
  const administrador =
    user?.profile === "admin" || Array.isArray(user?.visibleScreens);
  const campanhasHabilitadas = !!localStorage.getItem("cshow");
  const campanhaMotivo = !administrador
    ? t("teclas.campanhaSoAdmin")
    : !campanhasHabilitadas
      ? t("teclas.campanhaDesabilitada")
      : null;

  useEffect(() => {
    if (user?.id && !canSeeScreen(user, "dashboard")) {
      window.location.href = "/tickets";
    }
  }, [user]);

  // Relógio para "há N minutos" e para a saudação.
  useEffect(() => {
    const id = setInterval(() => setAgora(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  const carregarStatus = useCallback(() => {
    api
      .get("/dashboard/status")
      .then(({ data }) => data && setStatus(data))
      .catch(() => {});
  }, []);

  const carregarPendentes = useCallback(() => {
    api
      .get("/tickets", {
        params: { status: "pending", showAll: "true", all: "true" }
      })
      .then(({ data }) => setPendentes(data?.tickets || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    carregarStatus();
    carregarPendentes();
  }, [carregarStatus, carregarPendentes]);

  // Tempo real: mesmos eventos que o painel já escutava.
  const atraso = useRef(null);
  useEffect(() => {
    const companyId = localStorage.getItem("companyId");
    const socket = socketManager.GetSocket(companyId);
    const atualizar = () => {
      clearTimeout(atraso.current);
      atraso.current = setTimeout(() => {
        carregarStatus();
        carregarPendentes();
      }, 400);
    };
    socket.on("userOnlineChange", atualizar);
    socket.on("counter", atualizar);
    return () => {
      clearTimeout(atraso.current);
      socket.disconnect();
    };
  }, [socketManager, carregarStatus, carregarPendentes]);

  // "Hoje"/período: segunda chamada à mesma API para o período anterior.
  useEffect(() => {
    let vivo = true;
    const { atual, anterior } = paramsDoPeriodo(periodoAtivo);
    setStats({ atual: null, anterior: null });
    Promise.all([
      api.get("/dashboard/tickets", { params: atual }).catch(() => null),
      api.get("/dashboard/tickets", { params: anterior }).catch(() => null)
    ]).then(([a, b]) => {
      if (!vivo) return;
      setStats({ atual: a?.data || null, anterior: b?.data || null });
    });
    if (aba === "des") {
      setUsuarios(u => ({ ...u, carregando: true }));
      api
        .get("/dashboard/users", { params: atual })
        .then(({ data }) => {
          if (vivo)
            setUsuarios({ carregando: false, lista: data?.userReport || [] });
        })
        .catch(() => vivo && setUsuarios({ carregando: false, lista: [] }));
    }
    return () => {
      vivo = false;
    };
  }, [periodoAtivo, aba]);

  // ---- dados derivados ----
  const totalPendentes = useMemo(
    () =>
      (status?.ticketsStatusSummary || [])
        .filter(i => i.status === "pending")
        .reduce((s, i) => s + Number(i.count || 0), 0),
    [status]
  );

  const filaEsperando = useMemo(
    () =>
      [...pendentes]
        .map(tk => ({ ...tk, _min: minutosDesde(tk.updatedAt, agora) }))
        .sort((a, b) => b._min - a._min),
    [pendentes, agora]
  );
  const maisAntigaMin = filaEsperando[0]?._min ?? 0;

  const abertasPorFila = useMemo(() => {
    const linhas = (status?.ticketsStatusSummary || [])
      .filter(i => i.status === "open")
      .map(i => ({
        id: i.queue?.id ?? "sem",
        nome: i.queue?.name || t("esperando.semFila"),
        cor: i.queue?.color || COR_SEM_FILA,
        n: Number(i.count || 0)
      }))
      .sort((a, b) => b.n - a.n);
    const max = Math.max(1, ...linhas.map(l => l.n));
    return {
      total: linhas.reduce((s, l) => s + l.n, 0),
      linhas: linhas.map(l => ({ ...l, pct: (l.n / max) * 100 }))
    };
  }, [status, idioma]); // eslint-disable-line react-hooks/exhaustive-deps

  const equipe = useMemo(() => {
    const todos = (status?.usersStatusSummary || []).map(u => ({
      id: u.id,
      nome: u.name,
      online: !!u.online,
      abertas: Number(u.openTicketsCount || 0)
    }));
    const escala = escalaCarga(todos);
    return {
      online: todos.filter(u => u.online).length,
      total: todos.length,
      linhas: [...todos]
        .sort((a, b) => b.online - a.online || b.abertas - a.abertas)
        .slice(0, LINHAS_EQUIPE)
        .map(u => ({ ...u, carga: Math.min(100, (u.abertas / escala) * 100) }))
    };
  }, [status]);

  const est = stats.atual?.ticketStatistics || {};
  const estAnt = stats.anterior?.ticketStatistics;
  const cmp = (tipo, campo) =>
    stats.anterior
      ? comparar(
          tipo,
          est[campo],
          estAnt?.[campo],
          i18n.t.bind(i18n),
          ctxComparar
        )
      : null;
  const stripStats = [
    {
      k: "resolvidas",
      valor: formatarNumero(est.totalClosed, idioma),
      c: cmp("pct", "totalClosed")
    },
    {
      k: "contatos",
      valor: formatarNumero(est.newContacts, idioma),
      c: cmp("abs", "newContacts")
    },
    {
      k: "espera",
      valor: formatarMin(segundosParaMin(est.avgWaitTime), i18n.t.bind(i18n)),
      c: cmp("tempo", "avgWaitTime")
    },
    {
      k: "atendimento",
      valor: formatarMin(
        segundosParaMin(est.avgServiceTime),
        i18n.t.bind(i18n)
      ),
      c: cmp("tempo", "avgServiceTime")
    }
  ];

  const porHoraDisponivel =
    !stats.atual || temContagemPorHora(stats.atual.ticketCounters);
  const barras = useMemo(
    () => barrasPorHora(stats.atual?.ticketCounters),
    [stats.atual]
  );

  // ---- ações ----
  const irParaFila = () => history.push("/tickets");
  const abrirCampanhas = () => {
    if (!campanhaMotivo) history.push("/campaigns");
  };

  const atender = async (e, ticket) => {
    e.preventDefault();
    e.stopPropagation();
    setAtendendo(ticket.id);
    try {
      await api.put(`/tickets/${ticket.id}`, {
        status: "open",
        userId: user?.id
      });
      history.push(`/tickets/${ticket.uuid}`);
    } catch (err) {
      toastError(err);
    } finally {
      setAtendendo(null);
    }
  };

  const reconectar = w => {
    if (!isOfficialApiConnection(w) && w.status === "qrcode") {
      setQrWhatsAppId(w.id);
      return;
    }
    history.push("/connections");
  };

  // Atalhos F / N / C / M (as teclas mostradas no design).
  const janelaAberta =
    novaConversaAberta || novoContatoAberto || exportarAberto || !!qrWhatsAppId;
  const acoesTecla = useRef({});
  acoesTecla.current = {
    f: irParaFila,
    n: () => setNovaConversaAberta(true),
    c: () => setNovoContatoAberto(true),
    m: abrirCampanhas
  };
  useEffect(() => {
    if (aba !== "agora" || janelaAberta) return undefined;
    const aoTeclar = e => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || focoEmCampo())
        return;
      if (document.querySelector('[role="dialog"]')) return;
      const acao = acoesTecla.current[String(e.key).toLowerCase()];
      if (acao) {
        e.preventDefault();
        acao();
      }
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [aba, janelaAberta]);

  if (!canSeeScreen(user, "dashboard")) {
    return <div />;
  }

  // ---- textos do topo ----
  const nome = primeiroNome(user?.name);
  const parte = periodoDoDia(agora);
  const saudacao = nome
    ? t(`saudacao.${parte}`, { nome })
    : t(`saudacaoSemNome.${parte}`);
  const resumo =
    totalPendentes === 0
      ? t("resumo.nenhuma")
      : totalPendentes === 1
        ? t("resumo.uma", { tempo: tempoLongo(maisAntigaMin) })
        : t("resumo.varias", {
            count: formatarNumero(totalPendentes, idioma),
            tempo: tempoLongo(maisAntigaMin)
          });

  const teclas = [
    {
      k: "F",
      cls: "r-key acc",
      Icone: Inbox,
      titulo: t("teclas.atenderFila"),
      sub: t("teclas.pessoasEsperando", { count: totalPendentes }),
      acao: irParaFila
    },
    {
      k: "N",
      cls: "r-key",
      Icone: MessageCircle,
      titulo: t("teclas.novaConversa"),
      sub: t("teclas.chamarContato"),
      acao: () => setNovaConversaAberta(true)
    },
    {
      k: "C",
      cls: "r-key",
      Icone: UserPlus,
      titulo: t("teclas.novoContato"),
      sub: t("teclas.cadastrarAlguem"),
      acao: () => setNovoContatoAberto(true)
    },
    {
      k: "M",
      cls: "r-key",
      Icone: Megaphone,
      titulo: t("teclas.novaCampanha"),
      sub: t("teclas.avisarLista"),
      acao: abrirCampanhas,
      motivo: campanhaMotivo
    }
  ];

  const indicePeriodo = PERIODOS.indexOf(periodo);

  return (
    <div className="r-page re-inicio" style={{ gap: 36 }}>
      <header className="r-head" style={{ alignItems: "flex-start" }}>
        <div>
          <p className="r-sub r-enter">{formatarDataHoje(agora, idioma)}</p>
          <h1 className="r-display r-enter d1" style={{ marginTop: 10 }}>
            {saudacao}
          </h1>
          <p
            className="r-display r-enter d2"
            style={{ color: "var(--muted)", maxWidth: 780 }}
          >
            {resumo}
          </p>
        </div>
        <div
          className="r-seg"
          style={{ "--n": 2, "--i": aba === "agora" ? 0 : 1 }}
          role="tablist"
          aria-label={t("visao")}
        >
          <span className="r-seg-ind" />
          <button
            type="button"
            role="tab"
            aria-selected={aba === "agora"}
            className={aba === "agora" ? "on" : ""}
            onClick={() => setAba("agora")}
          >
            {t("agora")}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={aba === "des"}
            className={aba === "des" ? "on" : ""}
            onClick={() => setAba("des")}
          >
            {t("desempenho")}
          </button>
        </div>
      </header>

      {aba === "agora" && (
        <>
          <div className="r-keys r-stagger">
            {teclas.map(({ k, cls, Icone, titulo, sub, acao, motivo }) => {
              const botao = (
                <button
                  key={k}
                  type="button"
                  className={cls + (motivo ? " re-inicio-off" : "")}
                  onClick={acao}
                  disabled={!!motivo}
                  aria-keyshortcuts={k}
                  title={motivo ? undefined : t("teclas.atalho", { tecla: k })}
                >
                  <Icone size={20} aria-hidden="true" />
                  <span>
                    <b>{titulo}</b>
                    <small>{sub}</small>
                  </span>
                  <kbd className="r-kbd">{k}</kbd>
                </button>
              );
              return motivo ? (
                <Tooltip key={k} title={motivo} arrow>
                  <span className="re-inicio-tip">{botao}</span>
                </Tooltip>
              ) : (
                botao
              );
            })}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 44 }}>
            <section style={{ flex: "1.6 1 420px", minWidth: 0 }}>
              <div className="r-f" style={{ marginBottom: 8 }}>
                <h2 className="r-h2">{t("esperando.titulo")}</h2>
                <span className="r-count warn">
                  {formatarNumero(totalPendentes, idioma)}
                </span>
                <span className="r-sp" />
                <a
                  className="r-link"
                  href="/tickets"
                  style={{ fontSize: 13 }}
                  onClick={e => {
                    e.preventDefault();
                    irParaFila();
                  }}
                >
                  {t("esperando.verTodas")}
                </a>
              </div>
              {filaEsperando.length === 0 ? (
                <p className="r-sub re-inicio-vazio">{t("esperando.vazio")}</p>
              ) : (
                <div className="r-list" style={{ margin: "0 -12px" }}>
                  {filaEsperando.slice(0, LINHAS_ESPERANDO).map(tk => {
                    const nomeContato = tk.contact?.name || tk.contact?.number;
                    return (
                      <div
                        key={tk.id}
                        className="r-row re-inicio-row"
                        role="link"
                        tabIndex={0}
                        onClick={() => history.push(`/tickets/${tk.uuid}`)}
                        onKeyDown={e => {
                          if (e.key === "Enter" && e.target === e.currentTarget)
                            history.push(`/tickets/${tk.uuid}`);
                        }}
                      >
                        <span
                          className={`r-av m ${classeAvatar(tk.contact?.id)}`}
                        >
                          {iniciais(nomeContato)}
                        </span>
                        <span className="r-sp">
                          <b style={{ fontWeight: 500, display: "block" }}>
                            {nomeContato}
                          </b>
                          <span
                            className="r-muted r-trunc"
                            style={{ display: "block", fontSize: 13 }}
                          >
                            {tk.lastMessage}
                          </span>
                        </span>
                        <span className="r-tag">
                          <i
                            style={{
                              background: tk.queue?.color || COR_SEM_FILA
                            }}
                          />
                          {tk.queue?.name || t("esperando.semFila")}
                        </span>
                        <span
                          className={
                            "r-badge num" +
                            (esperaAtrasada(tk._min) ? " warn" : "")
                          }
                          style={{ minWidth: 64, justifyContent: "center" }}
                        >
                          {formatarMin(tk._min, i18n.t.bind(i18n))}
                        </span>
                        <button
                          type="button"
                          className="r-btn sm"
                          disabled={atendendo === tk.id}
                          onClick={e => atender(e, tk)}
                        >
                          {t("esperando.atender")}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section
              style={{
                flex: "1 1 300px",
                minWidth: 0,
                display: "flex",
                flexDirection: "column",
                gap: 28
              }}
            >
              <div>
                <div className="r-f" style={{ marginBottom: 12 }}>
                  <h2 className="r-h2">{t("equipe.titulo")}</h2>
                  <span className="r-sp" />
                  <span className="r-sub">
                    {t("equipe.online", {
                      on: equipe.online,
                      total: equipe.total
                    })}
                  </span>
                </div>
                {equipe.linhas.length === 0 ? (
                  <p className="r-sub">{t("equipe.vazio")}</p>
                ) : (
                  <div className="r-col" style={{ gap: 14 }}>
                    {equipe.linhas.map(u => (
                      <div key={u.id} className="r-f" style={{ gap: 12 }}>
                        <span className={`r-av ${classeAvatar(u.id)}`}>
                          {iniciais(u.nome)}
                          <span
                            className={"r-pres" + (u.online ? "" : " off")}
                          />
                        </span>
                        <span className="r-sp">
                          <span
                            className="r-f"
                            style={{ justifyContent: "space-between" }}
                          >
                            <span style={{ fontWeight: 500 }}>{u.nome}</span>
                            <span className="r-sub num">
                              {t("equipe.conversas", { count: u.abertas })}
                            </span>
                          </span>
                          <span
                            className="r-meter"
                            style={{ display: "block", marginTop: 6 }}
                          >
                            <i style={{ width: `${u.carga}%` }} />
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div className="r-f" style={{ marginBottom: 10 }}>
                  <h2 className="r-h2">{t("canais.titulo")}</h2>
                  <span className="r-sp" />
                  <a
                    className="r-link"
                    href="/connections"
                    style={{ fontSize: 13 }}
                    onClick={e => {
                      e.preventDefault();
                      history.push("/connections");
                    }}
                  >
                    {t("canais.gerenciar")}
                  </a>
                </div>
                {whatsApps.length === 0 ? (
                  <p className="r-sub">{t("canais.vazio")}</p>
                ) : (
                  <div className="r-col" style={{ gap: 10, fontSize: 13.5 }}>
                    {whatsApps.map(w => {
                      if (w.status === STATUS_CONECTADO) {
                        return (
                          <div key={w.id} className="r-f">
                            <span className="r-dot ok" />
                            <span className="r-sp">{w.name}</span>
                            <span className="r-sub">
                              {t("canais.conectado")}
                            </span>
                          </div>
                        );
                      }
                      if (w.status === STATUS_CONECTANDO) {
                        return (
                          <div key={w.id} className="r-f">
                            <span className="r-dot off" />
                            <span className="r-sp">{w.name}</span>
                            <span className="r-sub">
                              {t("canais.conectando")}
                            </span>
                          </div>
                        );
                      }
                      return (
                        <div key={w.id} className="r-f">
                          <span
                            className="r-dot warn live"
                            style={{ color: "var(--signal)" }}
                          />
                          <span className="r-sp">{w.name}</span>
                          <button
                            type="button"
                            className="r-badge warn re-inicio-badge-btn"
                            onClick={() => reconectar(w)}
                          >
                            {t("canais.reconectar")}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          </div>
        </>
      )}

      {aba === "des" && (
        <div className="r-f" style={{ flexWrap: "wrap" }}>
          <div
            className="r-seg"
            style={{ "--n": 4, "--i": indicePeriodo }}
            role="tablist"
            aria-label={t("periodo")}
          >
            <span className="r-seg-ind" />
            {PERIODOS.map(p => (
              <button
                key={p}
                type="button"
                role="tab"
                aria-selected={p === periodo}
                className={p === periodo ? "on" : ""}
                onClick={() => setPeriodo(p)}
              >
                {t(`periodos.${p}`)}
              </button>
            ))}
          </div>
          <span className="r-sp" />
          <button
            type="button"
            className="r-btn"
            onClick={() => setExportarAberto(true)}
          >
            <Download size={16} aria-hidden="true" />
            {t("exportar")}
          </button>
        </div>
      )}

      <section>
        <div className="r-f" style={{ marginBottom: 12 }}>
          <h2 className="r-h2">{t(`periodos.${periodoAtivo}`)}</h2>
        </div>
        <div className="r-strip">
          {stripStats.map(s => (
            <div key={s.k} className="r-stat">
              <b>{s.valor}</b>
              <span>{t(`stats.${s.k}`)}</span>
              {s.c ? (
                <small className={s.c.baixa ? "down" : undefined}>
                  {s.c.texto}
                </small>
              ) : (
                stats.atual && (
                  <small className="re-inicio-semcmp">
                    {t(`comparar.semBase.${ctxComparar}`)}
                  </small>
                )
              )}
            </div>
          ))}
        </div>
      </section>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 44 }}>
        <section style={{ flex: "1.6 1 420px", minWidth: 0 }}>
          <div className="r-f" style={{ marginBottom: 18 }}>
            <h2 className="r-h2">{t("horas.titulo")}</h2>
            <span className="r-sp" />
            <span className="r-f r-sub" style={{ gap: 6 }}>
              <span className="r-dot acc" />
              {t("horas.abertas")}
            </span>
            <span className="r-f r-sub" style={{ gap: 6 }}>
              <span className="r-dot" style={{ background: "var(--wash-2)" }} />
              {t("horas.resolvidas")}
            </span>
          </div>
          {porHoraDisponivel ? (
            <>
              <div
                className="r-bars"
                role="img"
                aria-label={t("horas.aria", {
                  ini: barras.linhas[0]?.h,
                  fim: barras.linhas[barras.linhas.length - 1]?.h
                })}
              >
                {barras.linhas.map((b, k) => (
                  <div key={b.h} title={`${b.a} / ${b.b}`}>
                    <span
                      className="r-bar"
                      style={{ height: `${b.pa}%`, "--k": k }}
                    />
                    <span
                      className="r-bar b"
                      style={{ height: `${b.pb}%`, "--k": k }}
                    />
                  </div>
                ))}
              </div>
              <div
                className="r-f r-sub num"
                style={{ gap: 8, marginTop: 8, fontSize: 12 }}
              >
                {barras.linhas.map(b => (
                  <span key={b.h} style={{ flex: 1, textAlign: "center" }}>
                    {t("horas.rotulo", { h: b.h })}
                  </span>
                ))}
              </div>
            </>
          ) : (
            <Tooltip title={t("horas.semPorHora")} arrow>
              <div className="r-empty re-inicio-off" aria-disabled="true">
                {t("horas.indisponivel")}
              </div>
            </Tooltip>
          )}
        </section>

        <section style={{ flex: "1 1 300px", minWidth: 0 }}>
          <div className="r-f" style={{ marginBottom: 14 }}>
            <h2 className="r-h2">{t("filas.titulo")}</h2>
            <span className="r-sp" />
            <span className="r-sub num">
              {t("filas.total", {
                count: formatarNumero(abertasPorFila.total, idioma)
              })}
            </span>
          </div>
          {abertasPorFila.linhas.length === 0 ? (
            <p className="r-sub">{t("filas.vazio")}</p>
          ) : (
            <div className="r-col" style={{ gap: 14 }}>
              {abertasPorFila.linhas.map(f => (
                <div key={f.id}>
                  <div
                    className="r-f"
                    style={{ justifyContent: "space-between", fontSize: 13.5 }}
                  >
                    <span className="r-f" style={{ gap: 8 }}>
                      <span className="r-dot" style={{ background: f.cor }} />
                      {f.nome}
                    </span>
                    <span className="num r-muted">
                      {formatarNumero(f.n, idioma)}
                    </span>
                  </div>
                  <div className="r-meter" style={{ marginTop: 6 }}>
                    <i style={{ width: `${f.pct}%`, background: f.cor }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {aba === "des" && (
        <section>
          <h2 className="r-h2" style={{ marginBottom: 16 }}>
            {t("pessoa.titulo")}
          </h2>
          <div className="r-scroll">
            <table className="r-table">
              <thead>
                <tr>
                  <th>{t("pessoa.pessoa")}</th>
                  <th className="r">{t("pessoa.conversas")}</th>
                  <th className="r">{t("pessoa.resolvidas")}</th>
                  <th className="r">{t("pessoa.espera")}</th>
                  <th className="r">{t("pessoa.atendimento")}</th>
                  <th className="r">{t("pessoa.avaliacao")}</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.lista.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="dim">
                      {usuarios.carregando
                        ? t("pessoa.carregando")
                        : t("pessoa.vazio")}
                    </td>
                  </tr>
                ) : (
                  usuarios.lista.map(u => {
                    const nota = Number(u.averageRating);
                    const temNota = u.averageRating !== null && !isNaN(nota);
                    return (
                      <tr key={u.id}>
                        <td>
                          <span className="r-who">
                            <span className={`r-av ${classeAvatar(u.id)}`}>
                              {iniciais(u.name)}
                              <span
                                className={"r-pres" + (u.online ? "" : " off")}
                              />
                            </span>
                            <b>{u.name}</b>
                          </span>
                        </td>
                        <td className="r num">
                          {formatarNumero(u.totalTickets, idioma)}
                        </td>
                        <td className="r num">
                          {formatarNumero(u.closedTickets, idioma)}
                        </td>
                        <td className="r num dim">
                          {formatarMin(
                            segundosParaMin(u.avgWaitTime),
                            i18n.t.bind(i18n)
                          )}
                        </td>
                        <td className="r num dim">
                          {formatarMin(
                            segundosParaMin(u.avgServiceTime),
                            i18n.t.bind(i18n)
                          )}
                        </td>
                        <td className="r num">
                          <span
                            className="r-f"
                            style={{ justifyContent: "flex-end", gap: 5 }}
                            title={
                              temNota ? undefined : t("pessoa.semAvaliacao")
                            }
                          >
                            <Star
                              size={14}
                              aria-hidden="true"
                              style={{ color: "var(--signal)" }}
                            />
                            {temNota
                              ? formatarNumero(nota, idioma, {
                                  minimumFractionDigits: 1,
                                  maximumFractionDigits: 1
                                })
                              : "—"}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <ContactFlowReportDialog
        open={exportarAberto}
        onClose={() => setExportarAberto(false)}
      />
      <NewTicketModal
        modalOpen={novaConversaAberta}
        onClose={ticket => {
          setNovaConversaAberta(false);
          if (ticket !== undefined && ticket.uuid !== undefined) {
            history.push(`/tickets/${ticket.uuid}`);
          }
        }}
      />
      <ContactModal
        open={novoContatoAberto}
        onClose={() => setNovoContatoAberto(false)}
      />
      {qrWhatsAppId && (
        <QrcodeModal
          open={!!qrWhatsAppId}
          whatsAppId={qrWhatsAppId}
          onClose={() => setQrWhatsAppId(null)}
        />
      )}
    </div>
  );
};

export default Inicio;
