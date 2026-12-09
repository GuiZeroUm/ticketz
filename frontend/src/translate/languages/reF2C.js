// Overlay merged by ./index.js. Textos das janelas do rebrand #314 (F2-C):
// transferir, nova conversa, contato e QR Code (namespace "reF2C").
// Mantenha as mesmas chaves em todos os idiomas.

const pt = {
  common: {
    close: "Fechar",
    cancel: "Cancelar"
  },
  transfer: {
    title: "Transferir conversa",
    lead: "A conversa com {{name}} sai da sua lista e vai para quem você escolher.",
    leadNoName: "A conversa sai da sua lista e vai para quem você escolher.",
    segAria: "Para quem",
    toPerson: "Para uma pessoa",
    toQueue: "Para uma fila",
    groupOnly: "Conversas de grupo só podem ser transferidas para uma fila.",
    noPeople: "Nenhuma pessoa disponível.",
    noQueues: "Nenhuma fila disponível neste canal.",
    personQueue: "Fila {{queue}}",
    noCommonQueue: "Sem fila em comum com este canal",
    note: "Recado para quem recebe",
    notePlaceholder: "O que já foi combinado, o que falta fazer",
    noteHint: "Aparece como nota interna. O cliente não vê.",
    noteFailed: "A conversa foi transferida, mas o recado não pôde ser salvo.",
    notify: "Avisar o cliente que foi transferido",
    notifyDisabled:
      "Ainda não disponível. O aviso ao cliente segue a mensagem de transferência configurada no canal.",
    actionPerson: "Transferir para {{name}}",
    actionQueue: "Enviar para {{queue}}",
    action: "Transferir"
  },
  newTicket: {
    lead: "Chame alguém pelo WhatsApp. A conversa já entra na sua lista.",
    searchPlaceholder: "Nome ou número com DDD",
    searchAria: "Buscar contato",
    noMatches:
      "Nenhum contato encontrado. Digite o número com DDD para chamar um número novo.",
    newNumber: "Chamar {{number}}",
    newNumberSub: "Número novo. O contato é criado ao enviar.",
    channel: "Enviar pelo canal",
    channelDisabled:
      "Ainda não disponível. A conversa sai pelo canal padrão; escolher o canal depende de uma atualização do sistema.",
    queue: "Fila",
    noQueue: "Sem fila",
    chooseQueue: "Selecione uma fila",
    firstMessage: "Primeira mensagem",
    firstMessagePlaceholder:
      "Opcional. Você também pode escrever depois, na conversa.",
    firstMessageOfficial:
      "Na API oficial da Meta, a primeira mensagem de uma conversa iniciada pela empresa precisa ser um template aprovado. Escreva depois, na conversa.",
    shortcuts: "Respostas rápidas",
    actionPerson: "Chamar {{name}}",
    action: "Iniciar conversa",
    sendFailed:
      "A conversa foi criada, mas a primeira mensagem não foi enviada."
  },
  contact: {
    titleAdd: "Novo contato",
    lead: "Só o nome e o WhatsApp são obrigatórios.",
    name: "Nome",
    namePlaceholder: "Nome da pessoa ou da empresa",
    whatsapp: "WhatsApp",
    hintEmpty: "Com DDD. Verificamos se o número tem WhatsApp.",
    hintOfficial:
      "Com DDD. A API oficial da Meta não confere o número antes do envio.",
    email: "E-mail",
    optional: "Opcional",
    company: "Empresa",
    companyDisabled:
      "Ainda não disponível. O contato ainda não tem um campo de empresa.",
    tags: "Etiquetas",
    tagsAfterSave:
      "As etiquetas podem ser escolhidas depois de salvar o contato.",
    campaigns: "Pode receber campanhas",
    campaignsHint: "Desligue se a pessoa pediu para não receber divulgação.",
    campaignsDisabled:
      "Ainda não disponível. O sistema ainda não guarda essa preferência por contato.",
    save: "Salvar contato",
    moreDetails: "Mais detalhes",
    lessDetails: "Ocultar detalhes"
  },
  qr: {
    title: "Conectar o canal {{name}}",
    titleNoName: "Conectar o canal",
    lead: "Leva menos de um minuto. Tenha em mãos o celular com o número deste canal.",
    s1: "Abra o WhatsApp no celular",
    s1sub: "O da empresa, com o número deste canal.",
    s2: "Toque em Aparelhos conectados",
    s2sub:
      "Fica em Configurações, no iPhone, ou no menu de três pontos, no Android.",
    s3: "Aponte a câmera para o código",
    s3sub: "Esta janela fecha sozinha quando conectar.",
    alt: "Código QR de conexão",
    waiting: "Aguardando o código QR…",
    expiresIn: "Expira em {{seconds}} s",
    expired: "O código expirou",
    genNew: "Gerar novo código",
    genOther: "Gerar outro",
    byCode: "Conectar com código numérico",
    byCodeDisabled:
      "Ainda não disponível. Conectar por código numérico depende de uma atualização do sistema."
  }
};

