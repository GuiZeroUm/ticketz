// Overlay merged by ./index.js. Textos da tela Conexões (namespace "rebrand.conexoes").
// Mantenha as mesmas chaves em todos os idiomas.

const pt = {
  titulo: "Canais do WhatsApp",
  resumo: "{{conectados}} de {{total}} conectados.",
  resumoPlano: "Seu plano permite até {{count}} número.",
  resumoPlano_plural: "Seu plano permite até {{count}} números.",
  conectarNumero: "Conectar número",
  carregando: "Carregando canais…",
  vazio: "Nenhum número conectado ainda.",
  fechar: "Fechar",
  padrao: "Padrão",
  fila: "Fila {{nome}}",
  mensagensHoje: "mensagens hoje",
  alerta: {
    caiu: "O canal {{nome}} caiu {{quando}}.",
    conversas: "conversas estão sem resposta por causa disso.",
    reconectarAgora: "Reconectar agora"
  },
  status: {
    conectado: "Conectado",
    desconectado: "Desconectado",
    timeout: "Conexão perdida",
    pareando: "Pareando",
    conectando: "Conectando",
    qrcode: "Aguardando QR Code",
    passkey: "Passkey necessária",
    desconhecido: "Sem status"
  },
  desde: {
    conectado: "Conectado {{quando}}",
    caiuHora: "Caiu às {{hora}}",
    caiuData: "Caiu em {{data}}",
    atualizado: "Atualizado {{quando}}"
  },
  acoes: {
    reconectar: "Reconectar",
    reiniciar: "Reiniciar",
    reiniciando: "Reiniciando",
    conectarQr: "Conectar com QR",
    passkey: "Usar passkey",
    maisAcoes: "Mais ações"
  },
  menu: {
    renomear: "Renomear",
    padrao: "Usar como padrão",
    fila: "Trocar a fila",
    novoQr: "Gerar novo QR Code",
    resetPasskey: "Reiniciar sessão passkey",
    privacidade: "Privacidade",
    contaMeta: "Conta da Meta",
    wavoip: "Ligações (Wavoip)",
    desconectar: "Desconectar",
    excluir: "Excluir"
  },
  meta: {
    titulo: "Conta da Meta: {{nome}}",
    token: "Estado do token"
  },
  ajustes: {
    avisar: {
      titulo: "Avisar quando um canal cair",
      descricao: "Aviso no sistema e mensagem no WhatsApp dos administradores."
    },
    importar: {
      titulo: "Importar conversas antigas",
      descricao:
        "Ao conectar um número, trazer o histórico dos últimos 30 dias."
    }
  },
  indisponivel: {
    mensagensHoje:
      "A contagem de mensagens por canal ainda não está disponível no sistema.",
    conversasAfetadas:
      "A contagem de conversas afetadas ainda não está disponível no sistema.",
    qrOficial: "A API oficial conecta pela Meta, sem QR code",
    reiniciarOficial:
      "A API oficial conecta pela Meta: não há sessão para reiniciar aqui.",
    privacidadeOficial:
      "As configurações de privacidade não existem na API oficial da Meta.",
    soOficial: "Disponível só em conexões da API oficial da Meta.",
    token: "O estado do token da Meta ainda não é informado pelo sistema.",
    avisar:
      "Ainda não disponível: o aviso automático de queda depende de uma atualização do sistema.",
    importar:
      "Ainda não disponível: importar o histórico ao conectar depende de uma atualização do sistema.",
    importarOficial:
      "A API oficial da Meta não permite ler o histórico de conversas antigas."
  }
};

