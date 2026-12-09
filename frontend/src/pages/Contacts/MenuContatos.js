// Menu .r-menu/.r-mi do design (ReContatos: menu da linha, Etiqueta,
// Filtros e Etiquetar). Vai por portal (Popover do MUI) e usa as classes
// do re.css como estão. Item com `motivo` fica visível e desabilitado, com
// o motivo no tooltip.
import React from "react";
import Popover from "@material-ui/core/Popover";
import Tooltip from "@material-ui/core/Tooltip";
import useClasseRe from "./useClasseRe";
import "./contatos.css";

const papel = {
  style: {
    background: "transparent",
    boxShadow: "none",
    overflow: "visible",
    marginTop: 6
  }
};

export default function MenuContatos({ ancora, aoFechar, itens, rotulo }) {
  const classeRe = useClasseRe();
  return (
    <Popover
      open={!!ancora}
      anchorEl={ancora}
      onClose={aoFechar}
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      transformOrigin={{ vertical: "top", horizontal: "right" }}
      PaperProps={papel}
    >
      <div className={`${classeRe} ct-portal`}>
        <div className="r-menu" role="menu" aria-label={rotulo}>
          {(itens || []).filter(Boolean).map(item => {
            const Icone = item.icone;
            const botao = (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                className={
                  "r-mi" +
                  (item.perigo ? " danger" : "") +
                  (item.on ? " on" : "") +
                  (item.motivo ? " ct-off" : "")
                }
                disabled={!!item.motivo}
                aria-disabled={item.motivo ? true : undefined}
                onClick={() => {
                  aoFechar();
                  if (item.aoClicar) item.aoClicar();
                }}
              >
                {Icone && (
                  <Icone
                    size={16}
                    aria-hidden="true"
                    color={item.cor || undefined}
                  />
                )}
                {item.nome}
              </button>
            );
            return item.motivo ? (
              <Tooltip key={item.id} title={item.motivo} arrow placement="left">
                <span className="ct-tip ct-tip-block">{botao}</span>
              </Tooltip>
            ) : (
              botao
            );
          })}
        </div>
      </div>
    </Popover>
  );
}
