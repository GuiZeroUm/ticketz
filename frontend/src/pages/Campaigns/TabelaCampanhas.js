import React, { useMemo } from "react";
import {
  Pencil,
  Pause,
  Play,
  Trash2,
  ChartNoAxesCombined,
  Eye,
  MessageCircle
} from "lucide-react";
import { i18n } from "../../translate/i18n";
import {
  approvalReasonText,
  isCampaignEditable
} from "../../components/CampaignModal/approval";
import { useDate } from "../../hooks/useDate";
import TabelaDados from "../../components/TabelaDados";
import MenuAcoes from "../../components/interface/MenuAcoes";

const APROVACAO = ["EM_APROVACAO", "REPROVADA"];

// Segunda linha da campanha: a decisao da Meta, com o motivo quando recusada.
const decisaoMeta = campanha => {
  if (!campanha.composed) return null;
  if (campanha.status === "REPROVADA")
    return approvalReasonText(campanha.approvalReason);
  if (campanha.approvalStatus === "APPROVED")
    return i18n.t(
      campanha.status === "INATIVA"
        ? "campaigns.approval.lateBanner"
        : "campaigns.approval.approvedTag"
    );
  return null;
};

const estados = {
  INATIVA: "inativas",
  PROGRAMADA: "agendadas",
  EM_ANDAMENTO: "emAndamento",
  CANCELADA: "canceladas",
  FINALIZADA: "concluidas"
};

export default function TabelaCampanhas({
  campanhas,
  editar,
  excluir,
  pausar,
  retomar,
  relatorio,
  ...props
}) {
  const { datetimeToClient } = useDate();
  const colunas = useMemo(
    () => [
      {
        accessorKey: "name",
        header: i18n.t("visual.campanha"),
        enableHiding: false,
        cell: ({ row: { original: campanha } }) => (
          <div className="campanha-nome">
            <strong>{campanha.name}</strong>
            <small>
              {campanha.scheduledAt
                ? datetimeToClient(campanha.scheduledAt)
                : i18n.t("visual.semAgendamento")}
            </small>
            {decisaoMeta(campanha) && <small>{decisaoMeta(campanha)}</small>}
          </div>
        )
      },
      {
        id: "publico",
        header: i18n.t("visual.publico"),
        cell: ({ row }) => row.original.contactList?.name || "—"
      },
      {
        id: "conexao",
        header: i18n.t("visual.conexao"),
        cell: ({ row }) => (
          <span className="ew-badge">
            <MessageCircle size={13} />
            {row.original.whatsapp?.name || "—"}
          </span>
        )
      },
      {
        accessorKey: "completedAt",
        header: i18n.t("campaigns.table.completedAt"),
        cell: ({ getValue }) =>
          getValue()
            ? datetimeToClient(getValue())
            : i18n.t("visual.naoConcluida")
      },
      {
        accessorKey: "confirmation",
        header: i18n.t("visual.confirmacao"),
        cell: ({ getValue }) =>
          i18n.t(getValue() ? "visual.habilitada" : "visual.desabilitada")
      },
      {
        accessorKey: "status",
        header: i18n.t("campaigns.table.status"),
        cell: ({ getValue, row }) => (
          <span
            className={`ew-badge campanha-status estado-${getValue()}`}
            title={
              row.original.haltReason
                ? i18n.t("campaigns.report.halted", {
                    reason: i18n.t(
                      `campaigns.report.haltReasons.${row.original.haltReason}`
                    )
                  })
                : undefined
            }
          >
            <i />
            {APROVACAO.includes(getValue())
              ? i18n.t(`campaigns.approval.statuses.${getValue()}`)
              : i18n.t(`visual.${estados[getValue()] || "inativas"}`)}
            {row.original.haltReason ? " ⚠" : ""}
          </span>
        )
      },
      {
        id: "acoes",
        header: i18n.t("visual.acoes"),
        enableHiding: false,
        meta: { classe: "celula-acoes" },
        cell: ({ row: { original: campanha } }) => {
          const editavel = isCampaignEditable(campanha);
          return (
            <MenuAcoes
              rotulo={i18n.t("visual.acoesContato", { nome: campanha.name })}
              itens={[
                campanha.status === "EM_ANDAMENTO" && {
                  rotulo: i18n.t("visual.pausar"),
                  icone: Pause,
                  aoSelecionar: () => pausar(campanha)
                },
                campanha.status === "CANCELADA" &&
                  (!campanha.composed ||
                    campanha.approvalStatus === "APPROVED") && {
                    rotulo: i18n.t("visual.retomar"),
                    icone: Play,
                    aoSelecionar: () => retomar(campanha)
                  },
                {
                  rotulo: i18n.t("visual.relatorio"),
                  icone: ChartNoAxesCombined,
                  aoSelecionar: () => relatorio(campanha)
                },
                {
                  rotulo: i18n.t(
                    editavel ? "visual.editar" : "visual.visualizar"
                  ),
                  icone: editavel ? Pencil : Eye,
                  aoSelecionar: () => editar(campanha)
                },
                {
                  rotulo: i18n.t("visual.excluir"),
                  icone: Trash2,
                  perigo: true,
                  aoSelecionar: () => excluir(campanha)
                }
              ]}
            />
          );
        }
      }
    ],
    [editar, excluir, pausar, retomar, relatorio, datetimeToClient]
  );
  return (
    <TabelaDados
      {...props}
      dados={campanhas}
      colunas={colunas}
      ocultas={{ confirmation: false }}
      rotulo={i18n.t("visual.campanhas")}
    />
  );
}
