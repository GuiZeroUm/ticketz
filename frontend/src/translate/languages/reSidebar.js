// Overlay merged by ./index.js. Textos da sidebar do rebrand #314
// (namespace "reSidebar"). Mantenha as mesmas chaves em todos os idiomas.

const pt = {
  navegacaoPrincipal: "Navegação principal",
  navegacaoConfig: "Navegação de configurações",
  secoes: "Seções",
  buscar: "Buscar",
  buscaIndisponivel: "A busca geral ainda não está disponível.",
  novaConversa: "Nova conversa",
  recolher: "Recolher o menu",
  expandir: "Expandir o menu",
  temaClaro: "Ativar tema claro",
  temaEscuro: "Ativar tema escuro",
  meuPerfil: "Meu perfil",
  voltar: "Voltar ao sistema",
  semConexao: "Sem conexão com o servidor",
  chatNaoLido: "Mensagens não lidas",
  canaisAtencao: "{{count}} canal precisa de atenção",
  canaisAtencao_plural: "{{count}} canais precisam de atenção",
  papel: { super: "Superadmin", admin: "Administrador", user: "Atendente" },
  itens: {
    inicio: "Início",
    conversas: "Conversas",
    equipe: "Chat da equipe",
    tarefas: "Tarefas",
    contatos: "Contatos",
    campanhas: "Campanhas",
    prospeccao: "Prospecção",
    automacao: "Automação",
    ajuda: "Ajuda",
    configuracoes: "Configurações"
  },
  abas: {
    contatos: {
      contatos: "Contatos",
      etiquetas: "Etiquetas",
      listas: "Listas"
    },
    campanhas: {
      envios: "Envios",
      agendamentos: "Agendamentos",
      ajustes: "Ajustes de envio"
    },
    automacao: {
      fluxos: "Fluxos",
      filas: "Filas",
      respostas: "Respostas rápidas",
      ia: "IA e integrações"
    }
  },
  config: {
    grupos: {
      espacoTrabalho: "Espaço de trabalho",
      pessoas: "Pessoas",
      canais: "Canais",
      conta: "Conta",
      plataforma: "Plataforma"
    },
    itens: {
      regras: "Regras de atendimento",
      marca: "Marca e login",
      horarios: "Horários",
      membros: "Membros",
      avisos: "Avisos",
      whatsapp: "WhatsApp",
      voz: "Voz",
      plano: "Plano e faturas",
      cobranca: "Cobrança",
      organizacoes: "Organizações",
      planos: "Planos e recursos",
      parceiros: "Parceiros",
      pagamentos: "Meios de pagamento",
      idiomas: "Idiomas",
      agenteLuiza: "Agente Luiza"
    },
    indisponivel: {
      horarios:
        "Disponível quando o horário de atendimento é definido pela empresa (Regras de atendimento).",
      voz: "Chamadas de voz não estão habilitadas para esta empresa."
    }
  }
};

const pt_PT = {
  ...pt,
  navegacaoConfig: "Navegação das definições",
  buscar: "Pesquisar",
  buscaIndisponivel: "A pesquisa geral ainda não está disponível.",
  semConexao: "Sem ligação ao servidor",
  canaisAtencao: "{{count}} canal precisa de atenção",
  canaisAtencao_plural: "{{count}} canais precisam de atenção",
  papel: { super: "Superadmin", admin: "Administrador", user: "Operador" },
  itens: {
    ...pt.itens,
    equipe: "Chat da equipa",
    configuracoes: "Definições"
  },
  config: {
    ...pt.config,
    grupos: { ...pt.config.grupos, pessoas: "Pessoas" },
    itens: { ...pt.config.itens, plano: "Plano e faturas", membros: "Membros" },
    indisponivel: {
      horarios:
        "Disponível quando o horário de atendimento é definido pela empresa (Regras de atendimento).",
      voz: "As chamadas de voz não estão ativadas para esta empresa."
    }
  }
};

