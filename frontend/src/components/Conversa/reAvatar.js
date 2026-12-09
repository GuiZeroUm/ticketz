import { getInitials } from "../../helpers/getInitials";

// Cor de avatar do design (.r-av av-1..av-7), estavel por contato.
export const reAvClass = seed => {
  const texto = String(seed ?? "");
  let soma = 0;
  for (let i = 0; i < texto.length; i += 1) soma += texto.charCodeAt(i);
  return `av-${(soma % 7) + 1}`;
};

export const reIniciais = nome => getInitials(nome || "");
