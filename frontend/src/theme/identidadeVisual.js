import tokens from "./tokens";

const { typography, colors } = tokens;

export const fonteInterface = typography.fontFamily;

// Mantem os nomes historicos usados no tema, agora derivados de tokens.js.
export const coresInterface = modo => {
  const cores = modo === "dark" ? colors.dark : colors.light;
  return {
    fundo: cores.bg,
    superficie: cores.surface,
    suave: cores.soft,
    texto: cores.text,
    secundario: cores.muted,
    borda: cores.border
  };
};

export const tipografiaInterface = {
  fontFamily: fonteInterface,
  fontSize: typography.size.base,
  h4: {
    fontSize: 30,
    fontWeight: typography.weight.semibold,
    letterSpacing: typography.tracking.snug
  },
  h5: {
    fontSize: typography.size["2xl"],
    fontWeight: typography.weight.semibold,
    letterSpacing: typography.tracking.snug
  },
  h6: { fontSize: typography.size.xl, fontWeight: typography.weight.semibold },
  button: {
    textTransform: "none",
    fontWeight: typography.weight.semibold,
    fontSize: typography.size.base
  }
};
