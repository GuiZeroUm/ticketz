// Overlay merged by ./index.js. Tela de chaves de API (/api-keys).
const pt = {
  mainDrawer: { listItems: { apiKeys: "Chaves de API" } },
  centralConfig: {
    itens: {
      chavesApi: {
        titulo: "Chaves de API e MCP",
        descricao:
          "Crie chaves ewk_ para a API externa v1 e para o Servidor MCP."
      }
    }
  },
  apiKeys: {
    title: "Chaves de API",
    new: "Nova chave",
    description:
      "Chaves ewk_ autenticam a API externa v1 e o Servidor MCP (Claude Code, Claude Desktop e outros clientes). Cada chave age com o papel escolhido e só acessa os dados da empresa dela.",
    forbidden:
      "Somente administradores podem gerenciar as chaves de API da empresa.",
    empty: "Nenhuma chave criada até agora.",
    global: "Chave global da plataforma",
    never: "Não expira",
    neverUsed: "Nunca usada",
    links: {
      api: "Documentação da API v1",
      mcp: "Guia do Servidor MCP"
    },
    mode: {
      normal:
        "Empresa no modo não oficial: envios por API e MCP passam pela conexão do WhatsApp. Respeite os limites de envio para evitar bloqueios.",
      meta: "Empresa no modo oficial (Meta Cloud API): texto livre só dentro da janela de 24 h (ERR_META_WINDOW_CLOSED) e recursos exclusivos do não oficial retornam ERR_WAPP_OFFICIAL_MODE_NOT_SUPPORTED."
    },
    columns: {
      name: "Nome",
      prefix: "Prefixo",
      role: "Papel",
      expiresAt: "Expira em",
      lastUsedAt: "Último uso",
      status: "Status",
      actions: "Ações"
    },
    roles: {
      user: "Atendente",
      admin: "Administrador",
      superadmin: "Superadministrador"
    },
    roleHelp: {
      user: "Age como atendente: atendimentos das próprias filas, mensagens, contatos, agendamentos e chat interno.",
      admin:
        "Administra a empresa: tudo do atendente mais filas, usuários, etiquetas, conexões e configurações.",
      superadmin:
        "Administra a plataforma: tudo do administrador mais empresas e planos."
    },
    status: {
      active: "Ativa",
      revoked: "Revogada",
      expired: "Expirada"
    },
    create: {
      title: "Nova chave de API",
      description:
        "Dê um nome que identifique a integração. O token será exibido uma única vez logo após a criação.",
      name: "Nome",
      namePlaceholder: "Ex.: Integração CRM",
      role: "Papel",
      expiresAt: "Data de expiração (opcional)",
      expiresAtHelp: "Deixe em branco para uma chave sem expiração.",
      cancel: "Cancelar",
      submit: "Criar chave"
    },
    token: {
      title: "Copie sua chave agora",
      warning:
        "Este token não será exibido novamente. Guarde-o em local seguro; se perder, revogue a chave e crie outra.",
      usage: "Envie no cabeçalho: Authorization: Bearer ewk_…",
      copy: "Copiar",
      copiedButton: "Copiado!",
      copied: "Token copiado para a área de transferência.",
      copyError:
        "Não foi possível copiar. Selecione o token e copie manualmente.",
      close: "Já copiei, fechar"
    },
    revoke: {
      button: "Revogar",
      title: "Revogar chave de API",
      message:
        'Revogar a chave "{{name}}"? Integrações que usam esse token deixam de funcionar imediatamente.',
      success: "Chave revogada."
    }
  }
};

const pt_PT = {
  mainDrawer: { listItems: { apiKeys: "Chaves de API" } },
  centralConfig: {
    itens: {
      chavesApi: {
        titulo: "Chaves de API e MCP",
        descricao:
          "Crie chaves ewk_ para a API externa v1 e para o Servidor MCP."
      }
    }
  },
  apiKeys: {
    ...pt.apiKeys,
    description:
      "As chaves ewk_ autenticam a API externa v1 e o Servidor MCP (Claude Code, Claude Desktop e outros clientes). Cada chave actua com o papel escolhido e só acede aos dados da respectiva empresa.",
    empty: "Ainda não foi criada nenhuma chave.",
    neverUsed: "Nunca utilizada",
    token: {
      ...pt.apiKeys.token,
      warning:
        "Este token não voltará a ser apresentado. Guarde-o num local seguro; se o perder, revogue a chave e crie outra.",
      copied: "Token copiado para a área de transferência.",
      close: "Já copiei, fechar"
    }
  }
};

