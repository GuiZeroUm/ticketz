// Menu da sidebar no modo "Configurações" (rebrand #314, ReSidebar area="config").
// Grupos e ordem iguais ao design; cada item liga a uma tela/aba que JÁ existe.
//
// Campos de cada item:
//   id       chave do item (também usada no i18n: reSidebar.config.itens.<id>)
//   icone    componente lucide-react (mesmo nome do ícone do design)
//   to       rota de destino
//   ativoEm  prefixos de rota que marcam o item como ativo (padrão: [to])
//   pode     (ctx) => boolean  — mesma regra de acesso de hoje; false = item oculto
//   requer   "horarios" | "voz" — depende de configuração/recurso da empresa;
//            sem o recurso o item fica VISÍVEL e DESABILITADO com tooltip
//            (reSidebar.config.indisponivel.<requer>)
//   contador "canais" — mostra o número de canais com problema (r-count warn)
//
// ctx = { user, administrador, superusuario, telas: (screenId) => boolean,
//         cobranca: boolean }
//
// O grupo "plataforma" só aparece para superadmin (decisão do CTO); para os
// demais ele some inteiro.
//
// D (escopo Configurações) ajusta aqui SÓ as linhas de Idiomas, Agente Luiza
// e Planos e recursos.

import {
  SlidersHorizontal,
  Palette,
  Clock,
  Users,
  Megaphone,
  Smartphone,
  Phone,
  CreditCard,
  ReceiptText,
  Building2,
  Package,
  Handshake,
  Wallet,
  Languages,
  Bot
} from "lucide-react";
import {
  rotaSecao,
  ROTA_IDIOMAS,
  ROTA_AGENTE_LUIZA
} from "../pages/SettingsCustom/secoes";

const super_ = ctx => !!ctx.superusuario;

export const GRUPOS_CONFIGURACOES = [
  {
    id: "espacoTrabalho",
    itens: [
      {
        id: "regras",
        icone: SlidersHorizontal,
        to: rotaSecao("regras"),
        pode: ctx => ctx.telas("settings")
      },
      {
        id: "marca",
        icone: Palette,
        to: rotaSecao("marca"),
        pode: ctx => ctx.telas("settings")
      },
      {
        id: "horarios",
        icone: Clock,
        to: rotaSecao("horarios"),
        pode: ctx => ctx.telas("settings"),
        requer: "horarios"
      }
    ]
  },
  {
    id: "pessoas",
    itens: [
      {
        id: "membros",
        icone: Users,
        to: "/users",
        pode: ctx => ctx.telas("users")
      },
      {
        id: "avisos",
        icone: Megaphone,
        to: "/announcements",
        pode: ctx => ctx.telas("announcements")
      }
    ]
  },
  {
    id: "canais",
    itens: [
      {
        id: "whatsapp",
        icone: Smartphone,
        to: "/connections",
        pode: ctx => ctx.telas("connections"),
        contador: "canais"
      },
      {
        id: "voz",
        icone: Phone,
        to: rotaSecao("voz"),
        pode: ctx => ctx.telas("settings"),
        requer: "voz"
      }
    ]
  },
  {
    id: "conta",
    itens: [
      {
        id: "plano",
        icone: CreditCard,
        to: "/financeiro",
        ativoEm: ["/financeiro", "/subscription"],
        pode: ctx => ctx.telas("financeiro")
      }
    ]
  },
  {
    id: "plataforma",
    somenteSuper: true,
    itens: [
      {
        id: "cobranca",
        icone: ReceiptText,
        to: "/cobranca",
        pode: ctx => super_(ctx) && ctx.cobranca
      },
      {
        id: "organizacoes",
        icone: Building2,
        to: rotaSecao("organizacoes"),
        pode: super_
      },
      // D: Planos e recursos (inclui o toggle "Status do WhatsApp").
      {
        id: "planos",
        icone: Package,
        to: rotaSecao("planos"),
        pode: super_
      },
      {
        id: "parceiros",
        icone: Handshake,
        to: rotaSecao("parceiros"),
        pode: super_
      },
      {
        id: "pagamentos",
        icone: Wallet,
        to: rotaSecao("pagamentos"),
        pode: super_
      },
      // D: Idiomas (padrão ReTags) e Agente Luiza (padrão ReChatGPT).
      {
        id: "idiomas",
        icone: Languages,
        to: ROTA_IDIOMAS,
        pode: super_
      },
      {
        id: "agenteLuiza",
        icone: Bot,
        to: ROTA_AGENTE_LUIZA,
        pode: super_
      }
    ]
  }
];

// Rotas que, abertas, trocam a sidebar para o modo Configurações.
export const ROTAS_AREA_CONFIGURACOES = [
  "/settings",
  "/users",
  "/announcements",
  "/connections",
  "/financeiro",
  "/subscription",
  "/cobranca"
];

export const rotaCombina = (pathname, prefixo) =>
  pathname === prefixo || pathname.startsWith(`${prefixo}/`);

export const ehAreaConfiguracoes = pathname =>
  ROTAS_AREA_CONFIGURACOES.some(prefixo => rotaCombina(pathname, prefixo));

// Grupos já filtrados pela permissão do usuário (grupo vazio some).
export const gruposConfiguracoesVisiveis = ctx =>
  GRUPOS_CONFIGURACOES.filter(grupo => !grupo.somenteSuper || ctx.superusuario)
    .map(grupo => ({
      ...grupo,
      itens: grupo.itens.filter(item => item.pode(ctx))
    }))
    .filter(grupo => grupo.itens.length > 0);