const pt_PT = {
  common: {
    close: "Fechar",
    cancel: "Cancelar"
  },
  transfer: {
    title: "Transferir conversa",
    lead: "A conversa com {{name}} sai da sua lista e vai para quem escolher.",
    leadNoName: "A conversa sai da sua lista e vai para quem escolher.",
    segAria: "Para quem",
    toPerson: "Para uma pessoa",
    toQueue: "Para uma fila",
    groupOnly: "Conversas de grupo só podem ser transferidas para uma fila.",
    noPeople: "Nenhuma pessoa disponível.",
    noQueues: "Nenhuma fila disponível neste canal.",
    personQueue: "Fila {{queue}}",
    noCommonQueue: "Sem fila em comum com este canal",
    note: "Recado para quem recebe",
    notePlaceholder: "O que já foi combinado, o que falta fazer",
    noteHint: "Aparece como nota interna. O cliente não vê.",
    noteFailed: "A conversa foi transferida, mas o recado não pôde ser salvo.",
    notify: "Avisar o cliente que foi transferido",
    notifyDisabled:
      "Ainda não disponível. O aviso ao cliente segue a mensagem de transferência configurada no canal.",
    actionPerson: "Transferir para {{name}}",
    actionQueue: "Enviar para {{queue}}",
    action: "Transferir"
  },
  newTicket: {
    lead: "Contacte alguém pelo WhatsApp. A conversa entra logo na sua lista.",
    searchPlaceholder: "Nome ou número com indicativo",
    searchAria: "Buscar contato",
    noMatches:
      "Nenhum contacto encontrado. Escreva o número com indicativo para contactar um número novo.",
    newNumber: "Contactar {{number}}",
    newNumberSub: "Número novo. O contacto é criado ao enviar.",
    channel: "Enviar pelo canal",
    channelDisabled:
      "Ainda não disponível. A conversa sai pelo canal predefinido; escolher o canal depende de uma atualização do sistema.",
    queue: "Fila",
    noQueue: "Sem fila",
    chooseQueue: "Selecione uma fila",
    firstMessage: "Primeira mensagem",
    firstMessagePlaceholder:
      "Opcional. Você também pode escrever depois, na conversa.",
    firstMessageOfficial:
      "Na API oficial da Meta, a primeira mensagem de uma conversa iniciada pela empresa tem de ser um modelo aprovado. Escreva depois, na conversa.",
    shortcuts: "Respostas rápidas",
    actionPerson: "Contactar {{name}}",
    action: "Iniciar conversa",
    sendFailed:
      "A conversa foi criada, mas a primeira mensagem não foi enviada."
  },
  contact: {
    titleAdd: "Novo contacto",
    lead: "Só o nome e o WhatsApp são obrigatórios.",
    name: "Nome",
    namePlaceholder: "Nome da pessoa ou da empresa",
    whatsapp: "WhatsApp",
    hintEmpty: "Com indicativo. Verificamos se o número tem WhatsApp.",
    hintOfficial:
      "Com indicativo. A API oficial da Meta não confere o número antes do envio.",
    email: "E-mail",
    optional: "Opcional",
    company: "Empresa",
    companyDisabled:
      "Ainda não disponível. O contacto ainda não tem um campo de empresa.",
    tags: "Etiquetas",
    tagsAfterSave:
      "As etiquetas podem ser escolhidas depois de guardar o contacto.",
    campaigns: "Pode receber campanhas",
    campaignsHint: "Desligue se a pessoa pediu para não receber divulgação.",
    campaignsDisabled:
      "Ainda não disponível. O sistema ainda não guarda esta preferência por contacto.",
    save: "Guardar contacto",
    moreDetails: "Mais detalhes",
    lessDetails: "Ocultar detalhes"
  },
  qr: {
    title: "Ligar o canal {{name}}",
    titleNoName: "Ligar o canal",
    lead: "Demora menos de um minuto. Tenha à mão o telemóvel com o número deste canal.",
    s1: "Abra o WhatsApp no telemóvel",
    s1sub: "O da empresa, com o número deste canal.",
    s2: "Toque em Dispositivos ligados",
    s2sub:
      "Fica em Definições, no iPhone, ou no menu de três pontos, no Android.",
    s3: "Aponte a câmara para o código",
    s3sub: "Esta janela fecha sozinha quando ligar.",
    alt: "Código QR de conexão",
    waiting: "Aguardando o código QR…",
    expiresIn: "Expira em {{seconds}} s",
    expired: "O código expirou",
    genNew: "Gerar novo código",
    genOther: "Gerar outro",
    byCode: "Ligar com código numérico",
    byCodeDisabled:
      "Ainda não disponível. Ligar por código numérico depende de uma atualização do sistema."
  }
};

