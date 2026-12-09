// Overlay merged by ./index.js. Textos da tela Início (namespace "rebrand.inicio").
// Mantenha as mesmas chaves em todos os idiomas.

const pt = {
  saudacao: {
    manha: "Bom dia, {{nome}}.",
    tarde: "Boa tarde, {{nome}}.",
    noite: "Boa noite, {{nome}}."
  },
  saudacaoSemNome: {
    manha: "Bom dia.",
    tarde: "Boa tarde.",
    noite: "Boa noite."
  },
  resumo: {
    nenhuma: "Nenhuma conversa espera resposta.",
    uma: "1 conversa espera resposta, há {{tempo}}.",
    varias: "{{count}} conversas esperam resposta. A mais antiga, há {{tempo}}."
  },
  tempoLongo: {
    minuto: "{{count}} minuto",
    minuto_plural: "{{count}} minutos",
    hora: "{{count}} hora",
    hora_plural: "{{count}} horas",
    dia: "{{count}} dia",
    dia_plural: "{{count}} dias"
  },
  tempo: { min: "{{n}} min", hMin: "{{h}} h {{n}} min", h: "{{h}} h" },
  visao: "Visão",
  agora: "Agora",
  desempenho: "Desempenho",
  periodo: "Período",
  periodos: {
    hoje: "Hoje",
    dias7: "7 dias",
    dias30: "30 dias",
    ano: "Este ano"
  },
  teclas: {
    atenderFila: "Atender a fila",
    pessoasEsperando: "{{count}} pessoa esperando",
    pessoasEsperando_plural: "{{count}} pessoas esperando",
    novaConversa: "Nova conversa",
    chamarContato: "Chamar um contato",
    novoContato: "Novo contato",
    cadastrarAlguem: "Cadastrar alguém",
    novaCampanha: "Nova campanha",
    avisarLista: "Avisar uma lista",
    campanhaDesabilitada: "Campanhas não estão habilitadas para esta empresa.",
    campanhaSoAdmin: "Só administradores podem criar campanhas.",
    atalho: "Atalho: tecla {{tecla}}"
  },
  esperando: {
    titulo: "Esperando resposta",
    verTodas: "Ver todas",
    atender: "Atender",
    vazio: "Ninguém esperando resposta agora.",
    semFila: "Sem fila"
  },
  equipe: {
    titulo: "Equipe agora",
    online: "{{on}} de {{total}} online",
    conversas: "{{count}} conversa",
    conversas_plural: "{{count}} conversas",
    vazio: "Nenhuma pessoa na equipe."
  },
  canais: {
    titulo: "Canais",
    gerenciar: "Gerenciar",
    conectado: "Conectado",
    conectando: "Conectando",
    reconectar: "Reconectar",
    vazio: "Nenhum canal cadastrado."
  },
  stats: {
    resolvidas: "Conversas resolvidas",
    contatos: "Novos contatos",
    espera: "Espera média",
    atendimento: "Tempo de atendimento"
  },
  comparar: {
    ref: { hoje: "ontem", periodo: "no período anterior" },
    pctMais: "{{pct}}% a mais que {{ref}}",
    pctMenos: "{{pct}}% a menos que {{ref}}",
    absMais: "{{n}} a mais que {{ref}}",
    absMenos: "{{n}} a menos que {{ref}}",
    igual: { hoje: "Igual a ontem", periodo: "Igual ao período anterior" },
    maisRapido: "{{tempo}} mais rápido",
    maisLento: "{{tempo}} mais lento",
    semBase: {
      hoje: "Sem dados de ontem para comparar",
      periodo: "Sem dados do período anterior para comparar"
    }
  },
  horas: {
    titulo: "Conversas por hora",
    abertas: "Abertas",
    resolvidas: "Resolvidas",
    rotulo: "{{h}}h",
    aria: "Conversas abertas e resolvidas por hora, das {{ini}}h às {{fim}}h",
    semPorHora:
      "Neste período o sistema agrupa as contagens em blocos de várias horas ou por dia. A contagem por hora existe só para Hoje e 7 dias.",
    indisponivel: "Contagem por hora indisponível neste período."
  },
  filas: {
    titulo: "Abertas por fila",
    total: "{{count}} no total",
    vazio: "Nenhuma conversa aberta agora."
  },
  pessoa: {
    titulo: "Por pessoa",
    pessoa: "Pessoa",
    conversas: "Conversas",
    resolvidas: "Resolvidas",
    espera: "Espera média",
    atendimento: "Atendimento",
    avaliacao: "Avaliação",
    semAvaliacao: "Sem avaliações no período",
    vazio: "Nenhum dado no período.",
    carregando: "Carregando…"
  },
  exportar: "Exportar contatos"
};

