// Tema do Material-UI para o sistema logado redesenhado (.re).
// Os valores vem do re.css do design: os componentes MUI existentes (botoes,
// campos, cartoes, abas, tabelas, menus, dialogos) passam a seguir a fundacao
// nova sem mudar logica. As cores das regras usam as variaveis CSS do re.css
// (validas em html.re-on, posto pelo ReScope), entao seguem a marca da
// empresa e o modo escuro sem recriar o tema. A paleta do MUI precisa de cores
// reais (funcoes fade/darken), por isso repete os hex do design aqui.

import { brandShades } from "./brandShades";
import { RE_FONT, RE_GEIST_SCOPE } from "./reFlags";
import tokens from "./tokens";

// Hex do re.css (.re e .re.dark). Mantenha em sincronia com theme/re.css.
export const reColors = {
  light: {
    ground: "#F6F8FB",
    paper: "#FFFFFF",
    wash: "#F1F4F8",
    wash2: "#E7ECF2",
    ink: "#161D27",
    ink2: "#394656",
    muted: "#576574",
    faint: "#6B7786",
    line: "#DCE3EB",
    line2: "#EAEEF3",
    signal: "#FF6A00",
    signalWash: "#FFF1E6",
    signalInk: "#9A3D00",
    ok: "#12A46B",
    okWash: "#E7F6EF",
    okInk: "#0A6B45",
    bad: "#E5484D",
    badWash: "#FDEDED",
    badInk: "#A8262B",
    scrim: "rgba(22,29,39,.32)"
  },
  dark: {
    ground: "#0B0F15",
    paper: "#141A23",
    wash: "#1B232E",
    wash2: "#242E3B",
    ink: "#F1F4F8",
    ink2: "#D2D9E2",
    muted: "#9CA9B8",
    faint: "#8593A3",
    line: "#2A3542",
    line2: "#212A36",
    signal: "#FF8A3D",
    signalWash: "#33200F",
    signalInk: "#FFC59B",
    ok: "#3DD598",
    okWash: "#0F2A20",
    okInk: "#8FE9C2",
    bad: "#FF6B6F",
    badWash: "#351619",
    badInk: "#FFB3B5",
    scrim: "rgba(4,7,11,.6)"
  }
};

// Mesmos nomes de coresInterface (identidadeVisual.js) para o App.js trocar
// de fonte de cores sem mudar o resto do tema.
export const reCores = modo => {
  const c = modo === "dark" ? reColors.dark : reColors.light;
  return {
    fundo: c.ground,
    superficie: c.paper,
    suave: c.wash,
    texto: c.ink,
    secundario: c.muted,
    borda: c.line
  };
};

export const reFontFamily =
  RE_GEIST_SCOPE === "app" ? RE_FONT : tokens.typography.fontFamily;

export const reTypography = {
  fontFamily: reFontFamily,
  fontSize: 14,
  fontWeightMedium: 500,
  // .r-title
  h4: {
    fontSize: 28,
    lineHeight: 1.12,
    fontWeight: 500,
    letterSpacing: "-.04em"
  },
  // .r-dialog-head h2
  h5: { fontSize: 20, fontWeight: 500, letterSpacing: "-.03em" },
  // .r-h2
  h6: { fontSize: 15, fontWeight: 600, letterSpacing: "-.01em" },
  body1: { fontSize: 14, lineHeight: 1.5 },
  // .r-sub
  body2: { fontSize: 13 },
  // .r-hint
  caption: { fontSize: 12.5, lineHeight: 1.45 },
  button: { textTransform: "none", fontWeight: 500, fontSize: 13.5 }
};

// Paleta do MUI no modo .re. `brandSource` = cor primaria salva da empresa.
export const rePalette = (modo, brandSource) => {
  const c = modo === "dark" ? reColors.dark : reColors.light;
  const s = brandShades(brandSource);
  const dark = modo === "dark";
  return {
    type: modo,
    primary: {
      main: dark ? s.accentDark : s.brand,
      dark: dark ? s.hoverDark : s.hover,
      light: dark ? s.washDark : s.wash,
      contrastText: dark ? s.onAccentDark : s.onBrand
    },
    error: { main: c.bad, light: c.badWash, dark: c.badInk },
    success: { main: c.ok, light: c.okWash, dark: c.okInk },
    warning: { main: c.signal, light: c.signalWash, dark: c.signalInk },
    text: { primary: c.ink, secondary: c.muted, disabled: c.faint },
    divider: c.line,
    background: { default: c.ground, paper: c.paper },
    action: { hover: c.wash, selected: c.wash2 }
  };
};

const ease = "cubic-bezier(.22,.8,.24,1)";
const focusRing = "0 0 0 3px color-mix(in srgb,var(--accent) 16%,transparent)";

