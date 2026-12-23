export const EMPTY_RULES = {
  tagIds: [],
  excludeTagIds: [],
  plate: null,
  debt: null,
  memberStatuses: []
};

// Duas formas de escolher: `picked` nulo significa "todos os que atendem aos
// filtros, menos os desmarcados"; com um conjunto, valem so os marcados.
export const EMPTY_SELECTION = { picked: null, excluded: [] };

export const isSelected = (selection, id) =>
  selection.picked
    ? selection.picked.includes(id)
    : !selection.excluded.includes(id);

const toggled = (list, id) =>
  list.includes(id) ? list.filter(item => item !== id) : [...list, id];

export const toggleContact = (selection, id) =>
  selection.picked
    ? { ...selection, picked: toggled(selection.picked, id) }
    : { ...selection, excluded: toggled(selection.excluded, id) };

// Marcar todos volta a acompanhar os filtros; desmarcar comeca do zero.
export const toggleAll = selection =>
  selection.picked || selection.excluded.length
    ? EMPTY_SELECTION
    : { picked: [], excluded: [] };

export const toFilters = (rules, selection) => ({
  ...rules,
  excludedContactIds: selection.picked ? [] : selection.excluded,
  contactIds: selection.picked
});

export const fromFilters = filters => ({
  rules: {
    tagIds: filters?.tagIds || [],
    excludeTagIds: filters?.excludeTagIds || [],
    plate: filters?.plate || null,
    debt: filters?.debt || null,
    memberStatuses: filters?.memberStatuses || []
  },
  selection: {
    picked: filters?.contactIds || null,
    excluded: filters?.excludedContactIds || []
  }
});