const en = {
  mainDrawer: { listItems: { apiKeys: "API keys" } },
  centralConfig: {
    itens: {
      chavesApi: {
        titulo: "API keys and MCP",
        descricao:
          "Create ewk_ keys for the v1 external API and the MCP server."
      }
    }
  },
  apiKeys: {
    title: "API keys",
    new: "New key",
    description:
      "ewk_ keys authenticate the v1 external API and the MCP server (Claude Code, Claude Desktop and other clients). Each key acts with the chosen role and only reaches its own company's data.",
    forbidden: "Only administrators can manage the company's API keys.",
    empty: "No keys created yet.",
    global: "Platform-wide key",
    never: "Never expires",
    neverUsed: "Never used",
    links: { api: "API v1 documentation", mcp: "MCP server guide" },
    mode: {
      normal:
        "Company in unofficial mode: API and MCP sends go through the WhatsApp connection. Respect sending limits to avoid bans.",
      meta: "Company in official mode (Meta Cloud API): free text only inside the 24 h window (ERR_META_WINDOW_CLOSED); unofficial-only features return ERR_WAPP_OFFICIAL_MODE_NOT_SUPPORTED."
    },
    columns: {
      name: "Name",
      prefix: "Prefix",
      role: "Role",
      expiresAt: "Expires",
      lastUsedAt: "Last used",
      status: "Status",
      actions: "Actions"
    },
    roles: { user: "Agent", admin: "Administrator", superadmin: "Super admin" },
    roleHelp: {
      user: "Acts as an agent: tickets from own queues, messages, contacts, schedules and internal chat.",
      admin:
        "Manages the company: everything an agent can do plus queues, users, tags, connections and settings.",
      superadmin:
        "Manages the platform: everything an administrator can do plus companies and plans."
    },
    status: { active: "Active", revoked: "Revoked", expired: "Expired" },
    create: {
      title: "New API key",
      description:
        "Give it a name that identifies the integration. The token is shown only once, right after creation.",
      name: "Name",
      namePlaceholder: "e.g. CRM integration",
      role: "Role",
      expiresAt: "Expiration date (optional)",
      expiresAtHelp: "Leave blank for a key that never expires.",
      cancel: "Cancel",
      submit: "Create key"
    },
    token: {
      title: "Copy your key now",
      warning:
        "This token will not be shown again. Store it somewhere safe; if you lose it, revoke the key and create a new one.",
      usage: "Send it in the header: Authorization: Bearer ewk_…",
      copy: "Copy",
      copiedButton: "Copied!",
      copied: "Token copied to the clipboard.",
      copyError: "Could not copy. Select the token and copy it manually.",
      close: "I copied it, close"
    },
    revoke: {
      button: "Revoke",
      title: "Revoke API key",
      message:
        'Revoke the key "{{name}}"? Integrations using this token stop working immediately.',
      success: "Key revoked."
    }
  }
};

