// Overlay merged by ./index.js. Textos da tela Contatos (namespace "rebrand.contatos").
// Mantenha as mesmas chaves em todos os idiomas.

const pt = {
  titulo: "Contatos",
  lead: {
    frase: "{{pessoas}} e {{grupos}} falam com a sua empresa.",
    pessoas: "{{n}} pessoa",
    pessoas_plural: "{{n}} pessoas",
    grupos: "{{n}} grupo",
    grupos_plural: "{{n}} grupos"
  },
  importar: "Importar",
  novoContato: "Novo contato",
  busca: {
    placeholder: "Buscar por nome, telefone ou e-mail",
    rotulo: "Buscar contatos"
  },
  tipo: { rotulo: "Tipo", pessoas: "Pessoas", grupos: "Grupos" },
  etiqueta: "Etiqueta",
  filtros: "Filtros",
  tabela: {
    selecionarTodos: "Selecionar todos",
    selecionarContato: "Selecionar {{nome}}",
    nome: "Nome",
    email: "E-mail",
    etiquetas: "Etiquetas",
    ultima: "Última conversa",
    ultimaSemApi:
      "Ainda indisponível: a lista de contatos não traz a data da última conversa.",
    abrirConversa: "Abrir conversa",
    maisAcoes: "Mais ações",
    grupoSemConversa: "Grupos não abrem conversa por aqui."
  },
  menu: {
    editar: "Editar contato",
    abrirConversa: "Abrir conversa",
    porNaLista: "Pôr numa lista",
    tirarCampanhas: "Tirar das campanhas",
    excluir: "Excluir contato"
  },
  vazio: {
    busca: "Nenhum contato com esse nome.",
    geral: "Nenhum contato ainda.",
    criar: "Criar contato"
  },
  carregando: "Carregando…",
  rodape: {
    pessoas: "Mostrando {{n}} de {{total}} pessoa",
    pessoas_plural: "Mostrando {{n}} de {{total}} pessoas",
    grupos: "Mostrando {{n}} de {{total}} grupo",
    grupos_plural: "Mostrando {{n}} de {{total}} grupos"
  },
  anterior: "Anterior",
  proxima: "Próxima",
  selecao: {
    texto: "{{n}} selecionado",
    texto_plural: "{{n}} selecionados",
    etiquetar: "Etiquetar",
    porNaLista: "Pôr numa lista",
    enviarCampanha: "Enviar campanha",
    exportar: "Exportar",
    limpar: "Limpar seleção"
  },
  motivos: {
    gruposOficial: "A API oficial da Meta não tem grupos.",
    etiquetaSemApi:
      "Ainda indisponível: a busca de contatos não filtra por etiqueta.",
    filtrosSemApi: "Ainda indisponível: a busca de contatos não tem filtros.",
    etiquetasNoTicket:
      "As etiquetas estão configuradas para atendimentos. Ative etiquetas em contatos nas configurações.",
    semEtiquetas: "Nenhuma etiqueta criada ainda.",
    listasSoAdmin: "Só administradores gerenciam listas.",
    campanhaSemApi:
      "Ainda indisponível: campanhas são enviadas para listas, não para contatos selecionados.",
    tirarCampanhasSemApi:
      "Ainda indisponível: não há opção de tirar um contato das campanhas.",
    importarWhatsappOficial:
      "A API oficial não dá acesso à agenda do aparelho. Precisa de uma conexão não oficial.",
    atualizarSemApi:
      "Ainda indisponível: a importação cria contatos novos e não atualiza os que já existem.",
    etiquetarImportSemApi:
      "Ainda indisponível: a importação não aplica etiquetas."
  },
  janela: { cancelar: "Cancelar", fechar: "Fechar" },
  importarJanela: {
    titulo: "Importar planilha",
    lead: "CSV com nome e número com DDD. E-mail é opcional.",
    solta: "Clique para escolher a planilha",
    soltaDica: "Ou arraste o arquivo para cá.",
    pronto: "{{nome}} pronta para importar",
    atualizar: "Atualizar quem já existe",
    atualizarDica: "Contatos com o mesmo número recebem os dados novos.",
    etiquetar: "Etiquetar os importados",
    semEtiqueta: "Sem etiqueta",
    doWhatsapp: "Importar do WhatsApp",
    exportar: "Exportar CSV",
    ok: "Importar"
  },
  listaJanela: {
    titulo: "Pôr numa lista",
    lead: "Os contatos selecionados entram na lista escolhida.",
    rotulo: "Lista",
    semListas: "Nenhuma lista criada ainda.",
    ok: "Adicionar à lista"
  },
  excluirJanela: {
    titulo: "Excluir {{nome}}?",
    nota: "Não dá para desfazer. Se a pessoa chamar de novo, entra como contato novo.",
    ok: "Excluir contato"
  },
  toasts: {
    etiquetados: "Etiqueta {{nome}} aplicada aos selecionados.",
    adicionadosLista: "Adicionado à lista."
  }
};

