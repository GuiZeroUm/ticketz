import { messages as portugueseMessages } from "./pt";
import { messages as portuguesePortugalMessages } from "./pt_PT";
import { messages as englishMessages } from "./en";
import { messages as spanishMessages } from "./es";
import { messages as frenchMessages } from "./fr";
import { messages as germanMessages } from "./de";
import { messages as italianMessages } from "./it";
import { messages as indonesianMessages } from "./id";
import { schedulingMessages } from "./scheduling";
import { conversasMessages } from "./conversas";
import { announcementsMessages } from "./announcements";
import { loginExperienceMessages } from "./loginExperience";
import { socialLoginMessages } from "./socialLogin";

import { themeMessages } from "./themes";
import { subscriptionNoticeMessages } from "./subscriptionNotice";

import { whatsappProvidersMessages } from "./whatsappProviders";
import { agentContextManagementMessages } from "./agentContextManagement";
import { welcomeTourMessages } from "./welcomeTour";
import { mobileLoginMessages } from "./mobileLogin";
import { documentationMessages } from "./documentation";
import { whatsappStatusTenantsMessages } from "./whatsappStatusTenants";
import { whatsappStatusMessages } from "./whatsappStatus";
import { notaFiscalMessages } from "./notaFiscal";
import { apiKeysMessages } from "./apiKeys";
import { documentationApiV1Messages } from "./documentationApiV1";
import { rebrandLoginMessages } from "./rebrandLogin";
import { rebrandSidebarMessages } from "./rebrandSidebar";
import { reSidebarMessages } from "./reSidebar";
import { rebrandAtendimentosMessages } from "./rebrandAtendimentos";
import { rebrandMainMessages } from "./rebrandMain";
import { rebrandInicioMessages } from "./rebrandInicio";
import { rebrandConfigMessages } from "./rebrandConfig";
import { reF2CMessages } from "./reF2C";
import { reF2BMessages } from "./reF2B";
import { reF2AMessages } from "./reF2A";
import { rebrandContatosMessages } from "./rebrandContatos";
import { rebrandFilasMessages } from "./rebrandFilas";
import { rebrandConexoesMessages } from "./rebrandConexoes";

const mergeTranslations = (base, extra) => {
  const result = { ...base };
  Object.entries(extra || {}).forEach(([key, value]) => {
    result[key] =
      value && typeof value === "object" && !Array.isArray(value)
        ? mergeTranslations(result[key] || {}, value)
        : value;
  });
  return result;
};

const messages = {
  ...portugueseMessages,
  ...portuguesePortugalMessages,
  ...englishMessages,
  ...spanishMessages,
  ...frenchMessages,
  ...germanMessages,
  ...italianMessages,
  ...indonesianMessages
};

[
  schedulingMessages,
  announcementsMessages,
  conversasMessages,
  loginExperienceMessages,
  socialLoginMessages,
  themeMessages,
  subscriptionNoticeMessages,
  whatsappProvidersMessages,
  agentContextManagementMessages,
  welcomeTourMessages,
  mobileLoginMessages,
  documentationMessages,
  whatsappStatusTenantsMessages,
  whatsappStatusMessages,
  notaFiscalMessages,
  apiKeysMessages,
  documentationApiV1Messages,
  rebrandLoginMessages,
  rebrandSidebarMessages,
  reSidebarMessages,
  rebrandAtendimentosMessages,
  rebrandMainMessages,
  rebrandInicioMessages,
  rebrandConfigMessages,
  reF2BMessages,
  reF2AMessages,
  reF2CMessages,
  rebrandContatosMessages,
  rebrandFilasMessages,
  rebrandConexoesMessages
].forEach(overlay => {
  Object.entries(overlay).forEach(([language, extra]) => {
    messages[language].translations = mergeTranslations(
      messages[language].translations,
      extra
    );
  });
});

export { messages };
