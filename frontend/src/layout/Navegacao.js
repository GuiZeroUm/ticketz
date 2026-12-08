import React, { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  Collapse,
  Tooltip
} from "@material-ui/core";
import ExpandMore from "@material-ui/icons/ExpandMore";
import { i18n } from "../translate/i18n";
import "../components/interface/motion.css";
import "./rebrand-sidebar.css";

function ItemNavegacao({ item, expandido, aoNavegar }) {
  const { pathname } = useLocation();
  const selecionado = item.filhos?.some(filho => pathname.startsWith(filho.to));
  const [aberto, definirAberto] = useState(!!selecionado);
  const titulo = i18n.t(item.chave);
  const classeItem = `ew-nav-motion ew-sb-item ${
    expandido ? "ew-sb-item--aberto" : "ew-sb-item--fechado"
  }`;
  const conteudo = (
    <>
      <ListItemIcon>{item.icone}</ListItemIcon>
      {expandido && <ListItemText primary={titulo} />}
      {item.filhos && expandido && (
        <ExpandMore
          className={`ew-sb-seta ${aberto ? "ew-sb-seta--aberta" : ""}`}
        />
      )}
    </>
  );

  return (
    <li>
      <Tooltip title={expandido ? "" : titulo} placement="right">
        {item.filhos ? (
          <ListItem
            button
            className={`${classeItem} ${selecionado ? "ativo" : ""}`}
            data-tour={item.chave}
            aria-label={titulo}
            aria-expanded={aberto}
            onClick={() => definirAberto(!aberto)}
          >
            {conteudo}
          </ListItem>
        ) : (
          <ListItem
            button
            component={NavLink}
            role="link"
            exact={item.to === "/"}
            to={item.to}
            activeClassName="ativo"
            className={classeItem}
            data-tour={item.to}
            aria-label={titulo}
            onClick={aoNavegar}
          >
            {conteudo}
          </ListItem>
        )}
      </Tooltip>
      {item.filhos && (
        <Collapse in={aberto} unmountOnExit>
          <List className={expandido ? "ew-sb-sub" : "ew-sb-grupo"}>
            {item.filhos.map(filho => (
              <ItemNavegacao
                key={filho.to}
                item={filho}
                expandido={expandido}
                aoNavegar={aoNavegar}
              />
            ))}
          </List>
        </Collapse>
      )}
    </li>
  );
}

export default function Navegacao({ grupos, expandido, aoNavegar }) {
  return grupos
    .filter(grupo => grupo.itens.length)
    .map(grupo => (
      <List
        key={grupo.chave}
        className="ew-sb-grupo"
        subheader={
          expandido ? (
            <ListSubheader className="ew-sb-titulo">
              {i18n.t(grupo.chave)}
            </ListSubheader>
          ) : null
        }
      >
        {grupo.itens.map(item => (
          <ItemNavegacao
            key={item.to || item.chave}
            item={item}
            expandido={expandido}
            aoNavegar={aoNavegar}
          />
        ))}
      </List>
    ));
}
