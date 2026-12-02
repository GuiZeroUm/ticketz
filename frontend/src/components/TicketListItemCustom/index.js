import React, { useContext, useState } from "react";
import { useHistory, useParams } from "react-router-dom";
import { parseISO } from "date-fns";
import {
  UserRound,
  Layers,
  Smartphone,
  Bot,
  UsersRound,
  MessageCircle
} from "lucide-react";
import { Check, Eye, X } from "../AnimatedIcon";
import { v4 as uuidv4 } from "uuid";
import WhatsMarked from "react-whatsmarked";
import AvatarContato from "../AvatarContato";
import TagsLine from "../TagsLine";
import TicketMessagesDialog from "../TicketMessagesDialog";
import { BotaoIcone, useIdentidade } from "../interface";
import { AuthContext } from "../../context/Auth/AuthContext";
import { TicketsContext } from "../../context/Tickets/TicketsContext";
import { i18n } from "../../translate/i18n";
import { formatWhatsappContactName } from "../../helpers/formatWhatsappDisplay";
import pastRelativeDate from "../../helpers/pastRelativeDate";
import { corAvatar } from "../../helpers/coresAvatar";
import { getInitials } from "../../helpers/getInitials";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import {
  canActOnTicket,
  canClaimTicket,
  canPreviewTicket,
  isClaimOnlyTicket
} from "../../helpers/ticketAccess";
import "./ticket-card.css";
import { isSupplierPortal } from "../../helpers/supplierPortal";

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
  const identidade = useIdentidade();
  const claimOnly = isClaimOnlyTicket(user, ticket);
  const group = ticket.isGroup && ticket.contact?.groupMode !== "ticket";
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

  const updateStatus = async status => {
    if (busy) return;
    setBusy(true);
    try {
      const response = await api.put(`/tickets/${ticket.id}`, {
        status,
        userId: user?.id,
        ...(status === "closed" ? { justClose: true } : {})
      });
      if (status === "open") {
        const targetUuid = response?.data?.uuid || ticket.uuid;
        history.push(targetUuid ? `/tickets/${targetUuid}` : "/tickets/");
        setTabOpen?.("open");
      } else if (selected) history.push("/tickets/");
    } catch (error) {
      toastError(error);
    } finally {
      setBusy(false);
    }
  };

  if (claimOnly) {
    return (
      <li
        className="ticket-card ticket-card-claim-only"
        style={identidade}
        data-testid={`ticket-card-${ticket.id}`}
      >
        <div className="ticket-card-open" aria-label={`#${ticket.id}`}>
          <span className="ticket-card-content">
            <span className="ticket-card-heading">
              <strong>
                <MessageCircle size={14} />
                <span>
                  {i18n.t("ticketsList.claimOnly.title", { id: ticket.id })}
                </span>
              </strong>
              {ticket.updatedAt && (
                <time dateTime={ticket.updatedAt}>
                  {pastRelativeDate(parseISO(ticket.updatedAt))}
                </time>
              )}
            </span>
            <span className="ticket-card-preview">
              <span>{i18n.t("ticketsList.claimOnly.description")}</span>
            </span>
          </span>
        </div>
        <div className="ticket-card-details">
          <div className="ticket-card-footer">
            <div className="ticket-card-assignment">
              <span title={ticket.queue?.name || i18n.t("conversa.semFila")}>
                <Layers size={12} />
                {ticket.queue?.name || i18n.t("conversa.semFila")}
              </span>
            </div>
            {canClaimTicket(user, ticket) && (
              <div className="ticket-card-actions">
                <BotaoIcone
                  titulo={i18n.t("ticketsList.buttons.accept")}
                  disabled={busy}
                  onClick={() => updateStatus("open")}
                >
                  <Check size={16} />
                </BotaoIcone>
              </div>
            )}
          </div>
        </div>
      </li>
    );
  }

  return (
    <li
      className={`ticket-card ${selected ? "is-selected" : ""}`}
      style={identidade}
      data-testid={`ticket-card-${ticket.id}`}
    >
      <TicketMessagesDialog
        open={preview}
        handleClose={() => setPreview(false)}
        ticketId={ticket.id}
      />
      <button
        type="button"
        className="ticket-card-open"
        aria-label={name}
        aria-current={selected ? "page" : undefined}
        onClick={() => {
          if (isSupplierPortal() || ticket.status !== "pending" || !actions)
            setCurrentTicket({
              id: ticket.id,
              uuid: ticket.uuid,
              code: uuidv4()
            });
        }}
      >
        <AvatarContato
          contact={ticket.contact}
          style={{
            backgroundColor: corAvatar(ticket.contact?.number),
            color: "white",
            fontSize: 13
          }}
        >
          {getInitials(ticket.contact?.name || "")}
        </AvatarContato>
        <span className="ticket-card-content">
          <span className="ticket-card-heading">
            <strong>
              {group ? <UsersRound size={14} /> : <MessageCircle size={14} />}
              <span>{name}</span>
            </strong>
            {last && ticket.updatedAt && (
              <time dateTime={ticket.updatedAt}>
                {pastRelativeDate(parseISO(ticket.updatedAt))}
              </time>
            )}
          </span>
          <span className="ticket-card-preview">
            <span className={presence ? "ticket-card-presence" : ""}>
              {presence ? (
                i18n.t(`presence.${ticket.presence}`)
              ) : (
                <WhatsMarked oneline>
                  {`${prefix}${message}` || i18n.t("chatExperience.noMessage")}
                </WhatsMarked>
              )}
            </span>
            {ticket.unreadMessages > 0 && (
              <b
                aria-label={i18n.t("chatExperience.unread", {
                  count: ticket.unreadMessages
                })}
              >
                {ticket.unreadMessages > 99 ? "99+" : ticket.unreadMessages}
              </b>
            )}
          </span>
        </span>
      </button>
      {!group && (
        <div className="ticket-card-details">
          <TagsLine ticket={ticket} limit={3} />
          {ticket.user?.name && ticket.status !== "pending" && (
            <div className="ticket-card-attendant" title={ticket.user.name}>
              <UserRound size={14} />
              <span>{ticket.user.name}</span>
            </div>
          )}
          <div className="ticket-card-footer">
            <div className="ticket-card-assignment">
              {ticket.whatsapp?.name && (
                <span title={ticket.whatsapp.name}>
                  <Smartphone size={12} />
                  {ticket.whatsapp.name}
                </span>
              )}
              <span title={ticket.queue?.name || i18n.t("conversa.semFila")}>
                <Layers size={12} />
                {ticket.queue?.name || i18n.t("conversa.semFila")}
              </span>
              {ticket.chatbot && (
                <span title="Chatbot">
                  <Bot size={12} />
                  Chatbot
                </span>
              )}
              {ticket.status === "closed" && (
                <span>{i18n.t("common.closed")}</span>
              )}
            </div>
            {actions && (
              <div className="ticket-card-actions">
                {ticket.status === "pending" &&
                  canClaimTicket(user, ticket) && (
                    <BotaoIcone
                      titulo={i18n.t("ticketsList.buttons.accept")}
                      disabled={busy}
                      onClick={() => updateStatus("open")}
                    >
                      <Check size={16} />
                    </BotaoIcone>
                  )}
                {canPreviewTicket(user, ticket) && (
                  <BotaoIcone
                    titulo={i18n.t("chatExperience.preview")}
                    onClick={() => setPreview(true)}
                  >
                    <Eye size={16} />
                  </BotaoIcone>
                )}
                {["open", "pending"].includes(ticket.status) &&
                  canActOnTicket(user, ticket) && (
                    <BotaoIcone
                      titulo={i18n.t("chatExperience.close")}
                      disabled={busy}
                      onClick={() => updateStatus("closed")}
                    >
                      <X size={16} />
                    </BotaoIcone>
                  )}
              </div>
            )}
          </div>
        </div>
      )}
    </li>
  );
}
