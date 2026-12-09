// Funcoes puras da tela Filas (testaveis): horario exibido na linha e usuarios por fila.

const DIAS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

const abertura = schedules =>
  schedules &&
  Array.isArray(schedules.weeklyRules) &&
  Array.isArray(schedules.overrides);

// "08:30" -> { h: "8", hh: "08", m: "30" }
export const partesHora = texto => {
  const [h = "0", m = "00"] = String(texto || "").split(":");
  return {
    h: String(Number(h)),
    hh: String(h).padStart(2, "0"),
    m: String(m).padStart(2, "0")
  };
};

const faixaTexto = (faixas, hora, juntar) =>
  faixas.map(f => juntar(hora(f.from), hora(f.to))).join(", ");

// Resultado: { tipo: "nenhum" } | { tipo: "faixa", faixas } | { tipo: "varia", hoje }
// - sem horario por fila (ou formato antigo): nenhum;
// - mesma faixa em todos os dias com regra: a faixa;
// - faixas diferentes por dia: "varia" (com a faixa de hoje, se houver, para o tooltip).
export const resumoHorario = (schedules, agora = new Date()) => {
  if (!abertura(schedules)) return { tipo: "nenhum" };
  const regras = schedules.weeklyRules.filter(
    r => Array.isArray(r.hours) && r.hours.length > 0
  );
  if (!regras.length) return { tipo: "nenhum" };
  const chave = r => JSON.stringify(r.hours.map(h => [h.from, h.to]));
  const unicas = new Set(regras.map(chave));
  const dias = new Set(regras.flatMap(r => r.days || []));
  if (unicas.size === 1 && dias.size === 7) {
    return { tipo: "faixa", faixas: regras[0].hours };
  }
  if (unicas.size === 1 && dias.size > 0) {
    return { tipo: "faixa", faixas: regras[0].hours };
  }
  const hoje = regras.find(r => (r.days || []).includes(DIAS[agora.getDay()]));
  return { tipo: "varia", hoje: hoje ? hoje.hours : null };
};

export const textoFaixas = (faixas, hora, juntar) =>
  faixaTexto(faixas, hora, juntar);

// Usuarios que atendem a fila (a lista de /users ja traz `queues`).
export const usuariosDaFila = (usuarios, filaId) =>
  (usuarios || []).filter(u =>
    (u.queues || []).some(q => Number(q.id) === Number(filaId))
  );
