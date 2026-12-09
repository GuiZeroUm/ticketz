import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import { messages } from "./languages";

i18n.use(LanguageDetector).init({
  debug: false,
  detection: {
    // Só respeita a escolha salva pelo usuário. Sem escolha (cache limpo),
    // cai no fallback (português) em vez do idioma do navegador.
    order: ["localStorage"],
    lookupLocalStorage: "language",
    caches: ["localStorage"]
  },
  defaultNS: ["translations"],
  fallbackLng: "pt",
  ns: ["translations"],
  resources: messages
});

// O código "pt_PT" (com sublinhado) não está nas regras de plural do i18next,
// que então nunca escolhe a forma "_plural" ("2 conversa"). Usa a regra de
// "pt-PT".
const { pluralResolver } = i18n.services;
if (pluralResolver && !pluralResolver.getRule("pt_PT"))
  pluralResolver.addRule("pt_PT", pluralResolver.getRule("pt-PT"));

export { i18n };
