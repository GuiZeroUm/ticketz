// Overlay da tela Regras de atendimento (rebrand #314, F5, namespace
// "rebrand.regras"). Textos de ReConfiguracoes.dc.html.
// Mantenha as mesmas chaves em todos os idiomas.

const pt = {
  grupos: {
    distribuicao: "Distribuição",
    mensagens: "Mensagens automáticas",
    privacidade: "Privacidade",
    ligacoes: "Ligações e grupos",
    avancado: "Avançado"
  },
  avancadoSobre:
    "Opções técnicas que não estão nos grupos acima: prazos, etiquetas, limites de arquivo e integrações.",
  itens: {
    ver: {
      nome: "Conversas sem fila",
      sobre: "Quem enxerga uma conversa que ainda não tem setor."
    },
    limite: {
      nome: "Limite por pessoa",
      sobre: "Quantas conversas abertas cada atendente pode ter ao mesmo tempo."
    },
    fila: {
      nome: "Escolher a fila ao aceitar",
      sobre:
        "Ao aceitar uma conversa sem setor, o atendente diz de qual fila ela é."
    },
    transferir: {
      nome: "Devolver conversas paradas",
      sobre:
        "Depois de 30 minutos sem resposta do atendente, a conversa volta para a fila."
    },
    saudacao: {
      nome: "Saudação ao aceitar",
      sobre: "Envia o nome do atendente quando a conversa é aceita."
    },
    aviso: {
      nome: "Avisar quando transferir",
      sobre: "O contato recebe uma linha dizendo para qual setor foi."
    },
    fora: {
      nome: "Mensagem fora do horário",
      sobre: "Responde sozinho quando ninguém está atendendo."
    },
    avaliacao: {
      nome: "Pedir avaliação ao resolver",
      sobre: "Uma nota de 1 a 5, enviada quando a conversa é resolvida."
    },
    numero: {
      nome: "Esconder o número do contato",
      sobre: "Atendentes veem só o nome. Administradores continuam vendo tudo."
    },
    assinatura: {
      nome: "Assinar as mensagens",
      sobre: "O nome de quem atende aparece no início de cada mensagem enviada."
    },
    apagar: {
      nome: "Mostrar mensagens apagadas",
      sobre: "Mantém visível para a equipe o que o contato apagou."
    },
    ligacao: {
      nome: "Ligações pelo WhatsApp",
      sobre: "O que fazer quando o contato liga para o número da empresa."
    },
    grupos: {
      nome: "Ignorar mensagens de grupos",
      sobre: "Grupos não viram conversa nem entram em fila."
    }
  },
  opcoes: {
    ver: ["Todo mundo", "Só administradores", "Ninguém, até entrar numa fila"],
    limite: ["Sem limite", "5 conversas", "10 conversas", "20 conversas"],
    ligacao: [
      "Recusar e avisar por mensagem",
      "Deixar tocar",
      "Atender pela central de voz"
    ]
  },
  sujoUm: "1 alteração não salva",
  sujoVarios: "{{count}} alterações não salvas",
  descartar: "Descartar",
  salvar: "Salvar alterações",
  salvando: "Salvando…",
  editarMsg: "Editar mensagem",
  fecharMsg: "Fechar",
  variaveis: "Variáveis:",
  motivoBackend:
    "Ainda não disponível: esta regra precisa de suporte do servidor que não existe nesta versão.",
  motivoVoz:
    "A central de voz é uma integração não oficial: não está disponível na API oficial da Meta.",
  motivoApagadas:
    "A API oficial da Meta não avisa quando o contato apaga uma mensagem, e o servidor ainda não guarda essa regra.",
  motivoGruposOficial:
    "A API oficial da Meta tem suporte limitado a grupos; vale para as conexões não oficiais."
};