const en = {
  common: {
    close: "Close",
    cancel: "Cancel"
  },
  transfer: {
    title: "Transfer conversation",
    lead: "The conversation with {{name}} leaves your list and goes to whoever you choose.",
    leadNoName:
      "The conversation leaves your list and goes to whoever you choose.",
    segAria: "To whom",
    toPerson: "To a person",
    toQueue: "To a queue",
    groupOnly: "Group conversations can only be transferred to a queue.",
    noPeople: "No one available.",
    noQueues: "No queue available on this channel.",
    personQueue: "Queue {{queue}}",
    noCommonQueue: "No queue in common with this channel",
    note: "Note for the recipient",
    notePlaceholder: "What has been agreed, what is left to do",
    noteHint: "Shown as an internal note. The customer does not see it.",
    noteFailed:
      "The conversation was transferred, but the note could not be saved.",
    notify: "Tell the customer they were transferred",
    notifyDisabled:
      "Not available yet. The notice to the customer follows the transfer message set on the channel.",
    actionPerson: "Transfer to {{name}}",
    actionQueue: "Send to {{queue}}",
    action: "Transfer"
  },
  newTicket: {
    lead: "Message someone on WhatsApp. The conversation goes straight to your list.",
    searchPlaceholder: "Name or number with area code",
    searchAria: "Search contact",
    noMatches:
      "No contact found. Type the number with area code to message a new number.",
    newNumber: "Message {{number}}",
    newNumberSub: "New number. The contact is created when you send.",
    channel: "Send through channel",
    channelDisabled:
      "Not available yet. The conversation goes out through the default channel; choosing the channel depends on a system update.",
    queue: "Queue",
    noQueue: "No queue",
    chooseQueue: "Select a queue",
    firstMessage: "First message",
    firstMessagePlaceholder:
      "Optional. You can also write later, in the conversation.",
    firstMessageOfficial:
      "On Meta's official API, the first message of a conversation started by the company must be an approved template. Write it later, in the conversation.",
    shortcuts: "Quick replies",
    actionPerson: "Message {{name}}",
    action: "Start conversation",
    sendFailed:
      "The conversation was created, but the first message was not sent."
  },
  contact: {
    titleAdd: "New contact",
    lead: "Only the name and WhatsApp are required.",
    name: "Name",
    namePlaceholder: "Name of the person or company",
    whatsapp: "WhatsApp",
    hintEmpty: "With area code. We check whether the number has WhatsApp.",
    hintOfficial:
      "With area code. Meta's official API does not check the number before sending.",
    email: "Email",
    optional: "Optional",
    company: "Company",
    companyDisabled:
      "Not available yet. Contacts do not have a company field yet.",
    tags: "Tags",
    tagsAfterSave: "Tags can be chosen after the contact is saved.",
    campaigns: "Can receive campaigns",
    campaignsHint: "Turn off if the person asked not to receive promotions.",
    campaignsDisabled:
      "Not available yet. The system does not store this preference per contact yet.",
    save: "Save contact",
    moreDetails: "More details",
    lessDetails: "Hide details"
  },
  qr: {
    title: "Connect the {{name}} channel",
    titleNoName: "Connect the channel",
    lead: "Takes less than a minute. Have the phone with this channel's number at hand.",
    s1: "Open WhatsApp on your phone",
    s1sub: "The company one, with this channel's number.",
    s2: "Tap Linked devices",
    s2sub: "It is in Settings on iPhone, or in the three-dot menu on Android.",
    s3: "Point the camera at the code",
    s3sub: "This window closes by itself once connected.",
    alt: "Connection QR code",
    waiting: "Waiting for the QR code…",
    expiresIn: "Expires in {{seconds}} s",
    expired: "The code expired",
    genNew: "Generate new code",
    genOther: "Generate another",
    byCode: "Connect with numeric code",
    byCodeDisabled:
      "Not available yet. Connecting with a numeric code depends on a system update."
  }
};

