// Overlay merged by ./index.js. Textos da conversa aberta, do compositor e do
// painel do contato do rebrand #314 (namespace "reF2B").
// Mantenha as mesmas chaves em todos os idiomas.

const pt = {
  conversa: "Conversa",
  transferir: "Transferir",
  resolver: "Resolver",
  reabrir: "Reabrir",
  maisAcoes: "Mais ações",
  detalhes: "Mostrar ou ocultar detalhes do contato",
  hoje: "Hoje",
  ontem: "Ontem",
  naFila: "Esta conversa está na fila {{fila}}, esperando há {{espera}}.",
  naFilaSemFila: "Esta conversa está na fila, esperando há {{espera}}.",
  atender: "Atender conversa",
  resolvida: "Esta conversa foi resolvida.",
  menu: {
    etiquetas: "Etiquetas",
    agendar: "Agendar mensagem",
    arquivos: "Arquivos da conversa",
    ligar: "Ligar",
    encerrarLigacao: "Encerrar ligação",
    devolver: "Devolver para a fila",
    imprimir: "Imprimir conversa",
    pesquisar: "Pesquisar na conversa",
    historico: "Conversas anteriores",
    notas: "Notas internas",
    novaConversa: "Nova conversa",
    configurarGrupo: "Configurar grupo",
    excluir: "Excluir conversa",
    voltar: "Voltar para a lista"
  },
  compositor: {
    tipo: "Tipo de mensagem",
    responder: "Responder",
    nota: "Nota interna",
    placeholder: "Escreva para {{nome}} ou digite / para respostas rápidas",
    placeholderNota: "Escreva uma nota que só a equipe vê",
    emoji: "Emoji",
    anexar: "Anexar arquivo",
    rapidas: "Respostas rápidas",
    semRapidas: "Nenhuma resposta rápida cadastrada",
    audio: "Gravar áudio",
    assinatura: "Assinar mensagens com seu nome",
    enter: "Enter",
    paraEnviar: "para enviar",
    enviar: "Enviar",
    notaSalva: "Nota interna salva. Só a equipe vê.",
    notaMeta: "Nota interna, só a equipe vê.",
    anexo: {
      foto: "Foto ou vídeo",
      documento: "Documento",
      contato: "Contato",
      localizacao: "Localização",
      indisponivel:
        "O envio de contato e de localização pela caixa de mensagem ainda não está disponível."
    },
    sugestao: "Sugestão",
    sugestaoTexto: "As sugestões de resposta chegam com o assistente de IA.",
    usar: "Usar",
    dispensar: "Dispensar sugestão",
    sugestaoIndisponivel: "Disponível na fase do assistente de IA."
  },
  contato: {
    titulo: "Detalhes do contato",
    ligar: "Ligar",
    editar: "Editar",
    email: "E-mail",
    empresa: "Empresa",
    cidade: "Cidade",
    clienteDesde: "Cliente desde",
    semCampo:
      "Este dado ainda não existe no cadastro do contato. Use as informações adicionais.",
    etiquetas: "Etiquetas",
    adicionar: "Adicionar",
    notas: "Notas internas",
    semNotas: "Nenhuma nota interna ainda.",
    anteriores: "Conversas anteriores",
    semAnteriores: "Nenhuma conversa anterior.",
    carregando: "Carregando…",
    erro: "Não foi possível carregar.",
    resolvida: "Resolvida",
    comAtendente: "{{data}}, com {{nome}}",
    infoAdicional: "Informações adicionais",
    verTudo: "Ver conversa completa",
    ligarIndisponivel:
      "Ligação disponível só com a integração de voz ativa na conexão."
  }
};

const pt_PT = {
  ...pt,
  naFila: "Esta conversa está na fila {{fila}}, à espera há {{espera}}.",
  naFilaSemFila: "Esta conversa está na fila, à espera há {{espera}}.",
  menu: { ...pt.menu, ligar: "Ligar", encerrarLigacao: "Terminar chamada" },
  compositor: {
    ...pt.compositor,
    placeholder: "Escreva para {{nome}} ou escreva / para respostas rápidas",
    placeholderNota: "Escreva uma nota que só a equipa vê",
    notaSalva: "Nota interna guardada. Só a equipa vê.",
    notaMeta: "Nota interna, só a equipa vê.",
    semRapidas: "Nenhuma resposta rápida registada",
    anexo: {
      ...pt.compositor.anexo,
      foto: "Foto ou vídeo",
      indisponivel:
        "O envio de contacto e de localização pela caixa de mensagem ainda não está disponível.",
      contato: "Contacto"
    }
  },
  contato: {
    ...pt.contato,
    titulo: "Detalhes do contacto",
    semCampo:
      "Este dado ainda não existe no registo do contacto. Use as informações adicionais.",
    carregando: "A carregar…"
  }
};

