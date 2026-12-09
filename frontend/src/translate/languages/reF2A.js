// Overlay merged by ./index.js. Textos da lista de conversas do rebrand #314
// (F2, namespace "reF2A"). Mantenha as mesmas chaves em todos os idiomas.

const pt = {
  titulo: "Conversas",
  listaAria: "Lista de conversas",
  conversaAria: "Conversa",
  filtrar: "Filtrar por fila, etiqueta ou pessoa",
  novaConversa: "Nova conversa",
  buscar: "Buscar nome, telefone ou protocolo",
  buscarAria: "Buscar conversas",
  situacao: "Situação",
  segs: { minhas: "Minhas", fila: "Na fila", resolvidas: "Resolvidas" },
  contadorIndisponivel:
    "A contagem de conversas resolvidas ainda não está disponível.",
  vazio: "Nada por aqui. Tudo em dia.",
  carregando: "Carregando conversas",
  esperaHa: "espera há {{tempo}}",
  tempo: { min: "{{n}} min", h: "{{n}} h", d: "{{n}} d" },
  filtro: {
    todasFilas: "Todas as filas",
    soFila: "Só a fila {{fila}}",
    variasFilas: "Escolher várias filas",
    todosAtendentes: "Conversas de todos os atendentes",
    maisFiltros: "Etiqueta, pessoa ou contato",
    grupos: "Grupos",
    gruposSemSuporte: "Grupos não estão disponíveis na conexão oficial.",
    stories: "Stories",
    storiesSemSuporte: "Stories não estão disponíveis na conexão oficial."
  },
  acoes: "Ações da conversa"
};

const pt_PT = {
  ...pt,
  segs: { minhas: "Minhas", fila: "Na fila", resolvidas: "Resolvidas" },
  contadorIndisponivel:
    "A contagem de conversas resolvidas ainda não está disponível.",
  esperaHa: "à espera há {{tempo}}",
  filtro: {
    todasFilas: "Todas as filas",
    soFila: "Só a fila {{fila}}",
    variasFilas: "Escolher várias filas",
    todosAtendentes: "Conversas de todos os operadores",
    maisFiltros: "Etiqueta, pessoa ou contacto",
    grupos: "Grupos",
    gruposSemSuporte: "Os grupos não estão disponíveis na ligação oficial.",
    stories: "Stories",
    storiesSemSuporte: "Os stories não estão disponíveis na ligação oficial."
  }
};

const en = {
  titulo: "Conversations",
  listaAria: "Conversation list",
  conversaAria: "Conversation",
  filtrar: "Filter by queue, tag or person",
  novaConversa: "New conversation",
  buscar: "Search name, phone or protocol",
  buscarAria: "Search conversations",
  situacao: "Status",
  segs: { minhas: "Mine", fila: "Queued", resolvidas: "Resolved" },
  contadorIndisponivel:
    "The resolved conversations count is not available yet.",
  vazio: "Nothing here. All caught up.",
  carregando: "Loading conversations",
  esperaHa: "waiting {{tempo}}",
  tempo: { min: "{{n}} min", h: "{{n}} h", d: "{{n}} d" },
  filtro: {
    todasFilas: "All queues",
    soFila: "Only the {{fila}} queue",
    variasFilas: "Pick several queues",
    todosAtendentes: "Conversations from all agents",
    maisFiltros: "Tag, person or contact",
    grupos: "Groups",
    gruposSemSuporte: "Groups are not available on the official connection.",
    stories: "Stories",
    storiesSemSuporte: "Stories are not available on the official connection."
  },
  acoes: "Conversation actions"
};

const es = {
  titulo: "Conversaciones",
  listaAria: "Lista de conversaciones",
  conversaAria: "Conversación",
  filtrar: "Filtrar por cola, etiqueta o persona",
  novaConversa: "Nueva conversación",
  buscar: "Buscar nombre, teléfono o protocolo",
  buscarAria: "Buscar conversaciones",
  situacao: "Estado",
  segs: { minhas: "Mías", fila: "En cola", resolvidas: "Resueltas" },
  contadorIndisponivel:
    "El conteo de conversaciones resueltas aún no está disponible.",
  vazio: "Nada por aquí. Todo al día.",
  carregando: "Cargando conversaciones",
  esperaHa: "espera hace {{tempo}}",
  tempo: { min: "{{n}} min", h: "{{n}} h", d: "{{n}} d" },
  filtro: {
    todasFilas: "Todas las colas",
    soFila: "Solo la cola {{fila}}",
    variasFilas: "Elegir varias colas",
    todosAtendentes: "Conversaciones de todos los agentes",
    maisFiltros: "Etiqueta, persona o contacto",
    grupos: "Grupos",
    gruposSemSuporte: "Los grupos no están disponibles en la conexión oficial.",
    stories: "Historias",
    storiesSemSuporte:
      "Las historias no están disponibles en la conexión oficial."
  },
  acoes: "Acciones de la conversación"
};