const pt_PT = {
  ...pt,
  resumo: {
    nenhuma: "Nenhuma conversa aguarda resposta.",
    uma: "1 conversa aguarda resposta, há {{tempo}}.",
    varias:
      "{{count}} conversas aguardam resposta. A mais antiga, há {{tempo}}."
  },
  teclas: {
    ...pt.teclas,
    pessoasEsperando: "{{count}} pessoa à espera",
    pessoasEsperando_plural: "{{count}} pessoas à espera",
    cadastrarAlguem: "Registar alguém",
    campanhaDesabilitada: "As campanhas não estão ativas para esta empresa."
  },
  esperando: {
    ...pt.esperando,
    titulo: "À espera de resposta",
    vazio: "Ninguém à espera de resposta agora."
  },
  canais: {
    ...pt.canais,
    conectado: "Ligado",
    conectando: "A ligar",
    reconectar: "Religar",
    vazio: "Nenhum canal registado."
  },
  pessoa: { ...pt.pessoa, carregando: "A carregar…" }
};

const en = {
  saudacao: {
    manha: "Good morning, {{nome}}.",
    tarde: "Good afternoon, {{nome}}.",
    noite: "Good evening, {{nome}}."
  },
  saudacaoSemNome: {
    manha: "Good morning.",
    tarde: "Good afternoon.",
    noite: "Good evening."
  },
  resumo: {
    nenhuma: "No conversations are waiting for a reply.",
    uma: "1 conversation is waiting for a reply, for {{tempo}}.",
    varias:
      "{{count}} conversations are waiting for a reply. The oldest, for {{tempo}}."
  },
  tempoLongo: {
    minuto: "{{count}} minute",
    minuto_plural: "{{count}} minutes",
    hora: "{{count}} hour",
    hora_plural: "{{count}} hours",
    dia: "{{count}} day",
    dia_plural: "{{count}} days"
  },
  tempo: { min: "{{n}} min", hMin: "{{h}} h {{n}} min", h: "{{h}} h" },
  visao: "View",
  agora: "Now",
  desempenho: "Performance",
  periodo: "Period",
  periodos: {
    hoje: "Today",
    dias7: "7 days",
    dias30: "30 days",
    ano: "This year"
  },
  teclas: {
    atenderFila: "Work the queue",
    pessoasEsperando: "{{count}} person waiting",
    pessoasEsperando_plural: "{{count}} people waiting",
    novaConversa: "New conversation",
    chamarContato: "Reach out to a contact",
    novoContato: "New contact",
    cadastrarAlguem: "Add someone",
    novaCampanha: "New campaign",
    avisarLista: "Message a list",
    campanhaDesabilitada: "Campaigns are not enabled for this company.",
    campanhaSoAdmin: "Only administrators can create campaigns.",
    atalho: "Shortcut: {{tecla}} key"
  },
  esperando: {
    titulo: "Waiting for a reply",
    verTodas: "See all",
    atender: "Answer",
    vazio: "Nobody is waiting for a reply right now.",
    semFila: "No queue"
  },
  equipe: {
    titulo: "Team now",
    online: "{{on}} of {{total}} online",
    conversas: "{{count}} conversation",
    conversas_plural: "{{count}} conversations",
    vazio: "No one on the team."
  },
  canais: {
    titulo: "Channels",
    gerenciar: "Manage",
    conectado: "Connected",
    conectando: "Connecting",
    reconectar: "Reconnect",
    vazio: "No channels yet."
  },
  stats: {
    resolvidas: "Resolved conversations",
    contatos: "New contacts",
    espera: "Average wait",
    atendimento: "Handling time"
  },
  comparar: {
    ref: { hoje: "yesterday", periodo: "the previous period" },
    pctMais: "{{pct}}% more than {{ref}}",
    pctMenos: "{{pct}}% less than {{ref}}",
    absMais: "{{n}} more than {{ref}}",
    absMenos: "{{n}} fewer than {{ref}}",
    igual: {
      hoje: "Same as yesterday",
      periodo: "Same as the previous period"
    },
    maisRapido: "{{tempo}} faster",
    maisLento: "{{tempo}} slower",
    semBase: {
      hoje: "No data from yesterday to compare",
      periodo: "No data from the previous period to compare"
    }
  },
  horas: {
    titulo: "Conversations by hour",
    abertas: "Opened",
    resolvidas: "Resolved",
    rotulo: "{{h}}h",
    aria: "Conversations opened and resolved by hour, from {{ini}}h to {{fim}}h",
    semPorHora:
      "For this period the system groups counts into blocks of several hours or by day. Hourly counts exist only for Today and 7 days.",
    indisponivel: "Hourly count not available for this period."
  },
  filas: {
    titulo: "Open by queue",
    total: "{{count}} in total",
    vazio: "No open conversations right now."
  },
  pessoa: {
    titulo: "By person",
    pessoa: "Person",
    conversas: "Conversations",
    resolvidas: "Resolved",
    espera: "Average wait",
    atendimento: "Handling",
    avaliacao: "Rating",
    semAvaliacao: "No ratings in this period",
    vazio: "No data in this period.",
    carregando: "Loading…"
  },
  exportar: "Export contacts"
};