const pt_PT = {
  titulo: "Canais do WhatsApp",
  resumo: "{{conectados}} de {{total}} ligados.",
  resumoPlano: "O seu plano permite até {{count}} número.",
  resumoPlano_plural: "O seu plano permite até {{count}} números.",
  conectarNumero: "Ligar número",
  carregando: "A carregar canais…",
  vazio: "Ainda não há nenhum número ligado.",
  fechar: "Fechar",
  padrao: "Predefinido",
  fila: "Fila {{nome}}",
  mensagensHoje: "mensagens hoje",
  alerta: {
    caiu: "O canal {{nome}} caiu {{quando}}.",
    conversas: "conversas estão sem resposta por causa disso.",
    reconectarAgora: "Voltar a ligar agora"
  },
  status: {
    conectado: "Ligado",
    desconectado: "Desligado",
    timeout: "Ligação perdida",
    pareando: "A emparelhar",
    conectando: "A ligar",
    qrcode: "A aguardar QR Code",
    passkey: "Passkey necessária",
    desconhecido: "Sem estado"
  },
  desde: {
    conectado: "Ligado {{quando}}",
    caiuHora: "Caiu às {{hora}}",
    caiuData: "Caiu em {{data}}",
    atualizado: "Atualizado {{quando}}"
  },
  acoes: {
    reconectar: "Voltar a ligar",
    reiniciar: "Reiniciar",
    reiniciando: "A reiniciar",
    conectarQr: "Ligar com QR",
    passkey: "Usar passkey",
    maisAcoes: "Mais ações"
  },
  menu: {
    renomear: "Mudar o nome",
    padrao: "Usar como predefinido",
    fila: "Trocar a fila",
    novoQr: "Gerar novo QR Code",
    resetPasskey: "Reiniciar sessão passkey",
    privacidade: "Privacidade",
    contaMeta: "Conta da Meta",
    wavoip: "Chamadas (Wavoip)",
    desconectar: "Desligar",
    excluir: "Eliminar"
  },
  meta: {
    titulo: "Conta da Meta: {{nome}}",
    token: "Estado do token"
  },
  ajustes: {
    avisar: {
      titulo: "Avisar quando um canal cair",
      descricao: "Aviso no sistema e mensagem no WhatsApp dos administradores."
    },
    importar: {
      titulo: "Importar conversas antigas",
      descricao: "Ao ligar um número, trazer o histórico dos últimos 30 dias."
    }
  },
  indisponivel: {
    mensagensHoje:
      "A contagem de mensagens por canal ainda não está disponível no sistema.",
    conversasAfetadas:
      "A contagem de conversas afetadas ainda não está disponível no sistema.",
    qrOficial: "A API oficial liga pela Meta, sem QR code",
    reiniciarOficial:
      "A API oficial liga pela Meta: não há sessão para reiniciar aqui.",
    privacidadeOficial:
      "As definições de privacidade não existem na API oficial da Meta.",
    soOficial: "Disponível apenas em ligações da API oficial da Meta.",
    token: "O estado do token da Meta ainda não é indicado pelo sistema.",
    avisar:
      "Ainda não disponível: o aviso automático de queda depende de uma atualização do sistema.",
    importar:
      "Ainda não disponível: importar o histórico ao ligar depende de uma atualização do sistema.",
    importarOficial:
      "A API oficial da Meta não permite ler o histórico de conversas antigas."
  }
};

