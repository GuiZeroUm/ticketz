import AppError from "../../errors/AppError";
import { TemplateParam } from "../../models/Campaign";
import { TEMPLATE_BODY_LIMIT } from "../MetaWhatsAppServices/MetaTemplateFormat";

const VARIABLES: Record<
  string,
  { source: "name" | "number" | "email"; example: string }
> = {
  nome: { source: "name", example: "Maria" },
  numero: { source: "number", example: "5568999990000" },
  email: { source: "email", example: "maria@exemplo.com" }
};

export const OPT_OUT_BUTTON_TEXT = "Não quero receber";

export interface ComposedTemplate {
  body: string;
  params: TemplateParam[];
  examples: string[];
}

// Converte o texto da tela ({nome}, {numero}, {email}) no corpo que a Meta
// aprova ({{1}}, {{2}}...). As regras checadas aqui sao recusa certa na Meta;
// barrar antes evita gastar uma submissao e devolve um motivo claro.
const composeCampaignTemplate = (
  message: string | null | undefined
): ComposedTemplate => {
  const text = String(message || "")
    .replace(/\r\n?/g, "\n")
    // Espaco no fim da linha escondia linhas em branco extras.
    .replace(/[ \t]+\n/g, "\n")
    // A Meta recusa mais de duas quebras de linha seguidas.
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (!text) throw new AppError("ERR_CAMPAIGN_MESSAGE_REQUIRED", 400);

  const keys: string[] = [];
  const body = text.replace(/\{([^{}]*)\}/g, (_, raw) => {
    const key = String(raw).trim().toLowerCase();
    if (!VARIABLES[key]) {
      throw new AppError("ERR_CAMPAIGN_MESSAGE_VARIABLE", 400);
    }
    if (!keys.includes(key)) keys.push(key);
    return `{{${keys.indexOf(key) + 1}}}`;
  });

  if (/^\{\{\d+\}\}|\{\{\d+\}\}$/.test(body)) {
    throw new AppError("ERR_CAMPAIGN_MESSAGE_VARIABLE_EDGE", 400);
  }

  if (body.length > TEMPLATE_BODY_LIMIT) {
    throw new AppError("ERR_META_TEMPLATE_BODY_TOO_LONG", 400);
  }

  return {
    body,
    params: keys.map(key => ({ source: VARIABLES[key].source })),
    examples: keys.map(key => VARIABLES[key].example)
  };
};

export default composeCampaignTemplate;
