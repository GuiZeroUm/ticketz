import React, { useContext, useEffect, useRef, useState } from "react";
import Tooltip from "@material-ui/core/Tooltip";
import CircularProgress from "@material-ui/core/CircularProgress";
import { Phone, Pencil, X } from "lucide-react";

import { i18n } from "../../translate/i18n";
import {
  formatWhatsappContactName,
  formatWhatsappContactNumber
} from "../../helpers/formatWhatsappDisplay";
import ContactDrawerSkeleton from "../ContactDrawerSkeleton";
import ContactModal from "../ContactModal";
import ConfirmationModal from "../ConfirmationModal";
import { TagsContainer } from "../TagsContainer";
import useSettings from "../../hooks/useSettings";
import useTicketNotes from "../../hooks/useTicketNotes";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { AuthContext } from "../../context/Auth/AuthContext";
import { PhoneCallContext } from "../../context/PhoneCall/PhoneCallContext";
import { wavoipAvailable, wavoipCall } from "../../helpers/wavoipCallManager";
import { isOfficialApiConnection } from "../../helpers/officialApiRestriction";
import { reAvClass, reIniciais } from "../Conversa/reAvatar";
import HistoricoContato from "./HistoricoContato";

const idiomaIntl = () => (i18n.language || "pt").replace("_", "-");
const dataLonga = valor => {
  try {
    return new Date(valor).toLocaleDateString(idiomaIntl(), {
      day: "numeric",
      month: "long"
    });
  } catch (e) {
    return "";
  }
};
const mesAno = valor => {
  try {
    return new Date(valor).toLocaleDateString(idiomaIntl(), {
      month: "long",
      year: "numeric"
    });
  } catch (e) {
    return "";
  }
};