// Overrides do MUI com os valores das classes do re.css.
export const criarAjustesRe = () => ({
  MuiInputLabel: { outlined: { "&$shrink": { whiteSpace: "nowrap" } } },
  // .r-btn (+ .acc, .ghost, .sm, .lg)
  MuiButton: {
    root: {
      height: 36,
      padding: "0 15px",
      borderRadius: 999,
      fontSize: 13.5,
      fontWeight: 500,
      whiteSpace: "nowrap",
      color: "var(--ink)",
      transition: "background .15s,border-color .15s,transform .12s,color .15s",
      "&:hover": { backgroundColor: "var(--wash)" },
      "&:active": { transform: "scale(.975)" }
    },
    label: { gap: 8 },
    text: { padding: "0 15px", color: "var(--ink-2)" },
    textPrimary: {
      color: "var(--accent)",
      "&:hover": { backgroundColor: "var(--wash)" }
    },
    outlined: {
      padding: "0 15px",
      border: "1px solid var(--line)",
      backgroundColor: "var(--paper)",
      "&:hover": { backgroundColor: "var(--wash)" }
    },
    outlinedPrimary: {
      color: "var(--accent)",
      border: "1px solid var(--accent-line)",
      "&:hover": {
        border: "1px solid var(--accent-line)",
        backgroundColor: "var(--accent-wash)"
      }
    },
    contained: {
      boxShadow: "none",
      border: "1px solid var(--line)",
      backgroundColor: "var(--paper)",
      color: "var(--ink)",
      "&:hover": { boxShadow: "none", backgroundColor: "var(--wash)" },
      "&:active": { boxShadow: "none" }
    },
    containedPrimary: {
      border: "1px solid var(--accent)",
      backgroundColor: "var(--accent)",
      color: "var(--on-accent)",
      "&:hover": {
        backgroundColor: "color-mix(in srgb,var(--accent) 90%,var(--ink))"
      }
    },
    containedSizeSmall: { height: 30, padding: "0 12px", fontSize: 13 },
    outlinedSizeSmall: { height: 30, padding: "0 12px", fontSize: 13 },
    textSizeSmall: { height: 30, padding: "0 12px", fontSize: 13 },
    sizeSmall: { height: 30, padding: "0 12px", fontSize: 13 },
    containedSizeLarge: { height: 44, padding: "0 20px", fontSize: 14.5 },
    outlinedSizeLarge: { height: 44, padding: "0 20px", fontSize: 14.5 },
    textSizeLarge: { height: 44, padding: "0 20px", fontSize: 14.5 },
    sizeLarge: { height: 44, padding: "0 20px", fontSize: 14.5 }
  },
  // .r-ib
  MuiIconButton: {
    root: {
      color: "var(--muted)",
      transition: "background .12s,color .12s",
      "&:hover": { backgroundColor: "var(--wash)", color: "var(--ink)" }
    }
  },
  // .r-in / .r-sel / .r-ta
  MuiOutlinedInput: {
    root: {
      borderRadius: 10,
      backgroundColor: "var(--paper)",
      fontSize: 14,
      transition: "box-shadow .15s",
      "&:hover $notchedOutline": { borderColor: "var(--line)" },
      "&$focused": { boxShadow: focusRing },
      "&$focused $notchedOutline": {
        borderColor: "var(--accent)",
        borderWidth: 1
      },
      "&$error $notchedOutline": { borderColor: "var(--bad)" }
    },
    notchedOutline: {
      borderColor: "var(--line)",
      transition: "border-color .15s"
    },
    input: {
      padding: "10.5px 12px",
      "&::placeholder": { color: "var(--faint)", opacity: 1 }
    },
    inputMarginDense: { paddingTop: 10, paddingBottom: 10 },
    multiline: { padding: "10px 12px" }
  },
  MuiInputBase: { root: { fontSize: 14 } },
  // .r-hint
  MuiFormHelperText: {
    root: { fontSize: 12.5, lineHeight: 1.45, color: "var(--muted)" }
  },
  // .r-card (elevation1) / .r-menu (popovers) / .r-dialog
  MuiPaper: {
    rounded: { borderRadius: 16 },
    elevation1: { boxShadow: "inset 0 0 0 1px var(--line)" },
    outlined: { border: 0, boxShadow: "inset 0 0 0 1px var(--line)" }
  },
  MuiPopover: {
    paper: { borderRadius: 14, boxShadow: "var(--shadow-pop)" }
  },
  MuiMenu: { list: { padding: 6 } },
  // .r-mi
  MuiMenuItem: {
    root: {
      minHeight: 34,
      padding: "0 10px",
      gap: 10,
      borderRadius: 8,
      fontSize: 13.5,
      color: "var(--ink-2)",
      "&:hover": { backgroundColor: "var(--wash)", color: "var(--ink)" },
      "&$selected, &$selected:hover": {
        backgroundColor: "var(--wash)",
        color: "var(--ink)"
      }
    }
  },
  // .r-dialog
  MuiDialog: {
    root: {
      "& .MuiBackdrop-root": {
        backgroundColor: "var(--scrim)",
        backdropFilter: "blur(6px)",
        WebkitBackdropFilter: "blur(6px)"
      }
    },
    paper: { borderRadius: 20, boxShadow: "var(--shadow-pop)" }
  },
  MuiDialogTitle: {
    root: {
      padding: "22px 24px 0",
      "& h2": { fontSize: 20, fontWeight: 500, letterSpacing: "-.03em" }
    }
  },
  MuiDialogContent: { root: { padding: "18px 24px 22px" } },
  MuiDialogActions: {
    root: {
      padding: "14px 24px",
      gap: 8,
      backgroundColor: "var(--wash)",
      borderTop: "1px solid var(--line-2)"
    }
  },
  // .r-table
  MuiTableCell: {
    root: {
      borderBottom: "1px solid var(--line-2)",
      padding: "13px 12px",
      fontSize: 14,
      verticalAlign: "middle"
    },
    head: {
      backgroundColor: "transparent",
      color: "var(--muted)",
      fontSize: 12.5,
      fontWeight: 500,
      padding: "0 12px 10px",
      borderBottom: "1px solid var(--line)",
      whiteSpace: "nowrap"
    },
    stickyHeader: { backgroundColor: "var(--paper)" }
  },
  MuiTableRow: {
    root: {
      transition: "background .12s",
      "&$hover:hover": { backgroundColor: "var(--wash)" },
      "&$selected, &$selected:hover": {
        backgroundColor: "var(--accent-wash)"
      }
    }
  },
  // .r-tabs / .r-tab
  MuiTabs: {
    root: { minHeight: 0, boxShadow: "inset 0 -1px 0 var(--line-2)" },
    indicator: {
      height: 2,
      borderRadius: "2px 2px 0 0",
      backgroundColor: "var(--ink)"
    }
  },
  MuiTab: {
    root: {
      textTransform: "none",
      minHeight: 0,
      minWidth: 0,
      "@media (min-width: 600px)": { minWidth: 0 },
      padding: "10px 0 13px",
      marginRight: 24,
      fontSize: 14,
      fontWeight: 450,
      whiteSpace: "nowrap",
      transition: "color .15s",
      "&:hover": { color: "var(--ink)" },
      "&$selected": { color: "var(--ink)", fontWeight: 500 }
    },
    textColorInherit: { opacity: 1, color: "var(--muted)" },
    textColorPrimary: {
      color: "var(--muted)",
      "&$selected": { color: "var(--ink)" }
    }
  },
  // .r-badge
  MuiChip: {
    root: {
      height: 22,
      borderRadius: 999,
      fontSize: 12,
      fontWeight: 500
    },
    label: { padding: "0 9px" },
    sizeSmall: { height: 22 }
  },
  // .r-sw
  MuiSwitch: {
    root: { width: 36, height: 22, padding: 0, overflow: "visible" },
    switchBase: {
      padding: 2,
      color: "#fff",
      "&$checked": { transform: "translateX(14px)", color: "#fff" },
      "&$checked + $track": {
        backgroundColor: "var(--accent)",
        opacity: 1
      },
      transition: `transform .26s ${ease}`
    },
    colorPrimary: { "&$checked": { color: "#fff" } },
    colorSecondary: { "&$checked": { color: "#fff" } },
    thumb: {
      width: 18,
      height: 18,
      boxShadow: "0 1px 2px rgba(0,0,0,.25)"
    },
    track: {
      borderRadius: 999,
      backgroundColor: "var(--wash-2)",
      opacity: 1,
      transition: "background .2s"
    },
    sizeSmall: { width: 36, height: 22, padding: 0 }
  },
  MuiTooltip: { tooltip: { borderRadius: 6, fontSize: 12 } },
  MuiDivider: { root: { backgroundColor: "var(--line-2)" } },
  MuiBadge: {
    // .r-count
    badge: {
      fontSize: 11.5,
      fontWeight: 600,
      fontVariantNumeric: "tabular-nums"
    }
  },
  MuiLinearProgress: {
    // .r-meter
    root: { height: 6, borderRadius: 999 },
    colorPrimary: { backgroundColor: "var(--wash-2)" },
    barColorPrimary: { backgroundColor: "var(--accent)", borderRadius: 999 }
  }
});