const es = {
  common: {
    close: "Cerrar",
    cancel: "Cancelar"
  },
  transfer: {
    title: "Transferir conversación",
    lead: "La conversación con {{name}} sale de tu lista y va a quien elijas.",
    leadNoName: "La conversación sale de tu lista y va a quien elijas.",
    segAria: "Para quién",
    toPerson: "A una persona",
    toQueue: "A una cola",
    groupOnly:
      "Las conversaciones de grupo solo se pueden transferir a una cola.",
    noPeople: "Nadie disponible.",
    noQueues: "Ninguna cola disponible en este canal.",
    personQueue: "Cola {{queue}}",
    noCommonQueue: "Sin cola en común con este canal",
    note: "Nota para quien recibe",
    notePlaceholder: "Lo que ya se acordó, lo que falta hacer",
    noteHint: "Aparece como nota interna. El cliente no la ve.",
    noteFailed:
      "La conversación fue transferida, pero la nota no se pudo guardar.",
    notify: "Avisar al cliente que fue transferido",
    notifyDisabled:
      "Aún no disponible. El aviso al cliente sigue el mensaje de transferencia configurado en el canal.",
    actionPerson: "Transferir a {{name}}",
    actionQueue: "Enviar a {{queue}}",
    action: "Transferir"
  },
  newTicket: {
    lead: "Escribe a alguien por WhatsApp. La conversación entra directo en tu lista.",
    searchPlaceholder: "Nombre o número con código de área",
    searchAria: "Buscar contacto",
    noMatches:
      "Ningún contacto encontrado. Escribe el número con código de área para escribir a un número nuevo.",
    newNumber: "Escribir a {{number}}",
    newNumberSub: "Número nuevo. El contacto se crea al enviar.",
    channel: "Enviar por el canal",
    channelDisabled:
      "Aún no disponible. La conversación sale por el canal predeterminado; elegir el canal depende de una actualización del sistema.",
    queue: "Cola",
    noQueue: "Sin cola",
    chooseQueue: "Selecciona una cola",
    firstMessage: "Primer mensaje",
    firstMessagePlaceholder:
      "Opcional. También puedes escribir después, en la conversación.",
    firstMessageOfficial:
      "En la API oficial de Meta, el primer mensaje de una conversación iniciada por la empresa debe ser una plantilla aprobada. Escríbelo después, en la conversación.",
    shortcuts: "Respuestas rápidas",
    actionPerson: "Escribir a {{name}}",
    action: "Iniciar conversación",
    sendFailed:
      "La conversación fue creada, pero el primer mensaje no se envió."
  },
  contact: {
    titleAdd: "Nuevo contacto",
    lead: "Solo el nombre y el WhatsApp son obligatorios.",
    name: "Nombre",
    namePlaceholder: "Nombre de la persona o de la empresa",
    whatsapp: "WhatsApp",
    hintEmpty: "Con código de área. Verificamos si el número tiene WhatsApp.",
    hintOfficial:
      "Con código de área. La API oficial de Meta no verifica el número antes del envío.",
    email: "Correo electrónico",
    optional: "Opcional",
    company: "Empresa",
    companyDisabled:
      "Aún no disponible. El contacto todavía no tiene un campo de empresa.",
    tags: "Etiquetas",
    tagsAfterSave:
      "Las etiquetas se pueden elegir después de guardar el contacto.",
    campaigns: "Puede recibir campañas",
    campaignsHint: "Desactívalo si la persona pidió no recibir promociones.",
    campaignsDisabled:
      "Aún no disponible. El sistema todavía no guarda esta preferencia por contacto.",
    save: "Guardar contacto",
    moreDetails: "Más detalles",
    lessDetails: "Ocultar detalles"
  },
  qr: {
    title: "Conectar el canal {{name}}",
    titleNoName: "Conectar el canal",
    lead: "Toma menos de un minuto. Ten a mano el celular con el número de este canal.",
    s1: "Abre WhatsApp en el celular",
    s1sub: "El de la empresa, con el número de este canal.",
    s2: "Toca Dispositivos vinculados",
    s2sub:
      "Está en Configuración, en el iPhone, o en el menú de tres puntos, en Android.",
    s3: "Apunta la cámara al código",
    s3sub: "Esta ventana se cierra sola al conectar.",
    alt: "Código QR de conexión",
    waiting: "Esperando el código QR…",
    expiresIn: "Expira en {{seconds}} s",
    expired: "El código expiró",
    genNew: "Generar nuevo código",
    genOther: "Generar otro",
    byCode: "Conectar con código numérico",
    byCodeDisabled:
      "Aún no disponible. Conectar con código numérico depende de una actualización del sistema."
  }
};

