// Janela .r-dialog do design (cabeçalho, corpo, rodapé) usada pelas
// janelas próprias da tela Contatos: Importar planilha, Pôr numa lista e
// Excluir contato. Também usada pelas janelas próprias de Filas e Canais
// (textos do rodapé por prop). O Dialog do MUI dá portal, foco e Esc; o
// visual é o do re.css. O modal de novo/editar contato NÃO passa por aqui
// (é da F2).
import React from "react";
import Dialog from "@material-ui/core/Dialog";
import { X } from "lucide-react";
import { t } from "./contatosDados";
import useClasseRe from "./useClasseRe";
import "./contatos.css";

const papel = {
  style: {
    background: "transparent",
    boxShadow: "none",
    overflow: "visible",
    margin: 24,
    width: "min(520px, calc(100% - 48px))",
    maxWidth: "none"
  }
};
const fundo = {
  style: {
    background: "var(--scrim)",
    backdropFilter: "blur(6px)",
    WebkitBackdropFilter: "blur(6px)"
  }
};

export default function JanelaContatos({
  aberta,
  aoFechar,
  titulo,
  lead,
  children,
  okTxt,
  okDesabilitado,
  aoConfirmar,
  perigo,
  ocupado,
  cancelarTxt,
  fecharTxt,
  extra
}) {
  const classeRe = useClasseRe();
  return (
    <Dialog
      open={!!aberta}
      onClose={aoFechar}
      PaperProps={papel}
      BackdropProps={fundo}
      aria-label={titulo}
    >
      <div className={`${classeRe} ct-portal`}>
        <div className="r-dialog" role="document" style={{ width: "100%" }}>
          <div className="r-dialog-head">
            <div className="r-sp">
              <h2>{titulo}</h2>
              {lead && <p>{lead}</p>}
            </div>
            <button
              type="button"
              className="r-ib"
              aria-label={fecharTxt || t("janela.fechar")}
              onClick={aoFechar}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <div
            className="r-dialog-body"
            style={{ flexDirection: "row", flexWrap: "wrap", gap: 14 }}
          >
            {children}
          </div>
          <div className="r-dialog-foot">
            {extra && (
              <button
                type="button"
                className="r-btn ghost danger"
                style={{ marginRight: "auto" }}
                onClick={extra.aoClicar}
                disabled={!!ocupado}
              >
                {extra.txt}
              </button>
            )}
            <button type="button" className="r-btn ghost" onClick={aoFechar}>
              {okTxt
                ? cancelarTxt || t("janela.cancelar")
                : fecharTxt || t("janela.fechar")}
            </button>
            {okTxt && (
              <button
                type="button"
                className={perigo ? "r-btn bad" : "r-btn pri"}
                onClick={aoConfirmar}
                disabled={!!okDesabilitado || !!ocupado}
                style={okDesabilitado || ocupado ? { opacity: 0.5 } : undefined}
              >
                {okTxt}
              </button>
            )}
          </div>
        </div>
      </div>
    </Dialog>
  );
}
