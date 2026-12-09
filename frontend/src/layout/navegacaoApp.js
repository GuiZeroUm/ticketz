// Itens da sidebar no modo app (rebrand #314, ReSidebar area="app").
// 8 itens em 2 blocos, sem títulos, como no design. Os itens que agrupam
// várias telas de hoje (Contatos, Campanhas, Automação) levam às mesmas
// telas, com as MESMAS regras de acesso que o MainListItems.js aplicava a
// cada uma; o item aparece se ao menos uma das telas estiver liberada e abre
// a primeira liberada. As abas de cada grupo seguem os .r-tabs do design
// (ReContatos/ReCampanhas/ReFluxos) e são mostradas pela casca (AbasSecao).

import {
  House,
  MessageCircle,
  MessagesSquare,
  ListChecks,
  Contact,
  Megaphone,
  Target,
  Workflow
} from "lucide-react";
import { canSeeScreen, screenForPath } from "../helpers/screenAccess";
import { podeVerProspeccao } from "../helpers/prospeccao";
import { rotaCombina } from "./configuracoesNav";

// Mesma regra do MainListItems.js: rota sem tela mapeada é livre.
const telaLiberada = (user, to) => {
  const tela = screenForPath(to);
  return !tela || canSeeScreen(user, tela);
};

// ctx = { user, administrador, mostrarCampanhas }
const ABAS = {
  contatos: [
    { id: "contatos", to: "/contacts" },
    { id: "etiquetas", to: "/tags" },
    {
      id: "listas",
      to: "/contact-lists",
      pode: ctx => ctx.administrador && ctx.mostrarCampanhas
    }
  ],
  campanhas: [
    {
      id: "envios",
      to: "/campaigns",
      ativoEm: ["/campaigns", "/campaign"],
      pode: ctx => ctx.administrador && ctx.mostrarCampanhas
    },
    { id: "agendamentos", to: "/schedules" },
    {
      id: "ajustes",
      to: "/campaigns-config",
      pode: ctx => ctx.administrador && ctx.mostrarCampanhas
    }
  ],
  automacao: [
    { id: "fluxos", to: "/fluxos", pode: ctx => ctx.administrador },
    { id: "filas", to: "/queues", pode: ctx => ctx.administrador },
    { id: "respostas", to: "/quick-messages" },
    {
      id: "ia",
      to: "/chatgpt",
      ativoEm: ["/chatgpt", "/api-keys"],
      pode: ctx => ctx.administrador
    }
  ]
};

const ativoEm = entrada => entrada.ativoEm || [entrada.to];

// Páginas já redesenhadas que mostram as abas no lugar do design (abaixo do
// .r-head, dentro da própria página). Nelas a casca não repete as abas.
const ABAS_NA_PAGINA = ["/contacts", "/queues"];
export const abasNaPagina = pathname =>
  ABAS_NA_PAGINA.some(prefixo => rotaCombina(pathname, prefixo));

export const abaAtiva = (aba, pathname) =>
  ativoEm(aba).some(prefixo => rotaCombina(pathname, prefixo));

export const abasVisiveis = (grupo, ctx) =>
  (ABAS[grupo] || []).filter(
    aba => (!aba.pode || aba.pode(ctx)) && telaLiberada(ctx.user, aba.to)
  );

// Grupo de abas da rota atual (ou null).
export const grupoAbasDaRota = pathname =>
  Object.keys(ABAS).find(grupo =>
    ABAS[grupo].some(aba => abaAtiva(aba, pathname))
  ) || null;

const BLOCOS = [
  [
    {
      id: "inicio",
      icone: House,
      to: "/",
      exato: true,
      pode: ctx => ctx.administrador
    },
    {
      id: "conversas",
      icone: MessageCircle,
      to: "/tickets",
      indicador: "conversas"
    },
    {
      id: "equipe",
      icone: MessagesSquare,
      to: "/chats",
      indicador: "equipe"
    },
    { id: "tarefas", icone: ListChecks, to: "/todolist" }
  ],
  [
    { id: "contatos", icone: Contact, abas: "contatos" },
    { id: "campanhas", icone: Megaphone, abas: "campanhas" },
    {
      id: "prospeccao",
      icone: Target,
      to: "/prospeccao",
      pode: ctx => podeVerProspeccao(ctx.user)
    },
    { id: "automacao", icone: Workflow, abas: "automacao" }
  ]
];

// Blocos já filtrados; cada item sai com `to` resolvido e `ativo(pathname)`.
export const blocosVisiveis = ctx =>
  BLOCOS.map(bloco =>
    bloco
      .map(item => {
        if (item.abas) {
          const abas = abasVisiveis(item.abas, ctx);
          if (!abas.length) return null;
          return {
            ...item,
            to: abas[0].to,
            ativo: pathname => abas.some(aba => abaAtiva(aba, pathname))
          };
        }
        if (item.pode && !item.pode(ctx)) return null;
        if (!telaLiberada(ctx.user, item.to)) return null;
        return {
          ...item,
          ativo: pathname =>
            item.exato ? pathname === item.to : rotaCombina(pathname, item.to)
        };
      })
      .filter(Boolean)
  ).filter(bloco => bloco.length);

// Mesmo critério do MainListItems.js para Configurações/Usuários etc.
export const ehAdministrador = user =>
  user?.profile === "admin" || Array.isArray(user?.visibleScreens);