const en = {
  titulo: "WhatsApp channels",
  resumo: "{{conectados}} of {{total}} connected.",
  resumoPlano: "Your plan allows up to {{count}} number.",
  resumoPlano_plural: "Your plan allows up to {{count}} numbers.",
  conectarNumero: "Connect number",
  carregando: "Loading channels…",
  vazio: "No number connected yet.",
  fechar: "Close",
  padrao: "Default",
  fila: "{{nome}} queue",
  mensagensHoje: "messages today",
  alerta: {
    caiu: "The {{nome}} channel went down {{quando}}.",
    conversas: "conversations are unanswered because of it.",
    reconectarAgora: "Reconnect now"
  },
  status: {
    conectado: "Connected",
    desconectado: "Disconnected",
    timeout: "Connection lost",
    pareando: "Pairing",
    conectando: "Connecting",
    qrcode: "Waiting for QR Code",
    passkey: "Passkey required",
    desconhecido: "No status"
  },
  desde: {
    conectado: "Connected {{quando}}",
    caiuHora: "Went down at {{hora}}",
    caiuData: "Went down on {{data}}",
    atualizado: "Updated {{quando}}"
  },
  acoes: {
    reconectar: "Reconnect",
    reiniciar: "Restart",
    reiniciando: "Restarting",
    conectarQr: "Connect with QR",
    passkey: "Use passkey",
    maisAcoes: "More actions"
  },
  menu: {
    renomear: "Rename",
    padrao: "Use as default",
    fila: "Change queue",
    novoQr: "Generate new QR Code",
    resetPasskey: "Restart passkey session",
    privacidade: "Privacy",
    contaMeta: "Meta account",
    wavoip: "Calls (Wavoip)",
    desconectar: "Disconnect",
    excluir: "Delete"
  },
  meta: {
    titulo: "Meta account: {{nome}}",
    token: "Token status"
  },
  ajustes: {
    avisar: {
      titulo: "Notify when a channel goes down",
      descricao: "In-app notice and a WhatsApp message to the administrators."
    },
    importar: {
      titulo: "Import old conversations",
      descricao:
        "When connecting a number, bring in the last 30 days of history."
    }
  },
  indisponivel: {
    mensagensHoje:
      "Message counts per channel are not available in the system yet.",
    conversasAfetadas:
      "The count of affected conversations is not available in the system yet.",
    qrOficial: "The official API connects through Meta, without a QR code",
    reiniciarOficial:
      "The official API connects through Meta: there is no session to restart here.",
    privacidadeOficial: "Privacy settings do not exist in Meta's official API.",
    soOficial: "Only available for Meta official API connections.",
    token: "The Meta token status is not reported by the system yet.",
    avisar:
      "Not available yet: the automatic outage notice needs a system update.",
    importar:
      "Not available yet: importing history on connect needs a system update.",
    importarOficial:
      "Meta's official API does not allow reading old conversation history."
  }
};

const es = {
  titulo: "Canales de WhatsApp",
  resumo: "{{conectados}} de {{total}} conectados.",
  resumoPlano: "Tu plan permite hasta {{count}} número.",
  resumoPlano_plural: "Tu plan permite hasta {{count}} números.",
  conectarNumero: "Conectar número",
  carregando: "Cargando canales…",
  vazio: "Todavía no hay ningún número conectado.",
  fechar: "Cerrar",
  padrao: "Predeterminado",
  fila: "Cola {{nome}}",
  mensagensHoje: "mensajes hoy",
  alerta: {
    caiu: "El canal {{nome}} se cayó {{quando}}.",
    conversas: "conversaciones están sin respuesta por eso.",
    reconectarAgora: "Reconectar ahora"
  },
  status: {
    conectado: "Conectado",
    desconectado: "Desconectado",
    timeout: "Conexión perdida",
    pareando: "Emparejando",
    conectando: "Conectando",
    qrcode: "Esperando el código QR",
    passkey: "Passkey necesaria",
    desconhecido: "Sin estado"
  },
  desde: {
    conectado: "Conectado {{quando}}",
    caiuHora: "Se cayó a las {{hora}}",
    caiuData: "Se cayó el {{data}}",
    atualizado: "Actualizado {{quando}}"
  },
  acoes: {
    reconectar: "Reconectar",
    reiniciar: "Reiniciar",
    reiniciando: "Reiniciando",
    conectarQr: "Conectar con QR",
    passkey: "Usar passkey",
    maisAcoes: "Más acciones"
  },
  menu: {
    renomear: "Renombrar",
    padrao: "Usar como predeterminado",
    fila: "Cambiar la cola",
    novoQr: "Generar nuevo código QR",
    resetPasskey: "Reiniciar sesión passkey",
    privacidade: "Privacidad",
    contaMeta: "Cuenta de Meta",
    wavoip: "Llamadas (Wavoip)",
    desconectar: "Desconectar",
    excluir: "Eliminar"
  },
  meta: {
    titulo: "Cuenta de Meta: {{nome}}",
    token: "Estado del token"
  },
  ajustes: {
    avisar: {
      titulo: "Avisar cuando un canal se caiga",
      descricao:
        "Aviso en el sistema y mensaje de WhatsApp a los administradores."
    },
    importar: {
      titulo: "Importar conversaciones antiguas",
      descricao:
        "Al conectar un número, traer el historial de los últimos 30 días."
    }
  },
  indisponivel: {
    mensagensHoje:
      "El conteo de mensajes por canal todavía no está disponible en el sistema.",
    conversasAfetadas:
      "El conteo de conversaciones afectadas todavía no está disponible en el sistema.",
    qrOficial: "La API oficial se conecta por Meta, sin código QR",
    reiniciarOficial:
      "La API oficial se conecta por Meta: aquí no hay sesión para reiniciar.",
    privacidadeOficial:
      "La configuración de privacidad no existe en la API oficial de Meta.",
    soOficial: "Disponible solo en conexiones de la API oficial de Meta.",
    token: "El sistema todavía no informa el estado del token de Meta.",
    avisar:
      "Todavía no disponible: el aviso automático de caída depende de una actualización del sistema.",
    importar:
      "Todavía no disponible: importar el historial al conectar depende de una actualización del sistema.",
    importarOficial:
      "La API oficial de Meta no permite leer el historial de conversaciones antiguas."
  }
};