const pt_PT = {
  ...pt,
  lead: {
    ...pt.lead,
    frase: "{{pessoas}} e {{grupos}} falam com a sua empresa."
  },
  novoContato: "Novo contacto",
  busca: {
    placeholder: "Pesquisar por nome, telefone ou e-mail",
    rotulo: "Pesquisar contactos"
  },
  tabela: {
    ...pt.tabela,
    ultimaSemApi:
      "Ainda indisponível: a lista de contactos não traz a data da última conversa.",
    grupoSemConversa: "Os grupos não abrem conversa por aqui."
  },
  menu: {
    ...pt.menu,
    editar: "Editar contacto",
    porNaLista: "Pôr numa lista",
    excluir: "Eliminar contacto"
  },
  vazio: {
    busca: "Nenhum contacto com esse nome.",
    geral: "Ainda não há contactos.",
    criar: "Criar contacto"
  },
  carregando: "A carregar…",
  rodape: {
    pessoas: "A mostrar {{n}} de {{total}} pessoa",
    pessoas_plural: "A mostrar {{n}} de {{total}} pessoas",
    grupos: "A mostrar {{n}} de {{total}} grupo",
    grupos_plural: "A mostrar {{n}} de {{total}} grupos"
  },
  selecao: { ...pt.selecao, limpar: "Limpar seleção" },
  motivos: {
    gruposOficial: "A API oficial da Meta não tem grupos.",
    etiquetaSemApi:
      "Ainda indisponível: a pesquisa de contactos não filtra por etiqueta.",
    filtrosSemApi:
      "Ainda indisponível: a pesquisa de contactos não tem filtros.",
    etiquetasNoTicket:
      "As etiquetas estão configuradas para atendimentos. Ative as etiquetas em contactos nas definições.",
    semEtiquetas: "Ainda não há etiquetas criadas.",
    listasSoAdmin: "Só os administradores gerem listas.",
    campanhaSemApi:
      "Ainda indisponível: as campanhas são enviadas para listas, não para contactos selecionados.",
    tirarCampanhasSemApi:
      "Ainda indisponível: não há opção para retirar um contacto das campanhas.",
    importarWhatsappOficial:
      "A API oficial não dá acesso à agenda do telemóvel. É precisa uma ligação não oficial.",
    atualizarSemApi:
      "Ainda indisponível: a importação cria contactos novos e não atualiza os existentes.",
    etiquetarImportSemApi:
      "Ainda indisponível: a importação não aplica etiquetas."
  },
  importarJanela: {
    ...pt.importarJanela,
    lead: "CSV com nome e número com indicativo. O e-mail é opcional.",
    soltaDica: "Ou arraste o ficheiro para aqui.",
    atualizarDica: "Os contactos com o mesmo número recebem os dados novos."
  },
  listaJanela: {
    ...pt.listaJanela,
    lead: "Os contactos selecionados entram na lista escolhida.",
    semListas: "Ainda não há listas criadas."
  },
  excluirJanela: {
    titulo: "Eliminar {{nome}}?",
    nota: "Não é possível desfazer. Se a pessoa voltar a escrever, entra como contacto novo.",
    ok: "Eliminar contacto"
  }
};

