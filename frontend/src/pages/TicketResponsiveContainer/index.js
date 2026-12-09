import React from "react";

import Tickets from "../TicketsCustom";

// O design de Conversas resolve celular e desktop na mesma tela, por CSS
// (lista 100% abaixo de 760px e conversa em tela própria quando aberta).
// A tela antiga de celular (TicketsAdvanced, com navegação inferior
// "Conversa / Atendimentos") deixa de ser usada aqui.
function TicketResponsiveContainer() {
  return <Tickets />;
}

export default TicketResponsiveContainer;