const es = {
  saudacao: {
    manha: "Buenos días, {{nome}}.",
    tarde: "Buenas tardes, {{nome}}.",
    noite: "Buenas noches, {{nome}}."
  },
  saudacaoSemNome: {
    manha: "Buenos días.",
    tarde: "Buenas tardes.",
    noite: "Buenas noches."
  },
  resumo: {
    nenhuma: "Ninguna conversación espera respuesta.",
    uma: "1 conversación espera respuesta, desde hace {{tempo}}.",
    varias:
      "{{count}} conversaciones esperan respuesta. La más antigua, desde hace {{tempo}}."
  },
  tempoLongo: {
    minuto: "{{count}} minuto",
    minuto_plural: "{{count}} minutos",
    hora: "{{count}} hora",
    hora_plural: "{{count}} horas",
    dia: "{{count}} día",
    dia_plural: "{{count}} días"
  },
  tempo: { min: "{{n}} min", hMin: "{{h}} h {{n}} min", h: "{{h}} h" },
  visao: "Vista",
  agora: "Ahora",
  desempenho: "Rendimiento",
  periodo: "Período",
  periodos: {
    hoje: "Hoy",
    dias7: "7 días",
    dias30: "30 días",
    ano: "Este año"
  },
  teclas: {
    atenderFila: "Atender la cola",
    pessoasEsperando: "{{count}} persona esperando",
    pessoasEsperando_plural: "{{count}} personas esperando",
    novaConversa: "Nueva conversación",
    chamarContato: "Escribir a un contacto",
    novoContato: "Nuevo contacto",
    cadastrarAlguem: "Registrar a alguien",
    novaCampanha: "Nueva campaña",
    avisarLista: "Avisar a una lista",
    campanhaDesabilitada:
      "Las campañas no están habilitadas para esta empresa.",
    campanhaSoAdmin: "Solo los administradores pueden crear campañas.",
    atalho: "Atajo: tecla {{tecla}}"
  },
  esperando: {
    titulo: "Esperando respuesta",
    verTodas: "Ver todas",
    atender: "Atender",
    vazio: "Nadie espera respuesta ahora.",
    semFila: "Sin cola"
  },
  equipe: {
    titulo: "Equipo ahora",
    online: "{{on}} de {{total}} en línea",
    conversas: "{{count}} conversación",
    conversas_plural: "{{count}} conversaciones",
    vazio: "Nadie en el equipo."
  },
  canais: {
    titulo: "Canales",
    gerenciar: "Gestionar",
    conectado: "Conectado",
    conectando: "Conectando",
    reconectar: "Reconectar",
    vazio: "Ningún canal registrado."
  },
  stats: {
    resolvidas: "Conversaciones resueltas",
    contatos: "Nuevos contactos",
    espera: "Espera media",
    atendimento: "Tiempo de atención"
  },
  comparar: {
    ref: { hoje: "ayer", periodo: "en el período anterior" },
    pctMais: "{{pct}}% más que {{ref}}",
    pctMenos: "{{pct}}% menos que {{ref}}",
    absMais: "{{n}} más que {{ref}}",
    absMenos: "{{n}} menos que {{ref}}",
    igual: { hoje: "Igual que ayer", periodo: "Igual que el período anterior" },
    maisRapido: "{{tempo}} más rápido",
    maisLento: "{{tempo}} más lento",
    semBase: {
      hoje: "Sin datos de ayer para comparar",
      periodo: "Sin datos del período anterior para comparar"
    }
  },
  horas: {
    titulo: "Conversaciones por hora",
    abertas: "Abiertas",
    resolvidas: "Resueltas",
    rotulo: "{{h}}h",
    aria: "Conversaciones abiertas y resueltas por hora, de {{ini}}h a {{fim}}h",
    semPorHora:
      "En este período el sistema agrupa los conteos en bloques de varias horas o por día. El conteo por hora solo existe para Hoy y 7 días.",
    indisponivel: "Conteo por hora no disponible en este período."
  },
  filas: {
    titulo: "Abiertas por cola",
    total: "{{count}} en total",
    vazio: "Ninguna conversación abierta ahora."
  },
  pessoa: {
    titulo: "Por persona",
    pessoa: "Persona",
    conversas: "Conversaciones",
    resolvidas: "Resueltas",
    espera: "Espera media",
    atendimento: "Atención",
    avaliacao: "Valoración",
    semAvaliacao: "Sin valoraciones en el período",
    vazio: "Sin datos en el período.",
    carregando: "Cargando…"
  },
  exportar: "Exportar contactos"
};

