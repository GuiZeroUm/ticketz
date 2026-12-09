// Funções puras da tela Início: períodos, formatação e comparação.
import moment from "moment";
import {
  ESPERA_ATRASADA_MIN,
  CARGA_ESCALA_CONVERSAS,
  HORAS_FAIXA_INICIO,
  HORAS_FAIXA_FIM
} from "./inicioLimiares";

// Cor do design para "Sem fila" em "Abertas por fila".
export const COR_SEM_FILA = "#8593A3";

const LOCALES = {
  pt: "pt-BR",
  pt_PT: "pt-PT",
  en: "en-US",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
  it: "it-IT",
  id: "id-ID"
};

export const localeDoIdioma = idioma =>
  LOCALES[idioma] || LOCALES[String(idioma || "").split(/[-_]/)[0]] || "pt-BR";

export const formatarNumero = (valor, idioma, opcoes) =>
  Number(valor || 0).toLocaleString(localeDoIdioma(idioma), opcoes);

// "quinta-feira, 3 de dezembro"
export const formatarDataHoje = (agora, idioma) =>
  new Intl.DateTimeFormat(localeDoIdioma(idioma), {
    weekday: "long",
    day: "numeric",
    month: "long"
  }).format(agora);

export const periodoDoDia = agora => {
  const h = agora.getHours();
  if (h >= 5 && h < 12) return "manha";
  if (h >= 12 && h < 18) return "tarde";
  return "noite";
};

export const primeiroNome = nome =>
  String(nome || "")
    .trim()
    .split(/\s+/)[0] || "";

export const iniciais = nome => {
  const partes = String(nome || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!partes.length) return "?";
  const a = partes[0][0] || "";
  const b = partes.length > 1 ? partes[partes.length - 1][0] : "";
  return (a + b).toUpperCase();
};

// Tons suaves de avatar do design (av-1..av-7), estáveis por id.
export const classeAvatar = id => `av-${(Math.abs(Number(id) || 0) % 7) + 1}`;

// segundos -> minutos inteiros (arredondado)
export const segundosParaMin = segundos =>
  segundos ? Math.round(Number(segundos) / 60) : 0;

// "N min" e, acima de 60, "N h M min"
export const formatarMin = (minutos, t) => {
  const m = Math.max(0, Math.round(Number(minutos) || 0));
  if (m < 60) return t("rebrand.inicio.tempo.min", { n: m });
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r
    ? t("rebrand.inicio.tempo.hMin", { h, n: r })
    : t("rebrand.inicio.tempo.h", { h });
};

export const minutosDesde = (data, agora) =>
  data ? Math.max(0, Math.floor((agora - new Date(data)) / 60000)) : 0;

export const esperaAtrasada = minutos =>
  ESPERA_ATRASADA_MIN !== null && minutos >= ESPERA_ATRASADA_MIN;

export const escalaCarga = equipe => {
  if (CARGA_ESCALA_CONVERSAS) return CARGA_ESCALA_CONVERSAS;
  return Math.max(1, ...equipe.map(u => u.abertas || 0));
};

const tz = () => {
  const offset = new Date().getTimezoneOffset();
  const sinal = offset <= 0 ? "+" : "-";
  const pad = n => String(Math.floor(Math.abs(n))).padStart(2, "0");
  return sinal + pad(offset / 60) + ":" + pad(offset % 60);
};

const intervalo = (inicio, fim, comHora) => {
  const p = {
    date_from: inicio.format("YYYY-MM-DD"),
    date_to: fim.format("YYYY-MM-DD"),
    tz: tz()
  };
  if (comHora) {
    p.hour_from = inicio.format("HH:mm:ss");
    p.hour_to = fim.format("HH:mm:ss");
  }
  return p;
};

// Períodos do design: Hoje / 7 dias / 30 dias / Este ano.
export const PERIODOS = ["hoje", "dias7", "dias30", "ano"];