const fr = {
  titulo: "Canaux WhatsApp",
  resumo: "{{conectados}} sur {{total}} connectés.",
  resumoPlano: "Votre forfait permet jusqu'à {{count}} numéro.",
  resumoPlano_plural: "Votre forfait permet jusqu'à {{count}} numéros.",
  conectarNumero: "Connecter un numéro",
  carregando: "Chargement des canaux…",
  vazio: "Aucun numéro connecté pour le moment.",
  fechar: "Fermer",
  padrao: "Par défaut",
  fila: "File {{nome}}",
  mensagensHoje: "messages aujourd'hui",
  alerta: {
    caiu: "Le canal {{nome}} est tombé {{quando}}.",
    conversas: "conversations restent sans réponse à cause de cela.",
    reconectarAgora: "Reconnecter maintenant"
  },
  status: {
    conectado: "Connecté",
    desconectado: "Déconnecté",
    timeout: "Connexion perdue",
    pareando: "Appairage",
    conectando: "Connexion",
    qrcode: "En attente du QR Code",
    passkey: "Passkey requise",
    desconhecido: "Sans statut"
  },
  desde: {
    conectado: "Connecté {{quando}}",
    caiuHora: "Tombé à {{hora}}",
    caiuData: "Tombé le {{data}}",
    atualizado: "Mis à jour {{quando}}"
  },
  acoes: {
    reconectar: "Reconnecter",
    reiniciar: "Redémarrer",
    reiniciando: "Redémarrage",
    conectarQr: "Connecter avec QR",
    passkey: "Utiliser la passkey",
    maisAcoes: "Plus d'actions"
  },
  menu: {
    renomear: "Renommer",
    padrao: "Utiliser par défaut",
    fila: "Changer de file",
    novoQr: "Générer un nouveau QR Code",
    resetPasskey: "Redémarrer la session passkey",
    privacidade: "Confidentialité",
    contaMeta: "Compte Meta",
    wavoip: "Appels (Wavoip)",
    desconectar: "Déconnecter",
    excluir: "Supprimer"
  },
  meta: {
    titulo: "Compte Meta : {{nome}}",
    token: "État du jeton"
  },
  ajustes: {
    avisar: {
      titulo: "Prévenir quand un canal tombe",
      descricao:
        "Alerte dans le système et message WhatsApp aux administrateurs."
    },
    importar: {
      titulo: "Importer les anciennes conversations",
      descricao:
        "À la connexion d'un numéro, récupérer l'historique des 30 derniers jours."
    }
  },
  indisponivel: {
    mensagensHoje:
      "Le nombre de messages par canal n'est pas encore disponible dans le système.",
    conversasAfetadas:
      "Le nombre de conversations concernées n'est pas encore disponible dans le système.",
    qrOficial: "L'API officielle se connecte via Meta, sans QR code",
    reiniciarOficial:
      "L'API officielle se connecte via Meta : il n'y a pas de session à redémarrer ici.",
    privacidadeOficial:
      "Les paramètres de confidentialité n'existent pas dans l'API officielle de Meta.",
    soOficial:
      "Disponible uniquement pour les connexions de l'API officielle de Meta.",
    token: "L'état du jeton Meta n'est pas encore indiqué par le système.",
    avisar:
      "Pas encore disponible : l'alerte automatique de panne dépend d'une mise à jour du système.",
    importar:
      "Pas encore disponible : importer l'historique à la connexion dépend d'une mise à jour du système.",
    importarOficial:
      "L'API officielle de Meta ne permet pas de lire l'historique des anciennes conversations."
  }
};

