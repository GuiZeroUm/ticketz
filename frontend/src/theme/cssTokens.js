import tokens from "./tokens";

// Gera o bloco :root unico com as variaveis CSS derivadas de tokens.js.
// Modo escuro: html[data-theme="dark"] (definido em App.js).

const kebab = value => String(value).replace(/\./g, "_");

const colorVars = palette =>
  Object.entries(palette)
    .map(
      ([name, value]) =>
        `--ew-${name.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`)}: ${value};`
    )
    .join("");

// Variaveis da bolha enviada: brand.bubbleMe* -> --ew-bubble-me-*.
const bubbleVars = mode =>
  Object.entries(tokens.brand)
    .filter(([name]) => name.startsWith("bubbleMe"))
    .map(
      ([name, value]) =>
        `--ew-${name.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`)}: ${value[mode]};`
    )
    .join("");

export const buildCssTokens = () => {
  const { colors, brand, spacing, radius, shadows, typography, motion } =
    tokens;
  const scales = [
    ...Object.entries(spacing).map(
      ([key, value]) => `--ew-space-${kebab(key)}: ${value}px;`
    ),
    ...Object.entries(radius).map(
      ([key, value]) => `--ew-radius-${key}: ${value}px;`
    ),
    ...Object.entries(shadows).map(
      ([key, value]) => `--ew-shadow-${key}: ${value};`
    ),
    ...Object.entries(typography.size).map(
      ([key, value]) => `--ew-font-${key}: ${value}px;`
    ),
    ...Object.entries(motion.duration).map(
      ([key, value]) => `--ew-duration-${key}: ${value}ms;`
    ),
    `--ew-ease: ${motion.easing.standard};`,
    `--ew-ease-emphasized: ${motion.easing.emphasized};`,
    `--ew-font-family: ${typography.fontFamily};`,
    `--ew-brand-primary: ${brand.primary};`,
    `--ew-primary-hover: ${brand.primaryHover};`,
    `--ew-accent: ${brand.accent};`,
    `--ew-success: ${brand.success};`,
    `--ew-warning: ${brand.warning};`,
    `--ew-warning-ink: ${brand.warningInk};`,
    `--ew-warning-soft: ${brand.warningSoft};`,
    `--ew-danger: ${brand.danger};`,
    `--ew-info: ${brand.info};`,
    `--ew-link: ${brand.link};`,
    `--ew-sidebar-width: ${tokens.layout.sidebarWidth}px;`,
    `--ew-sidebar-collapsed: ${tokens.layout.sidebarCollapsed}px;`
  ].join("");

  return (
    `:root{${scales}${colorVars(colors.light)}` +
    `--ew-primary: ${brand.primary};--ew-on-primary: #fff;` +
    bubbleVars("light") +
    `}html[data-theme="dark"]{${colorVars(colors.dark)}` +
    bubbleVars("dark") +
    `}` +
    // Movimento reduzido: neutraliza transicoes e animacoes das telas novas.
    `@media (prefers-reduced-motion: reduce){:root{--ew-duration-fast: 0ms;--ew-duration-base: 0ms;--ew-duration-slow: 0ms;}` +
    `.ew-motion,.ew-motion *,.ew-motion *::before,.ew-motion *::after{animation: none !important;transition: none !important;}}`
  );
};

export const injectCssTokens = (
  doc = typeof document !== "undefined" ? document : null
) => {
  if (!doc) return;
  let style = doc.getElementById("ew-design-tokens");
  if (!style) {
    style = doc.createElement("style");
    style.id = "ew-design-tokens";
    doc.head.prepend(style);
  }
  style.textContent = buildCssTokens();
};

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default tokens;
