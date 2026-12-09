import React, { useEffect, useRef, useState, useContext } from "react";
import { Link, useParams } from "react-router-dom";
import { Tooltip } from "@material-ui/core";
import { ChevronRight, Copy, Download, RotateCw } from "lucide-react";
import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import { SocketContext } from "../../context/Socket/SocketContext";
import "./campanhaRelatorio.css";

const BADGE = {
  INATIVA: ["", "inativa"],
  PROGRAMADA: ["", "agendada"],
  EM_ANDAMENTO: ["acc", "andamento"],
  CANCELADA: ["warn", "pausada"],
  FINALIZADA: ["ok", "concluida"]
};

const t = (chave, opcoes) =>
  i18n.t(`rebrand.campanhaRelatorio.${chave}`, {
    interpolation: { escapeValue: false },
    ...opcoes
  });

const locale = () => (i18n.language || "pt").replace("_", "-");

const duracao = (inicio, fim) => {
  const minutos = Math.round((new Date(fim) - new Date(inicio)) / 60000);
  if (!Number.isFinite(minutos) || minutos < 0) return "";
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  if (!h) return t("duracao.min", { m });
  return m ? t("duracao.hmin", { h, m }) : t("duracao.h", { h });
};

// Metricas sem origem no backend (entregue/lida/resposta/motivos): visiveis,
// sem numero, com o motivo no tooltip.
function SemDado({ children }) {
  return (
    <Tooltip title={t("semDadoTooltip")}>
      <span className="rel-off" aria-disabled="true">
        {children}
      </span>
    </Tooltip>
  );
}

