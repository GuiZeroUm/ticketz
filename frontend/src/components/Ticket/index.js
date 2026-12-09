import React, { useState, useEffect, useContext } from "react";
import { useParams, useHistory } from "react-router-dom";

import { toast } from "react-toastify";

import { makeStyles } from "@material-ui/core";

import ContactDrawer from "../ContactDrawer";
import CompositorAtendimento from "../Conversa/CompositorAtendimento";
import PainelMensagens from "../Conversa/PainelMensagens";
import { BotaoIcone } from "../interface";
import { ChevronLeft, PanelRight } from "lucide-react";
import { i18n } from "../../translate/i18n";
import "../Conversa/conversa.css";
import "./rebrand-atendimentos.css";
import "./re-conversa.css";
import TicketHeader from "../TicketHeader";
import TicketInfo from "../TicketInfo";
import TicketActionButtons from "../TicketActionButtonsCustom";
import MessagesList from "../MessagesList";
import api from "../../services/api";
import { ReplyMessageProvider } from "../../context/ReplyingMessage/ReplyingMessageContext";
import { EditMessageProvider } from "../../context/EditingMessage/EditingMessageContext";
import toastError from "../../errors/toastError";
import { AuthContext } from "../../context/Auth/AuthContext";
import { TicketsContext } from "../../context/Tickets/TicketsContext";

import { SocketContext } from "../../context/Socket/SocketContext";
import useSettings from "../../hooks/useSettings";
import useFecharConversaComEscape from "../../hooks/useFecharConversaComEscape";

const useStyles = makeStyles(() => ({
  root: {
    display: "flex",
    flex: 1,
    height: "100%",
    minWidth: 0,
    position: "relative",
    overflow: "hidden"
  }
}));

