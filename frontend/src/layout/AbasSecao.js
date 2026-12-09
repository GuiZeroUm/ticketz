// Abas de seção (.r-tabs/.r-tab do design) dos itens da sidebar que agrupam
// várias telas: Contatos (Contatos/Etiquetas/Listas), Campanhas (Envios/
// Agendamentos/Ajustes de envio) e Automação (Fluxos/Filas/Respostas
// rápidas/IA e integrações), como em ReContatos/ReCampanhas/ReFluxos.
// No design as abas ficam no cabeçalho de cada página, logo abaixo do
// .r-head. As páginas já redesenhadas (navegacaoApp.js/ABAS_NA_PAGINA)
// renderizam <AbasSecao naPagina /> nesse lugar; nas demais, enquanto não
// são redesenhadas, a casca mostra as abas no topo da folha (PROVISÓRIO da
// F1) para nenhuma tela ficar inalcançável.
import React, { useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import { i18n } from "../translate/i18n";
import { AuthContext } from "../context/Auth/AuthContext";
import {
  abaAtiva,
  abasNaPagina,
  abasVisiveis,
  ehAdministrador,
  grupoAbasDaRota
} from "./navegacaoApp";

export default function AbasSecao({ ctx, naPagina = false }) {
  const { pathname } = useLocation();
  const { user } = useContext(AuthContext) || {};
  const grupo = grupoAbasDaRota(pathname);
  if (!grupo) return null;
  if (!naPagina && abasNaPagina(pathname)) return null;
  // Na página o contexto é o mesmo que a casca monta (layout/index.js).
  const contexto = ctx || {
    user,
    administrador: ehAdministrador(user),
    mostrarCampanhas: !!localStorage.getItem("cshow")
  };
  const abas = abasVisiveis(grupo, contexto);
  if (abas.length < 2) return null;
  const nav = (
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
  );
  return naPagina ? nav : <div className="ew-re-abas">{nav}</div>;
}
