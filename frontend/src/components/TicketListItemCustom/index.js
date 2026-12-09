import React, { useContext, useState } from "react";
import { useHistory, useParams } from "react-router-dom";
import {
  parseISO,
  format,
  isToday,
  isYesterday,
  differenceInCalendarDays,
  differenceInMinutes
} from "date-fns";
import { de, enUS, es, fr, id, it, pt } from "date-fns/locale";
import { Check, Eye, X } from "lucide-react";
import Tooltip from "@material-ui/core/Tooltip";
import { v4 as uuidv4 } from "uuid";
import WhatsMarked from "react-whatsmarked";
import TicketMessagesDialog from "../TicketMessagesDialog";
import { AuthContext } from "../../context/Auth/AuthContext";
import { TicketsContext } from "../../context/Tickets/TicketsContext";
import { i18n } from "../../translate/i18n";
import { formatWhatsappContactName } from "../../helpers/formatWhatsappDisplay";
import { getInitials } from "../../helpers/getInitials";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import "./ticket-card.css";

const LOCALES = { en: enUS, es, pt, id, fr, it, de };
const ICONE = { size: 16, strokeWidth: 1.75 };

// Paleta do design (.av-1 … .av-7) escolhida de forma estável pelo nome.
export const corDoAvatar = texto => {
  const base = String(texto || "");
  let soma = 0;
  for (let i = 0; i < base.length; i += 1) {
    soma = (soma * 31 + base.charCodeAt(i)) >>> 0;
  }
  return `av-${(soma % 7) + 1}`;
};

// Hora curta como no design: "14:32", "ontem", "seg", depois dd/mm.
export const horaCurta = data => {
  const locale =
    LOCALES[localStorage.getItem("language")?.substring(0, 2) || "en"] || enUS;
  if (isToday(data)) return format(data, "HH:mm", { locale });
  if (isYesterday(data)) return i18n.t("date.yesterday");
  if (differenceInCalendarDays(new Date(), data) <= 6) {
    return format(data, "EEE", { locale }).replace(/\.$/, "");
  }
  return format(data, "dd/MM", { locale });
};

// "12 min", "3 h", "2 d" para o tempo de espera na fila.
export const tempoDeEspera = desde => {
  const minutos = Math.max(1, differenceInMinutes(new Date(), desde));
  if (minutos < 60) return i18n.t("reF2A.tempo.min", { n: minutos });
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return i18n.t("reF2A.tempo.h", { n: horas });
  return i18n.t("reF2A.tempo.d", { n: Math.floor(horas / 24) });
};

function AcaoRapida({ titulo, children, ...props }) {
  return (
    <Tooltip title={titulo}>
      <button type="button" className="r-ib" aria-label={titulo} {...props}>
        {children}
      </button>
    </Tooltip>
  );
}

