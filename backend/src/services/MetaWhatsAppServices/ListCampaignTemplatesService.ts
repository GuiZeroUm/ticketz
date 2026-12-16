import NodeCache from "node-cache";
import Whatsapp from "../../models/Whatsapp";
import {
  bodyOfTemplate,
  listMetaTemplatesSafe,
  MetaTemplate
} from "./MetaTemplateRegistryService";
import { countTemplateVariables } from "./ListTicketTemplatesService";

export type CampaignHeaderType = "IMAGE" | "VIDEO" | "DOCUMENT" | "TEXT";

export interface CampaignTemplate {
  name: string;
  language: string;
  category: string;
  body: string;
  variables: number;
  headerType: CampaignHeaderType | null;
  headerText: string | null;
  footer: string | null;
  buttons: { type: string; text: string }[];
  // O envio da campanha so preenche variaveis do corpo e o cabecalho de
  // midia. Template que exige mais (variavel no cabecalho, botao com URL
  // dinamica, carrossel, localizacao) aparece, mas nao pode ser escolhido.
  supported: boolean;
  unsupportedReason: string | null;
}

const component = (template: MetaTemplate, type: string) =>
  template.components?.find(item => item.type === type);

const unsupportedReason = (template: MetaTemplate): string | null => {
  const header = component(template, "HEADER");

  if (header?.format === "LOCATION") return "HEADER_LOCATION";
  if (header?.format === "TEXT" && countTemplateVariables(header.text || ""))
    return "HEADER_VARIABLE";

  const types = (template.components || []).map(item => item.type);
  if (types.includes("CAROUSEL")) return "CAROUSEL";
  if (types.includes("LIMITED_TIME_OFFER")) return "LIMITED_TIME_OFFER";

  const buttons = component(template, "BUTTONS") as unknown as
    { buttons?: { type: string; url?: string }[] } | undefined;
  const dynamicButton = (buttons?.buttons || []).some(
    button =>
      ["COPY_CODE", "OTP", "FLOW", "CATALOG", "MPM"].includes(button.type) ||
      (button.type === "URL" && /\{\{\s*\d+\s*\}\}/.test(button.url || ""))
  );

  return dynamicButton ? "BUTTON_PARAMETER" : null;
};

export const toCampaignTemplate = (
  template: MetaTemplate
): CampaignTemplate => {
  const body = bodyOfTemplate(template);
  const header = component(template, "HEADER");
  const buttons = component(template, "BUTTONS") as unknown as
    { buttons?: { type: string; text?: string }[] } | undefined;
  const reason = unsupportedReason(template);

  return {
    name: template.name,
    language: template.language,
    category: template.category || "",
    body,
    variables: countTemplateVariables(body),
    headerType: (header?.format as CampaignHeaderType) || null,
    headerText: header?.format === "TEXT" ? header.text || null : null,
    footer: component(template, "FOOTER")?.text || null,
    buttons: (buttons?.buttons || []).map(button => ({
      type: button.type,
      text: button.text || ""
    })),
    supported: reason === null,
    unsupportedReason: reason
  };
};

const cache = new NodeCache({ stdTTL: 300, useClones: false });

export const clearCampaignTemplatesCache = (whatsappId?: number): void => {
  if (whatsappId === undefined) cache.flushAll();
  else cache.del(String(whatsappId));
};

// So APROVADOS: PENDING/REJECTED/PAUSED devolvem erro da Graph API no envio e
// a campanha ficaria horas EM_ANDAMENTO sem entregar nada.
const ListCampaignTemplatesService = async (
  whatsapp: Whatsapp
): Promise<CampaignTemplate[]> => {
  const cached = cache.get<CampaignTemplate[]>(String(whatsapp.id));
  if (cached) return cached;

  const templates = await listMetaTemplatesSafe(whatsapp);
  if (!templates) return [];

  const approved = templates
    .filter(template => template.status === "APPROVED")
    .map(toCampaignTemplate);

  cache.set(String(whatsapp.id), approved);
  return approved;
};

export default ListCampaignTemplatesService;
