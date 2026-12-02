import React, { useCallback, useContext, useEffect, useState } from "react";
import { useHistory } from "react-router-dom";
import { Users } from "../../components/AnimatedIcon";
import { AuthContext } from "../../context/Auth/AuthContext";
import AvatarUsuario from "../../components/AvatarUsuario";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import { abrirConversaDireta } from "./conversaDireta";

const ATUALIZAR_A_CADA = 60000;

const normalizar = texto =>
  String(texto || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

export const filtrarPessoas = (pessoas, busca) => {
  const termo = normalizar(busca).trim();
  if (!termo) return pessoas;
  return pessoas.filter(pessoa => normalizar(pessoa.name).includes(termo));
};

// Lista de usuarios internos da empresa (estilo WhatsApp). Clicar abre a
// conversa 1:1, criando-a se ainda nao existir.
export default function ChatPeople({ busca }) {
  const { user } = useContext(AuthContext);
  const history = useHistory();
  const [pessoas, definirPessoas] = useState([]);
  const [carregando, definirCarregando] = useState(true);
  const [abrindo, definirAbrindo] = useState(null);

  const carregar = useCallback(async () => {
    try {
      const { data } = await api.get("/chats/users");
      definirPessoas(Array.isArray(data) ? data : []);
    } catch (erro) {
      toastError(erro);
    } finally {
      definirCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
    const timer = setInterval(carregar, ATUALIZAR_A_CADA);
    return () => clearInterval(timer);
  }, [carregar, user.companyId]);

  const abrir = async pessoa => {
    if (abrindo) return;
    definirAbrindo(pessoa.id);
    try {
      const chat = await abrirConversaDireta(pessoa.id);
      history.push(`/chats/${chat.uuid}`);
    } catch (erro) {
      toastError(erro);
    } finally {
      definirAbrindo(null);
    }
  };

  const visiveis = filtrarPessoas(pessoas, busca);

  return (
    <div className="chat-lista chat-pessoas">
      {!visiveis.length && (
        <div className="conversa-sem-resultados">
          <Users size={24} />
          <p>
            {i18n.t(
              carregando
                ? "internalChat.people.loading"
                : "internalChat.people.empty"
            )}
          </p>
        </div>
      )}
      {visiveis.map(pessoa => {
        const status = i18n.t(
          pessoa.online
            ? "internalChat.people.online"
            : "internalChat.people.offline"
        );
        return (
          <article key={pessoa.id} className="chat-item">
            <button
              type="button"
              className="chat-item-abrir"
              disabled={Boolean(abrindo)}
              aria-busy={abrindo === pessoa.id}
              aria-label={i18n.t("internalChat.people.open", {
                name: pessoa.name,
                interpolation: { escapeValue: false }
              })}
              onClick={() => abrir(pessoa)}
            >
              <span className="chat-pessoa-avatar">
                <AvatarUsuario usuario={pessoa} tamanho={40} />
                <i
                  className={`chat-pessoa-status ${
                    pessoa.online ? "online" : ""
                  }`}
                  title={status}
                  aria-hidden="true"
                />
              </span>
              <span className="chat-item-dados">
                <span className="chat-item-topo">
                  <strong>{pessoa.name}</strong>
                </span>
                <span className="chat-item-previa">{status}</span>
              </span>
            </button>
          </article>
        );
      })}
    </div>
  );
}
