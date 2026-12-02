import { i18n } from "../translate/i18n";

const URL_PATTERN = /(?:https?:\/\/|www\.)\S+/gi;

export const atendenteDoTicket = ticket => {
  const id = ticket?.user?.id ?? ticket?.userId ?? null;
  return id ? { id: Number(id), name: ticket?.user?.name || "" } : null;
};

// Atendente diferente do usuario logado (quem pode receber o pedido).
export const outroAtendente = (ticket, user) => {
  const atendente = atendenteDoTicket(ticket);
  if (!atendente || !user) return null;
  return atendente.id === Number(user.id) ? null : atendente;
};

// Mensagem do chat interno pedindo o atendimento ao colega. Referencia o
// ticket apenas por "#<id>": nunca inclui URL/link (inclusive no modo owner,
// em que o colega nao deve receber acesso ao conteudo pelo link).
export const mensagemPedidoAtendimento = ticket => {
  const id = Number(ticket?.id);
  return i18n
    .t("internalChat.askTicket.message", {
      id: Number.isSafeInteger(id) ? id : "",
      interpolation: { escapeValue: false }
    })
    .replace(URL_PATTERN, "")
    .replace(/\s{2,}/g, " ")
    .trim();
};
