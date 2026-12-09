// Overlay merged by ./index.js. Textos da tela Relatorio da campanha (rebrand
// #314, F4, namespace "rebrand.campanhaRelatorio"). Textos em pt vem do design
// (ReCampanhaRelatorio). Mantenha as mesmas chaves em todos os idiomas.

const pt = {
  voceEstaEm: "Você está em",
  campanhas: "Campanhas",
  relatorio: "Relatório",
  campanha: "Campanha",
  status: {
    andamento: "Enviando",
    agendada: "Agendada",
    concluida: "Concluída",
    pausada: "Pausada",
    inativa: "Inativa"
  },
  lead: {
    enviada: "Enviada em {{data}}",
    agendada: "Agendada para {{data}}",
    lista: "para a lista {{lista}}",
    canal: "pelo canal {{canal}}",
    levou: "Levou {{duracao}}."
  },
  duracao: {
    min: "{{m}} min",
    hmin: "{{h}} h {{m}} min",
    h: "{{h}} h"
  },
  exportar: "Exportar",
  duplicar: "Duplicar",
  duplicarTooltip:
    "Indisponível por enquanto: duplicar campanha depende de uma função que o sistema ainda não tem.",
  kpi: {
    enviadas: "Enviadas",
    dosValidos: "{{pct}} dos {{total}} contatos válidos",
    entregues: "Entregues",
    lidas: "Lidas",
    respostas: "Respostas"
  },
  funil: {
    titulo: "Do envio à resposta",
    enviadas: "Enviadas",
    entregues: "Entregues",
    lidas: "Lidas",
    respostas: "Respostas",
    conversas: "Viraram conversa"
  },
  respostasRecentes: "Respostas recentes",
  respostasVazio: "As respostas dos contatos a esta campanha aparecerão aqui.",
  semDadoTooltip:
    "Ainda não disponível: o sistema não mede entrega confirmada, leitura, respostas nem motivos de falha por campanha.",
  mensagem: {
    titulo: "Mensagem enviada",
    vazia: "Sem mensagem.",
    legenda: "Enviada com o nome de cada contato"
  },
  confirmacoes: {
    titulo: "Confirmações",
    solicitadas: "Solicitadas",
    confirmadas: "Confirmadas"
  },
  motivos: {
    titulo: "Por que algumas não chegaram",
    semWhatsapp: "Número sem WhatsApp",
    bloqueou: "Contato bloqueou o número",
    falhaCanal: "Falha temporária do canal"
  },
  reenviar: "Reenviar para as falhas",
  reenviarTooltip:
    "Indisponível por enquanto: o reenvio só das falhas depende de uma função que o sistema ainda não tem.",
  csv: {
    campanha: "Campanha",
    situacao: "Situação",
    lista: "Lista",
    canal: "Canal",
    agendamento: "Agendamento",
    conclusao: "Conclusão",
    contatosValidos: "Contatos válidos",
    enviadas: "Enviadas",
    confirmacoesSolicitadas: "Confirmações solicitadas",
    confirmacoes: "Confirmações"
  }
};

const pt_PT = {
  voceEstaEm: "Está em",
  campanhas: "Campanhas",
  relatorio: "Relatório",
  campanha: "Campanha",
  status: {
    andamento: "A enviar",
    agendada: "Agendada",
    concluida: "Concluída",
    pausada: "Em pausa",
    inativa: "Inativa"
  },
  lead: {
    enviada: "Enviada em {{data}}",
    agendada: "Agendada para {{data}}",
    lista: "para a lista {{lista}}",
    canal: "pelo canal {{canal}}",
    levou: "Demorou {{duracao}}."
  },
  duracao: {
    min: "{{m}} min",
    hmin: "{{h}} h {{m}} min",
    h: "{{h}} h"
  },
  exportar: "Exportar",
  duplicar: "Duplicar",
  duplicarTooltip:
    "Indisponível por agora: duplicar campanha depende de uma funcionalidade que o sistema ainda não tem.",
  kpi: {
    enviadas: "Enviadas",
    dosValidos: "{{pct}} dos {{total}} contactos válidos",
    entregues: "Entregues",
    lidas: "Lidas",
    respostas: "Respostas"
  },
  funil: {
    titulo: "Do envio à resposta",
    enviadas: "Enviadas",
    entregues: "Entregues",
    lidas: "Lidas",
    respostas: "Respostas",
    conversas: "Passaram a conversa"
  },
  respostasRecentes: "Respostas recentes",
  respostasVazio: "As respostas dos contactos a esta campanha aparecerão aqui.",
  semDadoTooltip:
    "Ainda não disponível: o sistema não mede entrega confirmada, leitura, respostas nem motivos de falha por campanha.",
  mensagem: {
    titulo: "Mensagem enviada",
    vazia: "Sem mensagem.",
    legenda: "Enviada com o nome de cada contacto"
  },
  confirmacoes: {
    titulo: "Confirmações",
    solicitadas: "Solicitadas",
    confirmadas: "Confirmadas"
  },
  motivos: {
    titulo: "Porque algumas não chegaram",
    semWhatsapp: "Número sem WhatsApp",
    bloqueou: "Contacto bloqueou o número",
    falhaCanal: "Falha temporária do canal"
  },
  reenviar: "Reenviar as falhadas",
  reenviarTooltip:
    "Indisponível por agora: reenviar só as falhadas depende de uma funcionalidade que o sistema ainda não tem.",
  csv: {
    campanha: "Campanha",
    situacao: "Situação",
    lista: "Lista",
    canal: "Canal",
    agendamento: "Agendamento",
    conclusao: "Conclusão",
    contatosValidos: "Contactos válidos",
    enviadas: "Enviadas",
    confirmacoesSolicitadas: "Confirmações solicitadas",
    confirmacoes: "Confirmações"
  }
};

