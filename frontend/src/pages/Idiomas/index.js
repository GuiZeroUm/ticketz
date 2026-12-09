import React from "react";
import I18nSettings from "../../components/Settings/I18nSettings";
import SomenteSuperadmin from "../SettingsCustom/SomenteSuperadmin";
import { i18n } from "../../translate/i18n";

// Configuracoes > Plataforma > Idiomas (so superadmin). Padrao visual de
// ReTags (Etiquetas); logica e API da antiga aba "i18n" de /settings.
const Idiomas = () => (
  <SomenteSuperadmin>
    <div className="r-page">
      <header className="r-head">
        <div>
          <h1 className="r-title">{i18n.t("rebrand.config.idiomas.titulo")}</h1>
          <p className="r-lead">
            {i18n.t("centralConfig.itens.traducoes.descricao")}
          </p>
        </div>
      </header>
      <I18nSettings />
    </div>
  </SomenteSuperadmin>
);

export default Idiomas;