// Conversa aberta (ReAtendimentos): painel do meio (.r-pane.cv-thread) com
// cabecalho, fio e compositor, e painel do contato (.r-pane.cv-ctx, 300px,
// some abaixo de 1240px como no design).
const Ticket = () => {
  const { ticketId } = useParams();
  const history = useHistory();
  const fecharConversa = () => history.push("/tickets");
  useFecharConversaComEscape(fecharConversa, Boolean(ticketId));
  const classes = useStyles();

  const { user } = useContext(AuthContext);
  const ticketsContext = useContext(TicketsContext);

  const [drawerOpen, setDrawerOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [contact, setContact] = useState({});
  const [ticket, setTicket] = useState({});
  const [showTabGroups, setShowTabGroups] = useState(false);
  const [focoContexto, definirFocoContexto] = useState(null);
  const [painel, definirPainel] = useState(null);
  const [mensagens, definirMensagens] = useState([]);
  const [versaoNotas, definirVersaoNotas] = useState(0);
  const abrirContexto = secao => {
    definirFocoContexto({ secao, em: Date.now() });
    definirPainel(null);
    setDrawerOpen(true);
  };

  const { getSetting } = useSettings();

  const socketManager = useContext(SocketContext);

  useEffect(() => {
    Promise.all([getSetting("CheckMsgIsGroup"), getSetting("groupsTab")]).then(
      ([ignoreGroups, groupsTab]) => {
        setShowTabGroups(
          user?.company?.whatsappMode !== "meta" &&
            ignoreGroups === "disabled" &&
            groupsTab === "enabled"
        );
      }
    );
  }, [user?.company?.whatsappMode]);

  useEffect(() => {
    setLoading(true);
    const delayDebounceFn = setTimeout(() => {
      const fetchTicket = async () => {
        try {
          const { data } = await api.get("/tickets/u/" + ticketId);
          const { queueId } = data;
          const { queues, profile } = user;

          const queueAllowed = queues.find(q => q.id === queueId);
          if (
            queueAllowed === undefined &&
            profile !== "admin" &&
            !data.isGroup
          ) {
            toast.error("Acesso não permitido");
            history.push("/tickets");
            return;
          }

          setContact(data.contact);
          setTicket(data);
          setLoading(false);
        } catch (err) {
          setLoading(false);
          toastError(err);
        }
      };
      fetchTicket();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [ticketId, user, history]);

  useEffect(() => {
    const companyId = localStorage.getItem("companyId");

    const socket = socketManager.GetSocket(companyId);

    const onConnectTicket = () => {
      socket.emit("joinChatBox", `${ticket.id}`);
    };

    socketManager.onConnect(onConnectTicket);

    const onCompanyTicket = data => {
      if (data.action === "update" && data.ticket.id === ticket.id) {
        setTicket(data.ticket);
      }

      if (data.action === "delete" && data.ticketId === ticket.id) {
        history.push("/tickets");
      }
    };

    const onCompanyContact = data => {
      if (data.action === "update") {
        setContact(prevState => {
          if (prevState.id === data.contact?.id) {
            return { ...prevState, ...data.contact };
          }
          return prevState;
        });
      }
    };

    socket.on(`company-${companyId}-ticket`, onCompanyTicket);
    socket.on(`company-${companyId}-contact`, onCompanyContact);

    return () => {
      socket.disconnect();
    };
  }, [ticketId, ticket, history, socketManager]);

  // "Atender conversa" na faixa da fila: mesma acao do antigo "Aceitar".
  const atenderConversa = async () => {
    try {
      await api.put(`/tickets/${ticket.id}`, {
        status: "open",
        userId: user?.id || null
      });
      ticketsContext?.setCurrentTicket({ ...ticket, code: "#open" });
    } catch (err) {
      toastError(err);
    }
  };

  const renderTicketInfo = () => {
    if (ticket.user !== undefined) {
      return (
        <TicketInfo
          contact={contact}
          ticket={ticket}
          onClick={() => setDrawerOpen(!drawerOpen)}
        />
      );
    }
  };

  return (
    <div
      className={`${classes.root} atendimento-conversa`}
      id="drawer-container"
    >
      <section
        className="r-pane cv-thread conversa-painel"
        aria-label={i18n.t("reF2B.conversa")}
      >
        <TicketHeader loading={loading}>
          <span className="ref2b-voltar">
            <BotaoIcone
              titulo={`${i18n.t("conversa.voltar")} (Esc)`}
              aria-keyshortcuts="Escape"
              onClick={fecharConversa}
            >
              <ChevronLeft size={18} strokeWidth={1.75} />
            </BotaoIcone>
          </span>
          {renderTicketInfo()}
          {!loading && (
            <TicketActionButtons
              ticket={ticket}
              showTabGroups={showTabGroups}
              aoAbrirContexto={abrirContexto}
              aoAbrirArquivos={() => definirPainel("arquivos")}
              aoPesquisar={() =>
                definirPainel(painel === "pesquisa" ? null : "pesquisa")
              }
            />
          )}
          <button
            type="button"
            className="r-ib"
            aria-label={i18n.t("reF2B.detalhes")}
            aria-pressed={drawerOpen}
            onClick={() => {
              definirPainel(null);
              setDrawerOpen(!drawerOpen);
            }}
          >
            <PanelRight size={18} strokeWidth={1.75} />
          </button>
        </TicketHeader>
        <div className="conversa-corpo">
          <div className="conversa-principal">
            <ReplyMessageProvider>
              <EditMessageProvider>
                {!loading && (
                  <>
                    <MessagesList
                      ticket={ticket}
                      ticketId={ticket.id}
                      isGroup={ticket.isGroup}
                      markAsRead={true}
                      aoAtualizarMensagens={definirMensagens}
                      versaoNotas={versaoNotas}
                    ></MessagesList>
                    <CompositorAtendimento
                      key={ticket.id}
                      ticket={ticket}
                      contact={contact}
                      showTabGroups={showTabGroups}
                      aoSalvarNota={() => definirVersaoNotas(v => v + 1)}
                      aoAtender={atenderConversa}
                    />
                  </>
                )}
              </EditMessageProvider>
            </ReplyMessageProvider>
          </div>
        </div>
      </section>
      {painel && (
        <PainelMensagens
          key={`${ticket.id}-${painel}`}
          mensagens={mensagens}
          modo={painel}
          aoFechar={() => definirPainel(null)}
          aoSelecionar={id =>
            document
              .getElementById(String(id))
              ?.scrollIntoView({ behavior: "smooth", block: "center" })
          }
        />
      )}
      <ContactDrawer
        open={drawerOpen && !painel}
        handleDrawerClose={() => setDrawerOpen(false)}
        contact={contact}
        loading={loading}
        ticket={ticket}
        foco={focoContexto}
        versaoNotas={versaoNotas}
      />
    </div>
  );
};

export default Ticket;