// Notas internas do contato no estilo do design (bloco --signal-wash com
// "autor, data"). Novas notas entram pelo modo "Nota interna" do compositor.
function NotasDoContato({ ticket, versaoNotas }) {
  const { user } = useContext(AuthContext);
  const { listNotes, deleteNote } = useTicketNotes();
  const [notas, definirNotas] = useState([]);
  const [carregando, definirCarregando] = useState(true);
  const [apagar, definirApagar] = useState(null);

  const carregar = () => {
    let ativo = true;
    definirCarregando(true);
    listNotes({ ticketId: ticket.id, scope: "contact" })
      .then(dados => ativo && definirNotas(dados || []))
      .catch(() => ativo && definirNotas([]))
      .finally(() => ativo && definirCarregando(false));
    return () => {
      ativo = false;
    };
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(carregar, [ticket.id, versaoNotas]);

  if (carregando) return <CircularProgress size={18} />;
  if (!notas.length)
    return <p className="r-sub">{i18n.t("reF2B.contato.semNotas")}</p>;
  return (
    <>
      {notas.map(nota => (
        <p
          key={nota.id}
          className="ref2b-nota r-f"
          style={{ alignItems: "flex-start" }}
        >
          <span
            className="r-sp"
            style={{
              display: "block",
              margin: 0,
              opacity: 1,
              fontSize: "inherit"
            }}
          >
            {nota.note}
            <span>
              {nota.user?.name || "—"}, {dataLonga(nota.createdAt)}
              {nota.ticketId && nota.ticketId !== ticket.id
                ? ` · #${nota.ticketId}`
                : ""}
            </span>
          </span>
          {user?.profile === "admin" && (
            <button
              type="button"
              className="r-ib"
              style={{ width: 26, height: 26, color: "inherit" }}
              aria-label={i18n.t("common.delete")}
              onClick={() => definirApagar(nota)}
            >
              <X size={14} strokeWidth={1.75} />
            </button>
          )}
        </p>
      ))}
      <ConfirmationModal
        title={i18n.t("common.delete")}
        open={Boolean(apagar)}
        onClose={() => definirApagar(null)}
        onConfirm={async () => {
          try {
            await deleteNote(apagar.id);
            carregar();
          } catch (err) {
            toastError(err);
          }
        }}
      />
    </>
  );
}

// Painel do contato (aside .r-pane.cv-ctx, 300px) do ReAtendimentos:
// topo com avatar, nome, telefone, Ligar/Editar; dados; etiquetas; notas
// internas; conversas anteriores. Sem abas, rolagem unica.
const ContactDrawer = ({
  open,
  handleDrawerClose,
  contact,
  ticket,
  loading,
  foco,
  versaoNotas = 0
}) => {
  const { getSetting } = useSettings();
  const phoneContext = useContext(PhoneCallContext);
  const formattedContactName = formatWhatsappContactName(contact, ticket);
  const isWhatsappGroup = !!ticket.isGroup;
  const isGroupConversation = ticket.isGroup && contact?.groupMode !== "ticket";
  const corpoRef = useRef(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [showTags, setShowTags] = useState(false);
  const [tagsTicket, definirTagsTicket] = useState(true);
  const [participants, setParticipants] = useState([]);
  const [participantsLoading, setParticipantsLoading] = useState(false);
  const [participantsError, setParticipantsError] = useState(false);
  const [participantContactId, setParticipantContactId] = useState(null);

  useEffect(() => {
    getSetting("tagsMode").then(res => {
      setShowTags(["contact", "both"].includes(res));
      definirTagsTicket(["ticket", "both"].includes(res));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, contact]);

  useEffect(() => {
    if (!open || !foco?.secao || !corpoRef.current) return;
    const alvo = corpoRef.current.querySelector(`[data-secao="${foco.secao}"]`);
    alvo && alvo.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [open, foco]);

  useEffect(() => {
    if (!open || !isWhatsappGroup || !ticket?.id) {
      setParticipants([]);
      setParticipantsError(false);
      return undefined;
    }

    let active = true;
    setParticipantsLoading(true);
    setParticipantsError(false);
    api
      .get(`/whatsapp-groups/${ticket.id}/participants`)
      .then(({ data }) => {
        if (active) setParticipants(data.participants || []);
      })
      .catch(() => {
        if (active) setParticipantsError(true);
      })
      .finally(() => {
        if (active) setParticipantsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [open, isWhatsappGroup, ticket?.id]);

  if (!open) return null;

  const podeLigar =
    !isGroupConversation &&
    wavoipAvailable() &&
    phoneContext &&
    !phoneContext.currentCall &&
    ticket.whatsapp?.wavoip?.token &&
    !contact?.isGroup;
  const ligarTooltip = isOfficialApiConnection(ticket.whatsapp)
    ? i18n.t("connections.toolTips.notAvailableOfficial")
    : i18n.t("reF2B.contato.ligarIndisponivel");
  const ligar = () =>
    wavoipCall(ticket, () => phoneContext.disconnect())
      .then(instancia => {
        phoneContext.updateCurrentCall({
          contact: ticket.contact,
          whatsapp: ticket.whatsapp,
          disconnect: () => {
            window.wavoipCallingSound.stop();
            instancia.endCall();
          }
        });
      })
      .catch(err => toastError(err));

  const semCampo = i18n.t("reF2B.contato.semCampo");
  const extras = contact?.extraInfo || [];

  return (
    <aside
      className="r-pane cv-ctx ref2b-ctx conversa-contato"
      aria-label={i18n.t("reF2B.contato.titulo")}
    >
      {loading ? (
        <ContactDrawerSkeleton />
      ) : (
        <div className="ref2b-ctx-corpo" ref={corpoRef}>
          <div
            className="r-col"
            style={{ alignItems: "center", textAlign: "center", gap: 4 }}
          >
            <span
              className={`r-av xl ${reAvClass(contact?.number || contact?.id)}`}
            >
              {reIniciais(formattedContactName)}
            </span>
            <b
              style={{
                fontSize: 16,
                fontWeight: 600,
                letterSpacing: "-0.01em",
                marginTop: 10,
                overflowWrap: "anywhere"
              }}
            >
              {formattedContactName}
            </b>
            <span className="r-sub num">
              {formatWhatsappContactNumber(contact)}
            </span>
            {!isGroupConversation && (
              <div className="r-f" style={{ gap: 6, marginTop: 12 }}>
                <Tooltip title={podeLigar ? "" : ligarTooltip}>
                  <span>
                    <button
                      type="button"
                      className="r-btn sm"
                      disabled={!podeLigar}
                      onClick={ligar}
                    >
                      <Phone size={14} strokeWidth={1.75} />
                      {i18n.t("reF2B.contato.ligar")}
                    </button>
                  </span>
                </Tooltip>
                <button
                  type="button"
                  className="r-btn sm"
                  onClick={() => setModalOpen(true)}
                >
                  <Pencil size={14} strokeWidth={1.75} />
                  {i18n.t("reF2B.contato.editar")}
                </button>
              </div>
            )}
          </div>

          <dl className="r-dl">
            <dt>{i18n.t("reF2B.contato.email")}</dt>
            <dd className={contact.email ? "" : "ref2b-vazio"}>
              {contact.email ? (
                <a href={`mailto:${contact.email}`} className="r-link">
                  {contact.email}
                </a>
              ) : (
                "—"
              )}
            </dd>
            <dt>{i18n.t("reF2B.contato.empresa")}</dt>
            <Tooltip title={semCampo}>
              <dd className="ref2b-vazio">—</dd>
            </Tooltip>
            <dt>{i18n.t("reF2B.contato.cidade")}</dt>
            <Tooltip title={semCampo}>
              <dd className="ref2b-vazio">—</dd>
            </Tooltip>
            <dt>{i18n.t("reF2B.contato.clienteDesde")}</dt>
            <dd className={contact.createdAt ? "" : "ref2b-vazio"}>
              {contact.createdAt ? mesAno(contact.createdAt) : "—"}
            </dd>
            {extras.map(info => (
              <React.Fragment key={info.id || info.name}>
                <dt>{info.name}</dt>
                <dd title={info.value}>{info.value}</dd>
              </React.Fragment>
            ))}
          </dl>

          {(tagsTicket || showTags) && (
            <div data-secao="etiquetas">
              <h3 className="r-h3" style={{ marginBottom: 10 }}>
                {i18n.t("reF2B.contato.etiquetas")}
              </h3>
              <TagsContainer
                ticket={tagsTicket && ticket}
                contact={!tagsTicket && contact}
              />
            </div>
          )}

          {!isGroupConversation && (
            <div data-secao="notas">
              <h3 className="r-h3" style={{ marginBottom: 10 }}>
                {i18n.t("reF2B.contato.notas")}
              </h3>
              <NotasDoContato ticket={ticket} versaoNotas={versaoNotas} />
            </div>
          )}

          {isWhatsappGroup && (
            <div>
              <h3 className="r-h3" style={{ marginBottom: 6 }}>
                {i18n.t("contactDrawer.participants")} ({participants.length})
              </h3>
              {participantsLoading ? (
                <CircularProgress size={18} />
              ) : participantsError ? (
                <p className="r-sub">
                  {i18n.t("contactDrawer.participantsUnavailable")}
                </p>
              ) : (
                <div className="r-list div">
                  {participants.map(participant => (
                    <button
                      type="button"
                      className="r-row"
                      key={participant.id}
                      disabled={!participant.contactId}
                      onClick={() => {
                        if (!participant.contactId) return;
                        setParticipantContactId(participant.contactId);
                        setModalOpen(true);
                      }}
                    >
                      <span className={`r-av ${reAvClass(participant.number)}`}>
                        {reIniciais(participant.name)}
                      </span>
                      <span className="r-sp">
                        <span
                          className="r-trunc"
                          style={{ display: "block", fontSize: 13.5 }}
                        >
                          {participant.name}
                          {participant.isMe
                            ? ` (${i18n.t("contactDrawer.you")})`
                            : ""}
                        </span>
                        <span className="r-sub num" style={{ fontSize: 12.5 }}>
                          {formatWhatsappContactNumber(participant)}
                        </span>
                      </span>
                      {participant.admin && (
                        <span className="r-badge acc">
                          {i18n.t(
                            participant.admin === "superadmin"
                              ? "contactDrawer.owner"
                              : "contactDrawer.admin"
                          )}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div data-secao="historico">
            <h3 className="r-h3" style={{ marginBottom: 6 }}>
              {i18n.t("reF2B.contato.anteriores")}
            </h3>
            <HistoricoContato contactId={contact.id} ticketId={ticket.id} />
          </div>

          <ContactModal
            open={modalOpen}
            onClose={() => {
              setModalOpen(false);
              setParticipantContactId(null);
            }}
            contactId={participantContactId || contact.id}
          ></ContactModal>
        </div>
      )}
    </aside>
  );
};

export default ContactDrawer;