const de = {
  titulo: "WhatsApp-Kanäle",
  resumo: "{{conectados}} von {{total}} verbunden.",
  resumoPlano: "Ihr Tarif erlaubt bis zu {{count}} Nummer.",
  resumoPlano_plural: "Ihr Tarif erlaubt bis zu {{count}} Nummern.",
  conectarNumero: "Nummer verbinden",
  carregando: "Kanäle werden geladen…",
  vazio: "Noch keine Nummer verbunden.",
  fechar: "Schließen",
  padrao: "Standard",
  fila: "Warteschlange {{nome}}",
  mensagensHoje: "Nachrichten heute",
  alerta: {
    caiu: "Der Kanal {{nome}} ist {{quando}} ausgefallen.",
    conversas: "Unterhaltungen sind deshalb unbeantwortet.",
    reconectarAgora: "Jetzt neu verbinden"
  },
  status: {
    conectado: "Verbunden",
    desconectado: "Getrennt",
    timeout: "Verbindung verloren",
    pareando: "Kopplung",
    conectando: "Verbindet",
    qrcode: "Wartet auf QR-Code",
    passkey: "Passkey erforderlich",
    desconhecido: "Kein Status"
  },
  desde: {
    conectado: "Verbunden {{quando}}",
    caiuHora: "Ausgefallen um {{hora}}",
    caiuData: "Ausgefallen am {{data}}",
    atualizado: "Aktualisiert {{quando}}"
  },
  acoes: {
    reconectar: "Neu verbinden",
    reiniciar: "Neu starten",
    reiniciando: "Startet neu",
    conectarQr: "Mit QR verbinden",
    passkey: "Passkey verwenden",
    maisAcoes: "Weitere Aktionen"
  },
  menu: {
    renomear: "Umbenennen",
    padrao: "Als Standard verwenden",
    fila: "Warteschlange ändern",
    novoQr: "Neuen QR-Code erzeugen",
    resetPasskey: "Passkey-Sitzung neu starten",
    privacidade: "Datenschutz",
    contaMeta: "Meta-Konto",
    wavoip: "Anrufe (Wavoip)",
    desconectar: "Trennen",
    excluir: "Löschen"
  },
  meta: {
    titulo: "Meta-Konto: {{nome}}",
    token: "Token-Status"
  },
  ajustes: {
    avisar: {
      titulo: "Benachrichtigen, wenn ein Kanal ausfällt",
      descricao:
        "Hinweis im System und WhatsApp-Nachricht an die Administratoren."
    },
    importar: {
      titulo: "Alte Unterhaltungen importieren",
      descricao:
        "Beim Verbinden einer Nummer den Verlauf der letzten 30 Tage übernehmen."
    }
  },
  indisponivel: {
    mensagensHoje:
      "Die Nachrichtenzahl pro Kanal ist im System noch nicht verfügbar.",
    conversasAfetadas:
      "Die Zahl der betroffenen Unterhaltungen ist im System noch nicht verfügbar.",
    qrOficial: "Die offizielle API verbindet über Meta, ohne QR-Code",
    reiniciarOficial:
      "Die offizielle API verbindet über Meta: Hier gibt es keine Sitzung zum Neustarten.",
    privacidadeOficial:
      "Datenschutzeinstellungen gibt es in der offiziellen Meta-API nicht.",
    soOficial: "Nur für Verbindungen über die offizielle Meta-API verfügbar.",
    token: "Der Status des Meta-Tokens wird vom System noch nicht angezeigt.",
    avisar:
      "Noch nicht verfügbar: Die automatische Ausfallmeldung erfordert ein Systemupdate.",
    importar:
      "Noch nicht verfügbar: Der Verlaufsimport beim Verbinden erfordert ein Systemupdate.",
    importarOficial:
      "Die offizielle Meta-API erlaubt kein Lesen alter Unterhaltungen."
  }
};