const en = {
  voceEstaEm: "You are here",
  campanhas: "Campaigns",
  relatorio: "Report",
  campanha: "Campaign",
  status: {
    andamento: "Sending",
    agendada: "Scheduled",
    concluida: "Completed",
    pausada: "Paused",
    inativa: "Inactive"
  },
  lead: {
    enviada: "Sent on {{data}}",
    agendada: "Scheduled for {{data}}",
    lista: "to the list {{lista}}",
    canal: "via {{canal}}",
    levou: "Took {{duracao}}."
  },
  duracao: {
    min: "{{m}} min",
    hmin: "{{h}} h {{m}} min",
    h: "{{h}} h"
  },
  exportar: "Export",
  duplicar: "Duplicate",
  duplicarTooltip:
    "Unavailable for now: duplicating a campaign depends on a feature the system does not have yet.",
  kpi: {
    enviadas: "Sent",
    dosValidos: "{{pct}} of {{total}} valid contacts",
    entregues: "Delivered",
    lidas: "Read",
    respostas: "Replies"
  },
  funil: {
    titulo: "From send to reply",
    enviadas: "Sent",
    entregues: "Delivered",
    lidas: "Read",
    respostas: "Replies",
    conversas: "Became a conversation"
  },
  respostasRecentes: "Recent replies",
  respostasVazio: "Contact replies to this campaign will show up here.",
  semDadoTooltip:
    "Not available yet: the system does not measure confirmed delivery, reads, replies or failure reasons per campaign.",
  mensagem: {
    titulo: "Message sent",
    vazia: "No message.",
    legenda: "Sent with each contact's name"
  },
  confirmacoes: {
    titulo: "Confirmations",
    solicitadas: "Requested",
    confirmadas: "Confirmed"
  },
  motivos: {
    titulo: "Why some did not arrive",
    semWhatsapp: "Number not on WhatsApp",
    bloqueou: "Contact blocked the number",
    falhaCanal: "Temporary channel failure"
  },
  reenviar: "Resend the failed ones",
  reenviarTooltip:
    "Unavailable for now: resending only the failures depends on a feature the system does not have yet.",
  csv: {
    campanha: "Campaign",
    situacao: "Status",
    lista: "List",
    canal: "Channel",
    agendamento: "Scheduled",
    conclusao: "Completed",
    contatosValidos: "Valid contacts",
    enviadas: "Sent",
    confirmacoesSolicitadas: "Confirmations requested",
    confirmacoes: "Confirmations"
  }
};