// Devolve { atual, anterior } com os parâmetros de /dashboard/tickets e
// /dashboard/users. "anterior" é o período imediatamente anterior de mesmo
// tamanho; em "hoje" é ontem até a mesma hora de agora.
export const paramsDoPeriodo = (periodo, agoraData = new Date()) => {
  const agora = moment(agoraData);
  const hoje = agora.clone().startOf("day");
  if (periodo === "dias7" || periodo === "dias30") {
    const n = periodo === "dias7" ? 7 : 30;
    const ini = hoje.clone().subtract(n - 1, "days");
    return {
      atual: intervalo(ini, agora, true),
      anterior: intervalo(
        ini.clone().subtract(n, "days"),
        agora.clone().subtract(n, "days"),
        true
      )
    };
  }
  if (periodo === "ano") {
    const ini = hoje.clone().startOf("year");
    return {
      atual: intervalo(ini, agora, true),
      anterior: intervalo(
        ini.clone().subtract(1, "year"),
        agora.clone().subtract(1, "year"),
        true
      )
    };
  }
  return {
    atual: intervalo(hoje, agora, true),
    anterior: intervalo(
      hoje.clone().subtract(1, "day"),
      agora.clone().subtract(1, "day"),
      true
    )
  };
};

// Comparação de um número com o período anterior.
// tipo: "pct" (resolvidas), "abs" (novos contatos), "tempo" (minutos; menor é melhor)
// Devolve { texto, baixa } ou null quando não há base de comparação.
export const comparar = (tipo, atual, anterior, t, ctx) => {
  const ref = t(`rebrand.inicio.comparar.ref.${ctx}`);
  if (tipo === "tempo") {
    if (!atual || !anterior) return null;
    const a = segundosParaMin(atual);
    const b = segundosParaMin(anterior);
    const d = a - b;
    if (d === 0) return { texto: t(`rebrand.inicio.comparar.igual.${ctx}`) };
    return d < 0
      ? {
          texto: t("rebrand.inicio.comparar.maisRapido", {
            tempo: formatarMin(-d, t)
          })
        }
      : {
          texto: t("rebrand.inicio.comparar.maisLento", {
            tempo: formatarMin(d, t)
          }),
          baixa: true
        };
  }
  const a = Number(atual) || 0;
  const b = Number(anterior) || 0;
  if (a === b) return { texto: t(`rebrand.inicio.comparar.igual.${ctx}`) };
  if (tipo === "pct" && b > 0) {
    const pct = Math.round((Math.abs(a - b) / b) * 100);
    return a > b
      ? { texto: t("rebrand.inicio.comparar.pctMais", { pct, ref }) }
      : {
          texto: t("rebrand.inicio.comparar.pctMenos", { pct, ref }),
          baixa: true
        };
  }
  const n = Math.abs(a - b);
  return a > b
    ? { texto: t("rebrand.inicio.comparar.absMais", { n, ref }) }
    : {
        texto: t("rebrand.inicio.comparar.absMenos", { n, ref }),
        baixa: true
      };
};

// Campos de agrupamento de /dashboard/tickets que permitem contar por hora.
const CAMPOS_HORARIOS = ["timestamp", "hour"];

export const temContagemPorHora = ticketCounters =>
  !!ticketCounters?.create?.field &&
  CAMPOS_HORARIOS.includes(ticketCounters.create.field);

const somaPorHora = serie => {
  const horas = {};
  (serie?.counters || []).forEach(item => {
    const h = new Date(item.time).getHours();
    horas[h] = (horas[h] || 0) + (Number(item.counter) || 0);
  });
  return horas;
};

// Barras de "Conversas por hora": abertas (create) x resolvidas (close).
// Soma por hora do dia; altura relativa ao maior valor exibido.
export const barrasPorHora = ticketCounters => {
  const abertas = somaPorHora(ticketCounters?.create);
  const resolvidas = somaPorHora(ticketCounters?.close);
  const comDados = [...Object.keys(abertas), ...Object.keys(resolvidas)].map(
    Number
  );
  const ini = Math.min(HORAS_FAIXA_INICIO, ...comDados);
  const fim = Math.max(HORAS_FAIXA_FIM, ...comDados);
  const linhas = [];
  for (let h = ini; h <= fim; h += 1) {
    linhas.push({ h, a: abertas[h] || 0, b: resolvidas[h] || 0 });
  }
  const max = Math.max(0, ...linhas.map(l => Math.max(l.a, l.b)));
  return {
    max,
    linhas: linhas.map(l => ({
      ...l,
      pa: max ? (l.a / max) * 100 : 0,
      pb: max ? (l.b / max) * 100 : 0
    }))
  };
};
