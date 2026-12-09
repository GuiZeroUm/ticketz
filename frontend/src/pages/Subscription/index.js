import React, { useState, useContext, useEffect } from "react";
import { Link } from "react-router-dom";
import { Tooltip } from "@material-ui/core";
import { Check, ChevronRight, Info } from "lucide-react";

import SubscriptionModal from "../../components/SubscriptionModal";
import usePlans from "../../hooks/usePlans";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { safeValueFormat } from "../../helpers/safeValueFormat";
import { AuthContext } from "../../context/Auth/AuthContext";
import { i18n } from "../../translate/i18n";

import "./assinatura.css";

const t = (key, options) => i18n.t(`rebrand.assinatura.${key}`, options);

const diasRestantes = date => {
  const diff = new Date(date).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
};

const Subscription = () => {
  const { user } = useContext(AuthContext);
  const { listPublic, finder } = usePlans();
  const companyId = user?.companyId || user?.company?.id;

  const [planos, setPlanos] = useState([]);
  const [planoAtualId, setPlanoAtualId] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [faturaAberta, setFaturaAberta] = useState(null);
  const [modalAberto, setModalAberto] = useState(false);

  useEffect(() => {
    let ativo = true;
    const carregar = async () => {
      try {
        const lista = await listPublic();
        let todos = Array.isArray(lista) ? lista : lista?.plans || [];
        let atualId = null;
        if (companyId) {
          const { data: empresa } = await api.get(`/companies/${companyId}`);
          atualId = empresa?.planId || null;
          // Plano privado (negociado) não vem na lista pública.
          if (atualId && !todos.some(p => p.id === atualId)) {
            todos = [...todos, await finder(atualId)];
          }
        }
        todos = [...todos].sort((a, b) => Number(a.value) - Number(b.value));
        if (ativo) {
          setPlanos(todos);
          setPlanoAtualId(atualId);
        }
      } catch (err) {
        toastError(err);
      }
      if (ativo) setCarregando(false);
    };
    carregar();
    return () => {
      ativo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companyId]);

  // Fatura em aberto mais antiga: é ela que o checkout atual cobra.
  useEffect(() => {
    api
      .get("/invoices/all", { params: { searchParam: "", pageNumber: 1 } })
      .then(({ data }) => {
        const abertas = (Array.isArray(data) ? data : [])
          .filter(i => i.status !== "paid")
          .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
        setFaturaAberta(abertas[0] || null);
      })
      .catch(() => {});
  }, []);

  const trial = user?.company?.trialEndsAt
    ? i18n.t("billing.trialEndsIn", {
        days: diasRestantes(user.company.trialEndsAt)
      })
    : i18n.t("billing.noActiveTrial");

  return (
    <div className="r-page">
      <SubscriptionModal
        open={modalAberto}
        onClose={() => setModalAberto(false)}
        aria-labelledby="form-dialog-title"
        Invoice={faturaAberta || {}}
        contactId={null}
      />

      <header className="r-head">
        <div>
          <nav className="r-crumb" aria-label={t("voce")}>
            <Link to="/financeiro">{t("crumbPlano")}</Link>
            <ChevronRight size={12} />
            <span>{t("titulo")}</span>
          </nav>
          <h1 className="r-title">{t("titulo")}</h1>
          <p className="r-lead">{t("lead")}</p>
        </div>
        <Tooltip title={t("anualIndisponivel")}>
          <div
            className="r-seg re-ass-segoff"
            style={{ "--n": 2, "--i": 0 }}
            aria-label={t("ciclo")}
          >
            <span className="r-seg-ind" />
            <button type="button" className="on" disabled>
              {t("mensal")}
            </button>
            <button type="button" disabled>
              {t("anual")}
            </button>
          </div>
        </Tooltip>
      </header>

      <p className="r-sub">{trial}</p>

      <div className="r-grid re-ass-stretch">
        {planos.map(plano => {
          const atual = plano.id === planoAtualId;
          return (
            <section key={plano.id} className={`r-plan${atual ? " on" : ""}`}>
              <div className="r-f">
                <h2 className="re-ass-nome r-sp">{plano.name}</h2>
                {atual && (
                  <span className="r-badge acc">{t("planoAtual")}</span>
                )}
              </div>
              <p className="r-price">
                {safeValueFormat(Number(plano.value), plano.currency || "BRL")}{" "}
                <small>{t("porMes")}</small>
              </p>
              <div className="r-col re-ass-itens">
                <div className="r-check">
                  <Check size={14} />
                  <span>{t("membros", { count: plano.users })}</span>
                </div>
                <div className="r-check">
                  <Check size={14} />
                  <span>{t("numeros", { count: plano.connections })}</span>
                </div>
                {plano.queues > 0 && (
                  <div className="r-check">
                    <Check size={14} />
                    <span>{t("filas", { count: plano.queues })}</span>
                  </div>
                )}
              </div>
              {atual ? (
                <button
                  type="button"
                  className="r-btn block lg pri"
                  onClick={() => setModalAberto(true)}
                >
                  {t("assinarAgora")}
                </button>
              ) : (
                <Tooltip title={t("trocaIndisponivel")}>
                  <span className="re-ass-off" tabIndex={0}>
                    <button type="button" className="r-btn block lg" disabled>
                      {t("escolher", { nome: plano.name })}
                    </button>
                  </span>
                </Tooltip>
              )}
            </section>
          );
        })}
      </div>
      {!carregando && planos.length === 0 && (
        <div className="r-empty">{t("vazio")}</div>
      )}

      <div className="r-note">
        <Info size={16} />
        <span>
          {t("precisaMais")}{" "}
          <Link className="r-link" to="/helps">
            {t("faleConosco")}
          </Link>
        </span>
      </div>
    </div>
  );
};

export default Subscription;