const en = {
  titulo: "Contacts",
  lead: {
    frase: "{{pessoas}} and {{grupos}} talk to your business.",
    pessoas: "{{n}} person",
    pessoas_plural: "{{n}} people",
    grupos: "{{n}} group",
    grupos_plural: "{{n}} groups"
  },
  importar: "Import",
  novoContato: "New contact",
  busca: {
    placeholder: "Search by name, phone or email",
    rotulo: "Search contacts"
  },
  tipo: { rotulo: "Type", pessoas: "People", grupos: "Groups" },
  etiqueta: "Tag",
  filtros: "Filters",
  tabela: {
    selecionarTodos: "Select all",
    selecionarContato: "Select {{nome}}",
    nome: "Name",
    email: "Email",
    etiquetas: "Tags",
    ultima: "Last conversation",
    ultimaSemApi:
      "Not available yet: the contact list doesn't include the last conversation date.",
    abrirConversa: "Open conversation",
    maisAcoes: "More actions",
    grupoSemConversa: "Groups can't open a conversation from here."
  },
  menu: {
    editar: "Edit contact",
    abrirConversa: "Open conversation",
    porNaLista: "Add to a list",
    tirarCampanhas: "Remove from campaigns",
    excluir: "Delete contact"
  },
  vazio: {
    busca: "No contact with that name.",
    geral: "No contacts yet.",
    criar: "Create contact"
  },
  carregando: "Loading…",
  rodape: {
    pessoas: "Showing {{n}} of {{total}} person",
    pessoas_plural: "Showing {{n}} of {{total}} people",
    grupos: "Showing {{n}} of {{total}} group",
    grupos_plural: "Showing {{n}} of {{total}} groups"
  },
  anterior: "Previous",
  proxima: "Next",
  selecao: {
    texto: "{{n}} selected",
    texto_plural: "{{n}} selected",
    etiquetar: "Tag",
    porNaLista: "Add to a list",
    enviarCampanha: "Send campaign",
    exportar: "Export",
    limpar: "Clear selection"
  },
  motivos: {
    gruposOficial: "Meta's official API has no groups.",
    etiquetaSemApi: "Not available yet: contact search can't filter by tag.",
    filtrosSemApi: "Not available yet: contact search has no filters.",
    etiquetasNoTicket:
      "Tags are set up for tickets. Turn on contact tags in settings.",
    semEtiquetas: "No tags created yet.",
    listasSoAdmin: "Only admins manage lists.",
    campanhaSemApi:
      "Not available yet: campaigns are sent to lists, not to selected contacts.",
    tirarCampanhasSemApi:
      "Not available yet: there's no option to remove a contact from campaigns.",
    importarWhatsappOficial:
      "The official API has no access to the phone's address book. An unofficial connection is required.",
    atualizarSemApi:
      "Not available yet: import creates new contacts and doesn't update existing ones.",
    etiquetarImportSemApi: "Not available yet: import doesn't apply tags."
  },
  janela: { cancelar: "Cancel", fechar: "Close" },
  importarJanela: {
    titulo: "Import spreadsheet",
    lead: "CSV with name and number with area code. Email is optional.",
    solta: "Click to choose the spreadsheet",
    soltaDica: "Or drag the file here.",
    pronto: "{{nome}} ready to import",
    atualizar: "Update existing contacts",
    atualizarDica: "Contacts with the same number get the new data.",
    etiquetar: "Tag imported contacts",
    semEtiqueta: "No tag",
    doWhatsapp: "Import from WhatsApp",
    exportar: "Export CSV",
    ok: "Import"
  },
  listaJanela: {
    titulo: "Add to a list",
    lead: "The selected contacts join the chosen list.",
    rotulo: "List",
    semListas: "No lists created yet.",
    ok: "Add to list"
  },
  excluirJanela: {
    titulo: "Delete {{nome}}?",
    nota: "This can't be undone. If the person writes again, they come in as a new contact.",
    ok: "Delete contact"
  },
  toasts: {
    etiquetados: "Tag {{nome}} applied to the selected contacts.",
    adicionadosLista: "Added to the list."
  }
};