export default function TicketListItemCustom({
  ticket,
  setTabOpen,
  groupActionButtons
}) {
  const history = useHistory();
  const { ticketId } = useParams();
  const { user } = useContext(AuthContext);
  const { setCurrentTicket } = useContext(TicketsContext);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const group = ticket.isGroup && ticket.contact?.groupMode !== "ticket";
  const ownTicket =
    Number(ticket.user?.id || ticket.userId) === Number(user?.id);
  const canPreview =
    user?.profile === "admin" || ticket.status === "pending" || ownTicket;
  const canClose =
    user?.profile === "admin" || ticket.status === "pending" || ownTicket;
  const actions = !group && (groupActionButtons || !ticket.isGroup);
  const selected =
    ticketId === ticket.uuid || String(ticketId) === String(ticket.id);
  const name = formatWhatsappContactName(ticket.contact, ticket);
  const last = typeof ticket.lastMessage === "string" ? ticket.lastMessage : "";
  const prefix = group
    ? ticket.lastSenderFromMe
      ? `${i18n.t("whatsappGroups.you")}: `
      : ticket.lastSenderName
        ? `${ticket.lastSenderName}: `
        : ""
    : "";
  const message = last.startsWith('{"ticketzvCard"')
    ? "🪪"
    : last.includes("data:image/png;base64")
      ? i18n.t("chatExperience.location")
      : last.split("\n")[0];
  const presence = ["composing", "recording"].includes(ticket.presence);
  const unread = Number(ticket.unreadMessages) > 0;
  const naFila = ticket.status === "pending" && !group;
  const filaNome = ticket.queue?.name || i18n.t("conversa.semFila");
  const esperaDesde = ticket.createdAt || ticket.updatedAt;

  const updateStatus = async status => {
    if (busy) return;
    setBusy(true);
    try {
      await api.put(`/tickets/${ticket.id}`, {
        status,
        userId: user?.id,
        ...(status === "closed" ? { justClose: true } : {})
      });
      if (status === "open") {
        history.push(`/tickets/${ticket.uuid}`);
        setTabOpen?.("open");
      } else if (selected) history.push("/tickets/");
    } catch (error) {
      toastError(error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className="re-cv-item" data-testid={`ticket-card-${ticket.id}`}>
      <TicketMessagesDialog
        open={preview}
        handleClose={() => setPreview(false)}
        ticketId={ticket.id}
      />
      <button
        type="button"
        className={`r-conv${selected ? " on" : ""}${unread ? " unread" : ""}`}
        aria-label={name}
        aria-current={selected ? "page" : undefined}
        onClick={() => {
          // Como no design: clicar em qualquer item (inclusive "Na fila")
          // abre a conversa; atender segue pela faixa da conversa ou pelo ✓.
          setCurrentTicket({
            id: ticket.id,
            uuid: ticket.uuid,
            code: uuidv4()
          });
        }}
      >
        <span
          className={`r-av m ${corDoAvatar(ticket.contact?.name || name)}`}
          aria-hidden="true"
        >
          {getInitials(ticket.contact?.name || name)}
        </span>
        <span className="r-sp r-col" style={{ gap: 2 }}>
          <span className="r-conv-top">
            <b>{name}</b>
            {last && ticket.updatedAt && (
              <time dateTime={ticket.updatedAt}>
                {horaCurta(parseISO(ticket.updatedAt))}
              </time>
            )}
          </span>
          <span className="r-f" style={{ gap: 8 }}>
            <span className="pv">
              {presence ? (
                i18n.t(`presence.${ticket.presence}`)
              ) : (
                <WhatsMarked oneline>
                  {`${prefix}${message}` || i18n.t("chatExperience.noMessage")}
                </WhatsMarked>
              )}
            </span>
            {unread && !selected && (
              <span
                className="r-count"
                aria-label={i18n.t("chatExperience.unread", {
                  count: ticket.unreadMessages
                })}
              >
                {ticket.unreadMessages > 99 ? "99+" : ticket.unreadMessages}
              </span>
            )}
          </span>
          {naFila && (
            <span className="r-f" style={{ gap: 6, marginTop: 4 }}>
              <span className="r-tag">
                <i
                  style={{ background: ticket.queue?.color || "var(--faint)" }}
                />
                {filaNome}
              </span>
              {esperaDesde && (
                <span className="r-badge warn num">
                  {i18n.t("reF2A.esperaHa", {
                    tempo: tempoDeEspera(parseISO(esperaDesde))
                  })}
                </span>
              )}
            </span>
          )}
        </span>
      </button>
      {actions && (
        <div
          className="ticket-card-actions"
          role="group"
          aria-label={i18n.t("reF2A.acoes")}
        >
          {ticket.status === "pending" && (
            <AcaoRapida
              titulo={i18n.t("ticketsList.buttons.accept")}
              disabled={busy}
              onClick={() => updateStatus("open")}
            >
              <Check {...ICONE} />
            </AcaoRapida>
          )}
          {canPreview && (
            <AcaoRapida
              titulo={i18n.t("chatExperience.preview")}
              onClick={() => setPreview(true)}
            >
              <Eye {...ICONE} />
            </AcaoRapida>
          )}
          {["open", "pending"].includes(ticket.status) && canClose && (
            <AcaoRapida
              titulo={i18n.t("chatExperience.close")}
              disabled={busy}
              onClick={() => updateStatus("closed")}
            >
              <X {...ICONE} />
            </AcaoRapida>
          )}
        </div>
      )}
    </li>
  );
}