const en = {
  navegacaoPrincipal: "Main navigation",
  navegacaoConfig: "Settings navigation",
  secoes: "Sections",
  buscar: "Search",
  buscaIndisponivel: "Global search is not available yet.",
  novaConversa: "New conversation",
  recolher: "Collapse menu",
  expandir: "Expand menu",
  temaClaro: "Switch to light theme",
  temaEscuro: "Switch to dark theme",
  meuPerfil: "My profile",
  voltar: "Back to the app",
  semConexao: "No connection to the server",
  chatNaoLido: "Unread messages",
  canaisAtencao: "{{count}} channel needs attention",
  canaisAtencao_plural: "{{count}} channels need attention",
  papel: { super: "Super admin", admin: "Administrator", user: "Agent" },
  itens: {
    inicio: "Home",
    conversas: "Conversations",
    equipe: "Team chat",
    tarefas: "Tasks",
    contatos: "Contacts",
    campanhas: "Campaigns",
    prospeccao: "Prospecting",
    automacao: "Automation",
    ajuda: "Help",
    configuracoes: "Settings"
  },
  abas: {
    contatos: { contatos: "Contacts", etiquetas: "Tags", listas: "Lists" },
    campanhas: {
      envios: "Sends",
      agendamentos: "Schedules",
      ajustes: "Sending settings"
    },
    automacao: {
      fluxos: "Flows",
      filas: "Queues",
      respostas: "Quick replies",
      ia: "AI and integrations"
    }
  },
  config: {
    grupos: {
      espacoTrabalho: "Workspace",
      pessoas: "People",
      canais: "Channels",
      conta: "Account",
      plataforma: "Platform"
    },
    itens: {
      regras: "Service rules",
      marca: "Brand and login",
      horarios: "Business hours",
      membros: "Members",
      avisos: "Announcements",
      whatsapp: "WhatsApp",
      voz: "Voice",
      plano: "Plan and invoices",
      cobranca: "Billing",
      organizacoes: "Organizations",
      planos: "Plans and features",
      parceiros: "Partners",
      pagamentos: "Payment methods",
      idiomas: "Languages",
      agenteLuiza: "Luiza agent"
    },
    indisponivel: {
      horarios:
        "Available when business hours are set by the company (Service rules).",
      voz: "Voice calls are not enabled for this company."
    }
  }
};

const es = {
  navegacaoPrincipal: "Navegación principal",
  navegacaoConfig: "Navegación de configuración",
  secoes: "Secciones",
  buscar: "Buscar",
  buscaIndisponivel: "La búsqueda general aún no está disponible.",
  novaConversa: "Nueva conversación",
  recolher: "Contraer el menú",
  expandir: "Expandir el menú",
  temaClaro: "Activar tema claro",
  temaEscuro: "Activar tema oscuro",
  meuPerfil: "Mi perfil",
  voltar: "Volver al sistema",
  semConexao: "Sin conexión con el servidor",
  chatNaoLido: "Mensajes no leídos",
  canaisAtencao: "{{count}} canal necesita atención",
  canaisAtencao_plural: "{{count}} canales necesitan atención",
  papel: { super: "Superadmin", admin: "Administrador", user: "Agente" },
  itens: {
    inicio: "Inicio",
    conversas: "Conversaciones",
    equipe: "Chat del equipo",
    tarefas: "Tareas",
    contatos: "Contactos",
    campanhas: "Campañas",
    prospeccao: "Prospección",
    automacao: "Automatización",
    ajuda: "Ayuda",
    configuracoes: "Configuración"
  },
  abas: {
    contatos: {
      contatos: "Contactos",
      etiquetas: "Etiquetas",
      listas: "Listas"
    },
    campanhas: {
      envios: "Envíos",
      agendamentos: "Agendamientos",
      ajustes: "Ajustes de envío"
    },
    automacao: {
      fluxos: "Flujos",
      filas: "Colas",
      respostas: "Respuestas rápidas",
      ia: "IA e integraciones"
    }
  },
  config: {
    grupos: {
      espacoTrabalho: "Espacio de trabajo",
      pessoas: "Personas",
      canais: "Canales",
      conta: "Cuenta",
      plataforma: "Plataforma"
    },
    itens: {
      regras: "Reglas de atención",
      marca: "Marca e inicio de sesión",
      horarios: "Horarios",
      membros: "Miembros",
      avisos: "Avisos",
      whatsapp: "WhatsApp",
      voz: "Voz",
      plano: "Plan y facturas",
      cobranca: "Cobranza",
      organizacoes: "Organizaciones",
      planos: "Planes y recursos",
      parceiros: "Socios",
      pagamentos: "Medios de pago",
      idiomas: "Idiomas",
      agenteLuiza: "Agente Luiza"
    },
    indisponivel: {
      horarios:
        "Disponible cuando el horario de atención lo define la empresa (Reglas de atención).",
      voz: "Las llamadas de voz no están habilitadas para esta empresa."
    }
  }
};