const pt_PT = {
  ...pt,
  grupos: { ...pt.grupos, mensagens: "Mensagens automáticas" },
  itens: {
    ...pt.itens,
    ver: {
      nome: "Conversas sem fila",
      sobre: "Quem vê uma conversa que ainda não tem departamento."
    },
    limite: {
      nome: "Limite por pessoa",
      sobre: "Quantas conversas abertas cada atendente pode ter em simultâneo."
    },
    fila: {
      nome: "Escolher a fila ao aceitar",
      sobre:
        "Ao aceitar uma conversa sem departamento, o atendente indica a que fila pertence."
    },
    avaliacao: {
      nome: "Pedir avaliação ao resolver",
      sobre: "Uma nota de 1 a 5, enviada quando a conversa é resolvida."
    },
    numero: {
      nome: "Esconder o número do contacto",
      sobre:
        "Os atendentes veem só o nome. Os administradores continuam a ver tudo."
    },
    apagar: {
      nome: "Mostrar mensagens apagadas",
      sobre: "Mantém visível para a equipa o que o contacto apagou."
    },
    ligacao: {
      nome: "Chamadas pelo WhatsApp",
      sobre: "O que fazer quando o contacto liga para o número da empresa."
    }
  },
  opcoes: {
    ...pt.opcoes,
    ligacao: [
      "Recusar e avisar por mensagem",
      "Deixar tocar",
      "Atender pela central de voz"
    ]
  },
  avancadoSobre:
    "Opções técnicas que não constam dos grupos acima: prazos, etiquetas, limites de ficheiro e integrações.",
  sujoUm: "1 alteração não guardada",
  sujoVarios: "{{count}} alterações não guardadas",
  salvar: "Guardar alterações",
  salvando: "A guardar…"
};

const en = {
  grupos: {
    distribuicao: "Distribution",
    mensagens: "Automatic messages",
    privacidade: "Privacy",
    ligacoes: "Calls and groups",
    avancado: "Advanced"
  },
  avancadoSobre:
    "Technical options not covered by the groups above: timeouts, tags, file limits and integrations.",
  itens: {
    ver: {
      nome: "Conversations without a queue",
      sobre: "Who can see a conversation that has no department yet."
    },
    limite: {
      nome: "Limit per person",
      sobre: "How many open conversations each agent can have at once."
    },
    fila: {
      nome: "Choose the queue when accepting",
      sobre:
        "When accepting a conversation with no department, the agent says which queue it belongs to."
    },
    transferir: {
      nome: "Return idle conversations",
      sobre:
        "After 30 minutes without a reply from the agent, the conversation goes back to the queue."
    },
    saudacao: {
      nome: "Greeting on accept",
      sobre: "Sends the agent's name when the conversation is accepted."
    },
    aviso: {
      nome: "Notify on transfer",
      sobre: "The contact receives a line saying which department it went to."
    },
    fora: {
      nome: "Out-of-hours message",
      sobre: "Replies on its own when nobody is available."
    },
    avaliacao: {
      nome: "Ask for a rating when resolving",
      sobre: "A score from 1 to 5, sent when the conversation is resolved."
    },
    numero: {
      nome: "Hide the contact's number",
      sobre: "Agents see only the name. Administrators still see everything."
    },
    assinatura: {
      nome: "Sign messages",
      sobre: "The agent's name appears at the start of each message sent."
    },
    apagar: {
      nome: "Show deleted messages",
      sobre: "Keeps visible to the team what the contact deleted."
    },
    ligacao: {
      nome: "WhatsApp calls",
      sobre: "What to do when a contact calls the company number."
    },
    grupos: {
      nome: "Ignore group messages",
      sobre: "Groups do not become conversations or enter a queue."
    }
  },
  opcoes: {
    ver: ["Everyone", "Administrators only", "Nobody, until it joins a queue"],
    limite: [
      "No limit",
      "5 conversations",
      "10 conversations",
      "20 conversations"
    ],
    ligacao: [
      "Decline and reply with a message",
      "Let it ring",
      "Answer in the voice center"
    ]
  },
  sujoUm: "1 unsaved change",
  sujoVarios: "{{count}} unsaved changes",
  descartar: "Discard",
  salvar: "Save changes",
  salvando: "Saving…",
  editarMsg: "Edit message",
  fecharMsg: "Close",
  variaveis: "Variables:",
  motivoBackend:
    "Not available yet: this rule needs server support that does not exist in this version.",
  motivoVoz:
    "The voice center is an unofficial integration: it is not available on Meta's official API.",
  motivoApagadas:
    "Meta's official API does not report when a contact deletes a message, and the server does not store this rule yet.",
  motivoGruposOficial:
    "Meta's official API has limited group support; this applies to unofficial connections."
};