const es = {
  mainDrawer: { listItems: { apiKeys: "Claves de API" } },
  centralConfig: {
    itens: {
      chavesApi: {
        titulo: "Claves de API y MCP",
        descricao: "Cree claves ewk_ para la API externa v1 y el servidor MCP."
      }
    }
  },
  apiKeys: {
    title: "Claves de API",
    new: "Nueva clave",
    description:
      "Las claves ewk_ autentican la API externa v1 y el servidor MCP (Claude Code, Claude Desktop y otros clientes). Cada clave actúa con el rol elegido y solo accede a los datos de su empresa.",
    forbidden:
      "Solo los administradores pueden gestionar las claves de API de la empresa.",
    empty: "Aún no se ha creado ninguna clave.",
    global: "Clave global de la plataforma",
    never: "No expira",
    neverUsed: "Nunca usada",
    links: { api: "Documentación de la API v1", mcp: "Guía del servidor MCP" },
    mode: {
      normal:
        "Empresa en modo no oficial: los envíos por API y MCP pasan por la conexión de WhatsApp. Respete los límites de envío para evitar bloqueos.",
      meta: "Empresa en modo oficial (Meta Cloud API): texto libre solo dentro de la ventana de 24 h (ERR_META_WINDOW_CLOSED); las funciones exclusivas del modo no oficial devuelven ERR_WAPP_OFFICIAL_MODE_NOT_SUPPORTED."
    },
    columns: {
      name: "Nombre",
      prefix: "Prefijo",
      role: "Rol",
      expiresAt: "Expira",
      lastUsedAt: "Último uso",
      status: "Estado",
      actions: "Acciones"
    },
    roles: {
      user: "Agente",
      admin: "Administrador",
      superadmin: "Superadministrador"
    },
    roleHelp: {
      user: "Actúa como agente: tickets de sus colas, mensajes, contactos, agendamientos y chat interno.",
      admin:
        "Administra la empresa: todo lo del agente más colas, usuarios, etiquetas, conexiones y configuración.",
      superadmin:
        "Administra la plataforma: todo lo del administrador más empresas y planes."
    },
    status: { active: "Activa", revoked: "Revocada", expired: "Expirada" },
    create: {
      title: "Nueva clave de API",
      description:
        "Asigne un nombre que identifique la integración. El token se muestra una sola vez, justo después de crearla.",
      name: "Nombre",
      namePlaceholder: "Ej.: Integración CRM",
      role: "Rol",
      expiresAt: "Fecha de expiración (opcional)",
      expiresAtHelp: "Déjelo en blanco para una clave sin expiración.",
      cancel: "Cancelar",
      submit: "Crear clave"
    },
    token: {
      title: "Copie su clave ahora",
      warning:
        "Este token no se mostrará de nuevo. Guárdelo en un lugar seguro; si lo pierde, revoque la clave y cree otra.",
      usage: "Envíelo en el encabezado: Authorization: Bearer ewk_…",
      copy: "Copiar",
      copiedButton: "¡Copiado!",
      copied: "Token copiado al portapapeles.",
      copyError:
        "No se pudo copiar. Seleccione el token y cópielo manualmente.",
      close: "Ya lo copié, cerrar"
    },
    revoke: {
      button: "Revocar",
      title: "Revocar clave de API",
      message:
        '¿Revocar la clave "{{name}}"? Las integraciones que usan este token dejan de funcionar de inmediato.',
      success: "Clave revocada."
    }
  }
};

const fr = {
  mainDrawer: { listItems: { apiKeys: "Clés d'API" } },
  centralConfig: {
    itens: {
      chavesApi: {
        titulo: "Clés d'API et MCP",
        descricao:
          "Créez des clés ewk_ pour l'API externe v1 et le serveur MCP."
      }
    }
  },
  apiKeys: {
    title: "Clés d'API",
    new: "Nouvelle clé",
    description:
      "Les clés ewk_ authentifient l'API externe v1 et le serveur MCP (Claude Code, Claude Desktop et autres clients). Chaque clé agit avec le rôle choisi et n'accède qu'aux données de son entreprise.",
    forbidden:
      "Seuls les administrateurs peuvent gérer les clés d'API de l'entreprise.",
    empty: "Aucune clé créée pour le moment.",
    global: "Clé globale de la plateforme",
    never: "N'expire jamais",
    neverUsed: "Jamais utilisée",
    links: { api: "Documentation de l'API v1", mcp: "Guide du serveur MCP" },
    mode: {
      normal:
        "Entreprise en mode non officiel : les envois par API et MCP passent par la connexion WhatsApp. Respectez les limites d'envoi pour éviter les blocages.",
      meta: "Entreprise en mode officiel (Meta Cloud API) : texte libre uniquement dans la fenêtre de 24 h (ERR_META_WINDOW_CLOSED) ; les fonctions propres au mode non officiel renvoient ERR_WAPP_OFFICIAL_MODE_NOT_SUPPORTED."
    },
    columns: {
      name: "Nom",
      prefix: "Préfixe",
      role: "Rôle",
      expiresAt: "Expire le",
      lastUsedAt: "Dernière utilisation",
      status: "Statut",
      actions: "Actions"
    },
    roles: {
      user: "Agent",
      admin: "Administrateur",
      superadmin: "Super-administrateur"
    },
    roleHelp: {
      user: "Agit comme un agent : tickets de ses files, messages, contacts, planifications et chat interne.",
      admin:
        "Gère l'entreprise : tout ce que fait un agent, plus files, utilisateurs, étiquettes, connexions et paramètres.",
      superadmin:
        "Gère la plateforme : tout ce que fait un administrateur, plus entreprises et forfaits."
    },
    status: { active: "Active", revoked: "Révoquée", expired: "Expirée" },
    create: {
      title: "Nouvelle clé d'API",
      description:
        "Donnez un nom qui identifie l'intégration. Le jeton n'est affiché qu'une seule fois, juste après la création.",
      name: "Nom",
      namePlaceholder: "Ex. : Intégration CRM",
      role: "Rôle",
      expiresAt: "Date d'expiration (facultatif)",
      expiresAtHelp: "Laissez vide pour une clé sans expiration.",
      cancel: "Annuler",
      submit: "Créer la clé"
    },
    token: {
      title: "Copiez votre clé maintenant",
      warning:
        "Ce jeton ne sera plus affiché. Conservez-le en lieu sûr ; en cas de perte, révoquez la clé et créez-en une autre.",
      usage: "Envoyez-le dans l'en-tête : Authorization: Bearer ewk_…",
      copy: "Copier",
      copiedButton: "Copié !",
      copied: "Jeton copié dans le presse-papiers.",
      copyError:
        "Impossible de copier. Sélectionnez le jeton et copiez-le manuellement.",
      close: "Je l'ai copié, fermer"
    },
    revoke: {
      button: "Révoquer",
      title: "Révoquer la clé d'API",
      message:
        "Révoquer la clé « {{name}} » ? Les intégrations qui utilisent ce jeton cessent de fonctionner immédiatement.",
      success: "Clé révoquée."
    }
  }
};