const it = {
  titulo: "Canali WhatsApp",
  resumo: "{{conectados}} di {{total}} connessi.",
  resumoPlano: "Il tuo piano consente fino a {{count}} numero.",
  resumoPlano_plural: "Il tuo piano consente fino a {{count}} numeri.",
  conectarNumero: "Collega numero",
  carregando: "Caricamento dei canali…",
  vazio: "Nessun numero collegato per ora.",
  fechar: "Chiudi",
  padrao: "Predefinito",
  fila: "Coda {{nome}}",
  mensagensHoje: "messaggi oggi",
  alerta: {
    caiu: "Il canale {{nome}} è caduto {{quando}}.",
    conversas: "conversazioni sono senza risposta per questo motivo.",
    reconectarAgora: "Ricollega ora"
  },
  status: {
    conectado: "Connesso",
    desconectado: "Disconnesso",
    timeout: "Connessione persa",
    pareando: "Abbinamento",
    conectando: "Connessione in corso",
    qrcode: "In attesa del QR Code",
    passkey: "Passkey richiesta",
    desconhecido: "Nessuno stato"
  },
  desde: {
    conectado: "Connesso {{quando}}",
    caiuHora: "Caduto alle {{hora}}",
    caiuData: "Caduto il {{data}}",
    atualizado: "Aggiornato {{quando}}"
  },
  acoes: {
    reconectar: "Ricollega",
    reiniciar: "Riavvia",
    reiniciando: "Riavvio",
    conectarQr: "Collega con QR",
    passkey: "Usa passkey",
    maisAcoes: "Altre azioni"
  },
  menu: {
    renomear: "Rinomina",
    padrao: "Usa come predefinito",
    fila: "Cambia coda",
    novoQr: "Genera nuovo QR Code",
    resetPasskey: "Riavvia sessione passkey",
    privacidade: "Privacy",
    contaMeta: "Account Meta",
    wavoip: "Chiamate (Wavoip)",
    desconectar: "Disconnetti",
    excluir: "Elimina"
  },
  meta: {
    titulo: "Account Meta: {{nome}}",
    token: "Stato del token"
  },
  ajustes: {
    avisar: {
      titulo: "Avvisa quando un canale cade",
      descricao: "Avviso nel sistema e messaggio WhatsApp agli amministratori."
    },
    importar: {
      titulo: "Importa vecchie conversazioni",
      descricao:
        "Quando colleghi un numero, recupera la cronologia degli ultimi 30 giorni."
    }
  },
  indisponivel: {
    mensagensHoje:
      "Il conteggio dei messaggi per canale non è ancora disponibile nel sistema.",
    conversasAfetadas:
      "Il conteggio delle conversazioni interessate non è ancora disponibile nel sistema.",
    qrOficial: "L'API ufficiale si collega tramite Meta, senza QR code",
    reiniciarOficial:
      "L'API ufficiale si collega tramite Meta: qui non c'è una sessione da riavviare.",
    privacidadeOficial:
      "Le impostazioni di privacy non esistono nell'API ufficiale di Meta.",
    soOficial:
      "Disponibile solo per le connessioni dell'API ufficiale di Meta.",
    token: "Lo stato del token Meta non è ancora indicato dal sistema.",
    avisar:
      "Non ancora disponibile: l'avviso automatico di caduta richiede un aggiornamento del sistema.",
    importar:
      "Non ancora disponibile: importare la cronologia al collegamento richiede un aggiornamento del sistema.",
    importarOficial:
      "L'API ufficiale di Meta non consente di leggere la cronologia delle vecchie conversazioni."
  }
};