const es = {
  grupos: {
    distribuicao: "Distribución",
    mensagens: "Mensajes automáticos",
    privacidade: "Privacidad",
    ligacoes: "Llamadas y grupos",
    avancado: "Avanzado"
  },
  avancadoSobre:
    "Opciones técnicas que no están en los grupos anteriores: plazos, etiquetas, límites de archivo e integraciones.",
  itens: {
    ver: {
      nome: "Conversaciones sin cola",
      sobre: "Quién ve una conversación que aún no tiene departamento."
    },
    limite: {
      nome: "Límite por persona",
      sobre: "Cuántas conversaciones abiertas puede tener cada agente a la vez."
    },
    fila: {
      nome: "Elegir la cola al aceptar",
      sobre:
        "Al aceptar una conversación sin departamento, el agente indica a qué cola pertenece."
    },
    transferir: {
      nome: "Devolver conversaciones detenidas",
      sobre:
        "Tras 30 minutos sin respuesta del agente, la conversación vuelve a la cola."
    },
    saudacao: {
      nome: "Saludo al aceptar",
      sobre: "Envía el nombre del agente cuando se acepta la conversación."
    },
    aviso: {
      nome: "Avisar al transferir",
      sobre: "El contacto recibe una línea con el departamento al que pasó."
    },
    fora: {
      nome: "Mensaje fuera de horario",
      sobre: "Responde solo cuando nadie está atendiendo."
    },
    avaliacao: {
      nome: "Pedir valoración al resolver",
      sobre: "Una nota de 1 a 5, enviada cuando se resuelve la conversación."
    },
    numero: {
      nome: "Ocultar el número del contacto",
      sobre:
        "Los agentes ven solo el nombre. Los administradores siguen viendo todo."
    },
    assinatura: {
      nome: "Firmar los mensajes",
      sobre: "El nombre de quien atiende aparece al inicio de cada mensaje."
    },
    apagar: {
      nome: "Mostrar mensajes eliminados",
      sobre: "Mantiene visible para el equipo lo que el contacto eliminó."
    },
    ligacao: {
      nome: "Llamadas por WhatsApp",
      sobre: "Qué hacer cuando el contacto llama al número de la empresa."
    },
    grupos: {
      nome: "Ignorar mensajes de grupos",
      sobre: "Los grupos no se convierten en conversación ni entran en cola."
    }
  },
  opcoes: {
    ver: ["Todos", "Solo administradores", "Nadie, hasta entrar en una cola"],
    limite: [
      "Sin límite",
      "5 conversaciones",
      "10 conversaciones",
      "20 conversaciones"
    ],
    ligacao: [
      "Rechazar y avisar por mensaje",
      "Dejar sonar",
      "Atender en la central de voz"
    ]
  },
  sujoUm: "1 cambio sin guardar",
  sujoVarios: "{{count}} cambios sin guardar",
  descartar: "Descartar",
  salvar: "Guardar cambios",
  salvando: "Guardando…",
  editarMsg: "Editar mensaje",
  fecharMsg: "Cerrar",
  variaveis: "Variables:",
  motivoBackend:
    "Aún no disponible: esta regla necesita soporte del servidor que no existe en esta versión.",
  motivoVoz:
    "La central de voz es una integración no oficial: no está disponible en la API oficial de Meta.",
  motivoApagadas:
    "La API oficial de Meta no avisa cuando el contacto elimina un mensaje, y el servidor aún no guarda esta regla.",
  motivoGruposOficial:
    "La API oficial de Meta tiene soporte limitado de grupos; esto vale para las conexiones no oficiales."
};