const en = {
  conversa: "Conversation",
  transferir: "Transfer",
  resolver: "Resolve",
  reabrir: "Reopen",
  maisAcoes: "More actions",
  detalhes: "Show or hide contact details",
  hoje: "Today",
  ontem: "Yesterday",
  naFila: "This conversation is in the {{fila}} queue, waiting for {{espera}}.",
  naFilaSemFila: "This conversation is in the queue, waiting for {{espera}}.",
  atender: "Take conversation",
  resolvida: "This conversation was resolved.",
  menu: {
    etiquetas: "Tags",
    agendar: "Schedule message",
    arquivos: "Conversation files",
    ligar: "Call",
    encerrarLigacao: "End call",
    devolver: "Return to queue",
    imprimir: "Print conversation",
    pesquisar: "Search in conversation",
    historico: "Previous conversations",
    notas: "Internal notes",
    novaConversa: "New conversation",
    configurarGrupo: "Configure group",
    excluir: "Delete conversation",
    voltar: "Back to list"
  },
  compositor: {
    tipo: "Message type",
    responder: "Reply",
    nota: "Internal note",
    placeholder: "Write to {{nome}} or type / for quick replies",
    placeholderNota: "Write a note only the team can see",
    emoji: "Emoji",
    anexar: "Attach file",
    rapidas: "Quick replies",
    semRapidas: "No quick replies yet",
    audio: "Record audio",
    assinatura: "Sign messages with your name",
    enter: "Enter",
    paraEnviar: "to send",
    enviar: "Send",
    notaSalva: "Internal note saved. Only the team can see it.",
    notaMeta: "Internal note, only the team can see it.",
    anexo: {
      foto: "Photo or video",
      documento: "Document",
      contato: "Contact",
      localizacao: "Location",
      indisponivel:
        "Sending a contact or location from the message box is not available yet."
    },
    sugestao: "Suggestion",
    sugestaoTexto: "Reply suggestions arrive with the AI assistant.",
    usar: "Use",
    dispensar: "Dismiss suggestion",
    sugestaoIndisponivel: "Available in the AI assistant phase."
  },
  contato: {
    titulo: "Contact details",
    ligar: "Call",
    editar: "Edit",
    email: "Email",
    empresa: "Company",
    cidade: "City",
    clienteDesde: "Customer since",
    semCampo:
      "This field does not exist in the contact record yet. Use the additional information.",
    etiquetas: "Tags",
    adicionar: "Add",
    notas: "Internal notes",
    semNotas: "No internal notes yet.",
    anteriores: "Previous conversations",
    semAnteriores: "No previous conversations.",
    carregando: "Loading…",
    erro: "Could not load.",
    resolvida: "Resolved",
    comAtendente: "{{data}}, with {{nome}}",
    infoAdicional: "Additional information",
    verTudo: "See full conversation",
    ligarIndisponivel:
      "Calls are available only with voice integration enabled on the connection."
  }
};

