// Dados reais que a sidebar mostra (nenhum valor fictício):
//  - useChatEquipeNaoLido: há mensagem não lida no chat interno (mesma lógica
//    que o MainListItems.js usava no ponto do item "Chat Interno").
//  - useCanaisComProblema: quantos canais estão desconectados/aguardando QR
//    (mesmos status e mesmo atraso de 2 s do badge "!" de Conexões).
//  - useRecursosConfiguracoes: horário por empresa e voz disponíveis (mesmas
//    consultas que a tela de Configurações faz para mostrar essas abas).
import { useContext, useEffect, useState } from "react";
import api from "../services/api";
import toastError from "../errors/toastError";
import { SocketContext } from "../context/Socket/SocketContext";
import { WhatsAppsContext } from "../context/WhatsApp/WhatsAppsContext";
import useSettings from "../hooks/useSettings";

const STATUS_COM_PROBLEMA = [
  "qrcode",
  "PAIRING",
  "DISCONNECTED",
  "TIMEOUT",
  "OPENING"
];

export function useChatEquipeNaoLido(userId) {
  const [chats, setChats] = useState([]);
  const socketManager = useContext(SocketContext);

  useEffect(() => {
    let ativo = true;
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get("/chats/", {
          params: { searchParam: "", pageNumber: 1 }
        });
        if (ativo && Array.isArray(data?.records)) setChats(data.records);
      } catch (err) {
        toastError(err);
      }
    }, 500);
    return () => {
      ativo = false;
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const companyId = localStorage.getItem("companyId");
    const socket = socketManager.GetSocket(companyId);
    const aoMudarChat = data => {
      if (data.action !== "new-message" && data.action !== "update") return;
      setChats(lista =>
        lista.map(chat => (chat.id === data.chat?.id ? data.chat : chat))
      );
    };
    socket.on(`company-${companyId}-chat`, aoMudarChat);
    return () => {
      socket.disconnect();
    };
  }, [socketManager]);

  return chats.some(chat =>
    (chat.users || []).some(
      chatUser => chatUser.userId === userId && chatUser.unreads > 0
    )
  );
}

export function useCanaisComProblema() {
  const { whatsApps } = useContext(WhatsAppsContext);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!whatsApps.length) return;
      setTotal(
        whatsApps.filter(whats => STATUS_COM_PROBLEMA.includes(whats.status))
          .length
      );
    }, 2000);
    return () => clearTimeout(timer);
  }, [whatsApps]);

  return total;
}

export function useRecursosConfiguracoes(ativo) {
  const [recursos, setRecursos] = useState({ horarios: false, voz: false });
  const { getAll } = useSettings();

  useEffect(() => {
    if (!ativo) return undefined;
    let vivo = true;
    getAll()
      .then(settings => {
        const horarios = (Array.isArray(settings) ? settings : []).some(
          item => item.key === "scheduleType" && item.value === "company"
        );
        if (vivo) setRecursos(atual => ({ ...atual, horarios }));
      })
      .catch(() => {});
    api
      .get("/voice/connections")
      .then(() => vivo && setRecursos(atual => ({ ...atual, voz: true })))
      .catch(() => vivo && setRecursos(atual => ({ ...atual, voz: false })));
    return () => {
      vivo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ativo]);

  return recursos;
}