const es = {
  voceEstaEm: "Estás en",
  campanhas: "Campañas",
  relatorio: "Informe",
  campanha: "Campaña",
  status: {
    andamento: "Enviando",
    agendada: "Programada",
    concluida: "Concluida",
    pausada: "Pausada",
    inativa: "Inactiva"
  },
  lead: {
    enviada: "Enviada el {{data}}",
    agendada: "Programada para el {{data}}",
    lista: "a la lista {{lista}}",
    canal: "por el canal {{canal}}",
    levou: "Tardó {{duracao}}."
  },
  duracao: {
    min: "{{m}} min",
    hmin: "{{h}} h {{m}} min",
    h: "{{h}} h"
  },
  exportar: "Exportar",
  duplicar: "Duplicar",
  duplicarTooltip:
    "No disponible por ahora: duplicar una campaña depende de una función que el sistema aún no tiene.",
  kpi: {
    enviadas: "Enviadas",
    dosValidos: "{{pct}} de {{total}} contactos válidos",
    entregues: "Entregadas",
    lidas: "Leídas",
    respostas: "Respuestas"
  },
  funil: {
    titulo: "Del envío a la respuesta",
    enviadas: "Enviadas",
    entregues: "Entregadas",
    lidas: "Leídas",
    respostas: "Respuestas",
    conversas: "Se volvieron conversación"
  },
  respostasRecentes: "Respuestas recientes",
  respostasVazio:
    "Las respuestas de los contactos a esta campaña aparecerán aquí.",
  semDadoTooltip:
    "Aún no disponible: el sistema no mide entrega confirmada, lectura, respuestas ni motivos de fallo por campaña.",
  mensagem: {
    titulo: "Mensaje enviado",
    vazia: "Sin mensaje.",
    legenda: "Enviado con el nombre de cada contacto"
  },
  confirmacoes: {
    titulo: "Confirmaciones",
    solicitadas: "Solicitadas",
    confirmadas: "Confirmadas"
  },
  motivos: {
    titulo: "Por qué algunas no llegaron",
    semWhatsapp: "Número sin WhatsApp",
    bloqueou: "El contacto bloqueó el número",
    falhaCanal: "Fallo temporal del canal"
  },
  reenviar: "Reenviar las fallidas",
  reenviarTooltip:
    "No disponible por ahora: reenviar solo las fallidas depende de una función que el sistema aún no tiene.",
  csv: {
    campanha: "Campaña",
    situacao: "Situación",
    lista: "Lista",
    canal: "Canal",
    agendamento: "Programación",
    conclusao: "Conclusión",
    contatosValidos: "Contactos válidos",
    enviadas: "Enviadas",
    confirmacoesSolicitadas: "Confirmaciones solicitadas",
    confirmacoes: "Confirmaciones"
  }
};

const fr = {
  voceEstaEm: "Vous êtes ici",
  campanhas: "Campagnes",
  relatorio: "Rapport",
  campanha: "Campagne",
  status: {
    andamento: "Envoi en cours",
    agendada: "Planifiée",
    concluida: "Terminée",
    pausada: "En pause",
    inativa: "Inactive"
  },
  lead: {
    enviada: "Envoyée le {{data}}",
    agendada: "Planifiée pour le {{data}}",
    lista: "à la liste {{lista}}",
    canal: "via le canal {{canal}}",
    levou: "Durée : {{duracao}}."
  },
  duracao: {
    min: "{{m}} min",
    hmin: "{{h}} h {{m}} min",
    h: "{{h}} h"
  },
  exportar: "Exporter",
  duplicar: "Dupliquer",
  duplicarTooltip:
    "Indisponible pour l'instant : dupliquer une campagne dépend d'une fonction que le système n'a pas encore.",
  kpi: {
    enviadas: "Envoyés",
    dosValidos: "{{pct}} des {{total}} contacts valides",
    entregues: "Livrés",
    lidas: "Lus",
    respostas: "Réponses"
  },
  funil: {
    titulo: "De l'envoi à la réponse",
    enviadas: "Envoyés",
    entregues: "Livrés",
    lidas: "Lus",
    respostas: "Réponses",
    conversas: "Devenus conversation"
  },
  respostasRecentes: "Réponses récentes",
  respostasVazio:
    "Les réponses des contacts à cette campagne apparaîtront ici.",
  semDadoTooltip:
    "Pas encore disponible : le système ne mesure ni la livraison confirmée, ni la lecture, ni les réponses, ni les motifs d'échec par campagne.",
  mensagem: {
    titulo: "Message envoyé",
    vazia: "Aucun message.",
    legenda: "Envoyé avec le nom de chaque contact"
  },
  confirmacoes: {
    titulo: "Confirmations",
    solicitadas: "Demandées",
    confirmadas: "Confirmées"
  },
  motivos: {
    titulo: "Pourquoi certains ne sont pas arrivés",
    semWhatsapp: "Numéro sans WhatsApp",
    bloqueou: "Le contact a bloqué le numéro",
    falhaCanal: "Panne temporaire du canal"
  },
  reenviar: "Renvoyer les échecs",
  reenviarTooltip:
    "Indisponible pour l'instant : renvoyer uniquement les échecs dépend d'une fonction que le système n'a pas encore.",
  csv: {
    campanha: "Campagne",
    situacao: "Statut",
    lista: "Liste",
    canal: "Canal",
    agendamento: "Planification",
    conclusao: "Fin",
    contatosValidos: "Contacts valides",
    enviadas: "Envoyés",
    confirmacoesSolicitadas: "Confirmations demandées",
    confirmacoes: "Confirmations"
  }
};