const id = {
  titulo: "Kanal WhatsApp",
  resumo: "{{conectados}} dari {{total}} terhubung.",
  resumoPlano: "Paket Anda mengizinkan hingga {{count}} nomor.",
  resumoPlano_plural: "Paket Anda mengizinkan hingga {{count}} nomor.",
  conectarNumero: "Hubungkan nomor",
  carregando: "Memuat kanal…",
  vazio: "Belum ada nomor yang terhubung.",
  fechar: "Tutup",
  padrao: "Default",
  fila: "Antrean {{nome}}",
  mensagensHoje: "pesan hari ini",
  alerta: {
    caiu: "Kanal {{nome}} terputus {{quando}}.",
    conversas: "percakapan belum dibalas karena hal ini.",
    reconectarAgora: "Hubungkan ulang sekarang"
  },
  status: {
    conectado: "Terhubung",
    desconectado: "Terputus",
    timeout: "Koneksi hilang",
    pareando: "Memasangkan",
    conectando: "Menghubungkan",
    qrcode: "Menunggu QR Code",
    passkey: "Passkey diperlukan",
    desconhecido: "Tanpa status"
  },
  desde: {
    conectado: "Terhubung {{quando}}",
    caiuHora: "Terputus pukul {{hora}}",
    caiuData: "Terputus pada {{data}}",
    atualizado: "Diperbarui {{quando}}"
  },
  acoes: {
    reconectar: "Hubungkan ulang",
    reiniciar: "Mulai ulang",
    reiniciando: "Memulai ulang",
    conectarQr: "Hubungkan dengan QR",
    passkey: "Gunakan passkey",
    maisAcoes: "Tindakan lain"
  },
  menu: {
    renomear: "Ganti nama",
    padrao: "Jadikan default",
    fila: "Ganti antrean",
    novoQr: "Buat QR Code baru",
    resetPasskey: "Mulai ulang sesi passkey",
    privacidade: "Privasi",
    contaMeta: "Akun Meta",
    wavoip: "Panggilan (Wavoip)",
    desconectar: "Putuskan",
    excluir: "Hapus"
  },
  meta: {
    titulo: "Akun Meta: {{nome}}",
    token: "Status token"
  },
  ajustes: {
    avisar: {
      titulo: "Beri tahu saat kanal terputus",
      descricao: "Pemberitahuan di sistem dan pesan WhatsApp ke administrator."
    },
    importar: {
      titulo: "Impor percakapan lama",
      descricao: "Saat menghubungkan nomor, ambil riwayat 30 hari terakhir."
    }
  },
  indisponivel: {
    mensagensHoje: "Jumlah pesan per kanal belum tersedia di sistem.",
    conversasAfetadas:
      "Jumlah percakapan yang terdampak belum tersedia di sistem.",
    qrOficial: "API resmi terhubung melalui Meta, tanpa QR code",
    reiniciarOficial:
      "API resmi terhubung melalui Meta: tidak ada sesi untuk dimulai ulang di sini.",
    privacidadeOficial: "Pengaturan privasi tidak ada di API resmi Meta.",
    soOficial: "Hanya tersedia untuk koneksi API resmi Meta.",
    token: "Status token Meta belum ditampilkan oleh sistem.",
    avisar:
      "Belum tersedia: pemberitahuan otomatis saat terputus memerlukan pembaruan sistem.",
    importar:
      "Belum tersedia: impor riwayat saat menghubungkan memerlukan pembaruan sistem.",
    importarOficial:
      "API resmi Meta tidak mengizinkan membaca riwayat percakapan lama."
  }
};

