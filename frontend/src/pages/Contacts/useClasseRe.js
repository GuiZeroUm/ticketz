// Classe "re" / "re dark" para o conteúdo que vai por portal (menu e
// janelas desta tela): mesmos resets e tokens do .re da casca, sem montar
// um segundo ReScope (que mexeria no <html> ao desmontar).
import { useContext } from "react";
import ColorModeContext from "../../layout/themeContext";
import { reRootClass } from "../../theme/reFlags";

export default function useClasseRe() {
  const { colorMode } = useContext(ColorModeContext) || {};
  const themeName = colorMode?.themeName || "light";
  return reRootClass({
    mode: themeName === "dark" ? "dark" : "light",
    isStardew: themeName === "stardew"
  });
}
