import React, { useContext } from "react";
import { Modal } from "@material-ui/core";
import { Loader2, X } from "lucide-react";

import ColorModeContext from "../../layout/themeContext";
import { reRootClass } from "../../theme/reFlags";
import { i18n } from "../../translate/i18n";

import "./re-modais.css";

// Janela do rebrand (.r-dialog do design). Usa o Modal do MUI para manter
// portal, foco preso e Esc, mas desenha a janela com as classes do design
// (.r-dialog / .r-dialog-head / .r-dialog-body / .r-dialog-foot) sobre o
// palco .re-modal (scrim com blur). Carrega os tokens .re por conta propria
// porque o portal sai da casca logada (e no stardew so entram os claros).
const ReDialog = ({
  open,
  onClose,
  title,
  lead,
  ariaLabel,
  wide = false,
  closeDisabled = false,
  bodyStyle,
  footer,
  onSubmit,
  children
}) => {
  const Box = onSubmit ? "form" : "div";
  const { colorMode } = useContext(ColorModeContext) || {};
  const themeName = colorMode?.themeName || "light";
  const rootClass = reRootClass({
    mode: themeName === "dark" ? "dark" : "light",
    isStardew: themeName === "stardew"
  });

  const handleScrim = event => {
    if (event.target === event.currentTarget && !closeDisabled) onClose();
  };

  return (
    <Modal
      open={!!open}
      onClose={() => {
        if (!closeDisabled) onClose();
      }}
      hideBackdrop
      className={`${rootClass} re-modal`}
      onMouseDown={handleScrim}
    >
      <Box
        {...(onSubmit ? { onSubmit, noValidate: true } : {})}
        className={`r-dialog${wide ? " re-wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel || title}
        tabIndex={-1}
      >
        <div className="r-dialog-head">
          <div className="r-sp">
            <h2>{title}</h2>
            {lead ? <p>{lead}</p> : null}
          </div>
          <button
            type="button"
            className="r-ib"
            aria-label={i18n.t("reF2C.common.close")}
            disabled={closeDisabled}
            onClick={() => onClose()}
          >
            <X size={16} strokeWidth={1.75} />
          </button>
        </div>
        <div className="r-dialog-body" style={bodyStyle}>
          {children}
        </div>
        {footer ? <div className="r-dialog-foot">{footer}</div> : null}
      </Box>
    </Modal>
  );
};

// Botao de confirmacao do design (.r-btn) com indicador de envio.
export const ReButton = ({
  loading = false,
  className = "r-btn",
  children,
  disabled,
  ...rest
}) => (
  <button
    type="button"
    className={className}
    disabled={disabled || loading}
    aria-busy={loading || undefined}
    {...rest}
  >
    {loading ? (
      <Loader2
        size={16}
        strokeWidth={1.75}
        style={{ animation: "r-turn .8s linear infinite" }}
      />
    ) : null}
    {children}
  </button>
);

export default ReDialog;