const es = {
  titulo: "Contactos",
  lead: {
    frase: "{{pessoas}} y {{grupos}} hablan con tu empresa.",
    pessoas: "{{n}} persona",
    pessoas_plural: "{{n}} personas",
    grupos: "{{n}} grupo",
    grupos_plural: "{{n}} grupos"
  },
  importar: "Importar",
  novoContato: "Nuevo contacto",
  busca: {
    placeholder: "Buscar por nombre, teléfono o correo",
    rotulo: "Buscar contactos"
  },
  tipo: { rotulo: "Tipo", pessoas: "Personas", grupos: "Grupos" },
  etiqueta: "Etiqueta",
  filtros: "Filtros",
  tabela: {
    selecionarTodos: "Seleccionar todos",
    selecionarContato: "Seleccionar {{nome}}",
    nome: "Nombre",
    email: "Correo",
    etiquetas: "Etiquetas",
    ultima: "Última conversación",
    ultimaSemApi:
      "Aún no disponible: la lista de contactos no trae la fecha de la última conversación.",
    abrirConversa: "Abrir conversación",
    maisAcoes: "Más acciones",
    grupoSemConversa: "Los grupos no abren conversación desde aquí."
  },
  menu: {
    editar: "Editar contacto",
    abrirConversa: "Abrir conversación",
    porNaLista: "Añadir a una lista",
    tirarCampanhas: "Quitar de las campañas",
    excluir: "Eliminar contacto"
  },
  vazio: {
    busca: "Ningún contacto con ese nombre.",
    geral: "Aún no hay contactos.",
    criar: "Crear contacto"
  },
  carregando: "Cargando…",
  rodape: {
    pessoas: "Mostrando {{n}} de {{total}} persona",
    pessoas_plural: "Mostrando {{n}} de {{total}} personas",
    grupos: "Mostrando {{n}} de {{total}} grupo",
    grupos_plural: "Mostrando {{n}} de {{total}} grupos"
  },
  anterior: "Anterior",
  proxima: "Siguiente",
  selecao: {
    texto: "{{n}} seleccionado",
    texto_plural: "{{n}} seleccionados",
    etiquetar: "Etiquetar",
    porNaLista: "Añadir a una lista",
    enviarCampanha: "Enviar campaña",
    exportar: "Exportar",
    limpar: "Limpiar selección"
  },
  motivos: {
    gruposOficial: "La API oficial de Meta no tiene grupos.",
    etiquetaSemApi:
      "Aún no disponible: la búsqueda de contactos no filtra por etiqueta.",
    filtrosSemApi:
      "Aún no disponible: la búsqueda de contactos no tiene filtros.",
    etiquetasNoTicket:
      "Las etiquetas están configuradas para atenciones. Activa las etiquetas en contactos en la configuración.",
    semEtiquetas: "Aún no hay etiquetas creadas.",
    listasSoAdmin: "Solo los administradores gestionan listas.",
    campanhaSemApi:
      "Aún no disponible: las campañas se envían a listas, no a contactos seleccionados.",
    tirarCampanhasSemApi:
      "Aún no disponible: no hay opción para quitar un contacto de las campañas.",
    importarWhatsappOficial:
      "La API oficial no da acceso a la agenda del teléfono. Se necesita una conexión no oficial.",
    atualizarSemApi:
      "Aún no disponible: la importación crea contactos nuevos y no actualiza los existentes.",
    etiquetarImportSemApi:
      "Aún no disponible: la importación no aplica etiquetas."
  },
  janela: { cancelar: "Cancelar", fechar: "Cerrar" },
  importarJanela: {
    titulo: "Importar hoja de cálculo",
    lead: "CSV con nombre y número con código de área. El correo es opcional.",
    solta: "Haz clic para elegir la hoja",
    soltaDica: "O arrastra el archivo aquí.",
    pronto: "{{nome}} lista para importar",
    atualizar: "Actualizar los existentes",
    atualizarDica:
      "Los contactos con el mismo número reciben los datos nuevos.",
    etiquetar: "Etiquetar los importados",
    semEtiqueta: "Sin etiqueta",
    doWhatsapp: "Importar de WhatsApp",
    exportar: "Exportar CSV",
    ok: "Importar"
  },
  listaJanela: {
    titulo: "Añadir a una lista",
    lead: "Los contactos seleccionados entran en la lista elegida.",
    rotulo: "Lista",
    semListas: "Aún no hay listas creadas.",
    ok: "Añadir a la lista"
  },
  excluirJanela: {
    titulo: "¿Eliminar {{nome}}?",
    nota: "No se puede deshacer. Si la persona vuelve a escribir, entra como contacto nuevo.",
    ok: "Eliminar contacto"
  },
  toasts: {
    etiquetados: "Etiqueta {{nome}} aplicada a los seleccionados.",
    adicionadosLista: "Añadido a la lista."
  }
};