const fr = {
  common: {
    close: "Fermer",
    cancel: "Annuler"
  },
  transfer: {
    title: "Transférer la conversation",
    lead: "La conversation avec {{name}} quitte votre liste et va à la personne de votre choix.",
    leadNoName:
      "La conversation quitte votre liste et va à la personne de votre choix.",
    segAria: "Pour qui",
    toPerson: "Vers une personne",
    toQueue: "Vers une file",
    groupOnly:
      "Les conversations de groupe ne peuvent être transférées que vers une file.",
    noPeople: "Personne de disponible.",
    noQueues: "Aucune file disponible sur ce canal.",
    personQueue: "File {{queue}}",
    noCommonQueue: "Aucune file en commun avec ce canal",
    note: "Message pour le destinataire",
    notePlaceholder: "Ce qui a été convenu, ce qu’il reste à faire",
    noteHint: "Apparaît comme note interne. Le client ne la voit pas.",
    noteFailed:
      "La conversation a été transférée, mais la note n’a pas pu être enregistrée.",
    notify: "Prévenir le client du transfert",
    notifyDisabled:
      "Pas encore disponible. L’avis au client suit le message de transfert configuré sur le canal.",
    actionPerson: "Transférer à {{name}}",
    actionQueue: "Envoyer vers {{queue}}",
    action: "Transférer"
  },
  newTicket: {
    lead: "Écrivez à quelqu’un sur WhatsApp. La conversation arrive directement dans votre liste.",
    searchPlaceholder: "Nom ou numéro avec indicatif",
    searchAria: "Rechercher un contact",
    noMatches:
      "Aucun contact trouvé. Saisissez le numéro avec indicatif pour écrire à un nouveau numéro.",
    newNumber: "Écrire à {{number}}",
    newNumberSub: "Nouveau numéro. Le contact est créé à l’envoi.",
    channel: "Envoyer par le canal",
    channelDisabled:
      "Pas encore disponible. La conversation part par le canal par défaut ; choisir le canal dépend d’une mise à jour du système.",
    queue: "File",
    noQueue: "Sans file",
    chooseQueue: "Sélectionnez une file",
    firstMessage: "Premier message",
    firstMessagePlaceholder:
      "Facultatif. Vous pouvez aussi écrire plus tard, dans la conversation.",
    firstMessageOfficial:
      "Sur l’API officielle de Meta, le premier message d’une conversation lancée par l’entreprise doit être un modèle approuvé. Écrivez-le plus tard, dans la conversation.",
    shortcuts: "Réponses rapides",
    actionPerson: "Écrire à {{name}}",
    action: "Démarrer la conversation",
    sendFailed:
      "La conversation a été créée, mais le premier message n’a pas été envoyé."
  },
  contact: {
    titleAdd: "Nouveau contact",
    lead: "Seuls le nom et le WhatsApp sont obligatoires.",
    name: "Nom",
    namePlaceholder: "Nom de la personne ou de l’entreprise",
    whatsapp: "WhatsApp",
    hintEmpty: "Avec indicatif. Nous vérifions si le numéro a WhatsApp.",
    hintOfficial:
      "Avec indicatif. L’API officielle de Meta ne vérifie pas le numéro avant l’envoi.",
    email: "E-mail",
    optional: "Facultatif",
    company: "Entreprise",
    companyDisabled:
      "Pas encore disponible. Le contact n’a pas encore de champ entreprise.",
    tags: "Étiquettes",
    tagsAfterSave:
      "Les étiquettes peuvent être choisies après l’enregistrement du contact.",
    campaigns: "Peut recevoir des campagnes",
    campaignsHint:
      "Désactivez si la personne a demandé à ne pas recevoir de promotions.",
    campaignsDisabled:
      "Pas encore disponible. Le système ne garde pas encore cette préférence par contact.",
    save: "Enregistrer le contact",
    moreDetails: "Plus de détails",
    lessDetails: "Masquer les détails"
  },
  qr: {
    title: "Connecter le canal {{name}}",
    titleNoName: "Connecter le canal",
    lead: "Cela prend moins d’une minute. Gardez à portée de main le téléphone avec le numéro de ce canal.",
    s1: "Ouvrez WhatsApp sur le téléphone",
    s1sub: "Celui de l’entreprise, avec le numéro de ce canal.",
    s2: "Touchez Appareils connectés",
    s2sub:
      "C’est dans Réglages sur iPhone, ou dans le menu à trois points sur Android.",
    s3: "Dirigez l’appareil photo vers le code",
    s3sub: "Cette fenêtre se ferme toute seule une fois connecté.",
    alt: "Code QR de connexion",
    waiting: "En attente du code QR…",
    expiresIn: "Expire dans {{seconds}} s",
    expired: "Le code a expiré",
    genNew: "Générer un nouveau code",
    genOther: "En générer un autre",
    byCode: "Connecter avec un code numérique",
    byCodeDisabled:
      "Pas encore disponible. La connexion par code numérique dépend d’une mise à jour du système."
  }
};

