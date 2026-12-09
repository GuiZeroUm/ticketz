// Pontos unicos de configuracao do sistema redesenhado (.re, rebrand 2026-12).
// Para mudar o comportamento, altere SO aqui.

// Tema escuro: true = usa o escuro do design (.re.dark em re.css).
// false = o sistema logado fica sempre com os tokens claros do design
// (tambem o tema do MUI), mesmo que a pessoa escolha o modo escuro.
export const RE_DARK_FROM_DESIGN = true;

// Onde a fonte Geist / Geist Mono vale:
//   "app"  = so no sistema logado (dentro de ReScope); landing, login e
//            portal de parceiros mantem a fonte atual.
//   "none" = desliga a Geist (volta para a fonte atual tambem no sistema).
export const RE_GEIST_SCOPE = "app";

// Cor primaria usada SO quando a empresa nao tem cor salva.
// A cor real vem da marca da empresa (primaryColorLight) em runtime.
export const RE_BRAND_FALLBACK = "#024BF4";

// Laranja de sinal do design (alertas, badges, fundo do logo). Fixo: nao
// segue a marca da empresa. O valor efetivo vive em re.css (--signal).
export const RE_SIGNAL = "#FF6A00";

export const RE_FONT =
  '"Geist","Inter",system-ui,-apple-system,"Segoe UI",sans-serif';
export const RE_FONT_MONO =
  '"Geist Mono",ui-monospace,SFMono-Regular,Menlo,monospace';

// Classe da raiz do sistema logado: "re" ou "re dark".
// No tema stardew so aplica os tokens claros (a estrutura .r-* nao quebra) e
// nunca o escuro do design.
export const reRootClass = ({ mode, isStardew } = {}) => {
  const classes = ["re"];
  if (!isStardew && RE_DARK_FROM_DESIGN && mode === "dark")
    classes.push("dark");
  if (RE_GEIST_SCOPE !== "app") classes.push("re-no-geist");
  return classes.join(" ");
};
