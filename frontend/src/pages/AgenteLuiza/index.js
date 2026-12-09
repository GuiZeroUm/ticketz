import React from "react";
import AgentContextManager from "../../components/Settings/AgentContextManager";
import SomenteSuperadmin from "../SettingsCustom/SomenteSuperadmin";
import { i18n } from "../../translate/i18n";

// Configuracoes > Plataforma > Agente Luiza (so superadmin). Padrao de
// cartoes de ReChatGPT (IA e integracoes); logica e API da antiga aba
// "agent" de /settings.
const AgenteLuiza = () => (
  <SomenteSuperadmin>
    <div className="r-page">
      <header className="r-head">
        <div>
          <h1 className="r-title">
            {i18n.t("rebrand.config.agenteLuiza.titulo")}
          </h1>
          <p className="r-lead">{i18n.t("agentManagement.description")}</p>
        </div>
      </header>
      <AgentContextManager />
    </div>
  </SomenteSuperadmin>
);

export default AgenteLuiza;
