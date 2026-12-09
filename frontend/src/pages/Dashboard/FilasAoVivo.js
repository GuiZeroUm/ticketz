import React from "react";
import { i18n } from "../../translate/i18n";

export default function FilasAoVivo({ abertas, pendentes }) {
  const filas = [...new Set([...abertas, ...pendentes].map(fila => fila.name))];
  return (
    <section
      className="painel-filas-vivo"
      aria-label={i18n.t("visual.filasAgora")}
    >
      {filas.map(nome => {
        const aberta = abertas.find(fila => fila.name === nome);
        const pendente = pendentes.find(fila => fila.name === nome);
        const totalAbertas = aberta?.value || 0;
        const totalPendentes = pendente?.value || 0;
        const cor = aberta?.color || pendente?.color;
        return (
          <article key={nome} className="painel-card painel-fila-card">
            <div className="painel-fila-topo">
              <i style={{ background: cor }} aria-hidden="true" />
              <b>{nome}</b>
              <span className="ew-badge">{totalAbertas + totalPendentes}</span>
            </div>
            <div className="painel-fila-linha">
              <span>{i18n.t("dashboard.ticketsOpen")}</span>
              <b>{totalAbertas}</b>
            </div>
            <div className="painel-fila-linha">
              <span>{i18n.t("dashboard.ticketsWaiting")}</span>
              <b>{totalPendentes}</b>
            </div>
          </article>
        );
      })}
      {!filas.length && (
        <div className="painel-card painel-fila-vazia">
          {i18n.t("visual.semResultados")}
        </div>
      )}
    </section>
  );
}
