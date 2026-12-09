// Navegação lateral do sistema logado — implementação de ReSidebar.dc.html
// (rebrand #314). Classes e estrutura são as do design (re.css): .r-side,
// .r-side-top, .r-ws, .r-logo, .r-find, .r-btn.pri.block.r-new, .r-nav,
// .r-ni(.on), .r-count, .r-dot, .r-nav-gap, .r-nav-label, .r-side-foot,
// .r-health, .r-side-tools, .r-me, .r-av, .r-pres, .r-ib e .rail.
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Tooltip } from "@material-ui/core";
import {
  PanelLeft,
  Search,
  Plus,
  LifeBuoy,
  Settings,
  ArrowLeft,
  Moon,
  Sun
} from "lucide-react";
import { i18n } from "../translate/i18n";
import { getInitials } from "../helpers/getInitials";
import { urlFotoUsuario } from "../helpers/urlFotoUsuario";
import { blocosVisiveis } from "./navegacaoApp";
import { gruposConfiguracoesVisiveis, rotaCombina } from "./configuracoesNav";
import "./re-sidebar.css";

const t = chave => i18n.t(`reSidebar.${chave}`);

// Item desabilitado no padrão do projeto: visível, sem ação, com o motivo
// no tooltip (span envolve para o tooltip funcionar sem evento no item).
function ItemIndisponivel({ icone: Icone, rotulo, motivo }) {
  return (
    <Tooltip title={motivo} placement="right" arrow>
      <span
        className="r-ni ew-re-ni-off"
        role="link"
        aria-disabled="true"
        aria-label={`${rotulo}. ${motivo}`}
        tabIndex={0}
      >
        <Icone size={17} strokeWidth={1.75} />
        <span className="r-lbl">{rotulo}</span>
      </span>
    </Tooltip>
  );
}

function ItemNav({ to, icone: Icone, rotulo, ativo, extra, aoNavegar, tour }) {
  return (
    <Link
      className={ativo ? "r-ni on" : "r-ni"}
      to={to}
      title={rotulo}
      aria-current={ativo ? "page" : undefined}
      data-tour={tour}
      onClick={aoNavegar}
    >
      <Icone size={17} strokeWidth={1.75} />
      <span className="r-lbl">{rotulo}</span>
      {extra}
    </Link>
  );
}

function papelDoUsuario(user) {
  if (user?.super) return t("papel.super");
  if (user?.profile === "admin") return t("papel.admin");
  return t("papel.user");
}

function CartaoUsuario({ user, aoAbrirPerfil, escuro, aoAlternarTema }) {
  const foto = urlFotoUsuario(user?.profilePicUrl);
  const temaTxt = escuro ? t("temaClaro") : t("temaEscuro");
  return (
    <div className="r-side-tools">
      <button
        type="button"
        className="r-me nav-perfil ew-re-botao"
        title={t("meuPerfil")}
        aria-label={t("meuPerfil")}
        aria-haspopup="menu"
        onClick={aoAbrirPerfil}
      >
        <span className="r-av av-6">
          {foto ? (
            <img className="ew-re-av-foto" src={foto} alt="" />
          ) : (
            getInitials(user?.name || "")
          )}
          <span className="r-pres" />
        </span>
        <span className="r-sp r-lbl">
          <b className="r-trunc">{user?.name}</b>
          <small>{papelDoUsuario(user)}</small>
        </span>
      </button>
      <button
        type="button"
        className="r-ib"
        aria-label={temaTxt}
        title={temaTxt}
        data-tour="theme"
        onClick={aoAlternarTema}
      >
        {escuro ? (
          <Sun size={18} strokeWidth={1.75} />
        ) : (
          <Moon size={18} strokeWidth={1.75} />
        )}
      </button>
    </div>
  );
}

function BotaoRail({ rail, aoAlternarRail }) {
  if (!aoAlternarRail) return null;
  const railTxt = rail ? t("expandir") : t("recolher");
  return (
    <button
      type="button"
      className="r-ib"
      aria-label={railTxt}
      title={railTxt}
      aria-expanded={!rail}
      onClick={aoAlternarRail}
    >
      <PanelLeft size={18} strokeWidth={1.75} />
    </button>
  );
}

