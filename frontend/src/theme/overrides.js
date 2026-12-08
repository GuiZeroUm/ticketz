import { coresInterface } from "./identidadeVisual";
import tokens from "./tokens";

const { radius, spacing, typography, motion } = tokens;

const criarAjustesVisuais = modo => {
  const cores = coresInterface(modo);
  return {
    MuiInputLabel: { outlined: { "&$shrink": { whiteSpace: "nowrap" } } },
    MuiButton: {
      root: {
        borderRadius: radius.sm,
        minHeight: 36,
        padding: `${spacing[1]}px ${spacing[2]}px`,
        transition: `background-color ${motion.duration.fast}ms ${motion.easing.standard}`
      },
      contained: { boxShadow: "none", "&:hover": { boxShadow: "none" } },
      outlined: { borderColor: cores.borda }
    },
    MuiPaper: {
      rounded: { borderRadius: radius.md },
      elevation1: { boxShadow: "none", border: `1px solid ${cores.borda}` },
      outlined: { borderColor: cores.borda }
    },
    MuiOutlinedInput: {
      root: { borderRadius: radius.sm, backgroundColor: cores.superficie },
      notchedOutline: { borderColor: cores.borda },
      input: { padding: "12px 14px" },
      inputMarginDense: { paddingTop: 10, paddingBottom: 10 }
    },
    MuiTableCell: {
      root: {
        borderBottom: `1px solid ${cores.borda}`,
        padding: "14px 16px",
        fontSize: 13
      },
      head: {
        backgroundColor: cores.suave,
        color: cores.secundario,
        fontWeight: 600,
        fontSize: 12
      }
    },
    MuiTab: {
      root: {
        textTransform: "none",
        minHeight: 40,
        fontSize: 13,
        fontWeight: 500
      }
    },
    MuiTabs: { root: { minHeight: 40 } },
    MuiChip: {
      root: { borderRadius: radius.xs, fontSize: typography.size.sm }
    },
    MuiDialog: { paper: { borderRadius: radius.lg } },
    MuiTooltip: {
      tooltip: { borderRadius: radius.xs, fontSize: typography.size.sm }
    },
    MuiDivider: { root: { backgroundColor: cores.borda } }
  };
};

export default criarAjustesVisuais;