const CampaignReport = () => {
  const { campaignId } = useParams();

  const [campaign, setCampaign] = useState({});
  const [validContacts, setValidContacts] = useState(0);
  const [delivered, setDelivered] = useState(0);
  const [confirmationRequested, setConfirmationRequested] = useState(0);
  const [confirmed, setConfirmed] = useState(0);
  const mounted = useRef(true);

  const socketManager = useContext(SocketContext);

  useEffect(() => {
    if (mounted.current) {
      findCampaign();
    }

    return () => {
      mounted.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const companyId = localStorage.getItem("companyId");
    const socket = socketManager.GetSocket(companyId);

    const onCampaign = data => {
      if (data.campaign?.id === +campaignId) {
        setCampaign(data.campaign);
        setValidContacts(data.valids);
        setConfirmationRequested(data.confirmationRequested);
        setConfirmed(data.confirmed);
        setDelivered(data.delivered);

        if (data.campaign.status === "FINALIZADA") {
          setTimeout(() => {
            findCampaign();
          }, 5000);
        }
      }
    };

    socket.on(`company-${companyId}-campaign`, onCampaign);

    return () => {
      socket.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [campaignId, socketManager]);

  const findCampaign = async () => {
    const { data } = await api.get(`/campaigns/${campaignId}`);
    setCampaign(data.campaign);
    setValidContacts(data.valids);
    setConfirmationRequested(data.confirmationRequested);
    setConfirmed(data.confirmed);
    setDelivered(data.delivered);
  };

  const numero = valor => Number(valor || 0).toLocaleString(locale());
  const pct = validContacts ? (delivered / validContacts) * 100 : 0;
  const pctTxt = `${pct.toLocaleString(locale(), {
    maximumFractionDigits: 1
  })}%`;
  const [badge, chaveStatus] = BADGE[campaign.status] || BADGE.INATIVA;
  const lista = campaign.contactList?.name;
  const canal = campaign.whatsapp?.name;
  const dataBase = campaign.completedAt || campaign.scheduledAt;
  const dataTxt = dataBase
    ? new Date(dataBase).toLocaleDateString(locale(), {
        day: "numeric",
        month: "long"
      })
    : "";
  const levou =
    campaign.completedAt && campaign.scheduledAt
      ? duracao(campaign.scheduledAt, campaign.completedAt)
      : "";
  const lead = [
    dataTxt
      ? t(campaign.completedAt ? "lead.enviada" : "lead.agendada", {
          data: dataTxt
        })
      : "",
    [
      lista ? t("lead.lista", { lista }) : "",
      canal ? t("lead.canal", { canal }) : ""
    ]
      .filter(Boolean)
      .join(", ")
  ]
    .filter(Boolean)
    .join(" ");
  const leadTexto = [
    lead && `${lead}.`,
    levou && t("lead.levou", { duracao: levou })
  ]
    .filter(Boolean)
    .join(" ");

  const exportar = () => {
    const linhas = [
      [t("csv.campanha"), campaign.name],
      [t("csv.situacao"), t(`status.${chaveStatus}`)],
      [t("csv.lista"), lista],
      [t("csv.canal"), canal],
      [t("csv.agendamento"), campaign.scheduledAt],
      [t("csv.conclusao"), campaign.completedAt],
      [t("csv.contatosValidos"), validContacts],
      [t("csv.enviadas"), delivered]
    ];
    if (campaign.confirmation) {
      linhas.push(
        [t("csv.confirmacoesSolicitadas"), confirmationRequested],
        [t("csv.confirmacoes"), confirmed]
      );
    }
    const csv = linhas
      .map(coluna =>
        coluna.map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")
      )
      .join("\r\n");
    const url = URL.createObjectURL(
      new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" })
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `campanha-${campaignId}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const funilOff = ["entregues", "lidas", "respostas", "conversas"];

  return (
    <div className="r-page">
      <header className="r-head">
        <div>
          <nav className="r-crumb" aria-label={t("voceEstaEm")}>
            <Link to="/campaigns">{t("campanhas")}</Link>
            <ChevronRight size={12} />
            <span>{t("relatorio")}</span>
          </nav>
          <div className="r-f rel-titulo">
            <h1 className="r-title">{campaign.name || t("campanha")}</h1>
            {campaign.status && (
              <span className={`r-badge ${badge}`.trim()}>
                {t(`status.${chaveStatus}`)}
              </span>
            )}
          </div>
          {leadTexto && <p className="r-lead">{leadTexto}</p>}
        </div>
        <div className="r-actions">
          <button type="button" className="r-btn" onClick={exportar}>
            <Download size={16} />
            {t("exportar")}
          </button>
          <Tooltip title={t("duplicarTooltip")}>
            <span>
              <button type="button" className="r-btn" disabled>
                <Copy size={16} />
                {t("duplicar")}
              </button>
            </span>
          </Tooltip>
        </div>
      </header>

      <div className="r-strip">
        <div className="r-stat">
          <b>{numero(delivered)}</b>
          <span>{t("kpi.enviadas")}</span>
          {validContacts > 0 && (
            <small>
              {t("kpi.dosValidos", {
                pct: pctTxt,
                total: numero(validContacts)
              })}
            </small>
          )}
        </div>
        {["entregues", "lidas", "respostas"].map(chave => (
          <div className="r-stat" key={chave}>
            <SemDado>
              <b>—</b>
            </SemDado>
            <span>{t(`kpi.${chave}`)}</span>
          </div>
        ))}
      </div>

      <div className="r-cols rel-cols">
        <section className="rel-principal">
          <h2 className="r-h2 rel-h2">{t("funil.titulo")}</h2>
          <div className="r-funnel">
            <div>
              <span>{t("funil.enviadas")}</span>
              <span className="r-meter">
                <i style={{ width: `${Math.min(100, pct)}%` }} />
              </span>
              <span className="num rel-valor">
                <b>{numero(delivered)}</b>{" "}
                <span className="r-muted">{pctTxt}</span>
              </span>
            </div>
            {funilOff.map(chave => (
              <SemDado key={chave}>
                <div className="rel-funil-off">
                  <span>{t(`funil.${chave}`)}</span>
                  <span
                    className={`r-meter${chave === "conversas" ? " ok" : ""}`}
                  >
                    <i style={{ width: 0 }} />
                  </span>
                  <span className="num rel-valor">
                    <b>—</b>
                  </span>
                </div>
              </SemDado>
            ))}
          </div>

          <h2 className="r-h2 rel-h2 rel-h2-gap">{t("respostasRecentes")}</h2>
          <SemDado>
            <div className="r-empty rel-vazio">{t("respostasVazio")}</div>
          </SemDado>
        </section>

        <section className="rel-lateral">
          <div>
            <h2 className="r-h2 rel-h2">{t("mensagem.titulo")}</h2>
            <div className="r-phone rel-fone">
              <div className="r-msg me rel-msg">
                {campaign.message1 || t("mensagem.vazia")}
              </div>
              <span className="r-msg-meta me">{t("mensagem.legenda")}</span>
            </div>
          </div>

          {campaign.confirmation && (
            <div>
              <h2 className="r-h2 rel-h2">{t("confirmacoes.titulo")}</h2>
              <dl className="r-dl">
                <dt>{t("confirmacoes.solicitadas")}</dt>
                <dd className="num">{numero(confirmationRequested)}</dd>
                <dt>{t("confirmacoes.confirmadas")}</dt>
                <dd className="num">{numero(confirmed)}</dd>
              </dl>
            </div>
          )}

          <div>
            <h2 className="r-h2 rel-h2">{t("motivos.titulo")}</h2>
            <div className="r-col rel-motivos">
              {["semWhatsapp", "bloqueou", "falhaCanal"].map(chave => (
                <SemDado key={chave}>
                  <div className="r-f">
                    <span className="r-sp">{t(`motivos.${chave}`)}</span>
                    <span className="num r-muted">—</span>
                  </div>
                </SemDado>
              ))}
            </div>
            <Tooltip title={t("reenviarTooltip")}>
              <span className="rel-reenviar">
                <button type="button" className="r-btn sm" disabled>
                  <RotateCw size={14} />
                  {t("reenviar")}
                </button>
              </span>
            </Tooltip>
          </div>
        </section>
      </div>
    </div>
  );
};

export default CampaignReport;
