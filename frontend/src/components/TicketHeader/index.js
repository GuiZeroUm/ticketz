import React from "react";

import TicketHeaderSkeleton from "../TicketHeaderSkeleton";

// Cabecalho da conversa: .r-pane-head do design (64px, borda inferior --line-2).
const TicketHeader = ({ loading, children }) => {
  if (loading) return <TicketHeaderSkeleton />;
  return <header className="r-pane-head">{children}</header>;
};

export default TicketHeader;
