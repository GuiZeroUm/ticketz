// Contatos (ReContatos): funções puras de apresentação.
import { parsePhoneNumberWithError } from "libphonenumber-js";
import { i18n } from "../../translate/i18n";

// Zero usa a forma plural ("0 pessoas"), como no Início: no i18next 19 a
// regra de pt/fr trata 0 como singular.
export const t = (chave, opcoes) => {
  const k = `rebrand.contatos.${chave}`;
  if (opcoes && opcoes.count === 0 && i18n.exists(`${k}_plural`))
    return i18n.t(`${k}_plural`, opcoes);
  return i18n.t(k, opcoes);
};

export const formatarNumero = (n, idioma) => {
  try {
    return new Intl.NumberFormat((idioma || "pt").replace("_", "-")).format(
      Number(n) || 0
    );
  } catch (e) {
    return String(Number(n) || 0);
  }
};

// Iniciais do avatar .r-av (no design: "ML" para "Mariana Lopes").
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

// Cor do avatar: av-1..av-7 do design, estável por contato.
export const classeAvatar = id => `av-${(Math.abs(Number(id) || 0) % 7) + 1}`;

// Telefone como no design: "+55 68 99234-1182". Fora do Brasil usa o
// formato internacional da libphonenumber. Grupos e ids que não são
// telefone ficam como vieram.
export const formatarTelefone = numero => {
  const d = String(numero || "").replace(/\D/g, "");
  if (!d || d.length > 15) return numero || "";
  if (d.startsWith("55") && (d.length === 12 || d.length === 13)) {
    const ddd = d.slice(2, 4);
    const resto = d.slice(4);
    const corte = resto.length - 4;
    return `+55 ${ddd} ${resto.slice(0, corte)}-${resto.slice(corte)}`;
  }
  try {
    return parsePhoneNumberWithError(`+${d}`).formatInternational();
  } catch (e) {
    return `+${d}`;
  }
};

// Empresa "oficial": todas as conexões de WhatsApp usam a Cloud API da Meta.
export const empresaOficial = (conexoes, ehOficial) => {
  const whats = (conexoes || []).filter(c => c.channel === "whatsapp");
  return whats.length > 0 && whats.every(ehOficial);
};
