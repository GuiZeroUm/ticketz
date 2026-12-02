// Textos do chat interno (alternador Atendimentos/Chat interno, lista de
// usuarios para conversa 1:1 e aviso no modal de exclusao de ticket).
const pt = {
  internalChat: {
    switch: {
      label: "Alternar entre atendimentos e chat interno",
      tickets: "Atendimentos",
      chats: "Chat interno",
      unread: "{{count}} mensagens não lidas no chat interno"
    },
    tabs: {
      conversations: "Conversas",
      people: "Pessoas"
    },
    people: {
      search: "Buscar pessoas",
      empty: "Nenhum usuário encontrado.",
      loading: "Carregando usuários…",
      online: "Online",
      offline: "Offline",
      open: "Conversar com {{name}}"
    },
    askTicket: {
      withAgent: "Esta conversa está com {{name}}.",
      withAnotherAgent: "Esta conversa está com outro atendente.",
      sendMessage: "Mandar mensagem",
      message:
        "Olá, eu tô vendo o atendimento #{{id}}, posso puxar ele pra mim? Ou você ainda tá atendendo?"
    }
  },
  backendErrors: {
    ERR_NO_CHAT_FOUND: "Conversa não encontrada.",
    ERR_INVALID_CHAT_USERS: "Selecione apenas usuários da sua empresa.",
    ERR_DIRECT_CHAT_SELF: "Você não pode iniciar uma conversa consigo mesmo."
  }
};

const en = {
  internalChat: {
    switch: {
      label: "Switch between tickets and internal chat",
      tickets: "Tickets",
      chats: "Internal chat",
      unread: "{{count}} unread internal chat messages"
    },
    tabs: {
      conversations: "Conversations",
      people: "People"
    },
    people: {
      search: "Search people",
      empty: "No users found.",
      loading: "Loading users…",
      online: "Online",
      offline: "Offline",
      open: "Chat with {{name}}"
    },
    askTicket: {
      withAgent: "This conversation is with {{name}}.",
      withAnotherAgent: "This conversation is with another agent.",
      sendMessage: "Send message",
      message:
        "Hi, I'm looking at ticket #{{id}}, can I take it over? Or are you still handling it?"
    }
  },
  backendErrors: {
    ERR_NO_CHAT_FOUND: "Conversation not found.",
    ERR_INVALID_CHAT_USERS: "Select only users from your company.",
    ERR_DIRECT_CHAT_SELF: "You cannot start a conversation with yourself."
  }
};

const es = {
  internalChat: {
    switch: {
      label: "Alternar entre atenciones y chat interno",
      tickets: "Atenciones",
      chats: "Chat interno",
      unread: "{{count}} mensajes no leídos en el chat interno"
    },
    tabs: {
      conversations: "Conversaciones",
      people: "Personas"
    },
    people: {
      search: "Buscar personas",
      empty: "No se encontraron usuarios.",
      loading: "Cargando usuarios…",
      online: "En línea",
      offline: "Desconectado",
      open: "Conversar con {{name}}"
    },
    askTicket: {
      withAgent: "Esta conversación está con {{name}}.",
      withAnotherAgent: "Esta conversación está con otro agente.",
      sendMessage: "Enviar mensaje",
      message:
        "Hola, estoy viendo la atención #{{id}}, ¿puedo tomarla? ¿O todavía la estás atendiendo?"
    }
  },
  backendErrors: {
    ERR_NO_CHAT_FOUND: "Conversación no encontrada.",
    ERR_INVALID_CHAT_USERS: "Seleccione solo usuarios de su empresa.",
    ERR_DIRECT_CHAT_SELF: "No puede iniciar una conversación consigo mismo."
  }
};

const fr = {
  internalChat: {
    switch: {
      label: "Basculer entre les tickets et le chat interne",
      tickets: "Tickets",
      chats: "Chat interne",
      unread: "{{count}} messages non lus dans le chat interne"
    },
    tabs: {
      conversations: "Conversations",
      people: "Personnes"
    },
    people: {
      search: "Rechercher des personnes",
      empty: "Aucun utilisateur trouvé.",
      loading: "Chargement des utilisateurs…",
      online: "En ligne",
      offline: "Hors ligne",
      open: "Discuter avec {{name}}"
    },
    askTicket: {
      withAgent: "Cette conversation est avec {{name}}.",
      withAnotherAgent: "Cette conversation est avec un autre agent.",
      sendMessage: "Envoyer un message",
      message:
        "Bonjour, je regarde le ticket #{{id}}, puis-je le reprendre ? Ou est-ce que tu t'en occupes encore ?"
    }
  },
  backendErrors: {
    ERR_NO_CHAT_FOUND: "Conversation introuvable.",
    ERR_INVALID_CHAT_USERS:
      "Sélectionnez uniquement des utilisateurs de votre entreprise.",
    ERR_DIRECT_CHAT_SELF:
      "Vous ne pouvez pas démarrer une conversation avec vous-même."
  }
};

