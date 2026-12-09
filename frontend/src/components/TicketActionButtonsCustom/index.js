import React, { useContext, useState } from "react";
import { useHistory } from "react-router-dom";
import {
  ArrowRightLeft,
  Check,
  Ellipsis,
  Tag,
  CalendarClock,
  Paperclip,
  Phone,
  PhoneOff,
  CornerUpLeft,
  Printer,
  Search,
  History,
  StickyNote,
  Users,
  RotateCcw,
  SquarePen,
  Trash2
} from "lucide-react";

import { i18n } from "../../translate/i18n";
import api from "../../services/api";
import TicketOptionsMenu from "../TicketOptionsMenu";
import toastError from "../../errors/toastError";
import { AuthContext } from "../../context/Auth/AuthContext";
import { TicketsContext } from "../../context/Tickets/TicketsContext";
import { PhoneCallContext } from "../../context/PhoneCall/PhoneCallContext";
import { wavoipAvailable, wavoipCall } from "../../helpers/wavoipCallManager";
import canReopenTicket from "./canReopenTicket";
import { isOfficialApiConnection } from "../../helpers/officialApiRestriction";
import rules from "../../rules";
import ReMenu from "../Conversa/ReMenu";

const podeExcluir = profile =>
  !!rules[profile]?.static?.includes("ticket-options:deleteTicket");

