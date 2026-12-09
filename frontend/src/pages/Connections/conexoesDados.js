// Funções puras da tela Canais do WhatsApp (ReConexoes, rebrand #314).
import { localeDoIdioma } from "../Dashboard/inicioDados";
import { isOfficialApiConnection } from "../../helpers/officialApiRestriction";

export const STATUS = {
  CONECTADO: "CONNECTED",
  DESCONECTADO: "DISCONNECTED",
  TIMEOUT: "TIMEOUT",
  PAREANDO: "PAIRING",
  ABRINDO: "OPENING",
  QRCODE: "qrcode",
  PASSKEY: "passkey_required"
};

// Status do canal -> ponto do design (.r-dot) + chave do texto.
// "warn live" = caiu (laranja pulsando, como "Pós-venda" no design);
// "acc" = em andamento (como "Reiniciando" no design).
const VISUAL = {
  [STATUS.CONECTADO]: { dot: "r-dot ok", chave: "conectado" },
  [STATUS.DESCONECTADO]: { dot: "r-dot warn live", chave: "desconectado" },
  [STATUS.TIMEOUT]: { dot: "r-dot warn live", chave: "timeout" },
  [STATUS.PAREANDO]: { dot: "r-dot acc", chave: "pareando" },
  [STATUS.ABRINDO]: { dot: "r-dot acc", chave: "conectando" },
  [STATUS.QRCODE]: { dot: "r-dot warn", chave: "qrcode" },
  [STATUS.PASSKEY]: { dot: "r-dot warn", chave: "passkey" }
};

export const visualDoStatus = status =>
  VISUAL[status] || { dot: "r-dot off", chave: "desconhecido" };

// Tooltips de status que já existiam na tela (connections.toolTips.*).
const DICA_STATUS = {
  [STATUS.CONECTADO]: "connected",
  [STATUS.DESCONECTADO]: "disconnected",
  [STATUS.TIMEOUT]: "timeout",
  [STATUS.PAREANDO]: "timeout",
  [STATUS.QRCODE]: "qrcode",
  [STATUS.PASSKEY]: "passkey"
};
export const dicaDoStatus = status => DICA_STATUS[status] || null;

export const caiu = w => w?.status === STATUS.DESCONECTADO;
export const conectado = w => w?.status === STATUS.CONECTADO;
export const oficial = w => isOfficialApiConnection(w);

// Ações de hoje e em que status cada uma aparece (mesmas regras da tabela antiga).
export const podeDesconectar = w =>
  [STATUS.CONECTADO, STATUS.PAREANDO, STATUS.TIMEOUT].includes(w?.status);
export const podeReiniciar = w =>
  conectado(w) && (oficial(w) || w.channel === "whatsapp");

const UNIDADES = [
  ["year", 365 * 24 * 60 * 60],
  ["month", 30 * 24 * 60 * 60],
  ["day", 24 * 60 * 60],
  ["hour", 60 * 60],
  ["minute", 60]
];

// "há 12 dias" / "12 days ago" no idioma da interface.
export const tempoRelativo = (data, idioma, agora = new Date()) => {
  const d = data ? new Date(data) : null;
  if (!d || Number.isNaN(d.getTime())) return "";
  const seg = Math.round((d.getTime() - agora.getTime()) / 1000);
  const rtf = new Intl.RelativeTimeFormat(localeDoIdioma(idioma), {
    numeric: "auto"
  });
  for (const [unidade, s] of UNIDADES) {
    if (Math.abs(seg) >= s) return rtf.format(Math.trunc(seg / s), unidade);
  }
  return rtf.format(0, "minute");
};

export const mesmoDia = (a, b) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export const horaCurta = (data, idioma) =>
  new Intl.DateTimeFormat(localeDoIdioma(idioma), {
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(data));

export const dataCurta = (data, idioma) =>
  new Intl.DateTimeFormat(localeDoIdioma(idioma), {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(data));
