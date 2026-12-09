import React, {
  useState,
  useEffect,
  useReducer,
  useContext,
  useCallback
} from "react";
import { useHistory } from "react-router-dom";
import { Tooltip } from "@material-ui/core";
import {
  Check,
  ChevronDown,
  CreditCard,
  Building2,
  Download,
  ReceiptText,
  CodeXml
} from "lucide-react";
import moment from "moment";

import SubscriptionModal from "../../components/SubscriptionModal";
import api from "../../services/api";
import { safeValueFormat } from "../../helpers/safeValueFormat";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import { AuthContext } from "../../context/Auth/AuthContext";
import DialogoDadosFiscais from "../../components/NotaFiscal/DialogoDadosFiscais";
import useAtualizacaoNotas from "../../components/NotaFiscal/useAtualizacaoNotas";
import {
  baixarNotaFiscal,
  carregarDadosFiscais
} from "../../components/NotaFiscal/notaFiscalApi";
import { estadoNota } from "../../components/NotaFiscal/estadoNota";

import "./financeiro.css";

const reducer = (state, action) => {
  if (action.type === "LOAD_INVOICES") {
    const invoices = action.payload;
    const newItems = [];
    const next = [...state];

    invoices.forEach(invoice => {
      const index = next.findIndex(u => u.id === invoice.id);
      if (index !== -1) {
        next[index] = invoice;
      } else {
        newItems.push(invoice);
      }
    });

    return [...next, ...newItems];
  }

  if (action.type === "UPDATE_FISCAL_NOTE") {
    const { invoiceId, fiscalNote } = action.payload;
    return state.map(invoice =>
      invoice.id === invoiceId ? { ...invoice, fiscalNote } : invoice
    );
  }

  if (action.type === "RESET") {
    return [];
  }

  return state;
};

const t = (key, options) => i18n.t(`rebrand.financeiro.${key}`, options);

// Dica de item visivel porem indisponivel (sem backend). O span deixa o
// tooltip funcionar com elemento desabilitado.
const Indisponivel = ({ motivo, children }) => (
  <Tooltip title={motivo}>
    <span tabIndex={0} className="re-fin-off" aria-label={motivo}>
      {children}
    </span>
  </Tooltip>
);

const situacaoDe = invoice => {
  if (invoice.status === "paid") return "paga";
  const dias = moment(invoice.dueDate)
    .startOf("day")
    .diff(moment().startOf("day"), "days");
  return dias < 0 ? "vencida" : "aberta";
};

const BADGE_SITUACAO = { paga: "ok", aberta: "warn", vencida: "bad" };

const CelulaNota = ({ fatura, dadosFiscaisCompletos, onDados, podeEditar }) => {
  const [menu, setMenu] = useState(false);
  const estado = estadoNota(fatura, { dadosFiscaisCompletos });
  const paga = fatura.status === "paid";

  const baixar = async formato => {
    setMenu(false);
    try {
      await baixarNotaFiscal(
        "cliente",
        fatura.id,
        formato,
        fatura.fiscalNote?.number
      );
    } catch (err) {
      toastError(err);
    }
  };

  if (estado === "emitida") {
    const numero = fatura.fiscalNote?.number;
    return (
      <span className="re-fin-wrap">
        <button
          type="button"
          className="r-badge ok re-fin-badgebtn"
          onClick={() => setMenu(v => !v)}
          aria-haspopup="menu"
          aria-expanded={menu}
        >
          <Check size={12} />
          {numero ? t("nota.numero", { numero }) : t("nota.emitida")}
          <ChevronDown size={12} />
        </button>
        {menu && (
          <>
            <button
              type="button"
              className="re-fin-veil"
              aria-label={t("fechar")}
              onClick={() => setMenu(false)}
            />
            <div className="r-menu re-fin-menu" role="menu">
              {fatura.fiscalNote?.hasPdf !== false && (
                <button
                  type="button"
                  className="r-mi"
                  role="menuitem"
                  onClick={() => baixar("pdf")}
                >
                  <Download size={15} />
                  {t("nota.baixarPdf")}
                </button>
              )}
              {fatura.fiscalNote?.hasXml && (
                <button
                  type="button"
                  className="r-mi"
                  role="menuitem"
                  onClick={() => baixar("xml")}
                >
                  <CodeXml size={15} />
                  {t("nota.baixarXml")}
                </button>
              )}
            </div>
          </>
        )}
      </span>
    );
  }

  if (estado === "emEmissao") {
    return (
      <span className="r-badge" title={t("nota.emissaoDica")}>
        <span className="r-spin" />
        {t("nota.emissao")}
      </span>
    );
  }

  if (estado === "faltamDados" && podeEditar) {
    return (
      <button
        type="button"
        className="r-badge warn re-fin-badgebtn"
        onClick={onDados}
      >
        {t("nota.faltam")}
      </button>
    );
  }

  if (!paga) {
    return <span className="r-sub re-fin-sub">{t("nota.saiDepois")}</span>;
  }
  return <span className="r-sub re-fin-sub">-</span>;
};