const fr = {
  navegacaoPrincipal: "Navigation principale",
  navegacaoConfig: "Navigation des paramètres",
  secoes: "Sections",
  buscar: "Rechercher",
  buscaIndisponivel: "La recherche globale n'est pas encore disponible.",
  novaConversa: "Nouvelle conversation",
  recolher: "Réduire le menu",
  expandir: "Développer le menu",
  temaClaro: "Activer le thème clair",
  temaEscuro: "Activer le thème sombre",
  meuPerfil: "Mon profil",
  voltar: "Retour au système",
  semConexao: "Pas de connexion au serveur",
  chatNaoLido: "Messages non lus",
  canaisAtencao: "{{count}} canal demande votre attention",
  canaisAtencao_plural: "{{count}} canaux demandent votre attention",
  papel: { super: "Super admin", admin: "Administrateur", user: "Agent" },
  itens: {
    inicio: "Accueil",
    conversas: "Conversations",
    equipe: "Chat d'équipe",
    tarefas: "Tâches",
    contatos: "Contacts",
    campanhas: "Campagnes",
    prospeccao: "Prospection",
    automacao: "Automatisation",
    ajuda: "Aide",
    configuracoes: "Paramètres"
  },
  abas: {
    contatos: {
      contatos: "Contacts",
      etiquetas: "Étiquettes",
      listas: "Listes"
    },
    campanhas: {
      envios: "Envois",
      agendamentos: "Planifications",
      ajustes: "Réglages d'envoi"
    },
    automacao: {
      fluxos: "Flux",
      filas: "Files",
      respostas: "Réponses rapides",
      ia: "IA et intégrations"
    }
  },
  config: {
    grupos: {
      espacoTrabalho: "Espace de travail",
      pessoas: "Personnes",
      canais: "Canaux",
      conta: "Compte",
      plataforma: "Plateforme"
    },
    itens: {
      regras: "Règles de service",
      marca: "Marque et connexion",
      horarios: "Horaires",
      membros: "Membres",
      avisos: "Annonces",
      whatsapp: "WhatsApp",
      voz: "Voix",
      plano: "Forfait et factures",
      cobranca: "Facturation",
      organizacoes: "Organisations",
      planos: "Forfaits et fonctionnalités",
      parceiros: "Partenaires",
      pagamentos: "Moyens de paiement",
      idiomas: "Langues",
      agenteLuiza: "Agent Luiza"
    },
    indisponivel: {
      horarios:
        "Disponible lorsque les horaires sont définis par l'entreprise (Règles de service).",
      voz: "Les appels vocaux ne sont pas activés pour cette entreprise."
    }
  }
};

