import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState
} from "react";
import { useHistory } from "react-router-dom";
import ClickAwayListener from "@material-ui/core/ClickAwayListener";
import Tooltip from "@material-ui/core/Tooltip";
import {
  CircleDot,
  CircleFadingPlus,
  Layers,
  ListChecks,
  ListFilter,
  Search,
  SquarePen,
  Tag,
  Users,
  UsersRound
} from "lucide-react";

import NewTicketModal from "../NewTicketModal";
import TicketsList from "../TicketsListCustom";
import TabPanel from "../TabPanel";

import { i18n } from "../../translate/i18n";
import { AuthContext } from "../../context/Auth/AuthContext";
import { Can } from "../Can";
import TicketsQueueSelect from "../TicketsQueueSelect";
import { TagsFilter } from "../TagsFilter";
import { UsersFilter } from "../UsersFilter";
import useSettings from "../../hooks/useSettings";
import useTrailingCallback from "../../hooks/useTrailingCallback";
import { ContactSelect } from "../ContactSelect";
import api from "../../services/api";
import { SocketContext } from "../../context/Socket/SocketContext";
import StoriesStrip from "../WhatsappStatus/StoriesStrip";
import "./re-conversas-lista.css";

// O design de Conversas (ReAtendimentos) não tem a faixa de Stories na lista,
// e Stories não existem na conexão oficial (Cloud API). A faixa começa
// fechada (valor abaixo) e é mostrada/ocultada pelo item "Stories" do menu do
// filtro; na conexão oficial o item fica desabilitado com dica.
export const RE_F2_STORIES_NA_LISTA = false;

const ICONE = { strokeWidth: 1.75 };

// Situações do segmentado do design → abas/consultas que já existiam.
const SEGMENTOS = [
  { chave: "minhas", tab: "open", tabOpen: "open" },
  { chave: "fila", tab: "open", tabOpen: "pending" },
  { chave: "resolvidas", tab: "closed" }
];

function Segmentado({ itens, indice, rotulo }) {
  return (
    <div
      className={`r-seg block${indice < 0 ? " re-cv-seg-solto" : ""}`}
      style={{ "--n": itens.length, "--i": Math.max(indice, 0) }}
      role="tablist"
      aria-label={rotulo}
    >
      <span className="r-seg-ind" />
      {itens.map((item, i) => (
        <button
          key={item.chave}
          type="button"
          role="tab"
          aria-selected={i === indice}
          className={i === indice ? "on" : ""}
          onClick={item.escolher}
        >
          {item.nome}
          {item.contador}
        </button>
      ))}
    </div>
  );
}

function ItemMenu({ icone, children, on, dica, extra, ...props }) {
  const botao = (
    <button
      type="button"
      role="menuitem"
      className={`r-mi${on ? " on" : ""}`}
      {...props}
    >
      {icone}
      {children}
      {extra}
    </button>
  );
  if (!dica) return botao;
  return (
    <Tooltip title={dica} placement="left">
      <span style={{ display: "flex", flexDirection: "column" }}>{botao}</span>
    </Tooltip>
  );
}