const fr = {
  saudacao: {
    manha: "Bonjour, {{nome}}.",
    tarde: "Bon après-midi, {{nome}}.",
    noite: "Bonsoir, {{nome}}."
  },
  saudacaoSemNome: {
    manha: "Bonjour.",
    tarde: "Bon après-midi.",
    noite: "Bonsoir."
  },
  resumo: {
    nenhuma: "Aucune conversation n'attend de réponse.",
    uma: "1 conversation attend une réponse, depuis {{tempo}}.",
    varias:
      "{{count}} conversations attendent une réponse. La plus ancienne, depuis {{tempo}}."
  },
  tempoLongo: {
    minuto: "{{count}} minute",
    minuto_plural: "{{count}} minutes",
    hora: "{{count}} heure",
    hora_plural: "{{count}} heures",
    dia: "{{count}} jour",
    dia_plural: "{{count}} jours"
  },
  tempo: { min: "{{n}} min", hMin: "{{h}} h {{n}} min", h: "{{h}} h" },
  visao: "Vue",
  agora: "Maintenant",
  desempenho: "Performance",
  periodo: "Période",
  periodos: {
    hoje: "Aujourd'hui",
    dias7: "7 jours",
    dias30: "30 jours",
    ano: "Cette année"
  },
  teclas: {
    atenderFila: "Traiter la file",
    pessoasEsperando: "{{count}} personne en attente",
    pessoasEsperando_plural: "{{count}} personnes en attente",
    novaConversa: "Nouvelle conversation",
    chamarContato: "Contacter quelqu'un",
    novoContato: "Nouveau contact",
    cadastrarAlguem: "Enregistrer quelqu'un",
    novaCampanha: "Nouvelle campagne",
    avisarLista: "Prévenir une liste",
    campanhaDesabilitada:
      "Les campagnes ne sont pas activées pour cette entreprise.",
    campanhaSoAdmin: "Seuls les administrateurs peuvent créer des campagnes.",
    atalho: "Raccourci : touche {{tecla}}"
  },
  esperando: {
    titulo: "En attente de réponse",
    verTodas: "Tout voir",
    atender: "Répondre",
    vazio: "Personne n'attend de réponse pour le moment.",
    semFila: "Sans file"
  },
  equipe: {
    titulo: "Équipe maintenant",
    online: "{{on}} sur {{total}} en ligne",
    conversas: "{{count}} conversation",
    conversas_plural: "{{count}} conversations",
    vazio: "Personne dans l'équipe."
  },
  canais: {
    titulo: "Canaux",
    gerenciar: "Gérer",
    conectado: "Connecté",
    conectando: "Connexion",
    reconectar: "Reconnecter",
    vazio: "Aucun canal enregistré."
  },
  stats: {
    resolvidas: "Conversations résolues",
    contatos: "Nouveaux contacts",
    espera: "Attente moyenne",
    atendimento: "Temps de traitement"
  },
  comparar: {
    ref: { hoje: "hier", periodo: "la période précédente" },
    pctMais: "{{pct}} % de plus qu'{{ref}}",
    pctMenos: "{{pct}} % de moins qu'{{ref}}",
    absMais: "{{n}} de plus qu'{{ref}}",
    absMenos: "{{n}} de moins qu'{{ref}}",
    igual: { hoje: "Comme hier", periodo: "Comme la période précédente" },
    maisRapido: "{{tempo}} plus rapide",
    maisLento: "{{tempo}} plus lent",
    semBase: {
      hoje: "Pas de données d'hier pour comparer",
      periodo: "Pas de données de la période précédente pour comparer"
    }
  },
  horas: {
    titulo: "Conversations par heure",
    abertas: "Ouvertes",
    resolvidas: "Résolues",
    rotulo: "{{h}}h",
    aria: "Conversations ouvertes et résolues par heure, de {{ini}}h à {{fim}}h",
    semPorHora:
      "Sur cette période, le système regroupe les comptages par blocs de plusieurs heures ou par jour. Le comptage horaire n'existe que pour Aujourd'hui et 7 jours.",
    indisponivel: "Comptage horaire indisponible pour cette période."
  },
  filas: {
    titulo: "Ouvertes par file",
    total: "{{count}} au total",
    vazio: "Aucune conversation ouverte pour le moment."
  },
  pessoa: {
    titulo: "Par personne",
    pessoa: "Personne",
    conversas: "Conversations",
    resolvidas: "Résolues",
    espera: "Attente moyenne",
    atendimento: "Traitement",
    avaliacao: "Note",
    semAvaliacao: "Aucune note sur la période",
    vazio: "Aucune donnée sur la période.",
    carregando: "Chargement…"
  },
  exportar: "Exporter les contacts"
};

