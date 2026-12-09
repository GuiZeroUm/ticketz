// Rotas estaveis das secoes de Configuracoes (rebrand #314, F1).
// Cada secao que hoje vive como aba dentro de /settings ganha um endereco
// proprio /settings/<slug>, que o menu de Configuracoes
// (layout/configuracoesNav.js) pode linkar. /settings continua abrindo a
// central atual.
//
// acesso:
//   "todos"     -> quem ja pode abrir /settings (tela "settings")
//   "admin"     -> mesma checagem de administrador das abas (canSeeScreen)
//   "super"     -> so superadmin (mesmo OnlyForSuperUser das abas)
// requer:
//   "horarios"  -> so quando scheduleType === "company" (regra atual)
//   "voz"       -> so quando GET /voice/connections responde (regra atual)

export const SECOES_CONFIGURACOES = {
  regras: { aba: "options", acesso: "todos" },
  marca: { aba: "whitelabel", acesso: "admin" },
  horarios: { aba: "schedules", acesso: "todos", requer: "horarios" },
  ajuda: { aba: "helps", acesso: "admin" },
  voz: { aba: "voiceCalls", acesso: "admin", requer: "voz" },
  organizacoes: { aba: "companies", acesso: "super" },
  planos: { aba: "plans", acesso: "super" },
  parceiros: { aba: "partners", acesso: "super" },
  pagamentos: { aba: "paymentGateway", acesso: "super" }
};

// Paginas proprias (fora do SettingsCustom), tambem so superadmin.
export const ROTA_IDIOMAS = "/settings/idiomas";
export const ROTA_AGENTE_LUIZA = "/settings/agente-luiza";

export const rotaSecao = slug => `/settings/${slug}`;

// Usado em routes/index.js: o layout logado nao usa <Switch>, entao o
// parametro precisa ser restrito aos slugs acima para nao sobrepor
// /settings/idiomas e /settings/agente-luiza.
export const PADRAO_ROTA_SECOES = `/settings/:secao(${Object.keys(
  SECOES_CONFIGURACOES
).join("|")})`;
