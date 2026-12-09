import React from "react";

import { i18n } from "../../translate/i18n";
import {
  formatWhatsappContactName,
  formatWhatsappContactNumber
} from "../../helpers/formatWhatsappDisplay";
import { reAvClass, reIniciais } from "../Conversa/reAvatar";

// Identificacao do contato no cabecalho da conversa (.r-pane-head do design):
// avatar com iniciais, nome, telefone e a fila como .r-tag.
const TicketInfo = ({ contact, ticket, onClick }) => {
  const contactName = contact ? formatWhatsappContactName(contact, ticket) : "";
  const numero = formatWhatsappContactNumber(contact);
  const fila = ticket.queue;

  return (
    <>
      <span className={`r-av m ${reAvClass(contact?.number || contact?.id)}`}>
        {reIniciais(contactName)}
      </span>
      <button
        type="button"
        className="r-sp ref2b-head-info"
        onClick={onClick}
        aria-label={i18n.t("reF2B.detalhes")}
      >
        <div
          className="r-trunc"
          style={{ fontSize: 15, fontWeight: 600, letterSpacing: "-0.01em" }}
        >
          {contactName}
        </div>
        <div
          className="r-f r-sub"
          style={{
            gap: 8,
            fontSize: 12.5,
            whiteSpace: "nowrap",
            overflow: "hidden"
          }}
        >
          {numero && <span className="num cv-hide">{numero}</span>}
          <span className="r-tag" style={{ height: 20 }}>
            <i style={{ background: fila?.color || "var(--faint)" }}></i>
            {fila?.name || i18n.t("conversa.semFila")}
          </span>
        </div>
      </button>
    </>
  );
};

export default TicketInfo;
