// Casca do sistema logado (rebrand #314): sidebar ReSidebar direto no fundo
// e o conteúdo numa única folha (.r-app > .r-side + .r-main > .r-sheet),
// sem barra superior. No celular (≤760px) a sidebar abre como gaveta.
import React, { useState, useContext, useEffect, useCallback } from "react";
import { useHistory, useLocation } from "react-router-dom";
import {
  makeStyles,
  Drawer,
  Typography,
  Divider,
  MenuItem,
  Menu,
  useTheme,
  useMediaQuery
} from "@material-ui/core";
import { Menu as MenuIcon } from "lucide-react";

import AgentAvailability from "../components/AgentPreview/AgentAvailability";
import WelcomeTour, { useTourNavegacao } from "../components/WelcomeTour";

import ReSidebar from "./ReSidebar";
import AbasSecao from "./AbasSecao";
import { ehAreaConfiguracoes } from "./configuracoesNav";
import { ehAdministrador } from "./navegacaoApp";
import {
  useCanaisComProblema,
  useChatEquipeNaoLido,
  useRecursosConfiguracoes
} from "./indicadoresSidebar";
import ColorModeContext from "./themeContext";
import ReScope from "../theme/ReScope";
import { reRootClass } from "../theme/reFlags";
import "./re-sidebar.css";
import NotificationsPopOver from "../components/NotificationsPopOver";
import { Backendlogs } from "../components/Backendlogs";
import { PhoneCall } from "../components/PhoneCall";
import NotificationsVolume from "../components/NotificationsVolume";
import UserModal from "../components/UserModal";
import AboutModal from "../components/AboutModal";
import { AuthContext } from "../context/Auth/AuthContext";
import BackdropLoading from "../components/BackdropLoading";
import { i18n } from "../translate/i18n";
import { messages } from "../translate/languages";
import toastError from "../errors/toastError";
import AnnouncementsPopover from "../components/AnnouncementsPopover";
import SubscriptionNotice from "../components/SubscriptionNotice";

import { SocketContext } from "../context/Socket/SocketContext";
import ChatPopover from "../pages/Chat/ChatPopover";

import { useDate } from "../hooks/useDate";

import { ThemeOptions } from "../components/ThemeSelector";
import NestedMenuItem from "material-ui-nested-menu-item";
import GoogleAnalytics from "../components/GoogleAnalytics";
import OnlyForSuperUser from "../components/OnlyForSuperUser";
import NewTicketModal from "../components/NewTicketModal/index.js";
import { canSeeScreen } from "../helpers/screenAccess";
import { podeVerCentralCobranca } from "../helpers/billingConsole";

// Mesma chave do design (ReSidebar: localStorage "ew-rail" = "1" recolhido).
// Na primeira vez herda a preferência antiga ("drawerOpen" = "false").
const RAIL_STORAGE_KEY = "ew-rail";
const LEGACY_DRAWER_KEY = "drawerOpen";
// Quebra do design (re.css: @media (max-width:760px)).
const MEDIA_CELULAR = "(max-width:760px)";

function lerRail() {
  try {
    const valor = localStorage.getItem(RAIL_STORAGE_KEY);
    if (valor !== null) return valor === "1";
    return localStorage.getItem(LEGACY_DRAWER_KEY) === "false";
  } catch (_) {
    return false;
  }
}

function gravarRail(valor) {
  try {
    localStorage.setItem(RAIL_STORAGE_KEY, valor ? "1" : "0");
  } catch (_) {}
}

const useStyles = makeStyles(theme => ({
  userMenuInfoContainer: {
    padding: theme.spacing(1.5, 2),
    maxWidth: 320
  },
  userMenuInfoLine: {
    fontSize: 13,
    lineHeight: 1.4
  }
}));