const fr = {
  grupos: {
    distribuicao: "Répartition",
    mensagens: "Messages automatiques",
    privacidade: "Confidentialité",
    ligacoes: "Appels et groupes",
    avancado: "Avancé"
  },
  avancadoSobre:
    "Options techniques absentes des groupes ci-dessus : délais, étiquettes, limites de fichiers et intégrations.",
  itens: {
    ver: {
      nome: "Conversations sans file",
      sobre: "Qui voit une conversation qui n'a pas encore de service."
    },
    limite: {
      nome: "Limite par personne",
      sobre:
        "Combien de conversations ouvertes chaque agent peut avoir en même temps."
    },
    fila: {
      nome: "Choisir la file à l'acceptation",
      sobre:
        "En acceptant une conversation sans service, l'agent indique de quelle file elle relève."
    },
    transferir: {
      nome: "Rendre les conversations inactives",
      sobre:
        "Après 30 minutes sans réponse de l'agent, la conversation retourne dans la file."
    },
    saudacao: {
      nome: "Salutation à l'acceptation",
      sobre: "Envoie le nom de l'agent quand la conversation est acceptée."
    },
    aviso: {
      nome: "Prévenir lors d'un transfert",
      sobre: "Le contact reçoit une ligne indiquant le service concerné."
    },
    fora: {
      nome: "Message hors horaires",
      sobre: "Répond tout seul quand personne n'est disponible."
    },
    avaliacao: {
      nome: "Demander une évaluation à la résolution",
      sobre: "Une note de 1 à 5, envoyée quand la conversation est résolue."
    },
    numero: {
      nome: "Masquer le numéro du contact",
      sobre:
        "Les agents ne voient que le nom. Les administrateurs voient toujours tout."
    },
    assinatura: {
      nome: "Signer les messages",
      sobre: "Le nom de l'agent apparaît au début de chaque message envoyé."
    },
    apagar: {
      nome: "Afficher les messages supprimés",
      sobre: "Garde visible pour l'équipe ce que le contact a supprimé."
    },
    ligacao: {
      nome: "Appels WhatsApp",
      sobre: "Que faire quand un contact appelle le numéro de l'entreprise."
    },
    grupos: {
      nome: "Ignorer les messages de groupes",
      sobre:
        "Les groupes ne deviennent pas des conversations ni n'entrent en file."
    }
  },
  opcoes: {
    ver: [
      "Tout le monde",
      "Administrateurs uniquement",
      "Personne, jusqu'à l'entrée en file"
    ],
    limite: [
      "Sans limite",
      "5 conversations",
      "10 conversations",
      "20 conversations"
    ],
    ligacao: [
      "Refuser et prévenir par message",
      "Laisser sonner",
      "Répondre via la centrale vocale"
    ]
  },
  sujoUm: "1 modification non enregistrée",
  sujoVarios: "{{count}} modifications non enregistrées",
  descartar: "Annuler",
  salvar: "Enregistrer les modifications",
  salvando: "Enregistrement…",
  editarMsg: "Modifier le message",
  fecharMsg: "Fermer",
  variaveis: "Variables :",
  motivoBackend:
    "Pas encore disponible : cette règle nécessite une prise en charge serveur absente de cette version.",
  motivoVoz:
    "La centrale vocale est une intégration non officielle : elle n'est pas disponible sur l'API officielle de Meta.",
  motivoApagadas:
    "L'API officielle de Meta ne signale pas la suppression d'un message par le contact, et le serveur ne gère pas encore cette règle.",
  motivoGruposOficial:
    "L'API officielle de Meta gère peu les groupes ; cela concerne les connexions non officielles."
};

