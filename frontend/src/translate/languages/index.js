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
import { chatInternoMessages } from "./chatInterno";
import { announcementsMessages } from "./announcements";
import { sgaMessages } from "./sga";
import { loginExperienceMessages } from "./loginExperience";
import { socialLoginMessages } from "./socialLogin";

import { themeMessages } from "./themes";
import { subscriptionNoticeMessages } from "./subscriptionNotice";

import { whatsappProvidersMessages } from "./whatsappProviders";
import { campaignsOfficialMessages } from "./campaignsOfficial";
import { contactListFiltersMessages } from "./contactListFilters";
import { agentContextManagementMessages } from "./agentContextManagement";
import { welcomeTourMessages } from "./welcomeTour";
import { mobileLoginMessages } from "./mobileLogin";
import { documentationMessages } from "./documentation";
import { whatsappStatusTenantsMessages } from "./whatsappStatusTenants";
import { whatsappStatusMessages } from "./whatsappStatus";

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
  chatInternoMessages,
  sgaMessages,
  loginExperienceMessages,
  socialLoginMessages,
  mobileLoginMessages,
  themeMessages,
  subscriptionNoticeMessages,
  campaignsOfficialMessages,
  contactListFiltersMessages
].forEach(overlay => {
  Object.entries(overlay).forEach(([language, extra]) => {
    messages[language].translations = mergeTranslations(
      messages[language].translations,
      extra
    );
  });
});

export { messages };