const fr = {
  titulo: "Contacts",
  lead: {
    frase: "{{pessoas}} et {{grupos}} échangent avec votre entreprise.",
    pessoas: "{{n}} personne",
    pessoas_plural: "{{n}} personnes",
    grupos: "{{n}} groupe",
    grupos_plural: "{{n}} groupes"
  },
  importar: "Importer",
  novoContato: "Nouveau contact",
  busca: {
    placeholder: "Rechercher par nom, téléphone ou e-mail",
    rotulo: "Rechercher des contacts"
  },
  tipo: { rotulo: "Type", pessoas: "Personnes", grupos: "Groupes" },
  etiqueta: "Étiquette",
  filtros: "Filtres",
  tabela: {
    selecionarTodos: "Tout sélectionner",
    selecionarContato: "Sélectionner {{nome}}",
    nome: "Nom",
    email: "E-mail",
    etiquetas: "Étiquettes",
    ultima: "Dernière conversation",
    ultimaSemApi:
      "Pas encore disponible : la liste des contacts ne fournit pas la date de la dernière conversation.",
    abrirConversa: "Ouvrir la conversation",
    maisAcoes: "Plus d'actions",
    grupoSemConversa: "Les groupes ne peuvent pas ouvrir de conversation ici."
  },
  menu: {
    editar: "Modifier le contact",
    abrirConversa: "Ouvrir la conversation",
    porNaLista: "Ajouter à une liste",
    tirarCampanhas: "Retirer des campagnes",
    excluir: "Supprimer le contact"
  },
  vazio: {
    busca: "Aucun contact avec ce nom.",
    geral: "Aucun contact pour l'instant.",
    criar: "Créer un contact"
  },
  carregando: "Chargement…",
  rodape: {
    pessoas: "{{n}} sur {{total}} personne",
    pessoas_plural: "{{n}} sur {{total}} personnes",
    grupos: "{{n}} sur {{total}} groupe",
    grupos_plural: "{{n}} sur {{total}} groupes"
  },
  anterior: "Précédent",
  proxima: "Suivant",
  selecao: {
    texto: "{{n}} sélectionné",
    texto_plural: "{{n}} sélectionnés",
    etiquetar: "Étiqueter",
    porNaLista: "Ajouter à une liste",
    enviarCampanha: "Envoyer une campagne",
    exportar: "Exporter",
    limpar: "Effacer la sélection"
  },
  motivos: {
    gruposOficial: "L'API officielle de Meta n'a pas de groupes.",
    etiquetaSemApi:
      "Pas encore disponible : la recherche de contacts ne filtre pas par étiquette.",
    filtrosSemApi:
      "Pas encore disponible : la recherche de contacts n'a pas de filtres.",
    etiquetasNoTicket:
      "Les étiquettes sont configurées pour les tickets. Activez les étiquettes de contacts dans les paramètres.",
    semEtiquetas: "Aucune étiquette créée pour l'instant.",
    listasSoAdmin: "Seuls les administrateurs gèrent les listes.",
    campanhaSemApi:
      "Pas encore disponible : les campagnes sont envoyées à des listes, pas aux contacts sélectionnés.",
    tirarCampanhasSemApi:
      "Pas encore disponible : aucune option pour retirer un contact des campagnes.",
    importarWhatsappOficial:
      "L'API officielle n'accède pas au carnet d'adresses du téléphone. Une connexion non officielle est nécessaire.",
    atualizarSemApi:
      "Pas encore disponible : l'import crée de nouveaux contacts et ne met pas à jour les existants.",
    etiquetarImportSemApi:
      "Pas encore disponible : l'import n'applique pas d'étiquettes."
  },
  janela: { cancelar: "Annuler", fechar: "Fermer" },
  importarJanela: {
    titulo: "Importer un tableur",
    lead: "CSV avec nom et numéro avec indicatif. L'e-mail est facultatif.",
    solta: "Cliquez pour choisir le fichier",
    soltaDica: "Ou glissez le fichier ici.",
    pronto: "{{nome}} prêt à importer",
    atualizar: "Mettre à jour les existants",
    atualizarDica:
      "Les contacts avec le même numéro reçoivent les nouvelles données.",
    etiquetar: "Étiqueter les importés",
    semEtiqueta: "Sans étiquette",
    doWhatsapp: "Importer depuis WhatsApp",
    exportar: "Exporter en CSV",
    ok: "Importer"
  },
  listaJanela: {
    titulo: "Ajouter à une liste",
    lead: "Les contacts sélectionnés rejoignent la liste choisie.",
    rotulo: "Liste",
    semListas: "Aucune liste créée pour l'instant.",
    ok: "Ajouter à la liste"
  },
  excluirJanela: {
    titulo: "Supprimer {{nome}} ?",
    nota: "Action irréversible. Si la personne écrit à nouveau, elle arrive comme nouveau contact.",
    ok: "Supprimer le contact"
  },
  toasts: {
    etiquetados: "Étiquette {{nome}} appliquée à la sélection.",
    adicionadosLista: "Ajouté à la liste."
  }
};

