// Fonte unica dos tokens de design. Alimenta o tema do Material-UI (App.js),
// as variaveis CSS globais (cssTokens.js -> :root) e o tailwind.config.js.
// CommonJS de proposito: o tailwind.config.js e carregado pelo Node.

const fontFamily = '"Inter", system-ui, -apple-system, "Segoe UI", sans-serif';

// Cores neutras por modo. Bordas seguem a ideia de separador do HIG:
// contraste baixo e uniforme, sempre o mesmo token.
const colors = {
  light: {
    bg: "#F7F7F8",
    surface: "#FFFFFF",
    soft: "#F3F4F6",
    text: "#1D1D1F",
    muted: "#71717A",
    border: "#E4E4E7",
    borderStrong: "#D4D4D8",
    overlay: "rgba(13, 17, 23, 0.4)"
  },
  dark: {
    bg: "#0D1117",
    surface: "#151A21",
    soft: "#1C222B",
    text: "#F2F4F7",
    muted: "#939CA9",
    border: "#262E39",
    borderStrong: "#333B47",
    overlay: "rgba(0, 0, 0, 0.55)"
  }
};

const brand = {
  primary: "#024BF4",
  primaryHover: "#003BD1",
  // Variante mais clara para manter contraste sobre fundos escuros.
  primaryDark: "#3D7BFF",
  accent: "#FF6B00",
  success: "#16A34A",
  warning: "#F59E0B",
  warningInk: "#B45309",
  warningSoft: "#FEF3C7",
  danger: "#E5484D",
  info: "#0EA5E9",
  link: "#1A0DAB",
  bubbleMe: { light: "#DCF8C6", dark: "#005C4B" },
  bubbleMeBorder: { light: "#C5EBA8", dark: "#00705C" }
};

// Escala de 8pt (com meio passo de 4px para ajustes finos).
const spacing = {
  0: 0,
  0.5: 4,
  1: 8,
  1.5: 12,
  2: 16,
  2.5: 20,
  3: 24,
  4: 32,
  5: 40,
  6: 48,
  8: 64,
  10: 80
};

// Escala unica de raios.
const radius = {
  xs: 6,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999
};

const shadows = {
  none: "none",
  xs: "0 1px 2px rgba(0, 0, 0, 0.04)",
  sm: "0 1px 3px rgba(0, 0, 0, 0.06), 0 1px 2px rgba(0, 0, 0, 0.04)",
  md: "0 8px 24px rgba(16, 24, 40, 0.08)",
  lg: "0 24px 80px rgba(0, 0, 0, 0.2)",
  focus: "0 0 0 3px rgba(2, 75, 244, 0.25)"
};

const typography = {
  fontFamily,
  size: {
    xs: 11,
    sm: 12,
    base: 13,
    md: 14,
    lg: 15,
    xl: 17,
    "2xl": 24,
    "3xl": 34,
    "4xl": 48
  },
  weight: { regular: 400, medium: 500, semibold: 600, bold: 700 },
  tracking: { tight: "-0.03em", snug: "-0.02em", caps: "0.08em" },
  lineHeight: { tight: 1.1, snug: 1.25, base: 1.5, relaxed: 1.6 }
};

const motion = {
  duration: { fast: 120, base: 200, slow: 320 },
  easing: {
    standard: "cubic-bezier(0.2, 0, 0, 1)",
    emphasized: "cubic-bezier(0.3, 0, 0, 1.2)"
  }
};

const layout = { sidebarWidth: 260, sidebarCollapsed: 72 };

const tokens = {
  colors,
  brand,
  spacing,
  radius,
  shadows,
  typography,
  motion,
  layout
};

module.exports = tokens;
module.exports.default = tokens;
