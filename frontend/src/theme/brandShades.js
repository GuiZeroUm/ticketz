// Tons derivados da cor da marca da empresa (white-label) para o sistema
// redesenhado (.re). Puro e testavel: recebe um hex e devolve as cores que o
// re.css e o tema do Material-UI precisam. Formulas iguais as do design:
//   claro:  accent = brand
//   escuro: accent = color-mix(in oklab, brand 58%, #fff)
//   hover do botao de destaque = color-mix(in srgb, accent 90%, ink)
//   fundo suave = color-mix(in srgb, accent 8%, paper)
//   borda       = color-mix(in srgb, accent 30%, paper)
//   foco        = color-mix(in srgb, accent 16%, transparent)
// O texto sobre a cor e' branco ou a tinta escura do design, o que tiver mais
// contraste (sempre >= 4.5:1 quando alguma das duas alcanca).

import { RE_BRAND_FALLBACK } from "./reFlags";

const WHITE = "#FFFFFF";
// Tinta escura do design usada como texto sobre o accent no modo escuro.
const DARK_ON = "#0B0F15";
const INK = { light: "#161D27", dark: "#F1F4F8" };
const PAPER = { light: "#FFFFFF", dark: "#141A23" };

const clamp01 = n => Math.min(1, Math.max(0, n));

export const parseColor = value => {
  if (typeof value !== "string") return null;
  const raw = value.trim();
  let m = raw.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (m) {
    let hex = m[1];
    if (hex.length === 3)
      hex = hex
        .split("")
        .map(c => c + c)
        .join("");
    return [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16));
  }
  m = raw.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i);
  if (m) return [m[1], m[2], m[3]].map(n => Math.min(255, Number(n)));
  return null;
};

const toHex = rgb =>
  "#" +
  rgb
    .map(n =>
      Math.round(Math.min(255, Math.max(0, n)))
        .toString(16)
        .padStart(2, "0")
    )
    .join("")
    .toUpperCase();

const srgbToLinear = c => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
};
const linearToSrgb = v => {
  const c = clamp01(v);
  return (
    (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055) * 255
  );
};

export const relativeLuminance = color => {
  const rgb = parseColor(color);
  if (!rgb) return 0;
  const [r, g, b] = rgb.map(srgbToLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const contrastRatio = (a, b) => {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};

// color-mix(in srgb, a p, b)
export const mixSrgb = (a, b, p) => {
  const ca = parseColor(a);
  const cb = parseColor(b);
  return toHex(ca.map((v, i) => v * p + cb[i] * (1 - p)));
};

const toOklab = rgb => {
  const [r, g, b] = rgb.map(srgbToLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  ];
};

const fromOklab = ([L, A, B]) => {
  const l = Math.pow(L + 0.3963377774 * A + 0.2158037573 * B, 3);
  const m = Math.pow(L - 0.1055613458 * A - 0.0638541728 * B, 3);
  const s = Math.pow(L - 0.0894841775 * A - 1.291485548 * B, 3);
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
  ].map(linearToSrgb);
};

// color-mix(in oklab, a p, b)
export const mixOklab = (a, b, p) => {
  const la = toOklab(parseColor(a));
  const lb = toOklab(parseColor(b));
  return toHex(fromOklab(la.map((v, i) => v * p + lb[i] * (1 - p))));
};

// Texto legivel sobre `background`: branco ou a tinta escura do design.
export const readableOn = background =>
  contrastRatio(background, WHITE) >= contrastRatio(background, DARK_ON)
    ? WHITE
    : DARK_ON;

export const normalizeBrand = value => {
  const rgb = parseColor(value);
  // "#888" e' o placeholder do App.js enquanto a marca nao carregou.
  if (!rgb || toHex(rgb) === "#888888") return RE_BRAND_FALLBACK;
  return toHex(rgb);
};

const shadesFor = (accent, mode) => ({
  accent,
  onAccent: readableOn(accent),
  hover: mixSrgb(accent, INK[mode], 0.9),
  wash: mixSrgb(accent, PAPER[mode], 0.08),
  line: mixSrgb(accent, PAPER[mode], 0.3)
});

export const brandShades = value => {
  const brand = normalizeBrand(value);
  const light = shadesFor(brand, "light");
  const dark = shadesFor(mixOklab(brand, WHITE, 0.58), "dark");
  return {
    brand,
    onBrand: light.onAccent,
    hover: light.hover,
    wash: light.wash,
    line: light.line,
    focus: `${brand}29`,
    accentDark: dark.accent,
    onAccentDark: dark.onAccent,
    hoverDark: dark.hover,
    washDark: dark.wash,
    lineDark: dark.line,
    focusDark: `${dark.accent}29`
  };
};

// Variaveis CSS aplicadas no <html> (lidas pelo re.css).
export const brandCssVars = value => {
  const s = brandShades(value);
  return {
    "--re-brand": s.brand,
    "--re-on-brand": s.onBrand,
    "--re-brand-dark": s.accentDark,
    "--re-on-brand-dark": s.onAccentDark
  };
};

export default brandShades;