const de = {
  titulo: "Kontakte",
  lead: {
    frase: "{{pessoas}} und {{grupos}} sprechen mit Ihrem Unternehmen.",
    pessoas: "{{n}} Person",
    pessoas_plural: "{{n}} Personen",
    grupos: "{{n}} Gruppe",
    grupos_plural: "{{n}} Gruppen"
  },
  importar: "Importieren",
  novoContato: "Neuer Kontakt",
  busca: {
    placeholder: "Nach Name, Telefon oder E-Mail suchen",
    rotulo: "Kontakte suchen"
  },
  tipo: { rotulo: "Typ", pessoas: "Personen", grupos: "Gruppen" },
  etiqueta: "Tag",
  filtros: "Filter",
  tabela: {
    selecionarTodos: "Alle auswählen",
    selecionarContato: "{{nome}} auswählen",
    nome: "Name",
    email: "E-Mail",
    etiquetas: "Tags",
    ultima: "Letztes Gespräch",
    ultimaSemApi:
      "Noch nicht verfügbar: Die Kontaktliste liefert das Datum des letzten Gesprächs nicht.",
    abrirConversa: "Gespräch öffnen",
    maisAcoes: "Weitere Aktionen",
    grupoSemConversa: "Gruppen können hier kein Gespräch öffnen."
  },
  menu: {
    editar: "Kontakt bearbeiten",
    abrirConversa: "Gespräch öffnen",
    porNaLista: "Zu einer Liste hinzufügen",
    tirarCampanhas: "Aus Kampagnen entfernen",
    excluir: "Kontakt löschen"
  },
  vazio: {
    busca: "Kein Kontakt mit diesem Namen.",
    geral: "Noch keine Kontakte.",
    criar: "Kontakt erstellen"
  },
  carregando: "Wird geladen…",
  rodape: {
    pessoas: "{{n}} von {{total}} Person",
    pessoas_plural: "{{n}} von {{total}} Personen",
    grupos: "{{n}} von {{total}} Gruppe",
    grupos_plural: "{{n}} von {{total}} Gruppen"
  },
  anterior: "Zurück",
  proxima: "Weiter",
  selecao: {
    texto: "{{n}} ausgewählt",
    texto_plural: "{{n}} ausgewählt",
    etiquetar: "Taggen",
    porNaLista: "Zu einer Liste hinzufügen",
    enviarCampanha: "Kampagne senden",
    exportar: "Exportieren",
    limpar: "Auswahl aufheben"
  },
  motivos: {
    gruposOficial: "Die offizielle Meta-API hat keine Gruppen.",
    etiquetaSemApi:
      "Noch nicht verfügbar: Die Kontaktsuche filtert nicht nach Tag.",
    filtrosSemApi: "Noch nicht verfügbar: Die Kontaktsuche hat keine Filter.",
    etiquetasNoTicket:
      "Tags sind für Tickets eingerichtet. Aktivieren Sie Kontakt-Tags in den Einstellungen.",
    semEtiquetas: "Noch keine Tags erstellt.",
    listasSoAdmin: "Nur Administratoren verwalten Listen.",
    campanhaSemApi:
      "Noch nicht verfügbar: Kampagnen gehen an Listen, nicht an ausgewählte Kontakte.",
    tirarCampanhasSemApi:
      "Noch nicht verfügbar: Es gibt keine Option, einen Kontakt aus Kampagnen zu entfernen.",
    importarWhatsappOficial:
      "Die offizielle API hat keinen Zugriff auf das Adressbuch des Telefons. Eine inoffizielle Verbindung ist nötig.",
    atualizarSemApi:
      "Noch nicht verfügbar: Der Import legt neue Kontakte an und aktualisiert keine vorhandenen.",
    etiquetarImportSemApi:
      "Noch nicht verfügbar: Der Import vergibt keine Tags."
  },
  janela: { cancelar: "Abbrechen", fechar: "Schließen" },
  importarJanela: {
    titulo: "Tabelle importieren",
    lead: "CSV mit Name und Nummer mit Vorwahl. E-Mail ist optional.",
    solta: "Klicken, um die Tabelle zu wählen",
    soltaDica: "Oder die Datei hierher ziehen.",
    pronto: "{{nome}} bereit zum Import",
    atualizar: "Vorhandene aktualisieren",
    atualizarDica: "Kontakte mit derselben Nummer erhalten die neuen Daten.",
    etiquetar: "Importierte taggen",
    semEtiqueta: "Kein Tag",
    doWhatsapp: "Aus WhatsApp importieren",
    exportar: "CSV exportieren",
    ok: "Importieren"
  },
  listaJanela: {
    titulo: "Zu einer Liste hinzufügen",
    lead: "Die ausgewählten Kontakte kommen in die gewählte Liste.",
    rotulo: "Liste",
    semListas: "Noch keine Listen erstellt.",
    ok: "Zur Liste hinzufügen"
  },
  excluirJanela: {
    titulo: "{{nome}} löschen?",
    nota: "Das lässt sich nicht rückgängig machen. Schreibt die Person erneut, kommt sie als neuer Kontakt.",
    ok: "Kontakt löschen"
  },
  toasts: {
    etiquetados: "Tag {{nome}} auf die Auswahl angewendet.",
    adicionadosLista: "Zur Liste hinzugefügt."
  }
};