const es = {
  conversa: "Conversación",
  transferir: "Transferir",
  resolver: "Resolver",
  reabrir: "Reabrir",
  maisAcoes: "Más acciones",
  detalhes: "Mostrar u ocultar detalles del contacto",
  hoje: "Hoy",
  ontem: "Ayer",
  naFila:
    "Esta conversación está en la cola {{fila}}, esperando hace {{espera}}.",
  naFilaSemFila:
    "Esta conversación está en la cola, esperando hace {{espera}}.",
  atender: "Atender conversación",
  resolvida: "Esta conversación fue resuelta.",
  menu: {
    etiquetas: "Etiquetas",
    agendar: "Programar mensaje",
    arquivos: "Archivos de la conversación",
    ligar: "Llamar",
    encerrarLigacao: "Finalizar llamada",
    devolver: "Devolver a la cola",
    imprimir: "Imprimir conversación",
    pesquisar: "Buscar en la conversación",
    historico: "Conversaciones anteriores",
    notas: "Notas internas",
    novaConversa: "Nueva conversación",
    configurarGrupo: "Configurar grupo",
    excluir: "Eliminar conversación",
    voltar: "Volver a la lista"
  },
  compositor: {
    tipo: "Tipo de mensaje",
    responder: "Responder",
    nota: "Nota interna",
    placeholder: "Escribe a {{nome}} o escribe / para respuestas rápidas",
    placeholderNota: "Escribe una nota que solo ve el equipo",
    emoji: "Emoji",
    anexar: "Adjuntar archivo",
    rapidas: "Respuestas rápidas",
    semRapidas: "No hay respuestas rápidas registradas",
    audio: "Grabar audio",
    assinatura: "Firmar mensajes con tu nombre",
    enter: "Enter",
    paraEnviar: "para enviar",
    enviar: "Enviar",
    notaSalva: "Nota interna guardada. Solo el equipo la ve.",
    notaMeta: "Nota interna, solo el equipo la ve.",
    anexo: {
      foto: "Foto o video",
      documento: "Documento",
      contato: "Contacto",
      localizacao: "Ubicación",
      indisponivel:
        "El envío de contacto y ubicación desde la caja de mensaje aún no está disponible."
    },
    sugestao: "Sugerencia",
    sugestaoTexto:
      "Las sugerencias de respuesta llegan con el asistente de IA.",
    usar: "Usar",
    dispensar: "Descartar sugerencia",
    sugestaoIndisponivel: "Disponible en la fase del asistente de IA."
  },
  contato: {
    titulo: "Detalles del contacto",
    ligar: "Llamar",
    editar: "Editar",
    email: "Correo",
    empresa: "Empresa",
    cidade: "Ciudad",
    clienteDesde: "Cliente desde",
    semCampo:
      "Este dato aún no existe en el registro del contacto. Usa la información adicional.",
    etiquetas: "Etiquetas",
    adicionar: "Agregar",
    notas: "Notas internas",
    semNotas: "Aún no hay notas internas.",
    anteriores: "Conversaciones anteriores",
    semAnteriores: "No hay conversaciones anteriores.",
    carregando: "Cargando…",
    erro: "No se pudo cargar.",
    resolvida: "Resuelta",
    comAtendente: "{{data}}, con {{nome}}",
    infoAdicional: "Información adicional",
    verTudo: "Ver conversación completa",
    ligarIndisponivel:
      "Llamadas disponibles solo con la integración de voz activa en la conexión."
  }
};

const fr = {
  conversa: "Conversation",
  transferir: "Transférer",
  resolver: "Résoudre",
  reabrir: "Rouvrir",
  maisAcoes: "Plus d'actions",
  detalhes: "Afficher ou masquer les détails du contact",
  hoje: "Aujourd'hui",
  ontem: "Hier",
  naFila:
    "Cette conversation est dans la file {{fila}}, en attente depuis {{espera}}.",
  naFilaSemFila:
    "Cette conversation est dans la file, en attente depuis {{espera}}.",
  atender: "Prendre la conversation",
  resolvida: "Cette conversation a été résolue.",
  menu: {
    etiquetas: "Étiquettes",
    agendar: "Programmer un message",
    arquivos: "Fichiers de la conversation",
    ligar: "Appeler",
    encerrarLigacao: "Raccrocher",
    devolver: "Renvoyer dans la file",
    imprimir: "Imprimer la conversation",
    pesquisar: "Rechercher dans la conversation",
    historico: "Conversations précédentes",
    notas: "Notes internes",
    novaConversa: "Nouvelle conversation",
    configurarGrupo: "Configurer le groupe",
    excluir: "Supprimer la conversation",
    voltar: "Retour à la liste"
  },
  compositor: {
    tipo: "Type de message",
    responder: "Répondre",
    nota: "Note interne",
    placeholder: "Écrivez à {{nome}} ou tapez / pour les réponses rapides",
    placeholderNota: "Écrivez une note visible seulement par l'équipe",
    emoji: "Emoji",
    anexar: "Joindre un fichier",
    rapidas: "Réponses rapides",
    semRapidas: "Aucune réponse rapide enregistrée",
    audio: "Enregistrer un audio",
    assinatura: "Signer les messages avec votre nom",
    enter: "Entrée",
    paraEnviar: "pour envoyer",
    enviar: "Envoyer",
    notaSalva: "Note interne enregistrée. Seule l'équipe la voit.",
    notaMeta: "Note interne, seule l'équipe la voit.",
    anexo: {
      foto: "Photo ou vidéo",
      documento: "Document",
      contato: "Contact",
      localizacao: "Position",
      indisponivel:
        "L'envoi de contact et de position depuis la zone de message n'est pas encore disponible."
    },
    sugestao: "Suggestion",
    sugestaoTexto: "Les suggestions de réponse arrivent avec l'assistant IA.",
    usar: "Utiliser",
    dispensar: "Ignorer la suggestion",
    sugestaoIndisponivel: "Disponible lors de la phase de l'assistant IA."
  },
  contato: {
    titulo: "Détails du contact",
    ligar: "Appeler",
    editar: "Modifier",
    email: "E-mail",
    empresa: "Entreprise",
    cidade: "Ville",
    clienteDesde: "Client depuis",
    semCampo:
      "Ce champ n'existe pas encore dans la fiche du contact. Utilisez les informations supplémentaires.",
    etiquetas: "Étiquettes",
    adicionar: "Ajouter",
    notas: "Notes internes",
    semNotas: "Aucune note interne pour l'instant.",
    anteriores: "Conversations précédentes",
    semAnteriores: "Aucune conversation précédente.",
    carregando: "Chargement…",
    erro: "Impossible de charger.",
    resolvida: "Résolue",
    comAtendente: "{{data}}, avec {{nome}}",
    infoAdicional: "Informations supplémentaires",
    verTudo: "Voir toute la conversation",
    ligarIndisponivel:
      "Appels disponibles uniquement avec l'intégration vocale active sur la connexion."
  }
};

