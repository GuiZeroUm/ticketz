import React from "react";

// Carregamento do cabecalho com o esqueleto .r-skel do design.
const TicketHeaderSkeleton = () => (
  <header className="r-pane-head" aria-busy="true">
    <span
      className="r-skel"
      style={{ width: 40, height: 40, borderRadius: "50%" }}
    />
    <div className="r-sp r-col" style={{ gap: 6 }}>
      <span className="r-skel" style={{ width: 140, height: 14 }} />
      <span className="r-skel" style={{ width: 200, height: 12 }} />
    </div>
  </header>
);

export default TicketHeaderSkeleton;