const de = {
  internalChat: {
    switch: {
      label: "Zwischen Tickets und internem Chat wechseln",
      tickets: "Tickets",
      chats: "Interner Chat",
      unread: "{{count}} ungelesene Nachrichten im internen Chat"
    },
    tabs: {
      conversations: "Unterhaltungen",
      people: "Personen"
    },
    people: {
      search: "Personen suchen",
      empty: "Keine Benutzer gefunden.",
      loading: "Benutzer werden geladen…",
      online: "Online",
      offline: "Offline",
      open: "Mit {{name}} chatten"
    },
    askTicket: {
      withAgent: "Diese Unterhaltung liegt bei {{name}}.",
      withAnotherAgent: "Diese Unterhaltung liegt bei einem anderen Agenten.",
      sendMessage: "Nachricht senden",
      message:
        "Hallo, ich sehe mir Ticket #{{id}} an, kann ich es übernehmen? Oder bearbeitest du es noch?"
    }
  },
  backendErrors: {
    ERR_NO_CHAT_FOUND: "Unterhaltung nicht gefunden.",
    ERR_INVALID_CHAT_USERS: "Wählen Sie nur Benutzer Ihres Unternehmens aus.",
    ERR_DIRECT_CHAT_SELF:
      "Sie können keine Unterhaltung mit sich selbst beginnen."
  }
};

const it = {
  internalChat: {
    switch: {
      label: "Passa tra ticket e chat interna",
      tickets: "Ticket",
      chats: "Chat interna",
      unread: "{{count}} messaggi non letti nella chat interna"
    },
    tabs: {
      conversations: "Conversazioni",
      people: "Persone"
    },
    people: {
      search: "Cerca persone",
      empty: "Nessun utente trovato.",
      loading: "Caricamento utenti…",
      online: "Online",
      offline: "Offline",
      open: "Chatta con {{name}}"
    },
    askTicket: {
      withAgent: "Questa conversazione è con {{name}}.",
      withAnotherAgent: "Questa conversazione è con un altro operatore.",
      sendMessage: "Invia messaggio",
      message:
        "Ciao, sto guardando il ticket #{{id}}, posso prenderlo io? Oppure lo stai ancora gestendo?"
    }
  },
  backendErrors: {
    ERR_NO_CHAT_FOUND: "Conversazione non trovata.",
    ERR_INVALID_CHAT_USERS: "Seleziona solo utenti della tua azienda.",
    ERR_DIRECT_CHAT_SELF: "Non puoi avviare una conversazione con te stesso."
  }
};

const id = {
  internalChat: {
    switch: {
      label: "Beralih antara tiket dan obrolan internal",
      tickets: "Tiket",
      chats: "Obrolan internal",
      unread: "{{count}} pesan obrolan internal belum dibaca"
    },
    tabs: {
      conversations: "Percakapan",
      people: "Orang"
    },
    people: {
      search: "Cari orang",
      empty: "Tidak ada pengguna ditemukan.",
      loading: "Memuat pengguna…",
      online: "Online",
      offline: "Offline",
      open: "Mengobrol dengan {{name}}"
    },
    askTicket: {
      withAgent: "Percakapan ini sedang ditangani {{name}}.",
      withAnotherAgent: "Percakapan ini sedang ditangani agen lain.",
      sendMessage: "Kirim pesan",
      message:
        "Halo, saya sedang melihat tiket #{{id}}, boleh saya ambil alih? Atau kamu masih menanganinya?"
    }
  },
  backendErrors: {
    ERR_NO_CHAT_FOUND: "Percakapan tidak ditemukan.",
    ERR_INVALID_CHAT_USERS: "Pilih hanya pengguna dari perusahaan Anda.",
    ERR_DIRECT_CHAT_SELF:
      "Anda tidak dapat memulai percakapan dengan diri sendiri."
  }
};

const ptPT = {
  ...pt,
  internalChat: {
    ...pt.internalChat,
    askTicket: {
      ...pt.internalChat.askTicket,
      message:
        "Olá, estou a ver o atendimento #{{id}}, posso ficar com ele? Ou ainda o estás a atender?"
    }
  }
};

export const chatInternoMessages = { pt, pt_PT: ptPT, en, es, fr, de, it, id };