const de = {
  conversa: "Unterhaltung",
  transferir: "Übertragen",
  resolver: "Erledigen",
  reabrir: "Wieder öffnen",
  maisAcoes: "Weitere Aktionen",
  detalhes: "Kontaktdetails ein- oder ausblenden",
  hoje: "Heute",
  ontem: "Gestern",
  naFila:
    "Diese Unterhaltung ist in der Warteschlange {{fila}} und wartet seit {{espera}}.",
  naFilaSemFila:
    "Diese Unterhaltung ist in der Warteschlange und wartet seit {{espera}}.",
  atender: "Unterhaltung übernehmen",
  resolvida: "Diese Unterhaltung wurde erledigt.",
  menu: {
    etiquetas: "Tags",
    agendar: "Nachricht planen",
    arquivos: "Dateien der Unterhaltung",
    ligar: "Anrufen",
    encerrarLigacao: "Anruf beenden",
    devolver: "Zurück in die Warteschlange",
    imprimir: "Unterhaltung drucken",
    pesquisar: "In der Unterhaltung suchen",
    historico: "Frühere Unterhaltungen",
    notas: "Interne Notizen",
    novaConversa: "Neue Unterhaltung",
    configurarGrupo: "Gruppe konfigurieren",
    excluir: "Unterhaltung löschen",
    voltar: "Zurück zur Liste"
  },
  compositor: {
    tipo: "Nachrichtentyp",
    responder: "Antworten",
    nota: "Interne Notiz",
    placeholder:
      "Schreiben Sie {{nome}} oder tippen Sie / für Schnellantworten",
    placeholderNota: "Schreiben Sie eine Notiz, die nur das Team sieht",
    emoji: "Emoji",
    anexar: "Datei anhängen",
    rapidas: "Schnellantworten",
    semRapidas: "Keine Schnellantworten vorhanden",
    audio: "Audio aufnehmen",
    assinatura: "Nachrichten mit Ihrem Namen signieren",
    enter: "Enter",
    paraEnviar: "zum Senden",
    enviar: "Senden",
    notaSalva: "Interne Notiz gespeichert. Nur das Team sieht sie.",
    notaMeta: "Interne Notiz, nur das Team sieht sie.",
    anexo: {
      foto: "Foto oder Video",
      documento: "Dokument",
      contato: "Kontakt",
      localizacao: "Standort",
      indisponivel:
        "Kontakt und Standort über das Nachrichtenfeld zu senden ist noch nicht verfügbar."
    },
    sugestao: "Vorschlag",
    sugestaoTexto: "Antwortvorschläge kommen mit dem KI-Assistenten.",
    usar: "Verwenden",
    dispensar: "Vorschlag verwerfen",
    sugestaoIndisponivel: "Verfügbar in der Phase des KI-Assistenten."
  },
  contato: {
    titulo: "Kontaktdetails",
    ligar: "Anrufen",
    editar: "Bearbeiten",
    email: "E-Mail",
    empresa: "Firma",
    cidade: "Stadt",
    clienteDesde: "Kunde seit",
    semCampo:
      "Dieses Feld gibt es im Kontakt noch nicht. Nutzen Sie die zusätzlichen Informationen.",
    etiquetas: "Tags",
    adicionar: "Hinzufügen",
    notas: "Interne Notizen",
    semNotas: "Noch keine internen Notizen.",
    anteriores: "Frühere Unterhaltungen",
    semAnteriores: "Keine früheren Unterhaltungen.",
    carregando: "Wird geladen…",
    erro: "Konnte nicht geladen werden.",
    resolvida: "Erledigt",
    comAtendente: "{{data}}, mit {{nome}}",
    infoAdicional: "Zusätzliche Informationen",
    verTudo: "Ganze Unterhaltung ansehen",
    ligarIndisponivel:
      "Anrufe nur mit aktiver Sprachintegration in der Verbindung."
  }
};