// Chaves da F3-B (janela "Desconectar o canal" no r-dialog do design).
const extras = {
  pt: {
    desconectarJanela: {
      titulo: "Desconectar o canal {{nome}}?",
      lead: "As conversas ficam guardadas, mas ninguém recebe nem envia por este número.",
      notaQr:
        "Para voltar, será preciso ler o QR Code de novo com o celular do número.",
      ok: "Desconectar"
    }
  },
  pt_PT: {
    desconectarJanela: {
      titulo: "Desligar o canal {{nome}}?",
      lead: "As conversas ficam guardadas, mas ninguém recebe nem envia por este número.",
      notaQr:
        "Para voltar, será preciso ler o código QR de novo com o telemóvel do número.",
      ok: "Desligar"
    }
  },
  en: {
    desconectarJanela: {
      titulo: "Disconnect the {{nome}} channel?",
      lead: "Conversations are kept, but no one can receive or send through this number.",
      notaQr:
        "To come back, you will need to scan the QR code again with this number's phone.",
      ok: "Disconnect"
    }
  },
  es: {
    desconectarJanela: {
      titulo: "¿Desconectar el canal {{nome}}?",
      lead: "Las conversaciones se guardan, pero nadie recibe ni envía por este número.",
      notaQr:
        "Para volver, habrá que escanear el código QR de nuevo con el celular del número.",
      ok: "Desconectar"
    }
  },
  fr: {
    desconectarJanela: {
      titulo: "Déconnecter le canal {{nome}} ?",
      lead: "Les conversations sont conservées, mais personne ne reçoit ni n'envoie par ce numéro.",
      notaQr:
        "Pour revenir, il faudra scanner à nouveau le QR code avec le téléphone du numéro.",
      ok: "Déconnecter"
    }
  },
  de: {
    desconectarJanela: {
      titulo: "Kanal {{nome}} trennen?",
      lead: "Die Unterhaltungen bleiben gespeichert, aber über diese Nummer wird nichts mehr empfangen oder gesendet.",
      notaQr:
        "Um zurückzukommen, muss der QR-Code erneut mit dem Handy dieser Nummer gescannt werden.",
      ok: "Trennen"
    }
  },
  it: {
    desconectarJanela: {
      titulo: "Disconnettere il canale {{nome}}?",
      lead: "Le conversazioni restano salvate, ma nessuno riceve né invia da questo numero.",
      notaQr:
        "Per tornare, bisognerà scansionare di nuovo il QR code con il telefono del numero.",
      ok: "Disconnetti"
    }
  },
  id: {
    desconectarJanela: {
      titulo: "Putuskan kanal {{nome}}?",
      lead: "Percakapan tetap tersimpan, tetapi tidak ada yang menerima atau mengirim lewat nomor ini.",
      notaQr:
        "Untuk kembali, QR code perlu dipindai lagi dengan ponsel nomor ini.",
      ok: "Putuskan"
    }
  }
};

const juntar = (base, extra) => {
  const r = { ...base };
  Object.entries(extra || {}).forEach(([k, v]) => {
    r[k] =
      v && typeof v === "object" && !Array.isArray(v)
        ? juntar(r[k] || {}, v)
        : v;
  });
  return r;
};

export const rebrandConexoesMessages = Object.fromEntries(
  Object.entries({ pt, pt_PT, en, es, fr, de, it, id }).map(
    ([language, values]) => [
      language,
      { rebrand: { conexoes: juntar(values, extras[language]) } }
    ]
  )
);