export default function ReSidebar({
  user,
  area,
  rail,
  escuro,
  nomeApp,
  ctxApp,
  ctxConfig,
  recursos,
  indicadores,
  aoAlternarRail,
  aoAlternarTema,
  aoNovaConversa,
  aoAbrirPerfil,
  aoNavegar,
  extraAntesDoRodape,
  extraFerramentas
}) {
  const { pathname } = useLocation();
  const {
    conversas = 0,
    equipe = false,
    canais = 0,
    semConexao
  } = indicadores || {};
  const classe = `r-side${rail ? " rail" : ""}`;
  const gruposConfig = gruposConfiguracoesVisiveis(ctxConfig);
  const destinoConfig = ctxConfig.telas("settings")
    ? "/settings"
    : gruposConfig[0]?.itens[0]?.to;

  const cartao = (
    <div className="r-side-foot">
      {area === "app" && (
        <>
          {canais > 0 && ctxConfig.telas("connections") && (
            <Link
              className="r-health"
              to="/connections"
              title={i18n.t("reSidebar.canaisAtencao", { count: canais })}
              onClick={aoNavegar}
            >
              <span
                className="r-dot warn live"
                style={{ color: "var(--signal)" }}
              />
              <span className="r-lbl">
                {i18n.t("reSidebar.canaisAtencao", { count: canais })}
              </span>
            </Link>
          )}
          {semConexao && (
            <div className="r-health" role="status" title={t("semConexao")}>
              <span
                className="r-dot warn live"
                style={{ color: "var(--signal)" }}
              />
              <span className="r-lbl">{t("semConexao")}</span>
            </div>
          )}
          <ItemNav
            to="/helps"
            icone={LifeBuoy}
            rotulo={t("itens.ajuda")}
            ativo={rotaCombina(pathname, "/helps")}
            aoNavegar={aoNavegar}
            tour="/helps"
          />
          {destinoConfig && (
            <ItemNav
              to={destinoConfig}
              icone={Settings}
              rotulo={t("itens.configuracoes")}
              ativo={false}
              aoNavegar={aoNavegar}
              tour="/settings"
            />
          )}
        </>
      )}
      {extraFerramentas}
      <CartaoUsuario
        user={user}
        aoAbrirPerfil={aoAbrirPerfil}
        escuro={escuro}
        aoAlternarTema={aoAlternarTema}
      />
    </div>
  );

  if (area === "config") {
    return (
      <aside className={classe} aria-label={t("navegacaoConfig")}>
        <div className="r-col r-sp">
          <div className="r-side-top">
            <Link
              className="r-ws"
              to={ctxApp.inicio}
              title={t("voltar")}
              onClick={aoNavegar}
            >
              <ArrowLeft
                size={16}
                strokeWidth={1.75}
                className="r-muted"
                style={{ margin: 5 }}
              />
              <span className="r-lbl r-sp">{t("itens.configuracoes")}</span>
            </Link>
            <BotaoRail rail={rail} aoAlternarRail={aoAlternarRail} />
          </div>
          <nav className="r-nav" aria-label={t("itens.configuracoes")}>
            {gruposConfig.map((grupo, indice) => (
              <React.Fragment key={grupo.id}>
                {indice > 0 && <div className="r-nav-gap" />}
                <div className="r-nav-label">
                  {t(`config.grupos.${grupo.id}`)}
                </div>
                {grupo.itens.map(item => {
                  const rotulo = t(`config.itens.${item.id}`);
                  if (item.requer && !recursos[item.requer]) {
                    return (
                      <ItemIndisponivel
                        key={item.id}
                        icone={item.icone}
                        rotulo={rotulo}
                        motivo={t(`config.indisponivel.${item.requer}`)}
                      />
                    );
                  }
                  const ativo = (item.ativoEm || [item.to]).some(prefixo =>
                    rotaCombina(pathname, prefixo)
                  );
                  return (
                    <ItemNav
                      key={item.id}
                      to={item.to}
                      icone={item.icone}
                      rotulo={rotulo}
                      ativo={ativo}
                      aoNavegar={aoNavegar}
                      tour={item.to}
                      extra={
                        item.contador === "canais" && canais > 0 ? (
                          <span className="r-count warn">{canais}</span>
                        ) : null
                      }
                    />
                  );
                })}
              </React.Fragment>
            ))}
          </nav>
          {cartao}
        </div>
      </aside>
    );
  }

  const blocos = blocosVisiveis(ctxApp);
  const buscaTxt = t("buscaIndisponivel");

  return (
    <aside className={classe} aria-label={t("navegacaoPrincipal")}>
      <div className="r-col r-sp">
        <div className="r-side-top">
          <Link
            className="r-ws"
            to={ctxApp.inicio}
            title={nomeApp}
            onClick={aoNavegar}
          >
            <span
              className="r-logo ew-re-logo"
              style={{
                backgroundImage: `url(${process.env.PUBLIC_URL}/branding/re-logo.png)`
              }}
            />
            <span className="r-lbl r-sp r-trunc">{nomeApp}</span>
          </Link>
          <BotaoRail rail={rail} aoAlternarRail={aoAlternarRail} />
        </div>
        {/* Busca global (ReBusca) é da fase F4: visível, desabilitada, com motivo. */}
        <Tooltip title={buscaTxt} placement="right" arrow>
          <span className="ew-re-find-wrap">
            <button
              type="button"
              className="r-find"
              disabled
              aria-disabled="true"
              aria-label={`${t("buscar")}. ${buscaTxt}`}
            >
              <Search size={16} strokeWidth={1.75} />
              <span className="r-lbl r-sp ew-re-find-txt">{t("buscar")}</span>
              <kbd className="r-kbd r-lbl">⌘</kbd>
              <kbd className="r-kbd r-lbl">K</kbd>
            </button>
          </span>
        </Tooltip>
        <button
          type="button"
          className="r-btn pri block r-new nav-abrir-atendimento"
          title={t("novaConversa")}
          onClick={aoNovaConversa}
        >
          <Plus size={16} strokeWidth={1.75} />
          <span className="r-lbl">{t("novaConversa")}</span>
        </button>
        <nav className="r-nav" aria-label={t("secoes")}>
          {blocos.map((bloco, indice) => (
            <React.Fragment key={indice}>
              {indice > 0 && <div className="r-nav-gap" />}
              {bloco.map(item => {
                const rotulo = t(`itens.${item.id}`);
                let extra = null;
                if (item.indicador === "conversas" && conversas > 0)
                  extra = <span className="r-count">{conversas}</span>;
                if (item.indicador === "equipe" && equipe)
                  extra = (
                    <span
                      className="r-dot acc"
                      aria-label={t("chatNaoLido")}
                      role="img"
                    />
                  );
                return (
                  <ItemNav
                    key={item.id}
                    to={item.to}
                    icone={item.icone}
                    rotulo={rotulo}
                    ativo={item.ativo(pathname)}
                    extra={extra}
                    aoNavegar={aoNavegar}
                    tour={item.to}
                  />
                );
              })}
            </React.Fragment>
          ))}
        </nav>
        {extraAntesDoRodape}
        {cartao}
      </div>
    </aside>
  );
}
