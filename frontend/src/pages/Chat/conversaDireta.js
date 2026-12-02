import api from "../../services/api";

// Encontra ou cria a conversa 1:1 do chat interno com outro usuario da
// empresa. Sempre via /chats (nunca por canais de atendimento externos).
export const abrirConversaDireta = async userId => {
  const { data } = await api.post("/chats/direct", { userId });
  return data;
};