const de = {
  mainDrawer: { listItems: { apiKeys: "API-Schlüssel" } },
  centralConfig: {
    itens: {
      chavesApi: {
        titulo: "API-Schlüssel und MCP",
        descricao:
          "Erstellen Sie ewk_-Schlüssel für die externe API v1 und den MCP-Server."
      }
    }
  },
  apiKeys: {
    title: "API-Schlüssel",
    new: "Neuer Schlüssel",
    description:
      "ewk_-Schlüssel authentifizieren die externe API v1 und den MCP-Server (Claude Code, Claude Desktop und andere Clients). Jeder Schlüssel handelt mit der gewählten Rolle und sieht nur die Daten seines Unternehmens.",
    forbidden:
      "Nur Administratoren können die API-Schlüssel des Unternehmens verwalten.",
    empty: "Noch keine Schlüssel erstellt.",
    global: "Plattformweiter Schlüssel",
    never: "Läuft nie ab",
    neverUsed: "Nie verwendet",
    links: { api: "API-v1-Dokumentation", mcp: "MCP-Server-Leitfaden" },
    mode: {
      normal:
        "Unternehmen im inoffiziellen Modus: Sendungen über API und MCP laufen über die WhatsApp-Verbindung. Beachten Sie die Sendelimits, um Sperren zu vermeiden.",
      meta: "Unternehmen im offiziellen Modus (Meta Cloud API): Freitext nur innerhalb des 24-h-Fensters (ERR_META_WINDOW_CLOSED); Funktionen nur für den inoffiziellen Modus liefern ERR_WAPP_OFFICIAL_MODE_NOT_SUPPORTED."
    },
    columns: {
      name: "Name",
      prefix: "Präfix",
      role: "Rolle",
      expiresAt: "Läuft ab",
      lastUsedAt: "Zuletzt verwendet",
      status: "Status",
      actions: "Aktionen"
    },
    roles: {
      user: "Agent",
      admin: "Administrator",
      superadmin: "Superadministrator"
    },
    roleHelp: {
      user: "Handelt als Agent: Tickets der eigenen Warteschlangen, Nachrichten, Kontakte, Planungen und interner Chat.",
      admin:
        "Verwaltet das Unternehmen: alles vom Agenten plus Warteschlangen, Benutzer, Tags, Verbindungen und Einstellungen.",
      superadmin:
        "Verwaltet die Plattform: alles vom Administrator plus Unternehmen und Tarife."
    },
    status: { active: "Aktiv", revoked: "Widerrufen", expired: "Abgelaufen" },
    create: {
      title: "Neuer API-Schlüssel",
      description:
        "Geben Sie einen Namen an, der die Integration identifiziert. Das Token wird nur einmal direkt nach dem Erstellen angezeigt.",
      name: "Name",
      namePlaceholder: "z. B. CRM-Integration",
      role: "Rolle",
      expiresAt: "Ablaufdatum (optional)",
      expiresAtHelp: "Leer lassen für einen Schlüssel ohne Ablauf.",
      cancel: "Abbrechen",
      submit: "Schlüssel erstellen"
    },
    token: {
      title: "Kopieren Sie Ihren Schlüssel jetzt",
      warning:
        "Dieses Token wird nicht erneut angezeigt. Bewahren Sie es sicher auf; bei Verlust widerrufen Sie den Schlüssel und erstellen einen neuen.",
      usage: "Im Header senden: Authorization: Bearer ewk_…",
      copy: "Kopieren",
      copiedButton: "Kopiert!",
      copied: "Token in die Zwischenablage kopiert.",
      copyError:
        "Kopieren fehlgeschlagen. Markieren Sie das Token und kopieren Sie es manuell.",
      close: "Kopiert, schließen"
    },
    revoke: {
      button: "Widerrufen",
      title: "API-Schlüssel widerrufen",
      message:
        "Schlüssel „{{name}}“ widerrufen? Integrationen mit diesem Token funktionieren sofort nicht mehr.",
      success: "Schlüssel widerrufen."
    }
  }
};