const de = {
  navegacaoPrincipal: "Hauptnavigation",
  navegacaoConfig: "Einstellungsnavigation",
  secoes: "Bereiche",
  buscar: "Suchen",
  buscaIndisponivel: "Die globale Suche ist noch nicht verfügbar.",
  novaConversa: "Neue Unterhaltung",
  recolher: "Menü einklappen",
  expandir: "Menü ausklappen",
  temaClaro: "Helles Design aktivieren",
  temaEscuro: "Dunkles Design aktivieren",
  meuPerfil: "Mein Profil",
  voltar: "Zurück zum System",
  semConexao: "Keine Verbindung zum Server",
  chatNaoLido: "Ungelesene Nachrichten",
  canaisAtencao: "{{count}} Kanal benötigt Aufmerksamkeit",
  canaisAtencao_plural: "{{count}} Kanäle benötigen Aufmerksamkeit",
  papel: { super: "Superadmin", admin: "Administrator", user: "Agent" },
  itens: {
    inicio: "Start",
    conversas: "Unterhaltungen",
    equipe: "Team-Chat",
    tarefas: "Aufgaben",
    contatos: "Kontakte",
    campanhas: "Kampagnen",
    prospeccao: "Akquise",
    automacao: "Automatisierung",
    ajuda: "Hilfe",
    configuracoes: "Einstellungen"
  },
  abas: {
    contatos: { contatos: "Kontakte", etiquetas: "Tags", listas: "Listen" },
    campanhas: {
      envios: "Versand",
      agendamentos: "Terminplanung",
      ajustes: "Versandeinstellungen"
    },
    automacao: {
      fluxos: "Abläufe",
      filas: "Warteschlangen",
      respostas: "Schnellantworten",
      ia: "KI und Integrationen"
    }
  },
  config: {
    grupos: {
      espacoTrabalho: "Arbeitsbereich",
      pessoas: "Personen",
      canais: "Kanäle",
      conta: "Konto",
      plataforma: "Plattform"
    },
    itens: {
      regras: "Serviceregeln",
      marca: "Marke und Anmeldung",
      horarios: "Öffnungszeiten",
      membros: "Mitglieder",
      avisos: "Mitteilungen",
      whatsapp: "WhatsApp",
      voz: "Sprache",
      plano: "Tarif und Rechnungen",
      cobranca: "Abrechnung",
      organizacoes: "Organisationen",
      planos: "Tarife und Funktionen",
      parceiros: "Partner",
      pagamentos: "Zahlungsmethoden",
      idiomas: "Sprachen",
      agenteLuiza: "Agentin Luiza"
    },
    indisponivel: {
      horarios:
        "Verfügbar, wenn die Öffnungszeiten vom Unternehmen festgelegt werden (Serviceregeln).",
      voz: "Sprachanrufe sind für dieses Unternehmen nicht aktiviert."
    }
  }
};

const it = {
  navegacaoPrincipal: "Navigazione principale",
  navegacaoConfig: "Navigazione delle impostazioni",
  secoes: "Sezioni",
  buscar: "Cerca",
  buscaIndisponivel: "La ricerca globale non è ancora disponibile.",
  novaConversa: "Nuova conversazione",
  recolher: "Comprimi il menu",
  expandir: "Espandi il menu",
  temaClaro: "Attiva tema chiaro",
  temaEscuro: "Attiva tema scuro",
  meuPerfil: "Il mio profilo",
  voltar: "Torna al sistema",
  semConexao: "Nessuna connessione al server",
  chatNaoLido: "Messaggi non letti",
  canaisAtencao: "{{count}} canale richiede attenzione",
  canaisAtencao_plural: "{{count}} canali richiedono attenzione",
  papel: { super: "Superadmin", admin: "Amministratore", user: "Operatore" },
  itens: {
    inicio: "Home",
    conversas: "Conversazioni",
    equipe: "Chat del team",
    tarefas: "Attività",
    contatos: "Contatti",
    campanhas: "Campagne",
    prospeccao: "Prospezione",
    automacao: "Automazione",
    ajuda: "Aiuto",
    configuracoes: "Impostazioni"
  },
  abas: {
    contatos: { contatos: "Contatti", etiquetas: "Etichette", listas: "Liste" },
    campanhas: {
      envios: "Invii",
      agendamentos: "Pianificazioni",
      ajustes: "Impostazioni di invio"
    },
    automacao: {
      fluxos: "Flussi",
      filas: "Code",
      respostas: "Risposte rapide",
      ia: "IA e integrazioni"
    }
  },
  config: {
    grupos: {
      espacoTrabalho: "Area di lavoro",
      pessoas: "Persone",
      canais: "Canali",
      conta: "Account",
      plataforma: "Piattaforma"
    },
    itens: {
      regras: "Regole di servizio",
      marca: "Marchio e accesso",
      horarios: "Orari",
      membros: "Membri",
      avisos: "Avvisi",
      whatsapp: "WhatsApp",
      voz: "Voce",
      plano: "Piano e fatture",
      cobranca: "Fatturazione",
      organizacoes: "Organizzazioni",
      planos: "Piani e funzionalità",
      parceiros: "Partner",
      pagamentos: "Metodi di pagamento",
      idiomas: "Lingue",
      agenteLuiza: "Agente Luiza"
    },
    indisponivel: {
      horarios:
        "Disponibile quando gli orari sono definiti dall'azienda (Regole di servizio).",
      voz: "Le chiamate vocali non sono abilitate per questa azienda."
    }
  }
};

