const tokens = require("./src/theme/tokens");

const px = scale =>
  Object.fromEntries(
    Object.entries(scale).map(([key, value]) => [
      key,
      typeof value === "number" ? `${value}px` : value
    ])
  );
const ms = scale =>
  Object.fromEntries(
    Object.entries(scale).map(([key, value]) => [key, `${value}ms`])
  );

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/components/ui/sign-in.tsx"],
  darkMode: "class",
  // No reset or generic utilities may leak into the existing Material-UI screens.
  corePlugins: { preflight: false },
  important: ".ew-sign-in",
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background) / <alpha-value>)",
        foreground: "hsl(var(--foreground) / <alpha-value>)",
        primary: {
          DEFAULT: "hsl(var(--primary) / <alpha-value>)",
          foreground: "hsl(var(--primary-foreground) / <alpha-value>)"
        },
        border: "hsl(var(--border) / <alpha-value>)",
        card: "hsl(var(--card) / <alpha-value>)",
        muted: { foreground: "hsl(var(--muted-foreground) / <alpha-value>)" },
        secondary: "hsl(var(--secondary) / <alpha-value>)",
        // Tokens globais (theme/tokens.js), resolvidos pelas variaveis CSS.
        ew: {
          bg: "var(--ew-bg)",
          surface: "var(--ew-surface)",
          soft: "var(--ew-soft)",
          text: "var(--ew-text)",
          muted: "var(--ew-muted)",
          border: "var(--ew-border)",
          primary: "var(--ew-primary)",
          accent: tokens.brand.accent,
          success: tokens.brand.success,
          warning: tokens.brand.warning,
          danger: tokens.brand.danger
        }
      },
      spacing: Object.fromEntries(
        Object.entries(tokens.spacing).map(([key, value]) => [
          `ew-${String(key).replace(".", "_")}`,
          `${value}px`
        ])
      ),
      borderRadius: Object.fromEntries(
        Object.entries(px(tokens.radius)).map(([key, value]) => [
          `ew-${key}`,
          value
        ])
      ),
      boxShadow: Object.fromEntries(
        Object.entries(tokens.shadows).map(([key, value]) => [
          `ew-${key}`,
          value
        ])
      ),
      fontFamily: { ew: [tokens.typography.fontFamily] },
      fontSize: px(tokens.typography.size),
      transitionDuration: ms(tokens.motion.duration),
      transitionTimingFunction: {
        ew: tokens.motion.easing.standard,
        "ew-emphasized": tokens.motion.easing.emphasized
      }
    }
  },
  plugins: []
};