const de = {
  saudacao: {
    manha: "Guten Morgen, {{nome}}.",
    tarde: "Guten Tag, {{nome}}.",
    noite: "Guten Abend, {{nome}}."
  },
  saudacaoSemNome: {
    manha: "Guten Morgen.",
    tarde: "Guten Tag.",
    noite: "Guten Abend."
  },
  resumo: {
    nenhuma: "Keine Unterhaltung wartet auf Antwort.",
    uma: "1 Unterhaltung wartet auf Antwort, seit {{tempo}}.",
    varias:
      "{{count}} Unterhaltungen warten auf Antwort. Die älteste seit {{tempo}}."
  },
  tempoLongo: {
    minuto: "{{count}} Minute",
    minuto_plural: "{{count}} Minuten",
    hora: "{{count}} Stunde",
    hora_plural: "{{count}} Stunden",
    dia: "{{count}} Tag",
    dia_plural: "{{count}} Tagen"
  },
  tempo: { min: "{{n}} Min.", hMin: "{{h}} Std. {{n}} Min.", h: "{{h}} Std." },
  visao: "Ansicht",
  agora: "Jetzt",
  desempenho: "Leistung",
  periodo: "Zeitraum",
  periodos: {
    hoje: "Heute",
    dias7: "7 Tage",
    dias30: "30 Tage",
    ano: "Dieses Jahr"
  },
  teclas: {
    atenderFila: "Warteschlange bearbeiten",
    pessoasEsperando: "{{count}} Person wartet",
    pessoasEsperando_plural: "{{count}} Personen warten",
    novaConversa: "Neue Unterhaltung",
    chamarContato: "Einen Kontakt anschreiben",
    novoContato: "Neuer Kontakt",
    cadastrarAlguem: "Jemanden erfassen",
    novaCampanha: "Neue Kampagne",
    avisarLista: "Eine Liste benachrichtigen",
    campanhaDesabilitada:
      "Kampagnen sind für dieses Unternehmen nicht aktiviert.",
    campanhaSoAdmin: "Nur Administratoren können Kampagnen erstellen.",
    atalho: "Tastenkürzel: {{tecla}}"
  },
  esperando: {
    titulo: "Wartet auf Antwort",
    verTodas: "Alle ansehen",
    atender: "Annehmen",
    vazio: "Gerade wartet niemand auf Antwort.",
    semFila: "Ohne Warteschlange"
  },
  equipe: {
    titulo: "Team jetzt",
    online: "{{on}} von {{total}} online",
    conversas: "{{count}} Unterhaltung",
    conversas_plural: "{{count}} Unterhaltungen",
    vazio: "Niemand im Team."
  },
  canais: {
    titulo: "Kanäle",
    gerenciar: "Verwalten",
    conectado: "Verbunden",
    conectando: "Verbindet",
    reconectar: "Neu verbinden",
    vazio: "Keine Kanäle eingerichtet."
  },
  stats: {
    resolvidas: "Gelöste Unterhaltungen",
    contatos: "Neue Kontakte",
    espera: "Ø Wartezeit",
    atendimento: "Bearbeitungszeit"
  },
  comparar: {
    ref: { hoje: "gestern", periodo: "im vorherigen Zeitraum" },
    pctMais: "{{pct}} % mehr als {{ref}}",
    pctMenos: "{{pct}} % weniger als {{ref}}",
    absMais: "{{n}} mehr als {{ref}}",
    absMenos: "{{n}} weniger als {{ref}}",
    igual: { hoje: "Wie gestern", periodo: "Wie im vorherigen Zeitraum" },
    maisRapido: "{{tempo}} schneller",
    maisLento: "{{tempo}} langsamer",
    semBase: {
      hoje: "Keine Daten von gestern zum Vergleich",
      periodo: "Keine Daten aus dem vorherigen Zeitraum zum Vergleich"
    }
  },
  horas: {
    titulo: "Unterhaltungen pro Stunde",
    abertas: "Eröffnet",
    resolvidas: "Gelöst",
    rotulo: "{{h}} Uhr",
    aria: "Eröffnete und gelöste Unterhaltungen pro Stunde, von {{ini}} bis {{fim}} Uhr",
    semPorHora:
      "In diesem Zeitraum fasst das System die Zählungen in Blöcken von mehreren Stunden oder pro Tag zusammen. Stündliche Zählungen gibt es nur für Heute und 7 Tage.",
    indisponivel: "Stündliche Zählung in diesem Zeitraum nicht verfügbar."
  },
  filas: {
    titulo: "Offen nach Warteschlange",
    total: "{{count}} insgesamt",
    vazio: "Gerade keine offenen Unterhaltungen."
  },
  pessoa: {
    titulo: "Nach Person",
    pessoa: "Person",
    conversas: "Unterhaltungen",
    resolvidas: "Gelöst",
    espera: "Ø Wartezeit",
    atendimento: "Bearbeitung",
    avaliacao: "Bewertung",
    semAvaliacao: "Keine Bewertungen im Zeitraum",
    vazio: "Keine Daten im Zeitraum.",
    carregando: "Wird geladen…"
  },
  exportar: "Kontakte exportieren"
};