const it = {
  conversa: "Conversazione",
  transferir: "Trasferisci",
  resolver: "Risolvi",
  reabrir: "Riapri",
  maisAcoes: "Altre azioni",
  detalhes: "Mostra o nascondi i dettagli del contatto",
  hoje: "Oggi",
  ontem: "Ieri",
  naFila:
    "Questa conversazione è nella coda {{fila}}, in attesa da {{espera}}.",
  naFilaSemFila: "Questa conversazione è in coda, in attesa da {{espera}}.",
  atender: "Prendi la conversazione",
  resolvida: "Questa conversazione è stata risolta.",
  menu: {
    etiquetas: "Etichette",
    agendar: "Programma messaggio",
    arquivos: "File della conversazione",
    ligar: "Chiama",
    encerrarLigacao: "Termina chiamata",
    devolver: "Rimanda in coda",
    imprimir: "Stampa conversazione",
    pesquisar: "Cerca nella conversazione",
    historico: "Conversazioni precedenti",
    notas: "Note interne",
    novaConversa: "Nuova conversazione",
    configurarGrupo: "Configura gruppo",
    excluir: "Elimina conversazione",
    voltar: "Torna all'elenco"
  },
  compositor: {
    tipo: "Tipo di messaggio",
    responder: "Rispondi",
    nota: "Nota interna",
    placeholder: "Scrivi a {{nome}} o digita / per le risposte rapide",
    placeholderNota: "Scrivi una nota visibile solo al team",
    emoji: "Emoji",
    anexar: "Allega file",
    rapidas: "Risposte rapide",
    semRapidas: "Nessuna risposta rapida registrata",
    audio: "Registra audio",
    assinatura: "Firma i messaggi con il tuo nome",
    enter: "Invio",
    paraEnviar: "per inviare",
    enviar: "Invia",
    notaSalva: "Nota interna salvata. Solo il team la vede.",
    notaMeta: "Nota interna, solo il team la vede.",
    anexo: {
      foto: "Foto o video",
      documento: "Documento",
      contato: "Contatto",
      localizacao: "Posizione",
      indisponivel:
        "L'invio di contatto e posizione dalla casella del messaggio non è ancora disponibile."
    },
    sugestao: "Suggerimento",
    sugestaoTexto: "I suggerimenti di risposta arrivano con l'assistente IA.",
    usar: "Usa",
    dispensar: "Ignora suggerimento",
    sugestaoIndisponivel: "Disponibile nella fase dell'assistente IA."
  },
  contato: {
    titulo: "Dettagli del contatto",
    ligar: "Chiama",
    editar: "Modifica",
    email: "E-mail",
    empresa: "Azienda",
    cidade: "Città",
    clienteDesde: "Cliente dal",
    semCampo:
      "Questo dato non esiste ancora nella scheda del contatto. Usa le informazioni aggiuntive.",
    etiquetas: "Etichette",
    adicionar: "Aggiungi",
    notas: "Note interne",
    semNotas: "Ancora nessuna nota interna.",
    anteriores: "Conversazioni precedenti",
    semAnteriores: "Nessuna conversazione precedente.",
    carregando: "Caricamento…",
    erro: "Impossibile caricare.",
    resolvida: "Risolta",
    comAtendente: "{{data}}, con {{nome}}",
    infoAdicional: "Informazioni aggiuntive",
    verTudo: "Vedi conversazione completa",
    ligarIndisponivel:
      "Chiamate disponibili solo con l'integrazione vocale attiva sulla connessione."
  }
};

