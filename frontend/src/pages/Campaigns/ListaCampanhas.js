import React from "react";
import { Link } from "react-router-dom";
import { Tooltip } from "@material-ui/core";
import * as Menu from "@radix-ui/react-dropdown-menu";
import {
  Ellipsis,
  Megaphone,
  Pause,
  Pencil,
  Eye,
  Play,
  Copy,
  ChartColumn,
  Trash2
} from "lucide-react";
import { i18n } from "../../translate/i18n";
import { useDate } from "../../hooks/useDate";

const ESTADOS = {
  INATIVA: { chave: "inativa", badge: "" },
  PROGRAMADA: { chave: "agendada", badge: "" },
  EM_ANDAMENTO: { chave: "andamento", badge: "acc" },
  CANCELADA: { chave: "pausada", badge: "warn" },
  FINALIZADA: { chave: "concluida", badge: "ok" }
};

const t = (chave, opcoes) =>
  i18n.t(`rebrand.campanhas.${chave}`, {
    interpolation: { escapeValue: false },
    ...opcoes
  });

function Metrica({ rotulo }) {
  // Entregues/respostas exigem confirmacao de entrega e vinculo resposta ->
  // campanha, que o backend ainda nao mede: visivel, sem numero, com motivo.
  return (
    <Tooltip title={t("semDadoTooltip")}>
      <span className="cmp-metrica off" aria-disabled="true">
        <b className="num">—</b>
        <span className="r-sub">{rotulo}</span>
      </span>
    </Tooltip>
  );
}

function Linha({ campanha, editar, excluir, pausar, retomar, relatorio }) {
  const { datetimeToClient } = useDate();
  const estado = ESTADOS[campanha.status] || ESTADOS.INATIVA;
  const lista = campanha.contactList?.name || t("semLista");
  const canal = campanha.whatsapp?.name;
  const detalhe =
    campanha.status === "PROGRAMADA" && campanha.scheduledAt
      ? t("detalheAgendada", {
          data: datetimeToClient(campanha.scheduledAt),
          lista
        })
      : canal
        ? t("detalhe", { lista, canal })
        : lista;
  const concluida = campanha.status === "FINALIZADA";
  const editavel =
    campanha.status === "INATIVA" ||
    (campanha.status === "PROGRAMADA" &&
      new Date(campanha.scheduledAt) > new Date(Date.now() + 3600000));
  return (
    <div className="r-row cmp-linha">
      <span className="cmp-nome">
        <b className="r-trunc">{campanha.name}</b>
        <span className="cmp-nome-sub">
          <span className={`r-badge ${estado.badge}`.trim()}>
            {t(`status.${estado.chave}`)}
          </span>
          <span className="r-sub r-trunc">{detalhe}</span>
        </span>
      </span>
      <span className="cmp-prog">
        <Tooltip title={t("progressoTooltip")}>
          <span className="cmp-prog-topo">
            <span className="num">
              {concluida ? t("status.concluida") : t("progressoIndisponivel")}
            </span>
          </span>
        </Tooltip>
        <span
          className={`r-meter${concluida ? " ok" : " vazio"}`}
          aria-hidden="true"
        >
          <i style={concluida ? { width: "100%" } : undefined} />
        </span>
      </span>
      <Metrica rotulo={t("entregues")} />
      <Metrica rotulo={t("respostas")} />
      <span className="cmp-acoes">
        {campanha.status === "EM_ANDAMENTO" && (
          <button
            type="button"
            className="r-btn sm"
            onClick={() => pausar(campanha)}
          >
            <Pause size={14} />
            {t("pausar")}
          </button>
        )}
        {campanha.status === "CANCELADA" && (
          <button
            type="button"
            className="r-btn sm"
            onClick={() => retomar(campanha)}
          >
            <Play size={14} />
            {t("retomar")}
          </button>
        )}
        <Link
          className="r-btn sm ghost"
          to={`/campaign/${campanha.id}/report`}
          onClick={event => {
            event.preventDefault();
            relatorio(campanha);
          }}
        >
          {t("relatorio")}
        </Link>
        <Menu.Root>
          <Menu.Trigger asChild>
            <button type="button" className="r-ib" aria-label={t("maisAcoes")}>
              <Ellipsis size={18} />
            </button>
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Content
              className="r-menu cmp-menu"
              align="end"
              sideOffset={6}
            >
              <Menu.Item className="r-mi" onSelect={() => editar(campanha)}>
                {editavel ? <Pencil size={16} /> : <Eye size={16} />}
                {t(editavel ? "menu.editar" : "menu.visualizar")}
              </Menu.Item>
              <Menu.Item className="r-mi" disabled title={t("duplicarTooltip")}>
                <Copy size={16} />
                {t("menu.duplicar")}
              </Menu.Item>
              <Menu.Item className="r-mi" onSelect={() => relatorio(campanha)}>
                <ChartColumn size={16} />
                {t("menu.relatorio")}
              </Menu.Item>
              <Menu.Item
                className="r-mi danger"
                onSelect={() => excluir(campanha)}
              >
                <Trash2 size={16} />
                {t("menu.excluir")}
              </Menu.Item>
            </Menu.Content>
          </Menu.Portal>
        </Menu.Root>
      </span>
    </div>
  );
}

export default function ListaCampanhas({
  campanhas,
  carregando,
  pagina,
  total,
  proxima,
  aoPaginar,
  ...acoes
}) {
  return (
    <>
      <div className="r-list div cmp-lista" aria-busy={carregando}>
        {campanhas.map(campanha => (
          <Linha key={campanha.id} campanha={campanha} {...acoes} />
        ))}
        {!carregando && campanhas.length === 0 && (
          <div className="r-empty">
            <Megaphone size={24} />
            {t("vazio")}
          </div>
        )}
      </div>
      {(pagina > 1 || proxima) && (
        <div className="cmp-rodape">
          <span>
            {i18n.t("visual.exibindo", { count: campanhas.length, total })}
          </span>
          <span className="r-f" style={{ gap: 8 }}>
            <button
              type="button"
              className="r-btn sm"
              disabled={pagina <= 1}
              onClick={() => aoPaginar(pagina - 1)}
            >
              {i18n.t("visual.anterior")}
            </button>
            <button
              type="button"
              className="r-btn sm"
              disabled={!proxima}
              onClick={() => aoPaginar(pagina + 1)}
            >
              {i18n.t("visual.proxima")}
            </button>
          </span>
        </div>
      )}
    </>
  );
}
