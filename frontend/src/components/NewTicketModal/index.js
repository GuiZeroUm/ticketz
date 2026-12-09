import React, { useState, useEffect, useContext } from "react";
import { Tooltip } from "@material-ui/core";
import { Plus, Search, Send } from "lucide-react";
import { toast } from "react-toastify";

import { i18n } from "../../translate/i18n";
import api from "../../services/api";
import ContactModal from "../ContactModal";
import toastError from "../../errors/toastError";
import { AuthContext } from "../../context/Auth/AuthContext";
import ReDialog, { ReButton } from "../TransferTicketModalCustom/ReDialog";
import { avatarClass, firstName, initialsOf } from "../../helpers/reF2CHelpers";
import { isOfficialApiConnection } from "../../helpers/officialApiRestriction";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import useQuickMessages from "../../hooks/useQuickMessages";

const MAX_VISIBLE_CONTACTS = 4;
const MAX_SHORTCUTS = 3;

const NewTicketModal = ({ modalOpen, onClose, contact }) => {
  const [selectedContact, setSelectedContact] = useState(null);
  const [forcedContact, setForcedContact] = useState(null);
  const [selectedQueue, setSelectedQueue] = useState("");
  const [newContact, setNewContact] = useState({});
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);
  const [message, setMessage] = useState("");
  const [whatsapps, setWhatsapps] = useState([]);
  const [shortcuts, setShortcuts] = useState([]);
  const { user } = useContext(AuthContext);
  const [signMessage] = useLocalStorage("signOption", true);
  const { list: listQuickMessages } = useQuickMessages();

  useEffect(() => {
    if (contact) {
      setForcedContact(contact);
      setSelectedContact(contact);
    }
  }, [contact]);

  useEffect(() => {
    setSelectedQueue("");
    if (modalOpen) {
      setSearch("");
      setMessage("");
    }
  }, [modalOpen]);

  // Canais (para saber se o modo e' oficial) e respostas rapidas (atalhos).
  useEffect(() => {
    if (!modalOpen) return undefined;
    let active = true;
    (async () => {
      try {
        const { data } = await api.get("/whatsapp");
        if (active && Array.isArray(data)) setWhatsapps(data);
      } catch (err) {
        // sem a lista de canais a primeira mensagem segue o modo nao oficial
      }
      try {
        const list = await listQuickMessages();
        if (active && Array.isArray(list)) {
          setShortcuts(list.slice(0, MAX_SHORTCUTS));
        }
      } catch (err) {
        // atalhos sao opcionais
      }
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalOpen]);

  // Busca de contatos (mesma consulta do ContactSelect).
  useEffect(() => {
    if (!modalOpen || forcedContact) return undefined;
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get("contacts", {
          params: { searchParam: search.trim() }
        });
        if (active) {
          setResults(
            (data.contacts || []).map(c => ({
              id: c.id,
              name: c.name,
              number: c.number
            }))
          );
        }
      } catch (err) {
        if (active) toastError(err);
      }
    }, 300);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, modalOpen, forcedContact]);

  const defaultWhatsapp =
    whatsapps.find(w => w.isDefault) || whatsapps[0] || null;
  const official = isOfficialApiConnection(defaultWhatsapp);

  const visible = forcedContact
    ? [forcedContact]
    : results.slice(0, MAX_VISIBLE_CONTACTS);
  const current = selectedContact
    ? visible.find(c => c.id === selectedContact.id) || visible[0]
    : visible[0];
  const typedDigits = search.replace(/\D/g, "");
  const isNewNumber =
    !forcedContact && visible.length === 0 && typedDigits.length >= 8;

  const handleClose = () => {
    onClose();
    setSelectedContact(null);
  };

  const handleSaveTicket = async contactId => {
    if (!contactId) return;
    if (selectedQueue === "" && user.profile !== "admin") {
      toast.error(i18n.t("reF2C.newTicket.chooseQueue"));
      return;
    }
    setLoading(true);
    try {
      const queueId = selectedQueue !== "" ? selectedQueue : null;
      const { data: ticket } = await api.post("/tickets", {
        contactId: contactId,
        queueId,
        userId: user.id,
        status: "open"
      });

      const text = message.trim();
      if (text && !official) {
        try {
          await api.post(`/messages/${ticket.id}`, {
            read: 1,
            fromMe: true,
            mediaUrl: "",
            body: signMessage ? `*${user?.name}:*\n${text}` : text,
            quotedMsgId: null
          });
        } catch (err) {
          toast.warn(i18n.t("reF2C.newTicket.sendFailed"));
        }
      }

      onClose(ticket);
    } catch (err) {
      toastError(err);
    }
    setLoading(false);
  };

  const handleSubmit = () => {
    if (isNewNumber) {
      // Numero novo: o contato e' criado no mesmo fluxo de antes (janela de
      // contato com o numero ja preenchido); ao salvar, a conversa e' criada.
      if (selectedQueue === "" && user.profile !== "admin") {
        toast.error(i18n.t("reF2C.newTicket.chooseQueue"));
        return;
      }
      setNewContact({ number: typedDigits });
      setContactModalOpen(true);
      return;
    }
    handleSaveTicket(current?.id);
  };

  const handleCloseContactModal = () => {
    setContactModalOpen(false);
  };

  const handleAddNewContactTicket = created => {
    setSelectedContact(created);
    setSearch("");
    handleSaveTicket(created?.id);
  };

  const actionLabel =
    current && !isNewNumber
      ? i18n.t("reF2C.newTicket.actionPerson", {
          name: firstName(current.name)
        })
      : i18n.t("reF2C.newTicket.action");

  const queues = user.queues || [];

  return (
    <>
      <ContactModal
        open={contactModalOpen}
        initialValues={newContact}
        onClose={handleCloseContactModal}
        onSave={handleAddNewContactTicket}
      />
      <ReDialog
        open={!!modalOpen && !contactModalOpen}
        onClose={handleClose}
        closeDisabled={loading}
        title={i18n.t("newTicketModal.title")}
        lead={i18n.t("reF2C.newTicket.lead")}
        ariaLabel={i18n.t("newTicketModal.title")}
        footer={
          <>
            <button
              type="button"
              className="r-btn ghost"
              onClick={handleClose}
              disabled={loading}
            >
              {i18n.t("newTicketModal.buttons.cancel")}
            </button>
            <ReButton
              className="r-btn acc"
              loading={loading}
              disabled={!isNewNumber && !current}
              onClick={handleSubmit}
            >
              {!loading && <Send size={16} strokeWidth={1.75} />}
              {actionLabel}
            </ReButton>
          </>
        }
      >
        {!forcedContact && (
          <label className="r-search">
            <Search size={16} strokeWidth={1.75} />
            <input
              type="text"
              placeholder={i18n.t("reF2C.newTicket.searchPlaceholder")}
              aria-label={i18n.t("reF2C.newTicket.searchAria")}
              value={search}
              onChange={event => setSearch(event.target.value)}
              autoFocus
            />
          </label>
        )}

        <div className="r-col" style={{ gap: 6 }}>
          {visible.map(item => {
            const on = current && item.id === current.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`r-pick${on ? " on" : ""}`}
                onClick={() => setSelectedContact(item)}
              >
                <span className={`r-av ${avatarClass(item.id)}`}>
                  {initialsOf(item.name)}
                </span>
                <span className="r-sp">
                  <b style={{ display: "block", fontWeight: 500 }}>
                    {item.name}
                  </b>
                  <span
                    className="r-sub num"
                    style={{ display: "block", fontSize: 12.5 }}
                  >
                    {item.number}
                  </span>
                </span>
                <span className="r-radio" />
              </button>
            );
          })}
          {isNewNumber && (
            <button type="button" className="r-pick on">
              <span className="r-av">
                <Plus size={16} strokeWidth={1.75} />
              </span>
              <span className="r-sp">
                <b style={{ display: "block", fontWeight: 500 }}>
                  {i18n.t("reF2C.newTicket.newNumber", {
                    number: search.trim()
                  })}
                </b>
                <span
                  className="r-sub"
                  style={{ display: "block", fontSize: 12.5 }}
                >
                  {i18n.t("reF2C.newTicket.newNumberSub")}
                </span>
              </span>
              <span className="r-radio on" />
            </button>
          )}
          {!forcedContact && !isNewNumber && visible.length === 0 && (
            <span className="r-sub" style={{ padding: "8px 2px" }}>
              {i18n.t("reF2C.newTicket.noMatches")}
            </span>
          )}
        </div>

        <div className="r-f" style={{ gap: 14, flexWrap: "wrap" }}>
          <label className="r-field" style={{ flex: "1 1 180px" }}>
            {i18n.t("reF2C.newTicket.channel")}
            <Tooltip title={i18n.t("reF2C.newTicket.channelDisabled")} arrow>
              <span className="re-tip block">
                <select
                  className="r-sel"
                  disabled
                  value={defaultWhatsapp?.id ?? ""}
                  onChange={() => {}}
                >
                  {whatsapps.length === 0 && <option value="" />}
                  {whatsapps.map(w => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </span>
            </Tooltip>
          </label>
          <label className="r-field" style={{ flex: "1 1 180px" }}>
            {i18n.t("reF2C.newTicket.queue")}
            <select
              className="r-sel"
              value={selectedQueue}
              onChange={event => {
                const value = event.target.value;
                setSelectedQueue(value === "" ? "" : Number(value));
              }}
            >
              {queues.map(queue => (
                <option key={queue.id} value={queue.id}>
                  {queue.name}
                </option>
              ))}
              <option value="">{i18n.t("reF2C.newTicket.noQueue")}</option>
            </select>
          </label>
        </div>

        <label className="r-field">
          {i18n.t("reF2C.newTicket.firstMessage")}
          <Tooltip
            title={
              official ? i18n.t("reF2C.newTicket.firstMessageOfficial") : ""
            }
            arrow
          >
            <span className="re-tip block">
              <textarea
                className="r-ta"
                rows={3}
                disabled={official}
                placeholder={i18n.t("reF2C.newTicket.firstMessagePlaceholder")}
                value={message}
                onChange={event => setMessage(event.target.value)}
              />
            </span>
          </Tooltip>
        </label>
        {shortcuts.length > 0 && (
          <div
            className="r-f"
            style={{ gap: 6, flexWrap: "wrap", marginTop: -6 }}
            aria-label={i18n.t("reF2C.newTicket.shortcuts")}
          >
            {shortcuts.map(item => (
              <button
                key={item.id}
                type="button"
                className="r-badge line"
                style={{ border: 0, height: 26 }}
                disabled={official}
                onClick={() => setMessage(item.message)}
              >
                {item.shortcode}
              </button>
            ))}
          </div>
        )}
      </ReDialog>
    </>
  );
};

export default NewTicketModal;