const it = {
  saudacao: {
    manha: "Buongiorno, {{nome}}.",
    tarde: "Buon pomeriggio, {{nome}}.",
    noite: "Buonasera, {{nome}}."
  },
  saudacaoSemNome: {
    manha: "Buongiorno.",
    tarde: "Buon pomeriggio.",
    noite: "Buonasera."
  },
  resumo: {
    nenhuma: "Nessuna conversazione attende risposta.",
    uma: "1 conversazione attende risposta, da {{tempo}}.",
    varias:
      "{{count}} conversazioni attendono risposta. La più vecchia, da {{tempo}}."
  },
  tempoLongo: {
    minuto: "{{count}} minuto",
    minuto_plural: "{{count}} minuti",
    hora: "{{count}} ora",
    hora_plural: "{{count}} ore",
    dia: "{{count}} giorno",
    dia_plural: "{{count}} giorni"
  },
  tempo: { min: "{{n}} min", hMin: "{{h}} h {{n}} min", h: "{{h}} h" },
  visao: "Vista",
  agora: "Adesso",
  desempenho: "Rendimento",
  periodo: "Periodo",
  periodos: {
    hoje: "Oggi",
    dias7: "7 giorni",
    dias30: "30 giorni",
    ano: "Quest'anno"
  },
  teclas: {
    atenderFila: "Gestire la coda",
    pessoasEsperando: "{{count}} persona in attesa",
    pessoasEsperando_plural: "{{count}} persone in attesa",
    novaConversa: "Nuova conversazione",
    chamarContato: "Scrivere a un contatto",
    novoContato: "Nuovo contatto",
    cadastrarAlguem: "Registrare qualcuno",
    novaCampanha: "Nuova campagna",
    avisarLista: "Avvisare una lista",
    campanhaDesabilitada: "Le campagne non sono abilitate per questa azienda.",
    campanhaSoAdmin: "Solo gli amministratori possono creare campagne.",
    atalho: "Scorciatoia: tasto {{tecla}}"
  },
  esperando: {
    titulo: "In attesa di risposta",
    verTodas: "Vedi tutte",
    atender: "Rispondi",
    vazio: "Nessuno è in attesa di risposta ora.",
    semFila: "Senza coda"
  },
  equipe: {
    titulo: "Squadra adesso",
    online: "{{on}} di {{total}} online",
    conversas: "{{count}} conversazione",
    conversas_plural: "{{count}} conversazioni",
    vazio: "Nessuno nella squadra."
  },
  canais: {
    titulo: "Canali",
    gerenciar: "Gestisci",
    conectado: "Connesso",
    conectando: "Connessione",
    reconectar: "Riconnetti",
    vazio: "Nessun canale registrato."
  },
  stats: {
    resolvidas: "Conversazioni risolte",
    contatos: "Nuovi contatti",
    espera: "Attesa media",
    atendimento: "Tempo di gestione"
  },
  comparar: {
    ref: { hoje: "ieri", periodo: "nel periodo precedente" },
    pctMais: "{{pct}}% in più di {{ref}}",
    pctMenos: "{{pct}}% in meno di {{ref}}",
    absMais: "{{n}} in più di {{ref}}",
    absMenos: "{{n}} in meno di {{ref}}",
    igual: { hoje: "Come ieri", periodo: "Come il periodo precedente" },
    maisRapido: "{{tempo}} più veloce",
    maisLento: "{{tempo}} più lento",
    semBase: {
      hoje: "Nessun dato di ieri da confrontare",
      periodo: "Nessun dato del periodo precedente da confrontare"
    }
  },
  horas: {
    titulo: "Conversazioni per ora",
    abertas: "Aperte",
    resolvidas: "Risolte",
    rotulo: "{{h}}",
    aria: "Conversazioni aperte e risolte per ora, dalle {{ini}} alle {{fim}}",
    semPorHora:
      "In questo periodo il sistema raggruppa i conteggi in blocchi di più ore o per giorno. Il conteggio orario esiste solo per Oggi e 7 giorni.",
    indisponivel: "Conteggio orario non disponibile in questo periodo."
  },
  filas: {
    titulo: "Aperte per coda",
    total: "{{count}} in totale",
    vazio: "Nessuna conversazione aperta ora."
  },
  pessoa: {
    titulo: "Per persona",
    pessoa: "Persona",
    conversas: "Conversazioni",
    resolvidas: "Risolte",
    espera: "Attesa media",
    atendimento: "Gestione",
    avaliacao: "Valutazione",
    semAvaliacao: "Nessuna valutazione nel periodo",
    vazio: "Nessun dato nel periodo.",
    carregando: "Caricamento…"
  },
  exportar: "Esporta contatti"
};

