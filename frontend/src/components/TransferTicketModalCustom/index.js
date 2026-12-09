import React, { useEffect, useMemo, useRef, useState } from "react";
import { useHistory } from "react-router-dom";

import { Tooltip } from "@material-ui/core";
import { ArrowRightLeft } from "lucide-react";

import { i18n } from "../../translate/i18n";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { toast } from "react-toastify";
import ReDialog, { ReButton } from "./ReDialog";
import { avatarClass, firstName, initialsOf } from "../../helpers/reF2CHelpers";
import {
  filterTransferQueues,
  shouldShowConnectionSelection
} from "./transferOptions";

const TransferTicketModalCustom = ({
  modalOpen,
  onClose,
  ticketid,
  hideUserSelection = false
}) => {
  const history = useHistory();
  const isMounted = useRef(true);
  const [users, setUsers] = useState([]);
  const [connections, setConnections] = useState([]);
  const [currentWhatsappId, setCurrentWhatsappId] = useState(null);
  const [selectedWhatsappId, setSelectedWhatsappId] = useState("");
  const [isGroup, setIsGroup] = useState(false);
  const [ticketInfo, setTicketInfo] = useState({
    contactName: "",
    queueId: null
  });
  const [mode, setMode] = useState("person");
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [selectedQueue, setSelectedQueue] = useState("");
  const [note, setNote] = useState("");
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (!modalOpen || !ticketid) return;
    let active = true;

    const loadTransferOptions = async () => {
      setLoadingOptions(true);
      setConnections([]);
      setSelectedWhatsappId("");
      setSelectedQueue("");
      try {
        const { data } = await api.get(`/tickets/${ticketid}/transfer-options`);
        if (!active || !isMounted.current) return;

        setConnections(data.connections || []);
        setCurrentWhatsappId(data.currentWhatsappId);
        setSelectedWhatsappId(data.currentWhatsappId || "");
        setIsGroup(!!data.isGroup);
      } catch (err) {
        if (active) toastError(err);
      } finally {
        if (active && isMounted.current) setLoadingOptions(false);
      }
    };

    // Nome do contato (lead) e fila atual (fila usada ao transferir so para
    // uma pessoa). Se falhar, o lead fica sem o nome.
    const loadTicketInfo = async () => {
      try {
        const { data } = await api.get(`/tickets/${ticketid}`);
        if (!active || !isMounted.current) return;
        setTicketInfo({
          contactName: data?.contact?.name || "",
          queueId: data?.queueId ?? null
        });
      } catch (err) {
        // sem o nome o lead usa o texto generico
      }
    };

    loadTransferOptions();
    loadTicketInfo();

    return () => {
      active = false;
    };
  }, [modalOpen, ticketid]);

  useEffect(() => {
    if (!modalOpen) return;
    setMode(hideUserSelection ? "queue" : "person");
  }, [modalOpen, hideUserSelection]);

  useEffect(() => {
    if (hideUserSelection || !modalOpen) return undefined;

    let active = true;

    const loadUsers = async () => {
      setLoadingUsers(true);
      try {
        const { data } = await api.get("/users/", {
          params: { searchParam: "" }
        });
        if (active && isMounted.current) setUsers(data.users || []);
      } catch (err) {
        if (active) toastError(err);
      } finally {
        if (active && isMounted.current) setLoadingUsers(false);
      }
    };

    loadUsers();

    return () => {
      active = false;
    };
  }, [modalOpen, hideUserSelection]);

  const connectionQueues = useMemo(
    () => filterTransferQueues(connections, selectedWhatsappId, null),
    [connections, selectedWhatsappId]
  );

  // Fila usada ao transferir so para uma pessoa: a fila atual da conversa se
  // a pessoa a atende neste canal; senao a primeira fila em comum.
  const queueForUser = user => {
    const common = filterTransferQueues(connections, selectedWhatsappId, user);
    return (
      common.find(queue => queue.id === ticketInfo.queueId) || common[0] || null
    );
  };

  const people = useMemo(
    () =>
      users.map(user => ({
        user,
        queue: queueForUser(user)
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [users, connections, selectedWhatsappId, ticketInfo.queueId]
  );

  const resetForm = () => {
    setSelectedUserId(null);
    setSelectedQueue("");
    setNote("");
    setConnections([]);
    setCurrentWhatsappId(null);
    setSelectedWhatsappId("");
    setIsGroup(false);
    setTicketInfo({ contactName: "", queueId: null });
  };

  const handleClose = () => {
    if (submitting) return;
    resetForm();
    onClose();
  };

  const chosenPerson =
    mode === "person"
      ? people.find(item => item.user.id === selectedUserId) || null
      : null;
  const chosenQueue =
    mode === "queue"
      ? connectionQueues.find(queue => queue.id === selectedQueue) || null
      : null;

  const targetQueueId =
    mode === "person" ? chosenPerson?.queue?.id : chosenQueue?.id;

  const handleSaveTicket = async event => {
    event.preventDefault();
    if (!ticketid || !targetQueueId || !selectedWhatsappId) return;

    setSubmitting(true);
    try {
      const data = {
        queueId: targetQueueId,
        whatsappId: selectedWhatsappId
      };

      if (mode === "person" && chosenPerson?.user?.id) {
        data.userId = chosenPerson.user.id;
      } else {
        data.status = "pending";
        data.userId = null;
      }

      await api.put(`/tickets/${ticketid}`, data);

      const text = note.trim();
      if (text) {
        try {
          await api.post("/ticket-notes", { note: text, ticketId: ticketid });
        } catch (err) {
          toast.warn(i18n.t("reF2C.transfer.noteFailed"));
        }
      }

      resetForm();
      onClose();
      history.push("/tickets");
    } catch (err) {
      toastError(err);
    } finally {
      if (isMounted.current) setSubmitting(false);
    }
  };

  const showConnectionSelection = shouldShowConnectionSelection(
    connections,
    isGroup
  );

  const actionLabel = chosenPerson
    ? i18n.t("reF2C.transfer.actionPerson", {
        name: firstName(chosenPerson.user.name)
      })
    : chosenQueue
      ? i18n.t("reF2C.transfer.actionQueue", { queue: chosenQueue.name })
      : i18n.t("reF2C.transfer.action");

  const lead = ticketInfo.contactName
    ? i18n.t("reF2C.transfer.lead", { name: ticketInfo.contactName })
    : i18n.t("reF2C.transfer.leadNoName");

  const seg = (
    <div
      className="r-seg block"
      style={{ "--n": 2, "--i": mode === "person" ? 0 : 1 }}
      role="tablist"
      aria-label={i18n.t("reF2C.transfer.segAria")}
    >
      <span className="r-seg-ind" />
      <Tooltip
        title={hideUserSelection ? i18n.t("reF2C.transfer.groupOnly") : ""}
        arrow
      >
        <span style={{ display: "flex" }}>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "person"}
            className={mode === "person" ? "on" : ""}
            disabled={hideUserSelection}
            style={{ flex: 1 }}
            onClick={() => setMode("person")}
          >
            {i18n.t("reF2C.transfer.toPerson")}
          </button>
        </span>
      </Tooltip>
      <button
        type="button"
        role="tab"
        aria-selected={mode === "queue"}
        className={mode === "queue" ? "on" : ""}
        onClick={() => setMode("queue")}
      >
        {i18n.t("reF2C.transfer.toQueue")}
      </button>
    </div>
  );

  const emptyText = text => (
    <span className="r-sub" style={{ padding: "8px 2px" }}>
      {text}
    </span>
  );

  return (
    <ReDialog
      open={!!modalOpen}
      onClose={handleClose}
      closeDisabled={submitting}
      title={i18n.t("reF2C.transfer.title")}
      lead={lead}
      onSubmit={handleSaveTicket}
      footer={
        <>
          <button
            type="button"
            className="r-btn ghost"
            onClick={handleClose}
            disabled={submitting}
          >
            {i18n.t("reF2C.common.cancel")}
          </button>
          <ReButton
            type="submit"
            className="r-btn acc"
            loading={submitting}
            disabled={loadingOptions || !targetQueueId}
          >
            {!submitting && <ArrowRightLeft size={16} strokeWidth={1.75} />}
            {actionLabel}
          </ReButton>
        </>
      }
    >
      {seg}

      {loadingOptions || (mode === "person" && loadingUsers) ? (
        <div className="r-col" style={{ gap: 6 }} aria-busy="true">
          <div className="r-skel" style={{ height: 62, borderRadius: 14 }} />
          <div className="r-skel" style={{ height: 62, borderRadius: 14 }} />
        </div>
      ) : (
        <div className="re-pick-list">
          {mode === "person" &&
            (people.length === 0
              ? emptyText(i18n.t("reF2C.transfer.noPeople"))
              : people.map(({ user, queue }) => {
                  const on = user.id === selectedUserId;
                  return (
                    <button
                      key={user.id}
                      type="button"
                      className={`r-pick${on ? " on" : ""}`}
                      disabled={!queue}
                      onClick={() => setSelectedUserId(user.id)}
                    >
                      <span className={`r-av ${avatarClass(user.id)}`}>
                        {initialsOf(user.name)}
                      </span>
                      <span className="r-sp">
                        <b style={{ display: "block", fontWeight: 500 }}>
                          {user.name}
                        </b>
                        <span
                          className="r-sub"
                          style={{ display: "block", fontSize: 12.5 }}
                        >
                          {queue
                            ? i18n.t("reF2C.transfer.personQueue", {
                                queue: queue.name
                              })
                            : i18n.t("reF2C.transfer.noCommonQueue")}
                        </span>
                      </span>
                      <span className="r-radio" />
                    </button>
                  );
                }))}
          {mode === "queue" &&
            (connectionQueues.length === 0
              ? emptyText(i18n.t("reF2C.transfer.noQueues"))
              : connectionQueues.map(queue => {
                  const on = queue.id === selectedQueue;
                  return (
                    <button
                      key={queue.id}
                      type="button"
                      className={`r-pick${on ? " on" : ""}`}
                      onClick={() => setSelectedQueue(queue.id)}
                    >
                      <span className="r-av" style={{ borderRadius: 10 }}>
                        <span
                          className="r-dot"
                          style={{
                            background: queue.color,
                            width: 10,
                            height: 10
                          }}
                        />
                      </span>
                      <span className="r-sp">
                        <b style={{ display: "block", fontWeight: 500 }}>
                          {queue.name}
                        </b>
                      </span>
                      <span className="r-radio" />
                    </button>
                  );
                }))}
        </div>
      )}

      {showConnectionSelection && !loadingOptions && (
        <label className="r-field">
          {i18n.t("transferTicketModal.fieldConnectionLabel")}
          <select
            className="r-sel"
            value={selectedWhatsappId}
            onChange={event => {
              setSelectedWhatsappId(Number(event.target.value));
              setSelectedQueue("");
              setSelectedUserId(null);
            }}
          >
            {connections.map(connection => {
              const unavailable =
                connection.id !== currentWhatsappId &&
                connection.status !== "CONNECTED";
              return (
                <option
                  key={connection.id}
                  value={connection.id}
                  disabled={unavailable}
                >
                  {connection.name}
                  {unavailable
                    ? ` — ${i18n.t("transferTicketModal.connectionUnavailable")}`
                    : ""}
                </option>
              );
            })}
          </select>
          <span className="r-hint">
            {i18n.t("transferTicketModal.connectionHelp")}
          </span>
        </label>
      )}

      <label className="r-field">
        {i18n.t("reF2C.transfer.note")}
        <textarea
          className="r-ta"
          rows={3}
          placeholder={i18n.t("reF2C.transfer.notePlaceholder")}
          value={note}
          onChange={event => setNote(event.target.value)}
        />
        <span className="r-hint">{i18n.t("reF2C.transfer.noteHint")}</span>
      </label>

      <div className="r-f">
        <span className="r-sp" style={{ fontSize: 13.5 }}>
          {i18n.t("reF2C.transfer.notify")}
        </span>
        <Tooltip title={i18n.t("reF2C.transfer.notifyDisabled")} arrow>
          <span className="re-tip">
            <button
              type="button"
              className="r-sw"
              role="switch"
              aria-checked="false"
              aria-disabled="true"
              aria-label={i18n.t("reF2C.transfer.notify")}
              onClick={event => event.preventDefault()}
              style={{ opacity: 0.5, cursor: "not-allowed" }}
            />
          </span>
        </Tooltip>
      </div>
    </ReDialog>
  );
};

export default TransferTicketModalCustom;
