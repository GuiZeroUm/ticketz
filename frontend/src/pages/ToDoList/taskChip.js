// Chip de prazo da tarefa (rebrand #314, F4). Regra de cor por prazo:
// vencida = bad, hoje = warn (sinal), demais = neutro.
const startOfDayMs = date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

const DAY_MS = 24 * 60 * 60 * 1000;

export const deadlineChip = (task, now = new Date()) => {
  if (!task?.dueAt) return null;
  const due = new Date(task.dueAt);
  if (Number.isNaN(due.getTime())) return null;
  const diffDays = Math.round((startOfDayMs(due) - startOfDayMs(now)) / DAY_MS);
  if (task.completedAt) return { tone: "", kind: "date", due };
  if (due.getTime() < now.getTime()) {
    return {
      tone: "bad",
      kind:
        diffDays === 0
          ? "overdueToday"
          : diffDays === -1
            ? "overdueYesterday"
            : "overdueDate",
      due
    };
  }
  if (diffDays === 0) return { tone: "warn", kind: "today", due };
  if (diffDays === 1) return { tone: "", kind: "tomorrow", due };
  return { tone: "", kind: "date", due };
};

export const isDueToday = (task, now = new Date()) => {
  if (!task?.dueAt || task.completedAt) return false;
  const due = new Date(task.dueAt);
  return (
    !Number.isNaN(due.getTime()) && startOfDayMs(due) === startOfDayMs(now)
  );
};

const formatDate = (due, language) =>
  new Intl.DateTimeFormat((language || "pt").replace("_", "-"), {
    day: "numeric",
    month: "short"
  }).format(due);

const formatHour = (due, language) =>
  new Intl.DateTimeFormat((language || "pt").replace("_", "-"), {
    hour: "numeric",
    minute: due.getMinutes() ? "2-digit" : undefined
  }).format(due);

// t = i18n.t ligado ao idioma atual.
export const deadlineLabel = (chip, t, language) => {
  if (!chip) return "";
  const date = formatDate(chip.due, language);
  const hour = formatHour(chip.due, language);
  return t(`rebrand.tarefas.prazo.${chip.kind}`, { date, hour });
};