// Acoes do cabecalho da conversa (ReAtendimentos): "Transferir" e "Resolver"
// quando a conversa esta em atendimento, e o menu "Mais acoes" com o que o
// sistema ja fazia (etiquetas, agendar, arquivos, ligar, devolver, imprimir...).
const TicketActionButtonsCustom = ({
  ticket,
  showTabGroups,
  aoAbrirContexto,
  aoAbrirArquivos,
  aoPesquisar,
  aoAtualizarStatus
}) => {
  const history = useHistory();
  const [menuEl, setMenuEl] = useState(null);
  const [loading, setLoading] = useState(false);
  const { user } = useContext(AuthContext);
  const { setCurrentTicket } = useContext(TicketsContext);
  const phoneContext = useContext(PhoneCallContext);
  const isGroupConversation =
    ticket.isGroup && ticket.contact?.groupMode !== "ticket";
  const emAtendimento = ticket.status === "open" || isGroupConversation;
  const podeLigar =
    !isGroupConversation &&
    wavoipAvailable() &&
    phoneContext &&
    !phoneContext.currentCall &&
    ticket.whatsapp?.wavoip?.token &&
    !ticket.contact?.isGroup;
  const emLigacao =
    wavoipAvailable() &&
    phoneContext?.currentCall &&
    phoneContext.currentCall.contact?.id === ticket.contact?.id &&
    phoneContext.currentCall.whatsapp?.id === ticket.whatsapp?.id;
  // Ligacao depende da sessao nao oficial: na API oficial fica visivel e desabilitada.
  const ligarTooltip = isOfficialApiConnection(ticket.whatsapp)
    ? i18n.t("connections.toolTips.notAvailableOfficial")
    : i18n.t("reF2B.contato.ligarIndisponivel");

  const handleUpdateTicketStatus = async (status, userId) => {
    setLoading(true);
    try {
      await api.put(`/tickets/${ticket.id}`, {
        status: status,
        userId: userId || null
      });

      setLoading(false);
      aoAtualizarStatus && aoAtualizarStatus(status);
      if (status === "open") {
        setCurrentTicket({ ...ticket, code: "#open" });
      } else {
        setCurrentTicket({ id: null, code: null });
        history.push("/tickets");
      }
    } catch (err) {
      setLoading(false);
      toastError(err);
    }
  };

  const handleCall = async () => {
    wavoipCall(ticket, () => {
      phoneContext.disconnect();
    })
      .then(wavoipInstance => {
        phoneContext.updateCurrentCall({
          contact: ticket.contact,
          whatsapp: ticket.whatsapp,
          disconnect: () => {
            window.wavoipCallingSound.stop();
            wavoipInstance.endCall();
          }
        });
      })
      .catch(err => {
        toastError(err);
      });
  };

  const itensMenu = acoes => [
    ticket.status === "closed" &&
      !isGroupConversation &&
      canReopenTicket(user, ticket) && {
        id: "reabrir",
        icone: RotateCcw,
        rotulo: i18n.t("reF2B.reabrir"),
        onClick: () => handleUpdateTicketStatus("open", user?.id)
      },
    ticket.status === "closed" &&
      !isGroupConversation && {
        id: "nova",
        icone: SquarePen,
        rotulo: i18n.t("reF2B.menu.novaConversa"),
        onClick: () =>
          window.mentionClick({
            contactId: ticket.contactId,
            name: ticket.contact?.name,
            number: ticket.contact?.number
          })
      },
    {
      id: "etiquetas",
      icone: Tag,
      rotulo: i18n.t("reF2B.menu.etiquetas"),
      onClick: () => aoAbrirContexto("etiquetas")
    },
    !ticket.isGroup && {
      id: "agendar",
      icone: CalendarClock,
      rotulo: i18n.t("reF2B.menu.agendar"),
      onClick: acoes.agendar
    },
    {
      id: "arquivos",
      icone: Paperclip,
      rotulo: i18n.t("reF2B.menu.arquivos"),
      onClick: aoAbrirArquivos
    },
    !isGroupConversation &&
      (emLigacao
        ? {
            id: "encerrar",
            icone: PhoneOff,
            rotulo: i18n.t("reF2B.menu.encerrarLigacao"),
            onClick: phoneContext.disconnect
          }
        : {
            id: "ligar",
            icone: Phone,
            rotulo: i18n.t("reF2B.menu.ligar"),
            disabled: !podeLigar,
            tooltip: podeLigar ? null : ligarTooltip,
            onClick: handleCall
          }),
    ticket.status === "open" &&
      !isGroupConversation && {
        id: "devolver",
        icone: CornerUpLeft,
        rotulo: i18n.t("reF2B.menu.devolver"),
        onClick: () => handleUpdateTicketStatus("pending", null)
      },
    {
      id: "imprimir",
      icone: Printer,
      rotulo: i18n.t("reF2B.menu.imprimir"),
      onClick: () => window.print()
    },
    {
      id: "pesquisar",
      icone: Search,
      rotulo: i18n.t("reF2B.menu.pesquisar"),
      onClick: aoPesquisar
    },
    {
      id: "historico",
      icone: History,
      rotulo: i18n.t("reF2B.menu.historico"),
      onClick: () => aoAbrirContexto("historico")
    },
    !isGroupConversation && {
      id: "notas",
      icone: StickyNote,
      rotulo: i18n.t("reF2B.menu.notas"),
      onClick: () => aoAbrirContexto("notas")
    },
    ticket.isGroup &&
      acoes.canConfigureGroup && {
        id: "grupo",
        icone: Users,
        rotulo: i18n.t("reF2B.menu.configurarGrupo"),
        onClick: acoes.configurarGrupo
      },
    !isGroupConversation &&
      podeExcluir(user?.profile) && {
        id: "excluir",
        icone: Trash2,
        rotulo: i18n.t("reF2B.menu.excluir"),
        danger: true,
        onClick: acoes.excluir
      }
  ];

  if (!ticket.contact) return null;

  return (
    <TicketOptionsMenu
      ticket={ticket}
      anchorEl={null}
      menuOpen={false}
      handleClose={() => {}}
      showTabGroups={showTabGroups}
    >
      {acoes => (
        <>
          {emAtendimento && !isGroupConversation && (
            <>
              <button
                type="button"
                className="r-btn sm ghost"
                aria-label={i18n.t("reF2B.transferir")}
                onClick={acoes.transferir}
              >
                <ArrowRightLeft size={16} strokeWidth={1.75} />
                <span className="cv-hide">{i18n.t("reF2B.transferir")}</span>
              </button>
              <button
                type="button"
                className="r-btn sm pri"
                aria-label={i18n.t("reF2B.resolver")}
                disabled={loading}
                onClick={() => handleUpdateTicketStatus("closed", user?.id)}
              >
                <Check size={16} strokeWidth={1.75} />
                <span className="ref2b-estreito-oculto">
                  {i18n.t("reF2B.resolver")}
                </span>
              </button>
            </>
          )}
          <button
            type="button"
            className="r-ib"
            aria-label={i18n.t("reF2B.maisAcoes")}
            aria-haspopup="menu"
            onClick={e => setMenuEl(e.currentTarget)}
          >
            <Ellipsis size={18} strokeWidth={1.75} />
          </button>
          <ReMenu
            anchorEl={menuEl}
            open={Boolean(menuEl)}
            onClose={() => setMenuEl(null)}
            label={i18n.t("reF2B.maisAcoes")}
            itens={itensMenu(acoes)}
          />
        </>
      )}
    </TicketOptionsMenu>
  );
};

export default TicketActionButtonsCustom;