const LoggedInLayout = ({ children }) => {
  const classes = useStyles();
  const history = useHistory();
  const { pathname } = useLocation();
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const { handleLogout, loading, user } = useContext(AuthContext);
  const { colorMode } = useContext(ColorModeContext) || {};
  const [rail, setRail] = useState(lerRail);
  const celular = useMediaQuery(MEDIA_CELULAR);
  const [gavetaAberta, setGavetaAberta] = useState(false);

  const theme = useTheme();

  const [currentLanguage, setCurrentLanguage] = useState(i18n.language);

  const canAccessBackendlogs =
    user?.super || localStorage.getItem("impersonated") === "true";

  const [volume, setVolume] = useState(localStorage.getItem("volume") || 1);

  const { dateToClient } = useDate();

  const socketManager = useContext(SocketContext);
  const [wsConnectionIssue, setWsConnectionIssue] = useState(false);

  const [newTicketContact, setNewTicketContact] = useState(null);
  const [novoAtendimentoAberto, definirNovoAtendimentoAberto] = useState(false);
  const [conversasNaoLidas, setConversasNaoLidas] = useState(0);

  const areaConfig = ehAreaConfiguracoes(pathname);
  const chatNaoLido = useChatEquipeNaoLido(user?.id);
  const canaisComProblema = useCanaisComProblema();
  const recursos = useRecursosConfiguracoes(areaConfig);

  useEffect(() => {
    const currentLang = localStorage.getItem("language");
    if (currentLang) {
      setCurrentLanguage(currentLang);
    }
  }, []);

  useEffect(() => {
    window.mentionClick = mention => {
      const contact = {
        id: mention.contactId || mention.id,
        name: mention.name,
        number: mention.number
      };
      setNewTicketContact(contact);
    };
  }, []);

  useEffect(() => {
    if (!celular) setGavetaAberta(false);
  }, [celular]);

  useEffect(() => {
    if (!socketManager?.subscribeWsConnectionIssue) {
      return undefined;
    }

    return socketManager.subscribeWsConnectionIssue(setWsConnectionIssue);
  }, [socketManager]);

  useEffect(() => {
    const companyId = localStorage.getItem("companyId");
    const userId = localStorage.getItem("userId");

    const socket = socketManager.GetSocket(companyId);

    const onCompanyAuthLayout = data => {
      const impersonated = localStorage.getItem("impersonated") === "true";
      if (
        !impersonated &&
        !data.user.impersonated &&
        data.user.id === +userId
      ) {
        toastError("Sua conta foi acessada em outro computador.");
        setTimeout(() => {
          localStorage.clear();
          window.location.reload();
        }, 1000);
      }
    };

    socket.on(`company-${companyId}-auth`, onCompanyAuthLayout);

    socket.emit("userStatus");
    const interval = setInterval(
      () => {
        socket.emit("userStatus");
      },
      1000 * 60 * 5
    );

    return () => {
      socket.disconnect();
      clearInterval(interval);
    };
  }, [socketManager]);

  const handleProfileMenu = event => {
    setAnchorEl(event.currentTarget);
    setMenuOpen(true);
  };

  const handleCloseProfileMenu = () => {
    setMenuOpen(false);
  };

  const handleOpenUserModal = () => {
    setUserModalOpen(true);
    handleCloseProfileMenu();
  };

  const abrirNavegacao = () => {
    if (celular) setGavetaAberta(true);
    else {
      setRail(false);
      gravarRail(false);
    }
  };
  const refazerTour = useTourNavegacao(abrirNavegacao);
  const handleOpenTour = () => {
    handleCloseProfileMenu();
    refazerTour();
  };

  const handleOpenAboutModal = () => {
    setAboutModalOpen(true);
    handleCloseProfileMenu();
  };

  const handleClickLogout = () => {
    handleCloseProfileMenu();
    handleLogout();
  };

  const alternarRail = () => {
    setRail(atual => {
      gravarRail(!atual);
      return !atual;
    });
  };

  const fecharGaveta = () => {
    if (celular) setGavetaAberta(false);
  };

  const themeName = colorMode?.themeName || "light";
  const escuro = themeName === "dark";
  const alternarTema = () => colorMode?.setTheme?.(escuro ? "light" : "dark");

  const handleChooseLanguage = language => {
    localStorage.setItem("language", language);
    window.location.reload(false);
  };

  const contarConversas = useCallback(total => setConversasNaoLidas(total), []);

  const userCompanyId = Number(user?.companyId ?? user?.company?.id ?? 0);
  const shouldShowCompanyDueDate =
    user?.profile === "admin" && userCompanyId !== 1;
  const companyDueDateText = user?.company?.dueDate
    ? dateToClient(user.company.dueDate)
    : "-";

  if (loading) {
    return <BackdropLoading />;
  }

  const administrador = ehAdministrador(user);
  const ctxApp = {
    user,
    administrador,
    mostrarCampanhas: !!localStorage.getItem("cshow"),
    inicio: administrador && canSeeScreen(user, "dashboard") ? "/" : "/tickets"
  };
  const ctxConfig = {
    user,
    administrador,
    superusuario: !!user?.super,
    cobranca: podeVerCentralCobranca(user),
    telas: tela => canSeeScreen(user, tela)
  };

  const propsSidebar = {
    user,
    area: areaConfig ? "config" : "app",
    escuro,
    nomeApp: theme.appName || "Espaço Whats",
    ctxApp,
    ctxConfig,
    recursos,
    indicadores: {
      conversas: conversasNaoLidas,
      equipe: chatNaoLido,
      canais: canaisComProblema,
      semConexao: wsConnectionIssue
    },
    aoAlternarTema: alternarTema,
    aoNovaConversa: () => {
      fecharGaveta();
      definirNovoAtendimentoAberto(true);
    },
    aoAbrirPerfil: handleProfileMenu,
    aoNavegar: fecharGaveta,
    // Assistente (Luiza) segue aparecendo só quando habilitado, como hoje.
    extraAntesDoRodape: (
      <AgentAvailability
        collapsed={celular ? false : rail}
        companyId={user?.companyId ?? user?.company?.id}
        companyName={user?.company?.name || theme.appName}
        userName={user?.name || ""}
      />
    ),
    // Indicador de chamada em andamento: só existe durante a chamada.
    extraFerramentas: <PhoneCall />
  };

  return (
    <ReScope
      className="r-app r-fixed ew-re-casca"
      style={{ height: "var(--vh, 100vh)" }}
    >
      {celular ? (
        <>
          <Drawer
            variant="temporary"
            anchor="left"
            open={gavetaAberta}
            onClose={() => setGavetaAberta(false)}
            ModalProps={{ keepMounted: true }}
            classes={{ paper: "ew-re-gaveta" }}
          >
            <div
              className={`${reRootClass({
                mode: escuro ? "dark" : "light",
                isStardew: themeName === "stardew"
              })} ew-re-gaveta-raiz`}
            >
              <ReSidebar {...propsSidebar} rail={false} />
            </div>
          </Drawer>
        </>
      ) : (
        <ReSidebar
          {...propsSidebar}
          rail={rail}
          aoAlternarRail={alternarRail}
        />
      )}
      <UserModal
        open={userModalOpen}
        onClose={() => setUserModalOpen(false)}
        userId={user?.id}
      />
      <AboutModal
        open={aboutModalOpen}
        onClose={() => setAboutModalOpen(false)}
      />
      <WelcomeTour user={user} abrirNavegacao={abrirNavegacao} />
      <Menu
        id="menu-appbar"
        anchorEl={anchorEl}
        getContentAnchorEl={null}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        transformOrigin={{ vertical: "bottom", horizontal: "left" }}
        open={menuOpen}
        onClose={handleCloseProfileMenu}
        // Notificações, chat e avisos seguem montados (som, push, pop-ups)
        // mesmo com o menu fechado.
        keepMounted
      >
        <div className={classes.userMenuInfoContainer}>
          <Typography className={classes.userMenuInfoLine}>
            {i18n.t("common.name")}: {user?.name || "-"}
          </Typography>
          <Typography className={classes.userMenuInfoLine}>
            {i18n.t("common.company")}: {user?.company?.name || "-"}
          </Typography>
          {shouldShowCompanyDueDate && (
            <Typography className={classes.userMenuInfoLine}>
              {i18n.t("mainDrawer.appBar.user.subscriptionValidUntilLabel")}:{" "}
              {companyDueDateText}
            </Typography>
          )}
        </div>
        <div
          className="ew-re-ferramentas nav-ferramentas"
          role="group"
          aria-label={i18n.t("visual.ferramentas")}
        >
          {user.id && (
            <NotificationsPopOver volume={volume} onCount={contarConversas} />
          )}
          <ChatPopover />
          <AnnouncementsPopover />
          <NotificationsVolume setVolume={setVolume} volume={volume} />
          {canAccessBackendlogs && <Backendlogs />}
        </div>
        <Divider />
        <MenuItem onClick={handleOpenUserModal}>
          {i18n.t("mainDrawer.appBar.user.profile")}
        </MenuItem>
        <NestedMenuItem
          label={i18n.t("themes.label")}
          parentMenuOpen={menuOpen}
        >
          <ThemeOptions onSelect={handleCloseProfileMenu} />
        </NestedMenuItem>
        <NestedMenuItem
          label={i18n.t("mainDrawer.appBar.user.language")}
          parentMenuOpen={menuOpen}
        >
          {Object.keys(messages).map(m => (
            <MenuItem key={m} onClick={() => handleChooseLanguage(m)}>
              <div
                style={{
                  fontWeight: currentLanguage === m ? "bold" : "normal"
                }}
              >
                {messages[m].translations.mainDrawer.appBar.i18n.language}
              </div>
            </MenuItem>
          ))}
        </NestedMenuItem>
        <MenuItem onClick={handleOpenTour}>
          {i18n.t("welcomeTour.menu")}
        </MenuItem>
        <MenuItem onClick={handleOpenAboutModal}>
          {i18n.t("about.aboutthe")} {theme.appName || "Espaço Whats"}
        </MenuItem>
        <MenuItem onClick={handleClickLogout}>
          {i18n.t("mainDrawer.appBar.user.logout")}
        </MenuItem>
      </Menu>
      <NewTicketModal
        modalOpen={novoAtendimentoAberto || !!newTicketContact}
        contact={newTicketContact}
        onClose={ticket => {
          setNewTicketContact(null);
          definirNovoAtendimentoAberto(false);
          if (ticket !== undefined && ticket.uuid !== undefined) {
            history.push(`/tickets/${ticket.uuid}`);
          }
        }}
      />
      <main className="r-main">
        <div className="r-sheet">
          {celular && (
            <div className="ew-re-topo-celular">
              <button
                type="button"
                className="r-ib ew-sb-hamburguer"
                aria-label={i18n.t("visual.alternarNavegacao")}
                aria-expanded={gavetaAberta}
                onClick={() => setGavetaAberta(true)}
              >
                <MenuIcon size={18} strokeWidth={1.75} />
              </button>
            </div>
          )}
          <OnlyForSuperUser user={user} yes={() => <GoogleAnalytics />} />
          <SubscriptionNotice />
          <AbasSecao ctx={ctxApp} />
          <div className="ew-re-conteudo">{children ? children : null}</div>
        </div>
      </main>
    </ReScope>
  );
};

export default LoggedInLayout;
