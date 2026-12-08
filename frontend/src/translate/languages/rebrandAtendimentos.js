// Overlay merged by ./index.js. Textos do redesenho da tela (namespace "rebrand.atendimentos").
// Mantenha as mesmas chaves em todos os idiomas.

const pt = {
  callUnavailableOfficial:
    "Ainda não disponível para conexões via API Oficial da Meta.",
  mobile: {
    ticket: "Conversa",
    tickets: "Atendimentos",
    selectTicket: "Selecionar atendimento"
  }
};
const pt_PT = {
  callUnavailableOfficial:
    "Ainda não disponível para conexões via API Oficial da Meta.",
  mobile: {
    ticket: "Conversa",
    tickets: "Atendimentos",
    selectTicket: "Selecionar atendimento"
  }
};
const en = {
  callUnavailableOfficial:
    "Not yet available for connections via the official Meta API.",
  mobile: {
    ticket: "Chat",
    tickets: "Tickets",
    selectTicket: "Select a ticket"
  }
};
const es = {
  callUnavailableOfficial:
    "Aún no disponible para conexiones mediante la API oficial de Meta.",
  mobile: {
    ticket: "Conversación",
    tickets: "Atenciones",
    selectTicket: "Seleccionar atención"
  }
};
const fr = {
  callUnavailableOfficial:
    "Pas encore disponible pour les connexions via l'API officielle de Meta.",
  mobile: {
    ticket: "Conversation",
    tickets: "Tickets",
    selectTicket: "Sélectionner un ticket"
  }
};
const de = {
  callUnavailableOfficial:
    "Für Verbindungen über die offizielle Meta-API noch nicht verfügbar.",
  mobile: {
    ticket: "Chat",
    tickets: "Tickets",
    selectTicket: "Ticket auswählen"
  }
};
const it = {
  callUnavailableOfficial:
    "Non ancora disponibile per le connessioni tramite l'API ufficiale di Meta.",
  mobile: {
    ticket: "Conversazione",
    tickets: "Ticket",
    selectTicket: "Seleziona un ticket"
  }
};
const id = {
  callUnavailableOfficial:
    "Belum tersedia untuk koneksi melalui API resmi Meta.",
  mobile: {
    ticket: "Percakapan",
    tickets: "Tiket",
    selectTicket: "Pilih tiket"
  }
};

export const rebrandAtendimentosMessages = Object.fromEntries(
  Object.entries({ pt, pt_PT, en, es, fr, de, it, id }).map(
    ([language, values]) => [language, { rebrand: { atendimentos: values } }]
  )
);