const Uso = ({ nome, usado, limite, motivo }) => {
  if (!limite || usado === null) {
    return (
      <Indisponivel motivo={motivo}>
        <div className="re-fin-usorow">
          <span>{nome}</span>
          <span className="num r-muted">-</span>
        </div>
        <div className="r-meter re-fin-meter">
          <i style={{ width: "0%" }} />
        </div>
      </Indisponivel>
    );
  }
  const pct = Math.min(100, (usado / limite) * 100);
  return (
    <div>
      <div className="re-fin-usorow">
        <span>{nome}</span>
        <span className="num r-muted">{t("usoDe", { usado, limite })}</span>
      </div>
      <div className={`r-meter re-fin-meter${pct >= 100 ? " warn" : ""}`}>
        <i style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

const Invoices = () => {
  const history = useHistory();
  const { user } = useContext(AuthContext);
  const podeEditarDadosFiscais = user?.profile === "admin" || !!user?.super;
  const companyId = user?.companyId || user?.company?.id;

  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [invoices, dispatch] = useReducer(reducer, []);
  const [pagarFatura, setPagarFatura] = useState(null);
  const [modalAberto, setModalAberto] = useState(false);
  const [dadosFiscaisAbertos, setDadosFiscaisAbertos] = useState(false);
  const [dadosFiscaisCompletos, setDadosFiscaisCompletos] = useState(null);
  const [plano, setPlano] = useState(null);
  const [uso, setUso] = useState({ membros: null, canais: null });

  useEffect(() => {
    if (!podeEditarDadosFiscais) return;
    carregarDadosFiscais()
      .then(dados => setDadosFiscaisCompletos(!!dados?.complete))
      .catch(err => {
        if (err?.response?.status === 404) setDadosFiscaisCompletos(false);
      });
  }, [podeEditarDadosFiscais]);

  // Plano atual e uso (membros e canais existem na API; o resto nao).
  useEffect(() => {
    let ativo = true;
    const carregar = async () => {
      try {
        if (!companyId) return;
        const { data: empresa } = await api.get(`/companies/${companyId}`);
        if (empresa?.planId) {
          const { data } = await api.get(`/plans/${empresa.planId}`);
          if (ativo) setPlano(data);
        }
      } catch (err) {
        // sem plano visivel: o cartao mostra o estado vazio
      }
      try {
        const [{ data: u }, { data: w }] = await Promise.all([
          api.get("/users/", { params: { pageNumber: 1 } }),
          api.get("/whatsapp")
        ]);
        if (ativo) {
          setUso({
            membros: typeof u?.count === "number" ? u.count : null,
            canais: Array.isArray(w) ? w.length : null
          });
        }
      } catch (err) {
        // uso fica desabilitado
      }
    };
    carregar();
    return () => {
      ativo = false;
    };
  }, [companyId]);

  const recarregarFaturas = useCallback(async () => {
    try {
      const { data } = await api.get("/invoices/all", {
        params: { searchParam: "", pageNumber: 1 }
      });
      dispatch({ type: "LOAD_INVOICES", payload: data });
    } catch (err) {
      // a atualização automática não incomoda com aviso de erro
    }
  }, []);

  useAtualizacaoNotas({
    faturas: invoices,
    recarregar: recarregarFaturas,
    aoAtualizarNota: (invoiceId, fiscalNote) =>
      dispatch({
        type: "UPDATE_FISCAL_NOTE",
        payload: { invoiceId, fiscalNote }
      })
  });

  useEffect(() => {
    setLoading(true);
    const delayDebounceFn = setTimeout(() => {
      const fetchInvoices = async () => {
        try {
          const { data } = await api.get("/invoices/all", {
            params: { searchParam: "", pageNumber }
          });
          dispatch({ type: "LOAD_INVOICES", payload: data });
          setHasMore(data.hasMore);
          setLoading(false);
        } catch (err) {
          toastError(err);
          setLoading(false);
        }
      };
      fetchInvoices();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [pageNumber]);

  const abrirPagamento = invoice => {
    setPagarFatura(invoice);
    setModalAberto(true);
  };

  const fecharPagamento = () => {
    setPagarFatura(null);
    setModalAberto(false);
  };

  const proxima = invoices
    .filter(i => i.status !== "paid")
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))[0];
  const temVencida = invoices.some(i => situacaoDe(i) === "vencida");
  const proximaData = proxima?.dueDate || user?.company?.dueDate;

  let lead = t("leadSem");
  if (temVencida) lead = t("leadVencida");
  else if (proximaData) {
    lead = t("leadEmDia", {
      data: moment(proximaData).locale(i18n.language).format("LL")
    });
  }

  const dia =
    user?.company?.dueDay ||
    (user?.company?.dueDate ? moment(user.company.dueDate).date() : null);
  const noLimiteCanais =
    plano?.connections > 0 &&
    uso.canais !== null &&
    uso.canais >= plano.connections;

  return (
    <div className="r-page">
      <SubscriptionModal
        open={modalAberto}
        onClose={fecharPagamento}
        aria-labelledby="form-dialog-title"
        Invoice={pagarFatura}
        contactId={null}
      />
      <DialogoDadosFiscais
        aberto={dadosFiscaisAbertos}
        aoFechar={() => setDadosFiscaisAbertos(false)}
        aoSalvo={dados => setDadosFiscaisCompletos(!!dados?.complete)}
      />

      <header className="r-head">
        <div>
          <h1 className="r-title">{t("titulo")}</h1>
          <p className="r-lead">{lead}</p>
        </div>
      </header>

      <div className="r-cols" style={{ gap: 28 }}>
        <section className="r-plan on re-fin-plan">
          <div className="r-f">
            <span className="r-badge acc">{t("planoAtual")}</span>
            <span className="r-sp" />
            {dia && <span className="r-sub">{t("renova", { dia })}</span>}
          </div>
          <div>
            <h2
              style={{
                fontSize: 22,
                fontWeight: 500,
                letterSpacing: "-0.03em"
              }}
            >
              {plano?.name || t("semPlano")}
            </h2>
            {plano && (
              <p className="r-price" style={{ marginTop: 10 }}>
                {safeValueFormat(Number(plano.value), plano.currency || "BRL")}{" "}
                <small>{t("porMes")}</small>
              </p>
            )}
          </div>
          <div className="r-f" style={{ gap: 10, fontSize: 13.5 }}>
            <CreditCard size={16} className="r-muted" />
            <span className="r-sp">{t("formaPagamento")}</span>
            <Indisponivel motivo={t("formaIndisponivel")}>
              <span className="r-link">{t("trocar")}</span>
            </Indisponivel>
          </div>
          <div className="r-f" style={{ flexWrap: "wrap" }}>
            <button
              type="button"
              className="r-btn pri"
              onClick={() => history.push("/subscription")}
            >
              {t("mudarPlano")}
            </button>
            <Indisponivel motivo={t("cancelarIndisponivel")}>
              <button type="button" className="r-btn ghost danger" disabled>
                {t("cancelar")}
              </button>
            </Indisponivel>
          </div>
        </section>

        <section className="re-fin-uso">
          <h2 className="r-h2">{t("uso")}</h2>
          <Uso
            nome={t("membros")}
            usado={uso.membros}
            limite={plano?.users}
            motivo={t("usoIndisponivel")}
          />
          <Uso
            nome={t("canais")}
            usado={uso.canais}
            limite={plano?.connections}
            motivo={t("usoIndisponivel")}
          />
          <Uso
            nome={t("msgCampanha")}
            usado={null}
            limite={null}
            motivo={t("usoSemLimite")}
          />
          <Uso
            nome={t("respostasIA")}
            usado={null}
            limite={null}
            motivo={t("usoSemLimite")}
          />
          {noLimiteCanais && <p className="r-sub">{t("notaLimite")}</p>}
        </section>
      </div>

      {podeEditarDadosFiscais && dadosFiscaisCompletos === false && (
        <div className="r-note warn" style={{ alignItems: "center" }}>
          <ReceiptText size={16} style={{ marginTop: 0 }} />
          <span className="r-sp">{i18n.t("notaFiscal.dados.incompletos")}</span>
          <button
            type="button"
            className="r-btn sm acc"
            onClick={() => setDadosFiscaisAbertos(true)}
          >
            {i18n.t("notaFiscal.preencherDados")}
          </button>
        </div>
      )}

      <section>
        <div className="r-f" style={{ marginBottom: 14 }}>
          <h2 className="r-h2 r-sp">{t("faturas")}</h2>
          {podeEditarDadosFiscais && (
            <button
              type="button"
              className="r-btn sm"
              onClick={() => setDadosFiscaisAbertos(true)}
            >
              <Building2 size={14} />
              {t("dadosFiscais")}
            </button>
          )}
        </div>
        <div className="r-scroll">
          <table className="r-table">
            <thead>
              <tr>
                <th>{t("colReferencia")}</th>
                <th>{t("colDetalhe")}</th>
                <th>{t("colVencimento")}</th>
                <th className="r">{t("colValor")}</th>
                <th>{t("colSituacao")}</th>
                <th>{t("colNota")}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {invoices.map(invoice => {
                const situacao = situacaoDe(invoice);
                return (
                  <tr key={invoice.id}>
                    <td>
                      <b style={{ fontWeight: 500 }}>{invoice.detail}</b>
                      <span className="r-sub num"> #{invoice.id}</span>
                    </td>
                    <td className="dim">
                      {invoice.billingType === "initial_prorata" ? (
                        <>
                          <span className="r-badge line">
                            {i18n.t("billing.prorata")}
                          </span>
                          {invoice.periodStart && invoice.periodEnd && (
                            <span
                              className="r-sub re-fin-sub"
                              style={{ display: "block" }}
                            >
                              {i18n.t("billing.period", {
                                start: moment(invoice.periodStart).format("L"),
                                end: moment(invoice.periodEnd)
                                  .subtract(1, "day")
                                  .format("L")
                              })}
                            </span>
                          )}
                        </>
                      ) : (
                        plano?.name || "-"
                      )}
                    </td>
                    <td className="num dim">
                      {moment(invoice.dueDate)
                        .locale(navigator.language)
                        .format("L")}
                    </td>
                    <td className="r num">
                      {safeValueFormat(invoice.value, invoice.currency)}
                    </td>
                    <td>
                      <span className={`r-badge ${BADGE_SITUACAO[situacao]}`}>
                        {t(`situacao.${situacao}`)}
                      </span>
                    </td>
                    <td>
                      <CelulaNota
                        fatura={invoice}
                        dadosFiscaisCompletos={dadosFiscaisCompletos}
                        podeEditar={podeEditarDadosFiscais}
                        onDados={() => setDadosFiscaisAbertos(true)}
                      />
                    </td>
                    <td className="act">
                      {situacao === "paga" ? (
                        <Indisponivel motivo={t("reciboIndisponivel")}>
                          <button
                            type="button"
                            className="r-btn sm ghost"
                            disabled
                          >
                            <Download size={14} />
                            {t("recibo")}
                          </button>
                        </Indisponivel>
                      ) : (
                        <button
                          type="button"
                          className="r-btn sm pri"
                          onClick={() => abrirPagamento(invoice)}
                        >
                          {t("pagar")}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!loading && invoices.length === 0 && (
            <div className="r-empty">{t("vazio")}</div>
          )}
          {loading && invoices.length === 0 && (
            <div className="r-empty">{t("carregando")}</div>
          )}
        </div>
        {hasMore && (
          <div className="re-fin-more">
            <button
              type="button"
              className="r-btn sm"
              disabled={loading}
              onClick={() => setPageNumber(p => p + 1)}
            >
              {t("verMais")}
            </button>
          </div>
        )}
      </section>
    </div>
  );
};

export default Invoices;