const id = {
  navegacaoPrincipal: "Navigasi utama",
  navegacaoConfig: "Navigasi pengaturan",
  secoes: "Bagian",
  buscar: "Cari",
  buscaIndisponivel: "Pencarian global belum tersedia.",
  novaConversa: "Percakapan baru",
  recolher: "Ciutkan menu",
  expandir: "Bentangkan menu",
  temaClaro: "Aktifkan tema terang",
  temaEscuro: "Aktifkan tema gelap",
  meuPerfil: "Profil saya",
  voltar: "Kembali ke sistem",
  semConexao: "Tidak ada koneksi ke server",
  chatNaoLido: "Pesan belum dibaca",
  canaisAtencao: "{{count}} kanal perlu perhatian",
  canaisAtencao_0: "{{count}} kanal perlu perhatian",
  canaisAtencao_plural: "{{count}} kanal perlu perhatian",
  papel: { super: "Superadmin", admin: "Administrator", user: "Agen" },
  itens: {
    inicio: "Beranda",
    conversas: "Percakapan",
    equipe: "Obrolan tim",
    tarefas: "Tugas",
    contatos: "Kontak",
    campanhas: "Kampanye",
    prospeccao: "Prospek",
    automacao: "Otomasi",
    ajuda: "Bantuan",
    configuracoes: "Pengaturan"
  },
  abas: {
    contatos: { contatos: "Kontak", etiquetas: "Label", listas: "Daftar" },
    campanhas: {
      envios: "Pengiriman",
      agendamentos: "Jadwal",
      ajustes: "Pengaturan pengiriman"
    },
    automacao: {
      fluxos: "Alur",
      filas: "Antrean",
      respostas: "Balasan cepat",
      ia: "AI dan integrasi"
    }
  },
  config: {
    grupos: {
      espacoTrabalho: "Ruang kerja",
      pessoas: "Orang",
      canais: "Kanal",
      conta: "Akun",
      plataforma: "Platform"
    },
    itens: {
      regras: "Aturan layanan",
      marca: "Merek dan login",
      horarios: "Jam layanan",
      membros: "Anggota",
      avisos: "Pengumuman",
      whatsapp: "WhatsApp",
      voz: "Suara",
      plano: "Paket dan tagihan",
      cobranca: "Penagihan",
      organizacoes: "Organisasi",
      planos: "Paket dan fitur",
      parceiros: "Mitra",
      pagamentos: "Metode pembayaran",
      idiomas: "Bahasa",
      agenteLuiza: "Agen Luiza"
    },
    indisponivel: {
      horarios:
        "Tersedia jika jam layanan ditentukan oleh perusahaan (Aturan layanan).",
      voz: "Panggilan suara tidak diaktifkan untuk perusahaan ini."
    }
  }
};

export const reSidebarMessages = Object.fromEntries(
  Object.entries({ pt, pt_PT, en, es, fr, de, it, id }).map(
    ([language, values]) => [language, { reSidebar: values }]
  )
);
