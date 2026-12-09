// Abas de seção (.r-tabs/.r-tab do design) dos itens da sidebar que agrupam
// várias telas: Contatos (Contatos/Etiquetas/Listas), Campanhas (Envios/
// Agendamentos/Ajustes de envio) e Automação (Fluxos/Filas/Respostas
// rápidas/IA e integrações), como em ReContatos/ReCampanhas/ReFluxos.
// PROVISÓRIO da F1: no design as abas ficam no cabeçalho de cada página;
// enquanto as páginas não são redesenhadas, a casca as mostra no topo da
// folha para nenhuma tela ficar inalcançável. Quando a página trouxer as
// próprias abas, remova o grupo dela de navegacaoApp.js/ABAS ou deixe de
// renderizar este componente.
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { i18n } from "../translate/i18n";
import { abaAtiva, abasVisiveis, grupoAbasDaRota } from "./navegacaoApp";

export default function AbasSecao({ ctx }) {
  const { pathname } = useLocation();
  const grupo = grupoAbasDaRota(pathname);
  if (!grupo) return null;
  const abas = abasVisiveis(grupo, ctx);
  if (abas.length < 2) return null;
  return (
    <div className="ew-re-abas">
      <nav className="r-tabs" aria-label={i18n.t(`reSidebar.itens.${grupo}`)}>
        {abas.map(aba => {
          const ativa = abaAtiva(aba, pathname);
          return (
            <Link
              key={aba.id}
              to={aba.to}
              className={ativa ? "r-tab on" : "r-tab"}
              aria-current={ativa ? "page" : undefined}
            >
              {i18n.t(`reSidebar.abas.${grupo}.${aba.id}`)}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
