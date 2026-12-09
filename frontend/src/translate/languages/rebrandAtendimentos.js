// Overlay merged by ./index.js. Textos do redesenho da tela (namespace "rebrand.atendimentos").
// Mantenha as mesmas chaves em todos os idiomas.

const pt = {
  mobile: {
    ticket: "Conversa",
    tickets: "Atendimentos",
    selectTicket: "Selecionar atendimento"
  }
};
const pt_PT = {
  mobile: {
    ticket: "Conversa",
    tickets: "Atendimentos",
    selectTicket: "Selecionar atendimento"
  }
};
const en = {
  mobile: {
    ticket: "Chat",
    tickets: "Tickets",
    selectTicket: "Select a ticket"
  }
};
const es = {
  mobile: {
    ticket: "Conversación",
    tickets: "Atenciones",
    selectTicket: "Seleccionar atención"
  }
};
const fr = {
  mobile: {
    ticket: "Conversation",
    tickets: "Tickets",
    selectTicket: "Sélectionner un ticket"
  }
};
const de = {
  mobile: {
    ticket: "Chat",
    tickets: "Tickets",
    selectTicket: "Ticket auswählen"
  }
};
const it = {
  mobile: {
    ticket: "Conversazione",
    tickets: "Ticket",
    selectTicket: "Seleziona un ticket"
  }
};
const id = {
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
