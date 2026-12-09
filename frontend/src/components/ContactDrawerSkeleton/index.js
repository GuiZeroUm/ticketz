import React from "react";

// Carregamento do painel do contato com o esqueleto .r-skel do design.
const ContactDrawerSkeleton = () => (
  <div className="ref2b-ctx-corpo" aria-busy="true">
    <div className="r-col" style={{ alignItems: "center", gap: 10 }}>
      <span
        className="r-skel"
        style={{ width: 72, height: 72, borderRadius: "50%" }}
      />
      <span className="r-skel" style={{ width: 140, height: 16 }} />
      <span className="r-skel" style={{ width: 110, height: 12 }} />
    </div>
    <span className="r-skel" style={{ height: 96 }} />
    <span className="r-skel" style={{ height: 60 }} />
  </div>
);

export default ContactDrawerSkeleton;