const de = {
  voceEstaEm: "Sie sind hier",
  campanhas: "Kampagnen",
  relatorio: "Bericht",
  campanha: "Kampagne",
  status: {
    andamento: "Wird gesendet",
    agendada: "Geplant",
    concluida: "Abgeschlossen",
    pausada: "Pausiert",
    inativa: "Inaktiv"
  },
  lead: {
    enviada: "Gesendet am {{data}}",
    agendada: "Geplant für den {{data}}",
    lista: "an die Liste {{lista}}",
    canal: "über den Kanal {{canal}}",
    levou: "Dauer: {{duracao}}."
  },
  duracao: {
    min: "{{m}} Min.",
    hmin: "{{h}} Std. {{m}} Min.",
    h: "{{h}} Std."
  },
  exportar: "Exportieren",
  duplicar: "Duplizieren",
  duplicarTooltip:
    "Vorerst nicht verfügbar: Das Duplizieren einer Kampagne setzt eine Funktion voraus, die das System noch nicht hat.",
  kpi: {
    enviadas: "Gesendet",
    dosValidos: "{{pct}} von {{total}} gültigen Kontakten",
    entregues: "Zugestellt",
    lidas: "Gelesen",
    respostas: "Antworten"
  },
  funil: {
    titulo: "Vom Versand zur Antwort",
    enviadas: "Gesendet",
    entregues: "Zugestellt",
    lidas: "Gelesen",
    respostas: "Antworten",
    conversas: "Wurden zum Gespräch"
  },
  respostasRecentes: "Neueste Antworten",
  respostasVazio: "Antworten der Kontakte auf diese Kampagne erscheinen hier.",
  semDadoTooltip:
    "Noch nicht verfügbar: Das System misst weder bestätigte Zustellung, Lesestatus, Antworten noch Fehlergründe pro Kampagne.",
  mensagem: {
    titulo: "Gesendete Nachricht",
    vazia: "Keine Nachricht.",
    legenda: "Mit dem Namen jedes Kontakts gesendet"
  },
  confirmacoes: {
    titulo: "Bestätigungen",
    solicitadas: "Angefordert",
    confirmadas: "Bestätigt"
  },
  motivos: {
    titulo: "Warum einige nicht ankamen",
    semWhatsapp: "Nummer ohne WhatsApp",
    bloqueou: "Kontakt hat die Nummer blockiert",
    falhaCanal: "Vorübergehender Kanalfehler"
  },
  reenviar: "Fehlgeschlagene erneut senden",
  reenviarTooltip:
    "Vorerst nicht verfügbar: Das erneute Senden nur der Fehlschläge setzt eine Funktion voraus, die das System noch nicht hat.",
  csv: {
    campanha: "Kampagne",
    situacao: "Status",
    lista: "Liste",
    canal: "Kanal",
    agendamento: "Planung",
    conclusao: "Abschluss",
    contatosValidos: "Gültige Kontakte",
    enviadas: "Gesendet",
    confirmacoesSolicitadas: "Bestätigungen angefordert",
    confirmacoes: "Bestätigungen"
  }
};

const it = {
  voceEstaEm: "Ti trovi in",
  campanhas: "Campagne",
  relatorio: "Report",
  campanha: "Campagna",
  status: {
    andamento: "In invio",
    agendada: "Programmata",
    concluida: "Conclusa",
    pausada: "In pausa",
    inativa: "Inattiva"
  },
  lead: {
    enviada: "Inviata il {{data}}",
    agendada: "Programmata per il {{data}}",
    lista: "alla lista {{lista}}",
    canal: "tramite il canale {{canal}}",
    levou: "Durata: {{duracao}}."
  },
  duracao: {
    min: "{{m}} min",
    hmin: "{{h}} h {{m}} min",
    h: "{{h}} h"
  },
  exportar: "Esporta",
  duplicar: "Duplica",
  duplicarTooltip:
    "Non disponibile per ora: duplicare una campagna dipende da una funzione che il sistema non ha ancora.",
  kpi: {
    enviadas: "Inviati",
    dosValidos: "{{pct}} di {{total}} contatti validi",
    entregues: "Consegnati",
    lidas: "Letti",
    respostas: "Risposte"
  },
  funil: {
    titulo: "Dall'invio alla risposta",
    enviadas: "Inviati",
    entregues: "Consegnati",
    lidas: "Letti",
    respostas: "Risposte",
    conversas: "Diventati conversazione"
  },
  respostasRecentes: "Risposte recenti",
  respostasVazio:
    "Le risposte dei contatti a questa campagna compariranno qui.",
  semDadoTooltip:
    "Non ancora disponibile: il sistema non misura consegna confermata, lettura, risposte né motivi di errore per campagna.",
  mensagem: {
    titulo: "Messaggio inviato",
    vazia: "Nessun messaggio.",
    legenda: "Inviato con il nome di ogni contatto"
  },
  confirmacoes: {
    titulo: "Conferme",
    solicitadas: "Richieste",
    confirmadas: "Confermate"
  },
  motivos: {
    titulo: "Perché alcuni non sono arrivati",
    semWhatsapp: "Numero senza WhatsApp",
    bloqueou: "Il contatto ha bloccato il numero",
    falhaCanal: "Errore temporaneo del canale"
  },
  reenviar: "Reinvia i falliti",
  reenviarTooltip:
    "Non disponibile per ora: reinviare solo i falliti dipende da una funzione che il sistema non ha ancora.",
  csv: {
    campanha: "Campagna",
    situacao: "Stato",
    lista: "Lista",
    canal: "Canale",
    agendamento: "Programmazione",
    conclusao: "Conclusione",
    contatosValidos: "Contatti validi",
    enviadas: "Inviati",
    confirmacoesSolicitadas: "Conferme richieste",
    confirmacoes: "Conferme"
  }
};

