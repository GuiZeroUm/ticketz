// Overlay merged by ./index.js. Textos do redesenho da tela (namespace "rebrand.atendimentos").
// Mantenha as mesmas chaves em todos os idiomas.

const pt = {
  transfer: {
    lead: "Escolha para onde esta conversa vai. Ela sai da sua lista ao transferir."
  },
  mobile: {
    ticket: "Conversa",
    tickets: "Atendimentos",
    selectTicket: "Selecionar atendimento"
  }
};
const pt_PT = {
  transfer: {
    lead: "Escolha para onde esta conversa vai. Ela sai da sua lista ao transferir."
  },
  mobile: {
    ticket: "Conversa",
    tickets: "Atendimentos",
    selectTicket: "Selecionar atendimento"
  }
};
const en = {
  transfer: {
    lead: "Choose where this chat goes. It leaves your list once transferred."
  },
  mobile: {
    ticket: "Chat",
    tickets: "Tickets",
    selectTicket: "Select a ticket"
  }
};
const es = {
  transfer: {
    lead: "Elige a dónde va esta conversación. Sale de tu lista al transferirla."
  },
  mobile: {
    ticket: "Conversación",
    tickets: "Atenciones",
    selectTicket: "Seleccionar atención"
  }
};
const fr = {
  transfer: {
    lead: "Choisissez où va cette conversation. Elle quitte votre liste une fois transférée."
  },
  mobile: {
    ticket: "Conversation",
    tickets: "Tickets",
    selectTicket: "Sélectionner un ticket"
  }
};
const de = {
  transfer: {
    lead: "Wähle, wohin dieser Chat geht. Nach der Übertragung verschwindet er aus deiner Liste."
  },
  mobile: {
    ticket: "Chat",
    tickets: "Tickets",
    selectTicket: "Ticket auswählen"
  }
};
const it = {
  transfer: {
    lead: "Scegli dove va questa conversazione. Esce dalla tua lista dopo il trasferimento."
  },
  mobile: {
    ticket: "Conversazione",
    tickets: "Ticket",
    selectTicket: "Seleziona un ticket"
  }
};
const id = {
  transfer: {
    lead: "Pilih tujuan percakapan ini. Percakapan keluar dari daftar Anda setelah dipindahkan."
  },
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