const fr = {
  titulo: "Conversations",
  listaAria: "Liste des conversations",
  conversaAria: "Conversation",
  filtrar: "Filtrer par file, étiquette ou personne",
  novaConversa: "Nouvelle conversation",
  buscar: "Rechercher nom, téléphone ou protocole",
  buscarAria: "Rechercher des conversations",
  situacao: "Statut",
  segs: { minhas: "Les miennes", fila: "En file", resolvidas: "Résolues" },
  contadorIndisponivel:
    "Le nombre de conversations résolues n'est pas encore disponible.",
  vazio: "Rien ici. Tout est à jour.",
  carregando: "Chargement des conversations",
  esperaHa: "attend depuis {{tempo}}",
  tempo: { min: "{{n}} min", h: "{{n}} h", d: "{{n}} j" },
  filtro: {
    todasFilas: "Toutes les files",
    soFila: "Seulement la file {{fila}}",
    variasFilas: "Choisir plusieurs files",
    todosAtendentes: "Conversations de tous les agents",
    maisFiltros: "Étiquette, personne ou contact",
    grupos: "Groupes",
    gruposSemSuporte:
      "Les groupes ne sont pas disponibles sur la connexion officielle.",
    stories: "Stories",
    storiesSemSuporte:
      "Les stories ne sont pas disponibles sur la connexion officielle."
  },
  acoes: "Actions de la conversation"
};

const de = {
  titulo: "Unterhaltungen",
  listaAria: "Liste der Unterhaltungen",
  conversaAria: "Unterhaltung",
  filtrar: "Nach Warteschlange, Tag oder Person filtern",
  novaConversa: "Neue Unterhaltung",
  buscar: "Name, Telefon oder Protokoll suchen",
  buscarAria: "Unterhaltungen suchen",
  situacao: "Status",
  segs: { minhas: "Meine", fila: "Wartend", resolvidas: "Erledigt" },
  contadorIndisponivel:
    "Die Anzahl erledigter Unterhaltungen ist noch nicht verfügbar.",
  vazio: "Hier ist nichts. Alles erledigt.",
  carregando: "Unterhaltungen werden geladen",
  esperaHa: "wartet seit {{tempo}}",
  tempo: { min: "{{n}} Min.", h: "{{n}} Std.", d: "{{n}} T." },
  filtro: {
    todasFilas: "Alle Warteschlangen",
    soFila: "Nur Warteschlange {{fila}}",
    variasFilas: "Mehrere Warteschlangen wählen",
    todosAtendentes: "Unterhaltungen aller Mitarbeitenden",
    maisFiltros: "Tag, Person oder Kontakt",
    grupos: "Gruppen",
    gruposSemSuporte:
      "Gruppen sind über die offizielle Verbindung nicht verfügbar.",
    stories: "Storys",
    storiesSemSuporte:
      "Storys sind über die offizielle Verbindung nicht verfügbar."
  },
  acoes: "Aktionen der Unterhaltung"
};

const it = {
  titulo: "Conversazioni",
  listaAria: "Elenco delle conversazioni",
  conversaAria: "Conversazione",
  filtrar: "Filtra per coda, etichetta o persona",
  novaConversa: "Nuova conversazione",
  buscar: "Cerca nome, telefono o protocollo",
  buscarAria: "Cerca conversazioni",
  situacao: "Stato",
  segs: { minhas: "Mie", fila: "In coda", resolvidas: "Risolte" },
  contadorIndisponivel:
    "Il conteggio delle conversazioni risolte non è ancora disponibile.",
  vazio: "Niente qui. Tutto in ordine.",
  carregando: "Caricamento delle conversazioni",
  esperaHa: "in attesa da {{tempo}}",
  tempo: { min: "{{n}} min", h: "{{n}} h", d: "{{n}} g" },
  filtro: {
    todasFilas: "Tutte le code",
    soFila: "Solo la coda {{fila}}",
    variasFilas: "Scegli più code",
    todosAtendentes: "Conversazioni di tutti gli operatori",
    maisFiltros: "Etichetta, persona o contatto",
    grupos: "Gruppi",
    gruposSemSuporte:
      "I gruppi non sono disponibili sulla connessione ufficiale.",
    stories: "Storie",
    storiesSemSuporte:
      "Le storie non sono disponibili sulla connessione ufficiale."
  },
  acoes: "Azioni della conversazione"
};

const id = {
  titulo: "Percakapan",
  listaAria: "Daftar percakapan",
  conversaAria: "Percakapan",
  filtrar: "Saring menurut antrean, label, atau orang",
  novaConversa: "Percakapan baru",
  buscar: "Cari nama, telepon, atau protokol",
  buscarAria: "Cari percakapan",
  situacao: "Status",
  segs: { minhas: "Milik saya", fila: "Antrean", resolvidas: "Selesai" },
  contadorIndisponivel: "Jumlah percakapan selesai belum tersedia.",
  vazio: "Tidak ada apa-apa. Semua beres.",
  carregando: "Memuat percakapan",
  esperaHa: "menunggu {{tempo}}",
  tempo: { min: "{{n}} mnt", h: "{{n}} j", d: "{{n}} h" },
  filtro: {
    todasFilas: "Semua antrean",
    soFila: "Hanya antrean {{fila}}",
    variasFilas: "Pilih beberapa antrean",
    todosAtendentes: "Percakapan semua agen",
    maisFiltros: "Label, orang, atau kontak",
    grupos: "Grup",
    gruposSemSuporte: "Grup tidak tersedia pada koneksi resmi.",
    stories: "Status",
    storiesSemSuporte: "Status tidak tersedia pada koneksi resmi."
  },
  acoes: "Tindakan percakapan"
};

export const reF2AMessages = Object.fromEntries(
  Object.entries({ pt, pt_PT, en, es, fr, de, it, id }).map(
    ([language, values]) => [language, { reF2A: values }]
  )
);