const de = {
  common: {
    close: "Schließen",
    cancel: "Abbrechen"
  },
  transfer: {
    title: "Unterhaltung übertragen",
    lead: "Die Unterhaltung mit {{name}} verlässt Ihre Liste und geht an die Person Ihrer Wahl.",
    leadNoName:
      "Die Unterhaltung verlässt Ihre Liste und geht an die Person Ihrer Wahl.",
    segAria: "An wen",
    toPerson: "An eine Person",
    toQueue: "An eine Warteschlange",
    groupOnly:
      "Gruppenunterhaltungen können nur an eine Warteschlange übertragen werden.",
    noPeople: "Niemand verfügbar.",
    noQueues: "Keine Warteschlange auf diesem Kanal verfügbar.",
    personQueue: "Warteschlange {{queue}}",
    noCommonQueue: "Keine gemeinsame Warteschlange mit diesem Kanal",
    note: "Hinweis für den Empfänger",
    notePlaceholder: "Was bereits vereinbart wurde, was noch zu tun ist",
    noteHint: "Erscheint als interne Notiz. Der Kunde sieht sie nicht.",
    noteFailed:
      "Die Unterhaltung wurde übertragen, aber der Hinweis konnte nicht gespeichert werden.",
    notify: "Kunden über die Übertragung informieren",
    notifyDisabled:
      "Noch nicht verfügbar. Die Benachrichtigung des Kunden folgt der im Kanal eingestellten Übertragungsnachricht.",
    actionPerson: "An {{name}} übertragen",
    actionQueue: "An {{queue}} senden",
    action: "Übertragen"
  },
  newTicket: {
    lead: "Schreiben Sie jemandem über WhatsApp. Die Unterhaltung landet direkt in Ihrer Liste.",
    searchPlaceholder: "Name oder Nummer mit Vorwahl",
    searchAria: "Kontakt suchen",
    noMatches:
      "Kein Kontakt gefunden. Geben Sie die Nummer mit Vorwahl ein, um eine neue Nummer anzuschreiben.",
    newNumber: "{{number}} anschreiben",
    newNumberSub: "Neue Nummer. Der Kontakt wird beim Senden angelegt.",
    channel: "Über Kanal senden",
    channelDisabled:
      "Noch nicht verfügbar. Die Unterhaltung geht über den Standardkanal; die Kanalwahl hängt von einem Systemupdate ab.",
    queue: "Warteschlange",
    noQueue: "Ohne Warteschlange",
    chooseQueue: "Wählen Sie eine Warteschlange",
    firstMessage: "Erste Nachricht",
    firstMessagePlaceholder:
      "Optional. Sie können auch später in der Unterhaltung schreiben.",
    firstMessageOfficial:
      "In der offiziellen Meta-API muss die erste Nachricht einer vom Unternehmen begonnenen Unterhaltung eine genehmigte Vorlage sein. Schreiben Sie sie später in der Unterhaltung.",
    shortcuts: "Schnellantworten",
    actionPerson: "{{name}} anschreiben",
    action: "Unterhaltung starten",
    sendFailed:
      "Die Unterhaltung wurde erstellt, aber die erste Nachricht wurde nicht gesendet."
  },
  contact: {
    titleAdd: "Neuer Kontakt",
    lead: "Nur Name und WhatsApp sind Pflicht.",
    name: "Name",
    namePlaceholder: "Name der Person oder des Unternehmens",
    whatsapp: "WhatsApp",
    hintEmpty: "Mit Vorwahl. Wir prüfen, ob die Nummer WhatsApp hat.",
    hintOfficial:
      "Mit Vorwahl. Die offizielle Meta-API prüft die Nummer nicht vor dem Senden.",
    email: "E-Mail",
    optional: "Optional",
    company: "Unternehmen",
    companyDisabled:
      "Noch nicht verfügbar. Kontakte haben noch kein Unternehmensfeld.",
    tags: "Tags",
    tagsAfterSave:
      "Tags können nach dem Speichern des Kontakts gewählt werden.",
    campaigns: "Darf Kampagnen erhalten",
    campaignsHint:
      "Ausschalten, wenn die Person keine Werbung erhalten möchte.",
    campaignsDisabled:
      "Noch nicht verfügbar. Das System speichert diese Einstellung noch nicht pro Kontakt.",
    save: "Kontakt speichern",
    moreDetails: "Mehr Details",
    lessDetails: "Details ausblenden"
  },
  qr: {
    title: "Kanal {{name}} verbinden",
    titleNoName: "Kanal verbinden",
    lead: "Dauert weniger als eine Minute. Halten Sie das Handy mit der Nummer dieses Kanals bereit.",
    s1: "WhatsApp auf dem Handy öffnen",
    s1sub: "Das des Unternehmens, mit der Nummer dieses Kanals.",
    s2: "Auf Verknüpfte Geräte tippen",
    s2sub: "Auf dem iPhone unter Einstellungen, auf Android im Dreipunktmenü.",
    s3: "Kamera auf den Code richten",
    s3sub: "Dieses Fenster schließt sich von selbst, sobald verbunden.",
    alt: "Verbindungs-QR-Code",
    waiting: "Warten auf den QR-Code…",
    expiresIn: "Läuft in {{seconds}} s ab",
    expired: "Der Code ist abgelaufen",
    genNew: "Neuen Code erzeugen",
    genOther: "Anderen erzeugen",
    byCode: "Mit numerischem Code verbinden",
    byCodeDisabled:
      "Noch nicht verfügbar. Die Verbindung per numerischem Code hängt von einem Systemupdate ab."
  }
};

