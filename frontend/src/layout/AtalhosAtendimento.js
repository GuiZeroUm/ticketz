import React, { useContext } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  Badge,
  Button,
  Tooltip,
  makeStyles,
  useMediaQuery,
  useTheme
} from "@material-ui/core";
import ChatBubbleOutline from "@material-ui/icons/ChatBubbleOutline";
import PeopleOutline from "@material-ui/icons/PeopleOutline";
import { i18n } from "../translate/i18n";
import useChatUnreads from "../hooks/useChatUnreads";
import { isSupplierPortal } from "../helpers/supplierPortal";
import { canSeeScreen } from "../helpers/screenAccess";
import { AuthContext } from "../context/Auth/AuthContext";

const ROTAS_ATENDIMENTO = /^\/(tickets|chats)(\/|$)/;

const useStyles = makeStyles(tema => ({
  atalhos: {
    display: "inline-flex",
    alignItems: "center",
    gap: 2,
    padding: 3,
    marginRight: "auto",
    border: `1px solid ${tema.palette.divider}`,
    borderRadius: 10,
    backgroundColor: tema.palette.background.paper,
    "& .MuiButton-root": {
      minHeight: 30,
      minWidth: 0,
      padding: "4px 12px",
      borderRadius: 7,
      color: tema.palette.text.secondary,
      textTransform: "none",
      whiteSpace: "nowrap"
    },
    "& .ativo": {
      color: tema.palette.primary.contrastText,
      backgroundColor: tema.palette.primary.main
    },
    "& .ativo:hover": {
      backgroundColor: tema.palette.primary.dark
    }
  },
  compacto: {
    "& .MuiButton-root": { padding: "4px 8px" },
    "& .MuiButton-startIcon": { margin: 0 }
  },
  lateral: {
    display: "flex",
    marginRight: 0,
    margin: tema.spacing(0, 1.5, 1),
    "& .MuiButton-root": { flex: 1 }
  },
  lateralCompacto: {
    flexDirection: "column",
    margin: tema.spacing(0, 1, 1)
  },
  badge: {
    "& .MuiBadge-badge": {
      fontSize: 10,
      height: 16,
      minWidth: 16,
      padding: "0 4px"
    }
  }
}));

/**
 * Alternador "Atendimentos <-> Chat interno".
 * - variante "cabecalho": barra superior, apenas em /tickets e /chats;
 *   em telas pequenas mostra somente os icones.
 * - variante "lateral": usada no layout sem cabecalho (dentro da navegacao);
 *   aparece sempre e fica compacta com a navegacao recolhida.
 */
export default function AtalhosAtendimento({
  variante = "cabecalho",
  compacto: compactoForcado = false
}) {
  const { pathname } = useLocation();
  const { user } = useContext(AuthContext);
  const classes = useStyles();
  const tema = useTheme();
  const telaPequena = useMediaQuery(tema.breakpoints.down("md"));
  const lateral = variante === "lateral";
  const visivel =
    !isSupplierPortal() &&
    canSeeScreen(user, "tickets") &&
    canSeeScreen(user, "chats") &&
    (lateral || ROTAS_ATENDIMENTO.test(pathname));
  const naoLidas = useChatUnreads({ ativo: visivel });

  if (!visivel) return null;

  const compacto = lateral ? compactoForcado : telaPequena;
  const rotuloChat = i18n.t("internalChat.switch.chats");
  const descricaoNaoLidas = naoLidas
    ? i18n.t("internalChat.switch.unread", { count: naoLidas })
    : rotuloChat;

  const opcao = (to, rotulo, icone, titulo = rotulo) => (
    <Tooltip title={compacto ? titulo : ""} arrow>
      <Button
        component={NavLink}
        to={to}
        activeClassName="ativo"
        aria-label={titulo}
        startIcon={icone}
      >
        {!compacto && rotulo}
      </Button>
    </Tooltip>
  );

  return (
    <nav
      aria-label={i18n.t("internalChat.switch.label")}
      className={[
        classes.atalhos,
        compacto ? classes.compacto : "",
        lateral ? classes.lateral : "",
        lateral && compacto ? classes.lateralCompacto : ""
      ].join(" ")}
    >
      {opcao(
        "/tickets",
        i18n.t("internalChat.switch.tickets"),
        <ChatBubbleOutline fontSize="small" />
      )}
      {opcao(
        "/chats",
        rotuloChat,
        <Badge
          className={classes.badge}
          badgeContent={naoLidas}
          max={99}
          color="secondary"
          overlap="rectangular"
          invisible={!naoLidas}
        >
          <PeopleOutline fontSize="small" />
        </Badge>,
        descricaoNaoLidas
      )}
    </nav>
  );
}