const de = {
  grupos: {
    distribuicao: "Verteilung",
    mensagens: "Automatische Nachrichten",
    privacidade: "Datenschutz",
    ligacoes: "Anrufe und Gruppen",
    avancado: "Erweitert"
  },
  avancadoSobre:
    "Technische Optionen, die in den Gruppen oben fehlen: Fristen, Tags, Dateilimits und Integrationen.",
  itens: {
    ver: {
      nome: "Unterhaltungen ohne Warteschlange",
      sobre:
        "Wer eine Unterhaltung sieht, die noch keiner Abteilung zugeordnet ist."
    },
    limite: {
      nome: "Limit pro Person",
      sobre:
        "Wie viele offene Unterhaltungen jeder Mitarbeiter gleichzeitig haben darf."
    },
    fila: {
      nome: "Warteschlange beim Annehmen wählen",
      sobre:
        "Beim Annehmen einer Unterhaltung ohne Abteilung gibt der Mitarbeiter die Warteschlange an."
    },
    transferir: {
      nome: "Ruhende Unterhaltungen zurückgeben",
      sobre:
        "Nach 30 Minuten ohne Antwort des Mitarbeiters geht die Unterhaltung zurück in die Warteschlange."
    },
    saudacao: {
      nome: "Begrüßung beim Annehmen",
      sobre:
        "Sendet den Namen des Mitarbeiters, wenn die Unterhaltung angenommen wird."
    },
    aviso: {
      nome: "Bei Weiterleitung benachrichtigen",
      sobre:
        "Der Kontakt erhält eine Zeile, in welche Abteilung er weitergeleitet wurde."
    },
    fora: {
      nome: "Nachricht außerhalb der Zeiten",
      sobre: "Antwortet automatisch, wenn niemand erreichbar ist."
    },
    avaliacao: {
      nome: "Beim Abschluss um Bewertung bitten",
      sobre:
        "Eine Note von 1 bis 5, gesendet, wenn die Unterhaltung gelöst ist."
    },
    numero: {
      nome: "Nummer des Kontakts ausblenden",
      sobre:
        "Mitarbeiter sehen nur den Namen. Administratoren sehen weiterhin alles."
    },
    assinatura: {
      nome: "Nachrichten signieren",
      sobre:
        "Der Name des Mitarbeiters steht am Anfang jeder gesendeten Nachricht."
    },
    apagar: {
      nome: "Gelöschte Nachrichten anzeigen",
      sobre: "Hält für das Team sichtbar, was der Kontakt gelöscht hat."
    },
    ligacao: {
      nome: "WhatsApp-Anrufe",
      sobre:
        "Was passiert, wenn ein Kontakt die Nummer des Unternehmens anruft."
    },
    grupos: {
      nome: "Gruppennachrichten ignorieren",
      sobre:
        "Gruppen werden weder zu Unterhaltungen noch kommen sie in eine Warteschlange."
    }
  },
  opcoes: {
    ver: [
      "Alle",
      "Nur Administratoren",
      "Niemand, bis sie in einer Warteschlange ist"
    ],
    limite: [
      "Kein Limit",
      "5 Unterhaltungen",
      "10 Unterhaltungen",
      "20 Unterhaltungen"
    ],
    ligacao: [
      "Ablehnen und per Nachricht informieren",
      "Klingeln lassen",
      "In der Sprachzentrale annehmen"
    ]
  },
  sujoUm: "1 nicht gespeicherte Änderung",
  sujoVarios: "{{count}} nicht gespeicherte Änderungen",
  descartar: "Verwerfen",
  salvar: "Änderungen speichern",
  salvando: "Speichern…",
  editarMsg: "Nachricht bearbeiten",
  fecharMsg: "Schließen",
  variaveis: "Variablen:",
  motivoBackend:
    "Noch nicht verfügbar: Diese Regel braucht Serverunterstützung, die es in dieser Version nicht gibt.",
  motivoVoz:
    "Die Sprachzentrale ist eine inoffizielle Integration: Sie ist in der offiziellen Meta-API nicht verfügbar.",
  motivoApagadas:
    "Die offizielle Meta-API meldet nicht, wenn ein Kontakt eine Nachricht löscht, und der Server speichert diese Regel noch nicht.",
  motivoGruposOficial:
    "Die offizielle Meta-API unterstützt Gruppen nur eingeschränkt; gilt für inoffizielle Verbindungen."
};