const it = {
  mainDrawer: { listItems: { apiKeys: "Chiavi API" } },
  centralConfig: {
    itens: {
      chavesApi: {
        titulo: "Chiavi API e MCP",
        descricao: "Crea chiavi ewk_ per l'API esterna v1 e il server MCP."
      }
    }
  },
  apiKeys: {
    title: "Chiavi API",
    new: "Nuova chiave",
    description:
      "Le chiavi ewk_ autenticano l'API esterna v1 e il server MCP (Claude Code, Claude Desktop e altri client). Ogni chiave agisce con il ruolo scelto e accede solo ai dati della propria azienda.",
    forbidden:
      "Solo gli amministratori possono gestire le chiavi API dell'azienda.",
    empty: "Nessuna chiave creata finora.",
    global: "Chiave globale della piattaforma",
    never: "Non scade",
    neverUsed: "Mai usata",
    links: { api: "Documentazione API v1", mcp: "Guida al server MCP" },
    mode: {
      normal:
        "Azienda in modalità non ufficiale: gli invii via API e MCP passano dalla connessione WhatsApp. Rispetta i limiti di invio per evitare blocchi.",
      meta: "Azienda in modalità ufficiale (Meta Cloud API): testo libero solo entro la finestra di 24 h (ERR_META_WINDOW_CLOSED); le funzioni esclusive della modalità non ufficiale restituiscono ERR_WAPP_OFFICIAL_MODE_NOT_SUPPORTED."
    },
    columns: {
      name: "Nome",
      prefix: "Prefisso",
      role: "Ruolo",
      expiresAt: "Scade il",
      lastUsedAt: "Ultimo utilizzo",
      status: "Stato",
      actions: "Azioni"
    },
    roles: {
      user: "Operatore",
      admin: "Amministratore",
      superadmin: "Super amministratore"
    },
    roleHelp: {
      user: "Agisce come operatore: ticket delle proprie code, messaggi, contatti, pianificazioni e chat interna.",
      admin:
        "Gestisce l'azienda: tutto quello dell'operatore più code, utenti, tag, connessioni e impostazioni.",
      superadmin:
        "Gestisce la piattaforma: tutto quello dell'amministratore più aziende e piani."
    },
    status: { active: "Attiva", revoked: "Revocata", expired: "Scaduta" },
    create: {
      title: "Nuova chiave API",
      description:
        "Dai un nome che identifichi l'integrazione. Il token viene mostrato una sola volta, subito dopo la creazione.",
      name: "Nome",
      namePlaceholder: "Es.: Integrazione CRM",
      role: "Ruolo",
      expiresAt: "Data di scadenza (facoltativa)",
      expiresAtHelp: "Lascia vuoto per una chiave senza scadenza.",
      cancel: "Annulla",
      submit: "Crea chiave"
    },
    token: {
      title: "Copia subito la tua chiave",
      warning:
        "Questo token non verrà mostrato di nuovo. Conservalo in un luogo sicuro; se lo perdi, revoca la chiave e creane un'altra.",
      usage: "Invialo nell'intestazione: Authorization: Bearer ewk_…",
      copy: "Copia",
      copiedButton: "Copiato!",
      copied: "Token copiato negli appunti.",
      copyError:
        "Impossibile copiare. Seleziona il token e copialo manualmente.",
      close: "L'ho copiato, chiudi"
    },
    revoke: {
      button: "Revoca",
      title: "Revoca chiave API",
      message:
        'Revocare la chiave "{{name}}"? Le integrazioni che usano questo token smettono subito di funzionare.',
      success: "Chiave revocata."
    }
  }
};