const it = {
  common: {
    close: "Chiudi",
    cancel: "Annulla"
  },
  transfer: {
    title: "Trasferisci conversazione",
    lead: "La conversazione con {{name}} esce dalla tua lista e va a chi scegli.",
    leadNoName: "La conversazione esce dalla tua lista e va a chi scegli.",
    segAria: "A chi",
    toPerson: "A una persona",
    toQueue: "A una coda",
    groupOnly:
      "Le conversazioni di gruppo possono essere trasferite solo a una coda.",
    noPeople: "Nessuno disponibile.",
    noQueues: "Nessuna coda disponibile su questo canale.",
    personQueue: "Coda {{queue}}",
    noCommonQueue: "Nessuna coda in comune con questo canale",
    note: "Nota per chi riceve",
    notePlaceholder: "Cosa è già stato concordato, cosa resta da fare",
    noteHint: "Compare come nota interna. Il cliente non la vede.",
    noteFailed:
      "La conversazione è stata trasferita, ma la nota non è stata salvata.",
    notify: "Avvisa il cliente del trasferimento",
    notifyDisabled:
      "Non ancora disponibile. L’avviso al cliente segue il messaggio di trasferimento configurato sul canale.",
    actionPerson: "Trasferisci a {{name}}",
    actionQueue: "Invia a {{queue}}",
    action: "Trasferisci"
  },
  newTicket: {
    lead: "Scrivi a qualcuno su WhatsApp. La conversazione entra subito nella tua lista.",
    searchPlaceholder: "Nome o numero con prefisso",
    searchAria: "Cerca contatto",
    noMatches:
      "Nessun contatto trovato. Digita il numero con prefisso per scrivere a un numero nuovo.",
    newNumber: "Scrivi a {{number}}",
    newNumberSub: "Numero nuovo. Il contatto viene creato all’invio.",
    channel: "Invia dal canale",
    channelDisabled:
      "Non ancora disponibile. La conversazione parte dal canale predefinito; scegliere il canale dipende da un aggiornamento del sistema.",
    queue: "Coda",
    noQueue: "Senza coda",
    chooseQueue: "Seleziona una coda",
    firstMessage: "Primo messaggio",
    firstMessagePlaceholder:
      "Facoltativo. Puoi scrivere anche dopo, nella conversazione.",
    firstMessageOfficial:
      "Sull’API ufficiale di Meta, il primo messaggio di una conversazione avviata dall’azienda deve essere un template approvato. Scrivilo dopo, nella conversazione.",
    shortcuts: "Risposte rapide",
    actionPerson: "Scrivi a {{name}}",
    action: "Avvia conversazione",
    sendFailed:
      "La conversazione è stata creata, ma il primo messaggio non è stato inviato."
  },
  contact: {
    titleAdd: "Nuovo contatto",
    lead: "Solo il nome e il WhatsApp sono obbligatori.",
    name: "Nome",
    namePlaceholder: "Nome della persona o dell’azienda",
    whatsapp: "WhatsApp",
    hintEmpty: "Con prefisso. Verifichiamo se il numero ha WhatsApp.",
    hintOfficial:
      "Con prefisso. L’API ufficiale di Meta non verifica il numero prima dell’invio.",
    email: "E-mail",
    optional: "Facoltativo",
    company: "Azienda",
    companyDisabled:
      "Non ancora disponibile. Il contatto non ha ancora un campo azienda.",
    tags: "Etichette",
    tagsAfterSave:
      "Le etichette si possono scegliere dopo aver salvato il contatto.",
    campaigns: "Può ricevere campagne",
    campaignsHint:
      "Disattiva se la persona ha chiesto di non ricevere promozioni.",
    campaignsDisabled:
      "Non ancora disponibile. Il sistema non salva ancora questa preferenza per contatto.",
    save: "Salva contatto",
    moreDetails: "Più dettagli",
    lessDetails: "Nascondi dettagli"
  },
  qr: {
    title: "Collega il canale {{name}}",
    titleNoName: "Collega il canale",
    lead: "Ci vuole meno di un minuto. Tieni a portata di mano il telefono con il numero di questo canale.",
    s1: "Apri WhatsApp sul telefono",
    s1sub: "Quello dell’azienda, con il numero di questo canale.",
    s2: "Tocca Dispositivi collegati",
    s2sub:
      "Si trova in Impostazioni su iPhone, o nel menu a tre puntini su Android.",
    s3: "Inquadra il codice con la fotocamera",
    s3sub: "Questa finestra si chiude da sola quando si collega.",
    alt: "Codice QR di connessione",
    waiting: "In attesa del codice QR…",
    expiresIn: "Scade tra {{seconds}} s",
    expired: "Il codice è scaduto",
    genNew: "Genera nuovo codice",
    genOther: "Generane un altro",
    byCode: "Collega con codice numerico",
    byCodeDisabled:
      "Non ancora disponibile. Il collegamento con codice numerico dipende da un aggiornamento del sistema."
  }
};