const it = {
  grupos: {
    distribuicao: "Distribuzione",
    mensagens: "Messaggi automatici",
    privacidade: "Privacy",
    ligacoes: "Chiamate e gruppi",
    avancado: "Avanzate"
  },
  avancadoSobre:
    "Opzioni tecniche non presenti nei gruppi sopra: tempi, etichette, limiti dei file e integrazioni.",
  itens: {
    ver: {
      nome: "Conversazioni senza coda",
      sobre: "Chi vede una conversazione che non ha ancora un reparto."
    },
    limite: {
      nome: "Limite per persona",
      sobre:
        "Quante conversazioni aperte può avere ogni operatore contemporaneamente."
    },
    fila: {
      nome: "Scegliere la coda all'accettazione",
      sobre:
        "Accettando una conversazione senza reparto, l'operatore indica a quale coda appartiene."
    },
    transferir: {
      nome: "Restituire le conversazioni ferme",
      sobre:
        "Dopo 30 minuti senza risposta dell'operatore, la conversazione torna in coda."
    },
    saudacao: {
      nome: "Saluto all'accettazione",
      sobre:
        "Invia il nome dell'operatore quando la conversazione viene accettata."
    },
    aviso: {
      nome: "Avvisare al trasferimento",
      sobre: "Il contatto riceve una riga con il reparto a cui è stato passato."
    },
    fora: {
      nome: "Messaggio fuori orario",
      sobre: "Risponde da solo quando nessuno è disponibile."
    },
    avaliacao: {
      nome: "Chiedere una valutazione alla risoluzione",
      sobre: "Un voto da 1 a 5, inviato quando la conversazione è risolta."
    },
    numero: {
      nome: "Nascondere il numero del contatto",
      sobre:
        "Gli operatori vedono solo il nome. Gli amministratori vedono tutto."
    },
    assinatura: {
      nome: "Firmare i messaggi",
      sobre:
        "Il nome di chi risponde appare all'inizio di ogni messaggio inviato."
    },
    apagar: {
      nome: "Mostrare i messaggi eliminati",
      sobre: "Mantiene visibile al team ciò che il contatto ha eliminato."
    },
    ligacao: {
      nome: "Chiamate WhatsApp",
      sobre: "Cosa fare quando un contatto chiama il numero dell'azienda."
    },
    grupos: {
      nome: "Ignorare i messaggi dei gruppi",
      sobre: "I gruppi non diventano conversazioni né entrano in coda."
    }
  },
  opcoes: {
    ver: [
      "Tutti",
      "Solo amministratori",
      "Nessuno, finché non entra in una coda"
    ],
    limite: [
      "Nessun limite",
      "5 conversazioni",
      "10 conversazioni",
      "20 conversazioni"
    ],
    ligacao: [
      "Rifiutare e avvisare con un messaggio",
      "Lasciare squillare",
      "Rispondere dalla centrale vocale"
    ]
  },
  sujoUm: "1 modifica non salvata",
  sujoVarios: "{{count}} modifiche non salvate",
  descartar: "Annulla",
  salvar: "Salva modifiche",
  salvando: "Salvataggio…",
  editarMsg: "Modifica messaggio",
  fecharMsg: "Chiudi",
  variaveis: "Variabili:",
  motivoBackend:
    "Non ancora disponibile: questa regola richiede un supporto del server assente in questa versione.",
  motivoVoz:
    "La centrale vocale è un'integrazione non ufficiale: non è disponibile nell'API ufficiale di Meta.",
  motivoApagadas:
    "L'API ufficiale di Meta non segnala quando un contatto elimina un messaggio e il server non salva ancora questa regola.",
  motivoGruposOficial:
    "L'API ufficiale di Meta supporta poco i gruppi; vale per le connessioni non ufficiali."
};