const id = {
  saudacao: {
    manha: "Selamat pagi, {{nome}}.",
    tarde: "Selamat siang, {{nome}}.",
    noite: "Selamat malam, {{nome}}."
  },
  saudacaoSemNome: {
    manha: "Selamat pagi.",
    tarde: "Selamat siang.",
    noite: "Selamat malam."
  },
  resumo: {
    nenhuma: "Tidak ada percakapan yang menunggu balasan.",
    uma: "1 percakapan menunggu balasan, sejak {{tempo}} lalu.",
    varias:
      "{{count}} percakapan menunggu balasan. Yang terlama, sejak {{tempo}} lalu."
  },
  tempoLongo: {
    minuto: "{{count}} menit",
    minuto_plural: "{{count}} menit",
    hora: "{{count}} jam",
    hora_plural: "{{count}} jam",
    dia: "{{count}} hari",
    dia_plural: "{{count}} hari"
  },
  tempo: { min: "{{n}} mnt", hMin: "{{h}} j {{n}} mnt", h: "{{h}} j" },
  visao: "Tampilan",
  agora: "Sekarang",
  desempenho: "Kinerja",
  periodo: "Periode",
  periodos: {
    hoje: "Hari ini",
    dias7: "7 hari",
    dias30: "30 hari",
    ano: "Tahun ini"
  },
  teclas: {
    atenderFila: "Layani antrean",
    pessoasEsperando: "{{count}} orang menunggu",
    pessoasEsperando_plural: "{{count}} orang menunggu",
    novaConversa: "Percakapan baru",
    chamarContato: "Hubungi kontak",
    novoContato: "Kontak baru",
    cadastrarAlguem: "Daftarkan seseorang",
    novaCampanha: "Kampanye baru",
    avisarLista: "Kabari sebuah daftar",
    campanhaDesabilitada: "Kampanye tidak diaktifkan untuk perusahaan ini.",
    campanhaSoAdmin: "Hanya administrator yang dapat membuat kampanye.",
    atalho: "Pintasan: tombol {{tecla}}"
  },
  esperando: {
    titulo: "Menunggu balasan",
    verTodas: "Lihat semua",
    atender: "Layani",
    vazio: "Tidak ada yang menunggu balasan saat ini.",
    semFila: "Tanpa antrean"
  },
  equipe: {
    titulo: "Tim saat ini",
    online: "{{on}} dari {{total}} daring",
    conversas: "{{count}} percakapan",
    conversas_plural: "{{count}} percakapan",
    vazio: "Belum ada anggota tim."
  },
  canais: {
    titulo: "Kanal",
    gerenciar: "Kelola",
    conectado: "Terhubung",
    conectando: "Menghubungkan",
    reconectar: "Hubungkan ulang",
    vazio: "Belum ada kanal."
  },
  stats: {
    resolvidas: "Percakapan selesai",
    contatos: "Kontak baru",
    espera: "Rata-rata tunggu",
    atendimento: "Waktu layanan"
  },
  comparar: {
    ref: { hoje: "kemarin", periodo: "periode sebelumnya" },
    pctMais: "{{pct}}% lebih banyak dari {{ref}}",
    pctMenos: "{{pct}}% lebih sedikit dari {{ref}}",
    absMais: "{{n}} lebih banyak dari {{ref}}",
    absMenos: "{{n}} lebih sedikit dari {{ref}}",
    igual: {
      hoje: "Sama dengan kemarin",
      periodo: "Sama dengan periode sebelumnya"
    },
    maisRapido: "{{tempo}} lebih cepat",
    maisLento: "{{tempo}} lebih lambat",
    semBase: {
      hoje: "Tidak ada data kemarin untuk dibandingkan",
      periodo: "Tidak ada data periode sebelumnya untuk dibandingkan"
    }
  },
  horas: {
    titulo: "Percakapan per jam",
    abertas: "Dibuka",
    resolvidas: "Selesai",
    rotulo: "{{h}}.00",
    aria: "Percakapan dibuka dan selesai per jam, pukul {{ini}}.00 sampai {{fim}}.00",
    semPorHora:
      "Untuk periode ini sistem mengelompokkan hitungan per beberapa jam atau per hari. Hitungan per jam hanya ada untuk Hari ini dan 7 hari.",
    indisponivel: "Hitungan per jam tidak tersedia untuk periode ini."
  },
  filas: {
    titulo: "Terbuka per antrean",
    total: "{{count}} total",
    vazio: "Tidak ada percakapan terbuka saat ini."
  },
  pessoa: {
    titulo: "Per orang",
    pessoa: "Orang",
    conversas: "Percakapan",
    resolvidas: "Selesai",
    espera: "Rata-rata tunggu",
    atendimento: "Layanan",
    avaliacao: "Penilaian",
    semAvaliacao: "Tidak ada penilaian di periode ini",
    vazio: "Tidak ada data di periode ini.",
    carregando: "Memuat…"
  },
  exportar: "Ekspor kontak"
};

export const rebrandInicioMessages = Object.fromEntries(
  Object.entries({ pt, pt_PT, en, es, fr, de, it, id }).map(
    ([language, values]) => [language, { rebrand: { inicio: values } }]
  )
);
