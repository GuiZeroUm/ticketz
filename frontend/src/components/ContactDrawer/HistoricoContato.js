import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import LinhaDoTempoContato from "./LinhaDoTempoContato";
import "./contexto.css";

const dataLonga = valor => {
  try {
    return new Date(valor).toLocaleDateString(
      (i18n.language || "pt").replace("_", "-"),
      { day: "numeric", month: "long" }
    );
  } catch (e) {
    return "";
  }
};

// "Conversas anteriores" do design: linhas .r-row com titulo, "data, com
// atendente" e o selo "Resolvida". O ticket nao tem assunto; o titulo e a
// ultima mensagem (ou a fila, se nao houver).
export default function HistoricoContato({ contactId, ticketId }) {
  const [itens, setItens] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(false);
  const [conversaCompleta, setConversaCompleta] = useState(false);
  useEffect(() => setConversaCompleta(false), [contactId]);
  useEffect(() => {
    let ativo = true;
    setCarregando(true);
    setErro(false);
    api
      .get("/tickets", {
        params: {
          contactId,
          status: "closed",
          isSearch: true,
          showAll: true,
          queueIds: "[]"
        }
      })
      .then(({ data }) => {
        if (ativo) setItens(data.tickets.filter(item => item.id !== ticketId));
      })
      .catch(() => {
        if (ativo) setErro(true);
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, [contactId, ticketId]);
  if (conversaCompleta)
    return (
      <LinhaDoTempoContato
        contactId={contactId}
        onBack={() => setConversaCompleta(false)}
      />
    );
  return (
    <>
      {carregando || erro || !itens.length ? (
        <p className="r-sub">
          {i18n.t(
            carregando
              ? "reF2B.contato.carregando"
              : erro
                ? "reF2B.contato.erro"
                : "reF2B.contato.semAnteriores"
          )}
        </p>
      ) : (
        <div className="r-list div">
          {itens.map(item => (
            <Link key={item.id} className="r-row" to={`/tickets/${item.uuid}`}>
              <span className="r-sp">
                <span
                  className="r-trunc"
                  style={{ display: "block", fontSize: 13.5 }}
                >
                  {item.lastMessage ||
                    item.queue?.name ||
                    i18n.t("contexto.semFila")}
                </span>
                <span className="r-sub" style={{ fontSize: 12.5 }}>
                  {item.user?.name
                    ? i18n.t("reF2B.contato.comAtendente", {
                        data: dataLonga(item.updatedAt),
                        nome: item.user.name
                      })
                    : dataLonga(item.updatedAt)}
                </span>
              </span>
              <span className="r-badge ok">
                {i18n.t("reF2B.contato.resolvida")}
              </span>
            </Link>
          ))}
        </div>
      )}
      <button
        type="button"
        className="ref2b-link"
        style={{ marginTop: 10 }}
        onClick={() => setConversaCompleta(true)}
      >
        {i18n.t("reF2B.contato.verTudo")}
      </button>
    </>
  );
}
