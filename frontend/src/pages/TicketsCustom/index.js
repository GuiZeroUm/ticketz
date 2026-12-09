import React from "react";
import { useParams } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import "./atendimento.css";
import "../../components/TicketsManagerTabs/re-conversas-casca.css";

import TicketsManager from "../../components/TicketsManagerTabs/";
import Ticket from "../../components/Ticket/";

import { i18n } from "../../translate/i18n";

// Tela Conversas do design (ReAtendimentos): três painéis dentro da folha
// única do layout logado — lista 340px | conversa | contexto 300px. O painel
// do meio e o de contexto são renderizados pelo componente Ticket.
const TicketsCustom = () => {
  const { ticketId } = useParams();

  return (
    <div
      className={`re-cv-casca atendimento-layout${ticketId ? " tem-conversa" : ""}`}
      data-stardew-screen="tickets"
    >
      <div className="re-cv-folha">
        <TicketsManager />
        {ticketId ? (
          <section
            className="r-pane re-cv-conversa"
            aria-label={i18n.t("reF2A.conversaAria")}
          >
            <Ticket />
          </section>
        ) : (
          <section
            className="r-pane cv-thread re-cv-vazio"
            style={{ flex: 1, position: "relative" }}
            aria-label={i18n.t("reF2A.conversaAria")}
          >
            <div className="r-empty">
              <MessageCircle size={24} strokeWidth={1.75} />
              {i18n.t("chat.noTicketMessage")}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default TicketsCustom;