const id = {
  conversa: "Percakapan",
  transferir: "Transfer",
  resolver: "Selesaikan",
  reabrir: "Buka kembali",
  maisAcoes: "Tindakan lainnya",
  detalhes: "Tampilkan atau sembunyikan detail kontak",
  hoje: "Hari ini",
  ontem: "Kemarin",
  naFila: "Percakapan ini ada di antrean {{fila}}, menunggu selama {{espera}}.",
  naFilaSemFila: "Percakapan ini ada di antrean, menunggu selama {{espera}}.",
  atender: "Ambil percakapan",
  resolvida: "Percakapan ini sudah diselesaikan.",
  menu: {
    etiquetas: "Label",
    agendar: "Jadwalkan pesan",
    arquivos: "File percakapan",
    ligar: "Telepon",
    encerrarLigacao: "Akhiri panggilan",
    devolver: "Kembalikan ke antrean",
    imprimir: "Cetak percakapan",
    pesquisar: "Cari di percakapan",
    historico: "Percakapan sebelumnya",
    notas: "Catatan internal",
    novaConversa: "Percakapan baru",
    configurarGrupo: "Atur grup",
    excluir: "Hapus percakapan",
    voltar: "Kembali ke daftar"
  },
  compositor: {
    tipo: "Jenis pesan",
    responder: "Balas",
    nota: "Catatan internal",
    placeholder: "Tulis ke {{nome}} atau ketik / untuk balasan cepat",
    placeholderNota: "Tulis catatan yang hanya dilihat tim",
    emoji: "Emoji",
    anexar: "Lampirkan file",
    rapidas: "Balasan cepat",
    semRapidas: "Belum ada balasan cepat",
    audio: "Rekam audio",
    assinatura: "Tandatangani pesan dengan nama Anda",
    enter: "Enter",
    paraEnviar: "untuk mengirim",
    enviar: "Kirim",
    notaSalva: "Catatan internal tersimpan. Hanya tim yang melihatnya.",
    notaMeta: "Catatan internal, hanya tim yang melihatnya.",
    anexo: {
      foto: "Foto atau video",
      documento: "Dokumen",
      contato: "Kontak",
      localizacao: "Lokasi",
      indisponivel:
        "Mengirim kontak dan lokasi dari kotak pesan belum tersedia."
    },
    sugestao: "Saran",
    sugestaoTexto: "Saran balasan hadir bersama asisten AI.",
    usar: "Gunakan",
    dispensar: "Abaikan saran",
    sugestaoIndisponivel: "Tersedia pada fase asisten AI."
  },
  contato: {
    titulo: "Detail kontak",
    ligar: "Telepon",
    editar: "Ubah",
    email: "Email",
    empresa: "Perusahaan",
    cidade: "Kota",
    clienteDesde: "Pelanggan sejak",
    semCampo:
      "Data ini belum ada di catatan kontak. Gunakan informasi tambahan.",
    etiquetas: "Label",
    adicionar: "Tambah",
    notas: "Catatan internal",
    semNotas: "Belum ada catatan internal.",
    anteriores: "Percakapan sebelumnya",
    semAnteriores: "Tidak ada percakapan sebelumnya.",
    carregando: "Memuat…",
    erro: "Tidak dapat memuat.",
    resolvida: "Selesai",
    comAtendente: "{{data}}, dengan {{nome}}",
    infoAdicional: "Informasi tambahan",
    verTudo: "Lihat percakapan lengkap",
    ligarIndisponivel:
      "Panggilan hanya tersedia dengan integrasi suara aktif di koneksi."
  }
};

export const reF2BMessages = {
  pt: { reF2B: pt },
  pt_PT: { reF2B: pt_PT },
  en: { reF2B: en },
  es: { reF2B: es },
  fr: { reF2B: fr },
  de: { reF2B: de },
  it: { reF2B: it },
  id: { reF2B: id }
};
