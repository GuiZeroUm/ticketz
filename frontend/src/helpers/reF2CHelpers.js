// Pequenos auxiliares compartilhados pelas janelas do rebrand (F2-C).

// Iniciais para o .r-av (ate duas letras).
export const initialsOf = name =>
  String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part.charAt(0).toUpperCase())
    .join("") || "?";

// Cor do avatar (.av-1 a .av-7) estavel por id/nome.
export const avatarClass = seed => {
  const text = String(seed ?? "");
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) % 7;
  }
  return `av-${hash + 1}`;
};

export const firstName = name =>
  String(name || "")
    .trim()
    .split(/\s+/)[0] || "";
