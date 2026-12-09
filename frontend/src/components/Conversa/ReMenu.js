import React from "react";
import Popover from "@material-ui/core/Popover";
import Tooltip from "@material-ui/core/Tooltip";

// Menu .r-menu do design (itens .r-mi com icone Lucide 16px). Item sem
// suporte no modo atual fica visivel, desabilitado e com tooltip.
export default function ReMenu({ anchorEl, open, onClose, itens, label }) {
  return (
    <Popover
      open={open}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      transformOrigin={{ vertical: "top", horizontal: "right" }}
      PaperProps={{
        className: "r-menu ref2b-menu",
        role: "menu",
        "aria-label": label
      }}
    >
      {itens.filter(Boolean).map(item => {
        const Icone = item.icone;
        const botao = (
          <button
            key={item.id}
            type="button"
            role="menuitem"
            className={`r-mi${item.danger ? " danger" : ""}`}
            disabled={item.disabled}
            aria-disabled={item.disabled || undefined}
            onClick={() => {
              if (item.disabled) return;
              onClose();
              item.onClick && item.onClick();
            }}
          >
            {Icone && <Icone size={16} strokeWidth={1.75} />}
            {item.rotulo}
          </button>
        );
        if (!item.tooltip) return botao;
        return (
          <Tooltip key={item.id} title={item.tooltip} placement="left">
            <span className="ref2b-mi-wrap">{botao}</span>
          </Tooltip>
        );
      })}
    </Popover>
  );
}
