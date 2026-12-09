// Overlay merged by ./index.js. Textos da tela Filas (namespace "rebrand.filas").
// Mantenha as mesmas chaves em todos os idiomas.

const pt = {};
const pt_PT = {};
const en = {};
const es = {};
const fr = {};
const de = {};
const it = {};
const id = {};

export const rebrandFilasMessages = Object.fromEntries(
  Object.entries({ pt, pt_PT, en, es, fr, de, it, id }).map(
    ([language, values]) => [language, { rebrand: { filas: values } }]
  )
);
