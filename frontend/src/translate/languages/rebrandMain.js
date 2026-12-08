// Overlay merged by ./index.js. Textos do redesenho da tela (namespace "rebrand.main").
// Mantenha as mesmas chaves em todos os idiomas.

const pt = { online: "Online", offline: "Offline" };
const pt_PT = { online: "Online", offline: "Offline" };
const en = { online: "Online", offline: "Offline" };
const es = { online: "En línea", offline: "Desconectado" };
const fr = { online: "En ligne", offline: "Hors ligne" };
const de = { online: "Online", offline: "Offline" };
const it = { online: "Online", offline: "Offline" };
const id = { online: "Daring", offline: "Luring" };

export const rebrandMainMessages = Object.fromEntries(
  Object.entries({ pt, pt_PT, en, es, fr, de, it, id }).map(
    ([language, values]) => [language, { rebrand: { main: values } }]
  )
);
