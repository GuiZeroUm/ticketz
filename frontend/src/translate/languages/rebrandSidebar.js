// Overlay merged by ./index.js. Textos do redesenho da tela (namespace "rebrand.sidebar").
// Mantenha as mesmas chaves em todos os idiomas.

const pt = { navegacaoPrincipal: "Navegação principal" };
const pt_PT = { navegacaoPrincipal: "Navegação principal" };
const en = { navegacaoPrincipal: "Main navigation" };
const es = { navegacaoPrincipal: "Navegación principal" };
const fr = { navegacaoPrincipal: "Navigation principale" };
const de = { navegacaoPrincipal: "Hauptnavigation" };
const it = { navegacaoPrincipal: "Navigazione principale" };
const id = { navegacaoPrincipal: "Navigasi utama" };

export const rebrandSidebarMessages = Object.fromEntries(
  Object.entries({ pt, pt_PT, en, es, fr, de, it, id }).map(
    ([language, values]) => [language, { rebrand: { sidebar: values } }]
  )
);
