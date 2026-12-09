import React from "react";
import { useTheme } from "@material-ui/core";
import { BrandLogo, publicBrandAsset } from "./BrandPanel";
import { defaultWordmark } from "./wordmark";

export default function LoginBrandHeader({ settings = {}, children }) {
  const theme = useTheme();
  const dark = theme.palette.type === "dark";
  const logo = dark
    ? settings.appLogoDark || settings.appLogoLight
    : settings.appLogoLight || settings.appLogoDark;
  // Sem marca propria: simbolo no desktop e logotipo completo no celular.
  const standard = !logo && !settings.appName;
  return (
    <header
      className={`login-toolbar${standard ? " login-toolbar--default login-toolbar--wordmark" : ""}`}
    >
      <BrandLogo
        logo={publicBrandAsset(logo)}
        name={settings.appName || "Espaço Whats"}
        compact
      />
      {standard && (
        <img
          className="login-toolbar-wordmark"
          src={defaultWordmark(dark)}
          alt=""
          aria-hidden="true"
        />
      )}
      {children}
    </header>
  );
}