const TicketsManagerTabs = () => {
  const history = useHistory();

  const [searchParam, setSearchParam] = useState("");
  const [textoBusca, setTextoBusca] = useState("");
  const [tab, setTab] = useState("open");
  const [tabOpen, setTabOpen] = useState("open");
  const [newTicketModalOpen, setNewTicketModalOpen] = useState(false);
  const [showAllTickets, setShowAllTickets] = useState(false);
  const [menuAberto, setMenuAberto] = useState(false);
  const [variasFilas, setVariasFilas] = useState(false);
  const [filtrosAbertos, setFiltrosAbertos] = useState(false);
  const [storiesVisiveis, setStoriesVisiveis] = useState(
    RE_F2_STORIES_NA_LISTA
  );
  const searchInputRef = useRef();
  const { user } = useContext(AuthContext);
  const { profile } = user;

  const [openCount, setOpenCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [groupUnreadCount, setGroupUnreadCount] = useState(0);
  const groupUnreadRequestRef = useRef(0);

  const userQueueIds = user.queues.map(q => q.id);
  const [availableQueues, setAvailableQueues] = useState(user.queues || []);
  const [selectedQueueIds, setSelectedQueueIds] = useState(userQueueIds || []);
  const [selectedContact, setSelectedContact] = useState(null);
  const [selectedTags, setSelectedTags] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);

  const { getSetting } = useSettings();
  const [showTabGroups, setShowTabGroups] = useState(false);
  const [groupMode, setGroupMode] = useState("conversation");
  const [groupTicketStatus, setGroupTicketStatus] = useState("pending");
  const socketManager = useContext(SocketContext);
  const conexaoOficial = user?.company?.whatsappMode === "meta";

  useEffect(() => {
    if (profile !== "admin") {
      setAvailableQueues(user.queues || []);
      setSelectedQueueIds(user.queues.map(queue => queue.id));
      return undefined;
    }

    let active = true;
    api
      .get("/queue")
      .then(({ data }) => {
        if (!active) return;
        const queues = Array.isArray(data) ? data : [];
        setAvailableQueues(queues);
        setSelectedQueueIds(current => {
          const assignedIds = new Set(user.queues.map(queue => queue.id));
          const hadEveryAssignedQueue =
            current.length === assignedIds.size &&
            current.every(queueId => assignedIds.has(queueId));
          return hadEveryAssignedQueue
            ? queues.map(queue => queue.id)
            : current.filter(queueId =>
                queues.some(queue => queue.id === queueId)
              );
        });
      })
      .catch(() => {
        // Assigned queues remain usable if the complete admin list cannot be
        // refreshed during a transient request failure.
      });

    return () => {
      active = false;
    };
  }, [profile, user.companyId, user.queues]);

  const refreshGroupUnreadCount = useCallback(async () => {
    const requestId = ++groupUnreadRequestRef.current;
    try {
      const { data } = await api.get("/whatsapp-groups/unread-count");
      if (requestId === groupUnreadRequestRef.current) {
        setGroupUnreadCount(Number(data.count) || 0);
      }
    } catch {
      // Preserve the last known count during a transient connection failure.
    }
  }, []);

  // Socket events arrive in bursts; one count request per second is enough.
  const refreshGroupUnreadCountSoon = useTrailingCallback(
    refreshGroupUnreadCount,
    1000
  );

  useEffect(() => {
    Promise.all([getSetting("CheckMsgIsGroup"), getSetting("groupsTab")]).then(
      ([ignoreGroups, groupsTab]) => {
        setShowTabGroups(
          user?.company?.whatsappMode !== "meta" &&
            ignoreGroups === "disabled" &&
            groupsTab === "enabled"
        );
      }
    );
  }, [user?.company?.whatsappMode]);

  useEffect(() => {
    if (!showTabGroups) {
      setGroupUnreadCount(0);
      return undefined;
    }

    refreshGroupUnreadCount();
    const companyId = localStorage.getItem("companyId");
    const socket = socketManager.GetSocket(companyId);
    const onConnect = () => socket.emit("joinNotification");
    const onMessage = data => {
      if (data.action === "create" && data.ticket?.isGroup) {
        refreshGroupUnreadCountSoon();
      }
    };
    const onTicket = data => {
      if (
        data.action === "updateUnread" ||
        (data.action === "update" && data.ticket?.isGroup)
      ) {
        refreshGroupUnreadCountSoon();
      }
    };
    const onRefresh = refreshRequired => {
      if (refreshRequired) refreshGroupUnreadCountSoon();
    };

    socketManager.onConnect(onConnect);
    socket.on(`company-${companyId}-appMessage`, onMessage);
    socket.on(`company-${companyId}-ticket`, onTicket);
    socket.on("groupAccessChanged", refreshGroupUnreadCountSoon);
    socket.on("wsRefreshRequired", onRefresh);

    return () => socket.disconnect();
  }, [
    showTabGroups,
    socketManager,
    refreshGroupUnreadCount,
    refreshGroupUnreadCountSoon
  ]);

  useEffect(() => {
    if (user.profile.toUpperCase() === "ADMIN") {
      setShowAllTickets(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (tab === "search") {
      searchInputRef.current.focus();
    } else {
      clearTimeout(searchTimeout.current);
      setTextoBusca("");
      setSearchParam("");
      setFiltrosAbertos(false);
      setSelectedContact(null);
      setSelectedTags([]);
      setSelectedUsers([]);
    }
  }, [tab]);

  const searchTimeout = useRef();
  useEffect(() => () => clearTimeout(searchTimeout.current), []);

  const handleSearch = e => {
    setTextoBusca(e.target.value);
    const searchedTerm = e.target.value.toLowerCase();

    clearTimeout(searchTimeout.current);

    searchTimeout.current = setTimeout(() => {
      setSearchParam(searchedTerm);
    }, 500);
  };

  const applyPanelStyle = status => {
    if (tabOpen !== status) {
      return { width: 0, height: 0, flex: "none" };
    }
  };

  const handleCloseOrOpenTicket = ticket => {
    setNewTicketModalOpen(false);
    if (ticket !== undefined && ticket.uuid !== undefined) {
      history.push(`/tickets/${ticket.uuid}`);
    }
  };

  const handleSelectedTags = selecteds => {
    const tags = selecteds.map(t => t.id);
    setSelectedTags(tags);
  };

  const handleSelectedUsers = selecteds => {
    const users = selecteds.map(t => t.id);
    setSelectedUsers(users);
  };

  // Estado do filtro de filas para marcar o item ativo do menu.
  const todasFilasIds = availableQueues.map(queue => queue.id);
  const todasSelecionadas =
    todasFilasIds.length > 0 &&
    todasFilasIds.every(queueId => selectedQueueIds.includes(queueId));
  const filaUnica =
    selectedQueueIds.length === 1 && !todasSelecionadas
      ? selectedQueueIds[0]
      : null;
  const selecaoPersonalizada = !todasSelecionadas && filaUnica === null;

  const fecharMenu = () => setMenuAberto(false);
  const escolherFilas = ids => {
    setSelectedQueueIds(ids);
    setVariasFilas(false);
    fecharMenu();
  };

  const indiceSegmento = SEGMENTOS.findIndex(seg =>
    seg.tab === "open"
      ? tab === "open" && tabOpen === seg.tabOpen
      : tab === seg.tab
  );

  const contadorDe = chave => {
    if (chave === "minhas") {
      return (
        <span className="num" style={{ opacity: 0.6 }}>
          {openCount}
        </span>
      );
    }
    if (chave === "fila") {
      return (
        <span className="num" style={{ opacity: 0.6 }}>
          {pendingCount}
        </span>
      );
    }
    // A API de tickets não devolve total; contar só a página carregada de
    // resolvidas seria um número falso. Fica visível, indisponível, com dica.
    return (
      <Tooltip title={i18n.t("reF2A.contadorIndisponivel")}>
        <span
          className="num"
          style={{ opacity: 0.6 }}
          aria-label={i18n.t("reF2A.contadorIndisponivel")}
        >
          –
        </span>
      </Tooltip>
    );
  };

  const segmentos = SEGMENTOS.map(seg => ({
    chave: seg.chave,
    nome: i18n.t(`reF2A.segs.${seg.chave}`),
    contador: contadorDe(seg.chave),
    escolher: () => {
      setTab(seg.tab);
      if (seg.tabOpen) setTabOpen(seg.tabOpen);
    }
  }));

  const mostrarGrupos = showTabGroups || conexaoOficial;

  return (
    <section
      className="r-pane cv-list re-cv-lista fila-atendimento"
      style={{ flex: "0 0 340px", width: 340 }}
      aria-label={i18n.t("reF2A.listaAria")}
    >
      <NewTicketModal
        modalOpen={newTicketModalOpen}
        onClose={ticket => {
          handleCloseOrOpenTicket(ticket);
        }}
      />
      {storiesVisiveis && !conexaoOficial && (
        <StoriesStrip companyId={user.companyId} userId={user.id} />
      )}
      <div className="re-cv-cabeca">
        <div className="r-f">
          <h1 className="r-sp">{i18n.t("reF2A.titulo")}</h1>
          <ClickAwayListener onClickAway={fecharMenu}>
            <div className="re-cv-acoes-topo">
              <button
                type="button"
                className="r-ib"
                aria-label={i18n.t("reF2A.filtrar")}
                aria-haspopup="menu"
                aria-expanded={menuAberto}
                onClick={() => setMenuAberto(aberto => !aberto)}
              >
                <ListFilter size={18} {...ICONE} />
              </button>
              {menuAberto && (
                <div
                  className="r-menu re-cv-menu"
                  role="menu"
                  onKeyDown={event => {
                    if (event.key === "Escape") fecharMenu();
                  }}
                >
                  <ItemMenu
                    icone={<Layers size={16} {...ICONE} />}
                    on={todasSelecionadas}
                    onClick={() => escolherFilas(todasFilasIds)}
                  >
                    {i18n.t("reF2A.filtro.todasFilas")}
                  </ItemMenu>
                  {availableQueues.map(queue => (
                    <ItemMenu
                      key={queue.id}
                      icone={<CircleDot size={16} {...ICONE} />}
                      on={filaUnica === queue.id}
                      onClick={() => escolherFilas([queue.id])}
                    >
                      {i18n.t("reF2A.filtro.soFila", { fila: queue.name })}
                    </ItemMenu>
                  ))}
                  <ItemMenu
                    icone={<ListChecks size={16} {...ICONE} />}
                    on={selecaoPersonalizada || variasFilas}
                    onClick={() => {
                      setVariasFilas(true);
                      fecharMenu();
                    }}
                  >
                    {i18n.t("reF2A.filtro.variasFilas")}
                  </ItemMenu>
                  <div className="re-cv-menu-div" role="separator" />
                  <Can
                    role={user.profile}
                    perform="tickets-manager:showall"
                    yes={() => (
                      <ItemMenu
                        icone={<Users size={16} {...ICONE} />}
                        role="menuitemcheckbox"
                        aria-checked={showAllTickets}
                        onClick={() => setShowAllTickets(valor => !valor)}
                        extra={
                          <span
                            className={`r-sw${showAllTickets ? " on" : ""}`}
                            aria-hidden="true"
                          />
                        }
                      >
                        {i18n.t("reF2A.filtro.todosAtendentes")}
                      </ItemMenu>
                    )}
                  />
                  <ItemMenu
                    icone={<Tag size={16} {...ICONE} />}
                    on={tab === "search" && filtrosAbertos}
                    onClick={() => {
                      setTab("search");
                      setFiltrosAbertos(true);
                      fecharMenu();
                    }}
                  >
                    {i18n.t("reF2A.filtro.maisFiltros")}
                  </ItemMenu>
                  {mostrarGrupos && (
                    <ItemMenu
                      icone={<UsersRound size={16} {...ICONE} />}
                      on={tab === "groups"}
                      disabled={!showTabGroups}
                      dica={
                        showTabGroups
                          ? null
                          : i18n.t("reF2A.filtro.gruposSemSuporte")
                      }
                      onClick={() => {
                        setTab("groups");
                        fecharMenu();
                      }}
                      extra={
                        groupUnreadCount > 0 && (
                          <span className="r-count">{groupUnreadCount}</span>
                        )
                      }
                    >
                      {i18n.t("reF2A.filtro.grupos")}
                    </ItemMenu>
                  )}
                  <ItemMenu
                    icone={<CircleFadingPlus size={16} {...ICONE} />}
                    role="menuitemcheckbox"
                    aria-checked={storiesVisiveis && !conexaoOficial}
                    disabled={conexaoOficial}
                    dica={
                      conexaoOficial
                        ? i18n.t("reF2A.filtro.storiesSemSuporte")
                        : null
                    }
                    onClick={() => {
                      setStoriesVisiveis(valor => !valor);
                      fecharMenu();
                    }}
                    extra={
                      <span
                        className={`r-sw${storiesVisiveis && !conexaoOficial ? " on" : ""}`}
                        aria-hidden="true"
                      />
                    }
                  >
                    {i18n.t("reF2A.filtro.stories")}
                  </ItemMenu>
                </div>
              )}
            </div>
          </ClickAwayListener>
          <button
            type="button"
            className="r-ib"
            aria-label={i18n.t("reF2A.novaConversa")}
            onClick={() => setNewTicketModalOpen(true)}
          >
            <SquarePen size={18} {...ICONE} />
          </button>
        </div>
        <label className="r-search">
          <Search size={16} {...ICONE} />
          <input
            type="search"
            ref={searchInputRef}
            value={textoBusca}
            placeholder={i18n.t("reF2A.buscar")}
            aria-label={i18n.t("reF2A.buscarAria")}
            onChange={event => {
              setTab("search");
              handleSearch(event);
            }}
          />
        </label>
        <Segmentado
          itens={segmentos}
          indice={indiceSegmento}
          rotulo={i18n.t("reF2A.situacao")}
        />
      </div>
      {(variasFilas || selecaoPersonalizada) && (
        <div className="re-cv-extra">
          <TicketsQueueSelect
            selectedQueueIds={selectedQueueIds}
            userQueues={availableQueues}
            onChange={values => setSelectedQueueIds(values)}
          />
        </div>
      )}
      <TabPanel value={tab} name="open" className="re-cv-painel">
        <TicketsList
          status="open"
          showAll={showAllTickets}
          selectedQueueIds={selectedQueueIds}
          updateCount={val => setOpenCount(val)}
          style={applyPanelStyle("open")}
          setTabOpen={setTabOpen}
          showTabGroups={showTabGroups}
        />
        <TicketsList
          status="pending"
          selectedQueueIds={selectedQueueIds}
          updateCount={val => setPendingCount(val)}
          style={applyPanelStyle("pending")}
          setTabOpen={setTabOpen}
          showTabGroups={showTabGroups}
        />
      </TabPanel>
      <TabPanel value={tab} name="closed" className="re-cv-painel">
        <TicketsList
          status="closed"
          showAll={true}
          selectedQueueIds={selectedQueueIds}
          showTabGroups={showTabGroups}
        />
      </TabPanel>
      <TabPanel value={tab} name="groups" className="re-cv-painel">
        <div className="re-cv-extra">
          <Segmentado
            rotulo={i18n.t("reF2A.filtro.grupos")}
            indice={groupMode === "conversation" ? 0 : 1}
            itens={[
              {
                chave: "conversation",
                nome: i18n.t("tickets.tabs.groups.conversations"),
                escolher: () => setGroupMode("conversation")
              },
              {
                chave: "ticket",
                nome: i18n.t("tickets.tabs.groups.attendances"),
                escolher: () => setGroupMode("ticket")
              }
            ]}
          />
          {groupMode === "ticket" && (
            <Segmentado
              rotulo={i18n.t("tickets.tabs.groups.attendances")}
              indice={["pending", "open", "closed"].indexOf(groupTicketStatus)}
              itens={["pending", "open", "closed"].map(valor => ({
                chave: valor,
                nome: i18n.t(`tickets.tabs.groups.${valor}`),
                escolher: () => setGroupTicketStatus(valor)
              }))}
            />
          )}
        </div>
        {groupMode === "conversation" ? (
          <TicketsList
            groups={true}
            groupMode="conversation"
            showAll={true}
            selectedQueueIds={selectedQueueIds}
            showTabGroups={showTabGroups}
          />
        ) : (
          <TicketsList
            groups={true}
            groupMode="ticket"
            status={groupTicketStatus}
            showAll={true}
            selectedQueueIds={selectedQueueIds}
            showTabGroups={showTabGroups}
          />
        )}
      </TabPanel>
      <TabPanel value={tab} name="search" className="re-cv-painel">
        {filtrosAbertos && (
          <div className="re-cv-extra">
            <ContactSelect
              onSelected={contactId => {
                setSelectedContact(contactId);
              }}
              allowCreate={false}
            />
            <TagsFilter onFiltered={handleSelectedTags} />
            {profile === "admin" && (
              <UsersFilter onFiltered={handleSelectedUsers} />
            )}
          </div>
        )}
        <TicketsList
          isSearch={true}
          searchParam={searchParam}
          showAll={true}
          contactId={selectedContact}
          tags={selectedTags}
          users={selectedUsers}
          selectedQueueIds={selectedQueueIds}
          showTabGroups={showTabGroups}
        />
      </TabPanel>
    </section>
  );
};

export default TicketsManagerTabs;