const id = {
  mainDrawer: { listItems: { apiKeys: "Kunci API" } },
  centralConfig: {
    itens: {
      chavesApi: {
        titulo: "Kunci API dan MCP",
        descricao: "Buat kunci ewk_ untuk API eksternal v1 dan server MCP."
      }
    }
  },
  apiKeys: {
    title: "Kunci API",
    new: "Kunci baru",
    description:
      "Kunci ewk_ mengautentikasi API eksternal v1 dan server MCP (Claude Code, Claude Desktop, dan klien lain). Setiap kunci bertindak dengan peran yang dipilih dan hanya mengakses data perusahaannya.",
    forbidden: "Hanya administrator yang dapat mengelola kunci API perusahaan.",
    empty: "Belum ada kunci yang dibuat.",
    global: "Kunci global platform",
    never: "Tidak kedaluwarsa",
    neverUsed: "Belum pernah dipakai",
    links: { api: "Dokumentasi API v1", mcp: "Panduan server MCP" },
    mode: {
      normal:
        "Perusahaan dalam mode tidak resmi: pengiriman lewat API dan MCP melalui koneksi WhatsApp. Patuhi batas pengiriman agar tidak diblokir.",
      meta: "Perusahaan dalam mode resmi (Meta Cloud API): teks bebas hanya dalam jendela 24 jam (ERR_META_WINDOW_CLOSED); fitur khusus mode tidak resmi mengembalikan ERR_WAPP_OFFICIAL_MODE_NOT_SUPPORTED."
    },
    columns: {
      name: "Nama",
      prefix: "Prefiks",
      role: "Peran",
      expiresAt: "Kedaluwarsa",
      lastUsedAt: "Terakhir dipakai",
      status: "Status",
      actions: "Aksi"
    },
    roles: { user: "Agen", admin: "Administrator", superadmin: "Superadmin" },
    roleHelp: {
      user: "Bertindak sebagai agen: tiket antrean sendiri, pesan, kontak, jadwal, dan obrolan internal.",
      admin:
        "Mengelola perusahaan: semua hak agen ditambah antrean, pengguna, tag, koneksi, dan pengaturan.",
      superadmin:
        "Mengelola platform: semua hak administrator ditambah perusahaan dan paket."
    },
    status: {
      active: "Aktif",
      revoked: "Dicabut",
      expired: "Kedaluwarsa"
    },
    create: {
      title: "Kunci API baru",
      description:
        "Beri nama yang mengenali integrasi. Token hanya ditampilkan sekali, tepat setelah dibuat.",
      name: "Nama",
      namePlaceholder: "Mis.: Integrasi CRM",
      role: "Peran",
      expiresAt: "Tanggal kedaluwarsa (opsional)",
      expiresAtHelp: "Kosongkan untuk kunci tanpa kedaluwarsa.",
      cancel: "Batal",
      submit: "Buat kunci"
    },
    token: {
      title: "Salin kunci Anda sekarang",
      warning:
        "Token ini tidak akan ditampilkan lagi. Simpan di tempat aman; jika hilang, cabut kunci dan buat yang baru.",
      usage: "Kirim di header: Authorization: Bearer ewk_…",
      copy: "Salin",
      copiedButton: "Tersalin!",
      copied: "Token disalin ke papan klip.",
      copyError: "Gagal menyalin. Pilih token dan salin secara manual.",
      close: "Sudah disalin, tutup"
    },
    revoke: {
      button: "Cabut",
      title: "Cabut kunci API",
      message:
        'Cabut kunci "{{name}}"? Integrasi yang memakai token ini langsung berhenti berfungsi.',
      success: "Kunci dicabut."
    }
  }
};

export const apiKeysMessages = { pt, pt_PT, en, es, fr, de, it, id };
