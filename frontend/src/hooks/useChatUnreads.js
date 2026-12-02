import { useCallback, useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/Auth/AuthContext";
import { SocketContext } from "../context/Socket/SocketContext";
import api from "../services/api";

// Limite de paginas lidas de GET /chats para somar as nao lidas.
const MAX_PAGINAS = 10;

export const naoLidasDoUsuario = (chat, userId) =>
  chat?.users?.find(membro => Number(membro.userId) === Number(userId))
    ?.unreads || 0;

export const somarNaoLidas = porConversa =>
  Object.values(porConversa).reduce((total, valor) => total + valor, 0);

// Total de mensagens nao lidas do chat interno para o usuario logado.
// Carrega via GET /chats e se mantem atualizado pelos eventos de socket.
export default function useChatUnreads({ ativo = true } = {}) {
  const { user } = useContext(AuthContext);
  const socketManager = useContext(SocketContext);
  const [porConversa, definirPorConversa] = useState({});

  const carregar = useCallback(async () => {
    const mapa = {};
    let pagina = 1;
    let mais = true;
    while (mais && pagina <= MAX_PAGINAS) {
      const { data } = await api.get("/chats", {
        params: { pageNumber: pagina }
      });
      (data.records || []).forEach(chat => {
        mapa[chat.id] = naoLidasDoUsuario(chat, user.id);
      });
      mais = Boolean(data.hasMore);
      pagina += 1;
    }
    return mapa;
  }, [user.id]);

  useEffect(() => {
    if (!ativo || !user?.id) return undefined;
    let vivo = true;
    const sincronizar = () =>
      carregar()
        .then(mapa => vivo && definirPorConversa(mapa))
        .catch(() => {});
    sincronizar();

    const socket = socketManager.GetSocket(user.companyId);
    const aplicar = dados => {
      if (dados?.action === "delete") {
        definirPorConversa(atual => {
          const proximo = { ...atual };
          delete proximo[dados.id];
          return proximo;
        });
        return;
      }
      const registro = dados?.record || dados?.chat;
      if (!registro?.id || !registro.users) return;
      const pertence = registro.users.some(
        membro => Number(membro.userId) === Number(user.id)
      );
      definirPorConversa(atual => {
        const proximo = { ...atual };
        if (pertence)
          proximo[registro.id] = naoLidasDoUsuario(registro, user.id);
        else delete proximo[registro.id];
        return proximo;
      });
    };
    const reconectar = conectado => conectado && sincronizar();
    socket.on(`company-${user.companyId}-chat-user-${user.id}`, aplicar);
    socket.on(`company-${user.companyId}-chat`, aplicar);
    socket.on("wsRefreshRequired", reconectar);
    return () => {
      vivo = false;
      socket.disconnect();
    };
  }, [ativo, carregar, socketManager, user?.id, user?.companyId]);

  return somarNaoLidas(porConversa);
}
