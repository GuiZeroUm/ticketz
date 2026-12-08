import React, { useContext, useEffect, useState } from "react";
import Skeleton from "@material-ui/lab/Skeleton";
import { Star } from "lucide-react";
import { SocketContext } from "../../context/Socket/SocketContext.js";
import { i18n } from "../../translate/i18n";
import { formatTimeInterval } from "../../helpers/formatTimeInterval.js";
import { corAvatar } from "../../helpers/coresAvatar";
import { getInitials } from "../../helpers/getInitials";

function Estrelas({ rating }) {
  const nota = rating === null || rating === undefined ? 0 : Math.trunc(rating);
  const rotulo = `${i18n.t("common.rating")}: ${nota.toFixed(1)}`;
  return (
    <span className="painel-estrelas" role="img" aria-label={rotulo}>
      {[1, 2, 3, 4, 5].map(posicao => (
        <Star
          key={posicao}
          size={12}
          aria-hidden="true"
          className={posicao <= nota ? "is-cheia" : ""}
        />
      ))}
    </span>
  );
}

// Tabela de atendentes com o mesmo comportamento de TableAttendantsStatus
// (status online atualizado via socket), no visual novo.
export default function TabelaDesempenho({ attendants: carregados, loading }) {
  const socketManager = useContext(SocketContext);
  const [atendentes, setAtendentes] = useState(carregados || []);

  useEffect(() => {
    if (carregados) {
      setAtendentes(carregados);
    }
  }, [carregados]);

  useEffect(() => {
    const socket = socketManager.GetSocket();
    const atualizar = ({ userId, online }) => {
      setAtendentes(anteriores =>
        anteriores.map(atendente =>
          atendente.id === userId ? { ...atendente, online } : atendente
        )
      );
    };

    socket.on("userOnlineChange", atualizar);

    return () => {
      socket.disconnect();
    };
  }, [socketManager]);

  if (loading) {
    return <Skeleton variant="rect" height={150} />;
  }

  return (
    <div className="painel-tabela-rolagem">
      <table className="painel-tabela-dados">
        <thead>
          <tr>
            <th>{i18n.t("common.user")}</th>
            <th>{i18n.t("common.rating")}</th>
            <th>{i18n.t("dashboard.totalTickets")}</th>
            <th>{i18n.t("dashboard.ticketsOpen")}</th>
            <th>{i18n.t("dashboard.ticketsDone")}</th>
            <th>{i18n.t("dashboard.avgWaitTime")}</th>
            <th>{i18n.t("dashboard.avgServiceTime")}</th>
            <th>{i18n.t("dashboard.userCurrentStatus")}</th>
          </tr>
        </thead>
        <tbody>
          {atendentes.map(atendente => (
            <tr key={atendente.id}>
              <td>
                <span className="painel-usuario">
                  <span
                    className="painel-avatar"
                    style={{ background: corAvatar(atendente.name) }}
                    aria-hidden="true"
                  >
                    {getInitials(atendente.name)}
                  </span>
                  {atendente.name}
                </span>
              </td>
              <td>
                <Estrelas rating={atendente.averageRating} />
              </td>
              <td>{atendente.totalTickets}</td>
              <td>{atendente.openTickets}</td>
              <td>{atendente.closedTickets}</td>
              <td>{formatTimeInterval(atendente.avgWaitTime, 2)}</td>
              <td>{formatTimeInterval(atendente.avgServiceTime, 2)}</td>
              <td>
                <span
                  className={`painel-status${atendente.online ? " is-online" : ""}`}
                  role="img"
                  aria-label={i18n.t(
                    atendente.online
                      ? "rebrand.main.online"
                      : "rebrand.main.offline"
                  )}
                  title={i18n.t(
                    atendente.online
                      ? "rebrand.main.online"
                      : "rebrand.main.offline"
                  )}
                />
              </td>
            </tr>
          ))}
          {!atendentes.length && (
            <tr>
              <td colSpan={8} className="painel-tabela-vazia">
                {i18n.t("visual.semResultados")}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
