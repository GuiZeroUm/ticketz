// Tabela .r-table de ReContatos: [checkbox] · Nome (avatar com iniciais +
// nome + telefone) · E-mail · Etiquetas · Última conversa · [ações].
import React from "react";
import Tooltip from "@material-ui/core/Tooltip";
import { Check, MessageCircle, Ellipsis } from "lucide-react";
import { t, iniciais, classeAvatar, formatarTelefone } from "./contatosDados";

export default function TabelaContatos({
  contatos,
  selecionavel,
  selecao,
  aoAlternar,
  todos,
  aoAlternarTodos,
  aoAbrirConversa,
  aoMenu
}) {
  return (
    <table className="r-table">
      <thead>
        <tr>
          {selecionavel && (
            <th style={{ width: 44 }}>
              <button
                type="button"
                className={"r-chk" + (todos ? " on" : "")}
                aria-label={t("tabela.selecionarTodos")}
                aria-pressed={todos}
                onClick={aoAlternarTodos}
              >
                <Check size={12} strokeWidth={3} aria-hidden="true" />
              </button>
            </th>
          )}
          <th>{t("tabela.nome")}</th>
          <th>{t("tabela.email")}</th>
          <th>{t("tabela.etiquetas")}</th>
          <th>
            <Tooltip title={t("tabela.ultimaSemApi")} arrow>
              <span className="ct-th-off">{t("tabela.ultima")}</span>
            </Tooltip>
          </th>
          <th />
        </tr>
      </thead>
      <tbody>
        {contatos.map(contato => {
          const on = !!selecao[contato.id];
          const conversa = (
            <button
              type="button"
              className={"r-ib" + (contato.isGroup ? " ct-off" : "")}
              aria-label={t("tabela.abrirConversa")}
              disabled={contato.isGroup}
              onClick={() => aoAbrirConversa(contato)}
            >
              <MessageCircle size={18} aria-hidden="true" />
            </button>
          );
          return (
            <tr key={contato.id} className={on ? "on" : ""}>
              {selecionavel && (
                <td>
                  <button
                    type="button"
                    className={"r-chk" + (on ? " on" : "")}
                    aria-label={t("tabela.selecionarContato", {
                      nome: contato.name
                    })}
                    aria-pressed={on}
                    onClick={() => aoAlternar(contato.id)}
                  >
                    <Check size={12} strokeWidth={3} aria-hidden="true" />
                  </button>
                </td>
              )}
              <td>
                <span className="r-who">
                  <span className={`r-av ${classeAvatar(contato.id)}`}>
                    {iniciais(contato.name)}
                  </span>
                  <span>
                    <b>{contato.name}</b>
                    <small className="num">
                      {formatarTelefone(contato.number)}
                    </small>
                  </span>
                </span>
              </td>
              <td className="dim">{contato.email || ""}</td>
              <td>
                <span className="r-f" style={{ gap: 6, flexWrap: "wrap" }}>
                  {(contato.tags || []).map(tag => (
                    <span className="r-tag" key={tag.id}>
                      <i style={{ background: tag.color }} />
                      {tag.name}
                    </span>
                  ))}
                </span>
              </td>
              <td className="dim" />
              <td className="act">
                {contato.isGroup ? (
                  <Tooltip title={t("tabela.grupoSemConversa")} arrow>
                    <span className="ct-tip">{conversa}</span>
                  </Tooltip>
                ) : (
                  conversa
                )}
                <button
                  type="button"
                  className="r-ib"
                  aria-label={t("tabela.maisAcoes")}
                  aria-haspopup="menu"
                  onClick={e => aoMenu(e.currentTarget, contato)}
                >
                  <Ellipsis size={18} aria-hidden="true" />
                </button>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
