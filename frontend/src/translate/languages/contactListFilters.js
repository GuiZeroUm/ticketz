// Publicos e listas: lista montada por filtros que se atualiza sozinha.
const pt = {
  contactLists: {
    filters: {
      mode: "Como montar a lista",
      modeFilters: "Escolher entre os contatos do sistema",
      modeManual: "Importar planilha ou digitar",
      manualHint:
        "Salve a lista e depois abra os contatos dela para importar a planilha.",
      withTags: "Com qualquer destas etiquetas",
      withoutTags: "Sem estas etiquetas",
      plate: "Placa",
      plateWith: "Com placa",
      plateWithout: "Sem placa",
      debt: "Boletos",
      debtOverdue: "Com boleto vencido",
      debtClear: "Em dia",
      memberStatus: "Situação do associado na Hinova",
      any: "Todos",
      noOptions: "Nenhuma opção",
      selectAll: "Selecionar todos",
      selected: "{{selected}} de {{total}} contatos selecionados",
      loading: "Buscando contatos...",
      search: "Buscar nome ou número",
      empty: "Nenhum contato atende a estes filtros.",
      loadMore: "Carregar mais",
      pickedHint:
        "Seleção um a um: entram só os contatos marcados. Para acompanhar os filtros, marque “Selecionar todos”.",
      leftOut:
        "Ficam de fora grupos, números inválidos e quem pediu para não receber campanhas.",
      autoUpdate: "Manter sempre atualizada",
      autoUpdateHint:
        "A lista é refeita a cada 10 minutos e antes de cada campanha: quem passa a atender aos filtros entra, quem deixa de atender sai. Os desmarcados continuam de fora.",
      auto: "Atualiza sozinha",
      byFilters: "Por filtros",
      refresh: "Atualizar agora",
      refreshed: "Lista atualizada: {{total}} contatos.",
      refreshedAt: "atualizada às {{time}}"
    }
  },
  backendErrors: {
    ERR_CONTACTLIST_IN_USE:
      "Há uma campanha enviando para esta lista. Espere terminar para alterar.",
    ERR_CONTACTLIST_FILTER_UNAVAILABLE:
      "O filtro por situação do associado não está disponível nesta empresa.",
    ERR_SGA_NOT_SYNCED:
      "Os dados da Hinova ainda não foram sincronizados. Tente de novo em alguns minutos."
  }
};

const en = {
  contactLists: {
    filters: {
      mode: "How to build the list",
      modeFilters: "Choose from the system contacts",
      modeManual: "Import a spreadsheet or type",
      manualHint:
        "Save the list, then open its contacts to import the spreadsheet.",
      withTags: "With any of these tags",
      withoutTags: "Without these tags",
      plate: "License plate",
      plateWith: "With plate",
      plateWithout: "Without plate",
      debt: "Bills",
      debtOverdue: "With overdue bill",
      debtClear: "Up to date",
      memberStatus: "Member status in Hinova",
      any: "All",
      noOptions: "No options",
      selectAll: "Select all",
      selected: "{{selected}} of {{total}} contacts selected",
      loading: "Loading contacts...",
      search: "Search name or number",
      empty: "No contacts match these filters.",
      loadMore: "Load more",
      pickedHint:
        "One by one: only the checked contacts are included. To follow the filters, check “Select all”.",
      leftOut:
        "Groups, invalid numbers and people who opted out of campaigns are left out.",
      autoUpdate: "Keep always up to date",
      autoUpdateHint:
        "The list is rebuilt every 10 minutes and before each campaign: contacts that start matching are added, those that stop matching are removed. Unchecked contacts stay out.",
      auto: "Updates itself",
      byFilters: "By filters",
      refresh: "Update now",
      refreshed: "List updated: {{total}} contacts.",
      refreshedAt: "updated at {{time}}"
    }
  },
  backendErrors: {
    ERR_CONTACTLIST_IN_USE:
      "A campaign is sending to this list. Wait for it to finish.",
    ERR_CONTACTLIST_FILTER_UNAVAILABLE:
      "The member status filter is not available for this company.",
    ERR_SGA_NOT_SYNCED:
      "Hinova data has not been synced yet. Try again in a few minutes."
  }
};

export const contactListFiltersMessages = { pt, pt_PT: pt, en };