const id = {
  common: {
    close: "Tutup",
    cancel: "Batal"
  },
  transfer: {
    title: "Alihkan percakapan",
    lead: "Percakapan dengan {{name}} keluar dari daftar Anda dan pindah ke orang yang Anda pilih.",
    leadNoName:
      "Percakapan keluar dari daftar Anda dan pindah ke orang yang Anda pilih.",
    segAria: "Ke siapa",
    toPerson: "Ke satu orang",
    toQueue: "Ke satu antrean",
    groupOnly: "Percakapan grup hanya bisa dialihkan ke antrean.",
    noPeople: "Tidak ada orang yang tersedia.",
    noQueues: "Tidak ada antrean tersedia di saluran ini.",
    personQueue: "Antrean {{queue}}",
    noCommonQueue: "Tidak ada antrean yang sama dengan saluran ini",
    note: "Catatan untuk penerima",
    notePlaceholder:
      "Apa yang sudah disepakati, apa yang masih harus dikerjakan",
    noteHint: "Muncul sebagai catatan internal. Pelanggan tidak melihatnya.",
    noteFailed:
      "Percakapan sudah dialihkan, tetapi catatan tidak bisa disimpan.",
    notify: "Beri tahu pelanggan bahwa percakapan dialihkan",
    notifyDisabled:
      "Belum tersedia. Pemberitahuan ke pelanggan mengikuti pesan pengalihan yang diatur di saluran.",
    actionPerson: "Alihkan ke {{name}}",
    actionQueue: "Kirim ke {{queue}}",
    action: "Alihkan"
  },
  newTicket: {
    lead: "Hubungi seseorang lewat WhatsApp. Percakapan langsung masuk ke daftar Anda.",
    searchPlaceholder: "Nama atau nomor dengan kode area",
    searchAria: "Cari kontak",
    noMatches:
      "Kontak tidak ditemukan. Ketik nomor dengan kode area untuk menghubungi nomor baru.",
    newNumber: "Hubungi {{number}}",
    newNumberSub: "Nomor baru. Kontak dibuat saat pesan dikirim.",
    channel: "Kirim lewat saluran",
    channelDisabled:
      "Belum tersedia. Percakapan keluar lewat saluran bawaan; memilih saluran bergantung pada pembaruan sistem.",
    queue: "Antrean",
    noQueue: "Tanpa antrean",
    chooseQueue: "Pilih antrean",
    firstMessage: "Pesan pertama",
    firstMessagePlaceholder:
      "Opsional. Anda juga bisa menulis nanti, di percakapan.",
    firstMessageOfficial:
      "Di API resmi Meta, pesan pertama percakapan yang dimulai perusahaan harus berupa template yang disetujui. Tulis nanti, di percakapan.",
    shortcuts: "Balasan cepat",
    actionPerson: "Hubungi {{name}}",
    action: "Mulai percakapan",
    sendFailed: "Percakapan dibuat, tetapi pesan pertama tidak terkirim."
  },
  contact: {
    titleAdd: "Kontak baru",
    lead: "Hanya nama dan WhatsApp yang wajib diisi.",
    name: "Nama",
    namePlaceholder: "Nama orang atau perusahaan",
    whatsapp: "WhatsApp",
    hintEmpty:
      "Dengan kode area. Kami memeriksa apakah nomor memiliki WhatsApp.",
    hintOfficial:
      "Dengan kode area. API resmi Meta tidak memeriksa nomor sebelum pengiriman.",
    email: "Email",
    optional: "Opsional",
    company: "Perusahaan",
    companyDisabled: "Belum tersedia. Kontak belum memiliki kolom perusahaan.",
    tags: "Label",
    tagsAfterSave: "Label bisa dipilih setelah kontak disimpan.",
    campaigns: "Boleh menerima kampanye",
    campaignsHint:
      "Matikan jika orang tersebut meminta tidak menerima promosi.",
    campaignsDisabled:
      "Belum tersedia. Sistem belum menyimpan preferensi ini per kontak.",
    save: "Simpan kontak",
    moreDetails: "Detail lainnya",
    lessDetails: "Sembunyikan detail"
  },
  qr: {
    title: "Hubungkan saluran {{name}}",
    titleNoName: "Hubungkan saluran",
    lead: "Kurang dari satu menit. Siapkan ponsel dengan nomor saluran ini.",
    s1: "Buka WhatsApp di ponsel",
    s1sub: "Milik perusahaan, dengan nomor saluran ini.",
    s2: "Ketuk Perangkat tertaut",
    s2sub:
      "Ada di Pengaturan pada iPhone, atau di menu tiga titik pada Android.",
    s3: "Arahkan kamera ke kode",
    s3sub: "Jendela ini menutup sendiri setelah terhubung.",
    alt: "Kode QR koneksi",
    waiting: "Menunggu kode QR…",
    expiresIn: "Kedaluwarsa dalam {{seconds}} dtk",
    expired: "Kode sudah kedaluwarsa",
    genNew: "Buat kode baru",
    genOther: "Buat yang lain",
    byCode: "Hubungkan dengan kode angka",
    byCodeDisabled:
      "Belum tersedia. Menghubungkan dengan kode angka bergantung pada pembaruan sistem."
  }
};

export const reF2CMessages = Object.fromEntries(
  Object.entries({ pt, pt_PT, en, es, fr, de, it, id }).map(
    ([language, values]) => [language, { reF2C: values }]
  )
);