const id = {
  grupos: {
    distribuicao: "Distribusi",
    mensagens: "Pesan otomatis",
    privacidade: "Privasi",
    ligacoes: "Panggilan dan grup",
    avancado: "Lanjutan"
  },
  avancadoSobre:
    "Opsi teknis yang tidak ada di grup di atas: batas waktu, label, batas file, dan integrasi.",
  itens: {
    ver: {
      nome: "Percakapan tanpa antrean",
      sobre: "Siapa yang dapat melihat percakapan yang belum punya departemen."
    },
    limite: {
      nome: "Batas per orang",
      sobre:
        "Berapa percakapan terbuka yang boleh dimiliki tiap agen sekaligus."
    },
    fila: {
      nome: "Pilih antrean saat menerima",
      sobre:
        "Saat menerima percakapan tanpa departemen, agen menyebutkan antreannya."
    },
    transferir: {
      nome: "Kembalikan percakapan yang diam",
      sobre:
        "Setelah 30 menit tanpa balasan agen, percakapan kembali ke antrean."
    },
    saudacao: {
      nome: "Sapaan saat menerima",
      sobre: "Mengirim nama agen saat percakapan diterima."
    },
    aviso: {
      nome: "Beri tahu saat dialihkan",
      sobre: "Kontak menerima satu baris yang menyebutkan departemen tujuan."
    },
    fora: {
      nome: "Pesan di luar jam kerja",
      sobre: "Membalas sendiri saat tidak ada yang melayani."
    },
    avaliacao: {
      nome: "Minta penilaian saat selesai",
      sobre: "Nilai 1 sampai 5, dikirim saat percakapan diselesaikan."
    },
    numero: {
      nome: "Sembunyikan nomor kontak",
      sobre: "Agen hanya melihat nama. Administrator tetap melihat semuanya."
    },
    assinatura: {
      nome: "Tandatangani pesan",
      sobre: "Nama agen muncul di awal setiap pesan yang dikirim."
    },
    apagar: {
      nome: "Tampilkan pesan yang dihapus",
      sobre: "Tetap menampilkan bagi tim apa yang dihapus kontak."
    },
    ligacao: {
      nome: "Panggilan WhatsApp",
      sobre: "Apa yang dilakukan saat kontak menelepon nomor perusahaan."
    },
    grupos: {
      nome: "Abaikan pesan grup",
      sobre: "Grup tidak menjadi percakapan dan tidak masuk antrean."
    }
  },
  opcoes: {
    ver: [
      "Semua orang",
      "Hanya administrator",
      "Tidak ada, sampai masuk antrean"
    ],
    limite: ["Tanpa batas", "5 percakapan", "10 percakapan", "20 percakapan"],
    ligacao: [
      "Tolak dan beri tahu lewat pesan",
      "Biarkan berdering",
      "Jawab lewat pusat suara"
    ]
  },
  sujoUm: "1 perubahan belum disimpan",
  sujoVarios: "{{count}} perubahan belum disimpan",
  descartar: "Buang",
  salvar: "Simpan perubahan",
  salvando: "Menyimpan…",
  editarMsg: "Ubah pesan",
  fecharMsg: "Tutup",
  variaveis: "Variabel:",
  motivoBackend:
    "Belum tersedia: aturan ini memerlukan dukungan server yang belum ada di versi ini.",
  motivoVoz:
    "Pusat suara adalah integrasi tidak resmi: tidak tersedia di API resmi Meta.",
  motivoApagadas:
    "API resmi Meta tidak memberi tahu saat kontak menghapus pesan, dan server belum menyimpan aturan ini.",
  motivoGruposOficial:
    "API resmi Meta mendukung grup secara terbatas; berlaku untuk koneksi tidak resmi."
};

export const rebrandRegrasMessages = Object.fromEntries(
  Object.entries({ pt, pt_PT, en, es, fr, de, it, id }).map(
    ([language, values]) => [language, { rebrand: { regras: values } }]
  )
);