const it = {
  titulo: "Contatti",
  lead: {
    frase: "{{pessoas}} e {{grupos}} parlano con la tua azienda.",
    pessoas: "{{n}} persona",
    pessoas_plural: "{{n}} persone",
    grupos: "{{n}} gruppo",
    grupos_plural: "{{n}} gruppi"
  },
  importar: "Importa",
  novoContato: "Nuovo contatto",
  busca: {
    placeholder: "Cerca per nome, telefono o e-mail",
    rotulo: "Cerca contatti"
  },
  tipo: { rotulo: "Tipo", pessoas: "Persone", grupos: "Gruppi" },
  etiqueta: "Etichetta",
  filtros: "Filtri",
  tabela: {
    selecionarTodos: "Seleziona tutti",
    selecionarContato: "Seleziona {{nome}}",
    nome: "Nome",
    email: "E-mail",
    etiquetas: "Etichette",
    ultima: "Ultima conversazione",
    ultimaSemApi:
      "Non ancora disponibile: l'elenco contatti non riporta la data dell'ultima conversazione.",
    abrirConversa: "Apri conversazione",
    maisAcoes: "Altre azioni",
    grupoSemConversa: "I gruppi non aprono conversazioni da qui."
  },
  menu: {
    editar: "Modifica contatto",
    abrirConversa: "Apri conversazione",
    porNaLista: "Aggiungi a una lista",
    tirarCampanhas: "Escludi dalle campagne",
    excluir: "Elimina contatto"
  },
  vazio: {
    busca: "Nessun contatto con questo nome.",
    geral: "Ancora nessun contatto.",
    criar: "Crea contatto"
  },
  carregando: "Caricamento…",
  rodape: {
    pessoas: "{{n}} di {{total}} persona",
    pessoas_plural: "{{n}} di {{total}} persone",
    grupos: "{{n}} di {{total}} gruppo",
    grupos_plural: "{{n}} di {{total}} gruppi"
  },
  anterior: "Precedente",
  proxima: "Successiva",
  selecao: {
    texto: "{{n}} selezionato",
    texto_plural: "{{n}} selezionati",
    etiquetar: "Etichetta",
    porNaLista: "Aggiungi a una lista",
    enviarCampanha: "Invia campagna",
    exportar: "Esporta",
    limpar: "Annulla selezione"
  },
  motivos: {
    gruposOficial: "L'API ufficiale di Meta non ha gruppi.",
    etiquetaSemApi:
      "Non ancora disponibile: la ricerca contatti non filtra per etichetta.",
    filtrosSemApi: "Non ancora disponibile: la ricerca contatti non ha filtri.",
    etiquetasNoTicket:
      "Le etichette sono impostate per i ticket. Attiva le etichette dei contatti nelle impostazioni.",
    semEtiquetas: "Ancora nessuna etichetta creata.",
    listasSoAdmin: "Solo gli amministratori gestiscono le liste.",
    campanhaSemApi:
      "Non ancora disponibile: le campagne vanno alle liste, non ai contatti selezionati.",
    tirarCampanhasSemApi:
      "Non ancora disponibile: non c'è un'opzione per escludere un contatto dalle campagne.",
    importarWhatsappOficial:
      "L'API ufficiale non accede alla rubrica del telefono. Serve una connessione non ufficiale.",
    atualizarSemApi:
      "Non ancora disponibile: l'importazione crea nuovi contatti e non aggiorna quelli esistenti.",
    etiquetarImportSemApi:
      "Non ancora disponibile: l'importazione non applica etichette."
  },
  janela: { cancelar: "Annulla", fechar: "Chiudi" },
  importarJanela: {
    titulo: "Importa foglio",
    lead: "CSV con nome e numero con prefisso. L'e-mail è facoltativa.",
    solta: "Clicca per scegliere il foglio",
    soltaDica: "Oppure trascina qui il file.",
    pronto: "{{nome}} pronto da importare",
    atualizar: "Aggiorna gli esistenti",
    atualizarDica: "I contatti con lo stesso numero ricevono i nuovi dati.",
    etiquetar: "Etichetta gli importati",
    semEtiqueta: "Nessuna etichetta",
    doWhatsapp: "Importa da WhatsApp",
    exportar: "Esporta CSV",
    ok: "Importa"
  },
  listaJanela: {
    titulo: "Aggiungi a una lista",
    lead: "I contatti selezionati entrano nella lista scelta.",
    rotulo: "Lista",
    semListas: "Ancora nessuna lista creata.",
    ok: "Aggiungi alla lista"
  },
  excluirJanela: {
    titulo: "Eliminare {{nome}}?",
    nota: "Non si può annullare. Se la persona scrive di nuovo, entra come nuovo contatto.",
    ok: "Elimina contatto"
  },
  toasts: {
    etiquetados: "Etichetta {{nome}} applicata ai selezionati.",
    adicionadosLista: "Aggiunto alla lista."
  }
};

