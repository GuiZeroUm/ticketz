import React, { useContext, useLayoutEffect } from "react";
import ColorModeContext from "../layout/themeContext";
import { reRootClass } from "./reFlags";

// Raiz do sistema logado redesenhado. Aplica "re" / "re dark" ao elemento,
// marca o <html> com "re-on" (tokens tambem para Dialog/Popover/Menu que vao
// por portal ao body) e avisa o App.js para trocar o tema do Material-UI
// para o da fundacao nova (theme/reTheme.js). Login, landing e portal de
// parceiros nao montam ReScope e ficam com o tema atual.
// No tema stardew so aplica "re" (tokens claros) para a estrutura .r-* nao
// quebrar; o tema MUI e as variaveis no <html> ficam com o stardew.
const ReScope = ({ as: Tag = "div", className, children, ...rest }) => {
  const { colorMode } = useContext(ColorModeContext) || {};
  const themeName = colorMode?.themeName || "light";
  const isStardew = themeName === "stardew";
  const mode = themeName === "dark" ? "dark" : "light";
  const rootClass = reRootClass({ mode, isStardew });
  const setReActive = colorMode?.setReActive;

  useLayoutEffect(() => {
    if (!setReActive) return undefined;
    setReActive(true);
    return () => setReActive(false);
  }, [setReActive]);

  useLayoutEffect(() => {
    if (isStardew) return undefined;
    const html = document.documentElement;
    const extra = ["re-on"];
    if (rootClass.split(" ").includes("dark")) extra.push("re-dark");
    if (rootClass.split(" ").includes("re-no-geist")) extra.push("re-no-geist");
    html.classList.add(...extra);
    return () => html.classList.remove(...extra);
  }, [isStardew, rootClass]);

  return (
    <Tag
      className={className ? `${rootClass} ${className}` : rootClass}
      {...rest}
    >
      {children}
    </Tag>
  );
};

export default ReScope;
