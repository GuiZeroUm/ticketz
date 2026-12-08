// Overlay merged by ./index.js. Textos do redesenho da tela (namespace "rebrand.sidebar").
// Mantenha as mesmas chaves em todos os idiomas.

const pt = {};
const pt_PT = {};
const en = {};
const es = {};
const fr = {};
const de = {};
const it = {};
const id = {};

export const rebrandSidebarMessages = Object.fromEntries(
  Object.entries({ pt, pt_PT, en, es, fr, de, it, id }).map(
    ([language, values]) => [language, { rebrand: { sidebar: values } }]
  )
);
