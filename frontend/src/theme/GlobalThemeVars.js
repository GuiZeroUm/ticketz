import { useLayoutEffect } from "react";
import { useTheme } from "@material-ui/core/styles";
import { montarVariaveisIdentidade } from "./identidadeVars";

// Publishes the theme variables on :root so areas rendered outside `.ew-ui`
// wrappers (portals, modals, body) follow the current palette too.
const GlobalThemeVars = () => {
  const theme = useTheme();

  useLayoutEffect(() => {
    const root = document.documentElement;
    const vars = {
      ...montarVariaveisIdentidade(theme),
      "--fundo-app": theme.palette.background.default
    };
    Object.entries(vars).forEach(([name, value]) =>
      root.style.setProperty(name, value)
    );
    return () => {
      Object.keys(vars).forEach(name => root.style.removeProperty(name));
    };
  }, [theme]);

  return null;
};

export default GlobalThemeVars;