const id = {
  voceEstaEm: "Anda di sini",
  campanhas: "Kampanye",
  relatorio: "Laporan",
  campanha: "Kampanye",
  status: {
    andamento: "Mengirim",
    agendada: "Terjadwal",
    concluida: "Selesai",
    pausada: "Dijeda",
    inativa: "Tidak aktif"
  },
  lead: {
    enviada: "Dikirim pada {{data}}",
    agendada: "Dijadwalkan untuk {{data}}",
    lista: "ke daftar {{lista}}",
    canal: "lewat kanal {{canal}}",
    levou: "Memakan waktu {{duracao}}."
  },
  duracao: {
    min: "{{m}} mnt",
    hmin: "{{h}} j {{m}} mnt",
    h: "{{h}} j"
  },
  exportar: "Ekspor",
  duplicar: "Duplikat",
  duplicarTooltip:
    "Belum tersedia: menduplikat kampanye bergantung pada fitur yang belum dimiliki sistem.",
  kpi: {
    enviadas: "Terkirim",
    dosValidos: "{{pct}} dari {{total}} kontak valid",
    entregues: "Tersampaikan",
    lidas: "Dibaca",
    respostas: "Balasan"
  },
  funil: {
    titulo: "Dari pengiriman ke balasan",
    enviadas: "Terkirim",
    entregues: "Tersampaikan",
    lidas: "Dibaca",
    respostas: "Balasan",
    conversas: "Menjadi percakapan"
  },
  respostasRecentes: "Balasan terbaru",
  respostasVazio: "Balasan kontak untuk kampanye ini akan muncul di sini.",
  semDadoTooltip:
    "Belum tersedia: sistem belum mengukur pengiriman terkonfirmasi, pembacaan, balasan, maupun alasan gagal per kampanye.",
  mensagem: {
    titulo: "Pesan terkirim",
    vazia: "Tanpa pesan.",
    legenda: "Dikirim dengan nama setiap kontak"
  },
  confirmacoes: {
    titulo: "Konfirmasi",
    solicitadas: "Diminta",
    confirmadas: "Dikonfirmasi"
  },
  motivos: {
    titulo: "Mengapa sebagian tidak sampai",
    semWhatsapp: "Nomor tanpa WhatsApp",
    bloqueou: "Kontak memblokir nomor",
    falhaCanal: "Gangguan kanal sementara"
  },
  reenviar: "Kirim ulang yang gagal",
  reenviarTooltip:
    "Belum tersedia: mengirim ulang hanya yang gagal bergantung pada fitur yang belum dimiliki sistem.",
  csv: {
    campanha: "Kampanye",
    situacao: "Status",
    lista: "Daftar",
    canal: "Kanal",
    agendamento: "Jadwal",
    conclusao: "Selesai",
    contatosValidos: "Kontak valid",
    enviadas: "Terkirim",
    confirmacoesSolicitadas: "Konfirmasi diminta",
    confirmacoes: "Konfirmasi"
  }
};

export const rebrandCampanhaRelatorioMessages = Object.fromEntries(
  Object.entries({ pt, pt_PT, en, es, fr, de, it, id }).map(
    ([language, values]) => [
      language,
      { rebrand: { campanhaRelatorio: values } }
    ]
  )
);