const id = {
  titulo: "Kontak",
  lead: {
    frase: "{{pessoas}} dan {{grupos}} berbicara dengan bisnis Anda.",
    pessoas: "{{n}} orang",
    pessoas_plural: "{{n}} orang",
    grupos: "{{n}} grup",
    grupos_plural: "{{n}} grup"
  },
  importar: "Impor",
  novoContato: "Kontak baru",
  busca: {
    placeholder: "Cari berdasarkan nama, telepon, atau email",
    rotulo: "Cari kontak"
  },
  tipo: { rotulo: "Jenis", pessoas: "Orang", grupos: "Grup" },
  etiqueta: "Label",
  filtros: "Filter",
  tabela: {
    selecionarTodos: "Pilih semua",
    selecionarContato: "Pilih {{nome}}",
    nome: "Nama",
    email: "Email",
    etiquetas: "Label",
    ultima: "Percakapan terakhir",
    ultimaSemApi:
      "Belum tersedia: daftar kontak tidak menyertakan tanggal percakapan terakhir.",
    abrirConversa: "Buka percakapan",
    maisAcoes: "Tindakan lain",
    grupoSemConversa: "Grup tidak dapat membuka percakapan dari sini."
  },
  menu: {
    editar: "Edit kontak",
    abrirConversa: "Buka percakapan",
    porNaLista: "Tambahkan ke daftar",
    tirarCampanhas: "Keluarkan dari kampanye",
    excluir: "Hapus kontak"
  },
  vazio: {
    busca: "Tidak ada kontak dengan nama itu.",
    geral: "Belum ada kontak.",
    criar: "Buat kontak"
  },
  carregando: "Memuat…",
  rodape: {
    pessoas: "Menampilkan {{n}} dari {{total}} orang",
    pessoas_plural: "Menampilkan {{n}} dari {{total}} orang",
    grupos: "Menampilkan {{n}} dari {{total}} grup",
    grupos_plural: "Menampilkan {{n}} dari {{total}} grup"
  },
  anterior: "Sebelumnya",
  proxima: "Berikutnya",
  selecao: {
    texto: "{{n}} dipilih",
    texto_plural: "{{n}} dipilih",
    etiquetar: "Beri label",
    porNaLista: "Tambahkan ke daftar",
    enviarCampanha: "Kirim kampanye",
    exportar: "Ekspor",
    limpar: "Hapus pilihan"
  },
  motivos: {
    gruposOficial: "API resmi Meta tidak memiliki grup.",
    etiquetaSemApi:
      "Belum tersedia: pencarian kontak tidak dapat memfilter berdasarkan label.",
    filtrosSemApi: "Belum tersedia: pencarian kontak tidak memiliki filter.",
    etiquetasNoTicket:
      "Label diatur untuk tiket. Aktifkan label kontak di pengaturan.",
    semEtiquetas: "Belum ada label yang dibuat.",
    listasSoAdmin: "Hanya admin yang mengelola daftar.",
    campanhaSemApi:
      "Belum tersedia: kampanye dikirim ke daftar, bukan ke kontak yang dipilih.",
    tirarCampanhasSemApi:
      "Belum tersedia: tidak ada opsi untuk mengeluarkan kontak dari kampanye.",
    importarWhatsappOficial:
      "API resmi tidak dapat mengakses buku alamat ponsel. Diperlukan koneksi tidak resmi.",
    atualizarSemApi:
      "Belum tersedia: impor membuat kontak baru dan tidak memperbarui yang sudah ada.",
    etiquetarImportSemApi: "Belum tersedia: impor tidak menerapkan label."
  },
  janela: { cancelar: "Batal", fechar: "Tutup" },
  importarJanela: {
    titulo: "Impor spreadsheet",
    lead: "CSV dengan nama dan nomor beserta kode area. Email opsional.",
    solta: "Klik untuk memilih spreadsheet",
    soltaDica: "Atau seret file ke sini.",
    pronto: "{{nome}} siap diimpor",
    atualizar: "Perbarui yang sudah ada",
    atualizarDica: "Kontak dengan nomor yang sama menerima data baru.",
    etiquetar: "Beri label yang diimpor",
    semEtiqueta: "Tanpa label",
    doWhatsapp: "Impor dari WhatsApp",
    exportar: "Ekspor CSV",
    ok: "Impor"
  },
  listaJanela: {
    titulo: "Tambahkan ke daftar",
    lead: "Kontak yang dipilih masuk ke daftar yang dipilih.",
    rotulo: "Daftar",
    semListas: "Belum ada daftar yang dibuat.",
    ok: "Tambahkan ke daftar"
  },
  excluirJanela: {
    titulo: "Hapus {{nome}}?",
    nota: "Tidak dapat dibatalkan. Jika orang itu menulis lagi, ia masuk sebagai kontak baru.",
    ok: "Hapus kontak"
  },
  toasts: {
    etiquetados: "Label {{nome}} diterapkan ke yang dipilih.",
    adicionadosLista: "Ditambahkan ke daftar."
  }
};

export const rebrandContatosMessages = Object.fromEntries(
  Object.entries({ pt, pt_PT, en, es, fr, de, it, id }).map(
    ([language, values]) => [language, { rebrand: { contatos: values } }]
  )
);
