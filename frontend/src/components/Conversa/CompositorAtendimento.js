import React, { useEffect, useState } from "react";
import MessageInput from "../MessageInputCustom";
import { i18n } from "../../translate/i18n";
import { formatWhatsappContactName } from "../../helpers/formatWhatsappDisplay";

const idiomaIntl = () => (i18n.language || "pt").replace("_", "-");

// "12 min", "2 h", "3 d" no idioma do usuario (Intl), contado desde a ultima
// atualizacao do ticket, que e quando ele entrou na fila.
export const tempoDeEspera = (desde, agora = Date.now()) => {
  const inicio = desde ? new Date(desde).getTime() : agora;
  const minutos = Math.max(1, Math.round((agora - inicio) / 60000));
  const [valor, unidade] =
    minutos < 60
      ? [minutos, "minute"]
      : minutos < 60 * 24
        ? [Math.floor(minutos / 60), "hour"]
        : [Math.floor(minutos / (60 * 24)), "day"];
  try {
    return new Intl.NumberFormat(idiomaIntl(), {
      style: "unit",
      unit: unidade,
      unitDisplay: "short"
    }).format(valor);
  } catch (e) {
    return `${valor}`;
  }
};

// Faixa do design para conversa na fila: texto + "Atender conversa", que usa
// a mesma acao de aceitar que existia no cabecalho.
function FaixaNaFila({ ticket, aoAtender }) {
  const [carregando, setCarregando] = useState(false);
  const [, tique] = useState(0);
  useEffect(() => {
    const id = setInterval(() => tique(v => v + 1), 60000);
    return () => clearInterval(id);
  }, []);

  const atender = async () => {
    setCarregando(true);
    try {
      await aoAtender();
    } finally {
      setCarregando(false);
    }
  };

  const espera = tempoDeEspera(ticket.updatedAt || ticket.createdAt);
  return (
    <div className="r-f ref2b-faixa" role="status">
      <span className="r-sp">
        {ticket.queue?.name
          ? i18n.t("reF2B.naFila", { fila: ticket.queue.name, espera })
          : i18n.t("reF2B.naFilaSemFila", { espera })}
      </span>
      <button
        type="button"
        className="r-btn acc"
        disabled={carregando}
        onClick={atender}
      >
        {i18n.t("reF2B.atender")}
      </button>
    </div>
  );
}

export default function CompositorAtendimento({
  ticket,
  contact,
  aoSalvarNota,
  aoAtender
}) {
  const isGroupConversation =
    ticket.isGroup && ticket.contact?.groupMode !== "ticket";
  if (ticket.status === "pending" && !isGroupConversation) {
    return <FaixaNaFila ticket={ticket} aoAtender={aoAtender} />;
  }
  // Conversa resolvida: o design nao mostra compositor; reabrir fica em
  // "Mais acoes" no cabecalho.
  if (ticket.status === "closed" && !isGroupConversation) return null;
  const nome = formatWhatsappContactName(contact || ticket.contact, ticket);
  return (
    <div className="conversa-compositor conversa-compositor--compact ref2b-compositor">
      <MessageInput
        ticket={ticket}
        showTabGroups
        compact
        primeiroNome={(nome || "").trim().split(/\s+/)[0]}
        aoSalvarNota={aoSalvarNota}
      />
    </div>
  );
}
