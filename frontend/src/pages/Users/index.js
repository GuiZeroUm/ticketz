import React, { useState, useEffect, useReducer, useContext } from "react";
import { toast } from "react-toastify";

import Menu from "@material-ui/core/Menu";
import MenuItem from "@material-ui/core/MenuItem";
import Tooltip from "@material-ui/core/Tooltip";
import {
  Search,
  UserPlus,
  Pencil,
  Ellipsis,
  KeyRound,
  Mail,
  Pause,
  Trash2
} from "lucide-react";

import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import ConfirmationModal from "../../components/ConfirmationModal";
import UserModal from "../../components/UserModal";
import toastError from "../../errors/toastError";
import { urlFotoUsuario } from "../../helpers/urlFotoUsuario";
import { getInitials } from "../../helpers/getInitials";
import { SocketContext } from "../../context/Socket/SocketContext";
import { AuthContext } from "../../context/Auth/AuthContext";
import { filterUsersByQueue } from "./usersView";
import "./membros.css";

const reducer = (state, action) => {
  if (action.type === "LOAD_USERS") {
    const users = action.payload;
    const newUsers = [];

    users.forEach(user => {
      const userIndex = state.findIndex(u => u.id === user.id);
      if (userIndex !== -1) {
        state[userIndex] = user;
      } else {
        newUsers.push(user);
      }
    });

    return [...state, ...newUsers];
  }

  if (action.type === "UPDATE_USERS") {
    const user = action.payload;
    const userIndex = state.findIndex(u => u.id === user.id);

    if (userIndex !== -1) {
      state[userIndex] = user;
      return [...state];
    } else {
      return [user, ...state];
    }
  }

  if (action.type === "DELETE_USER") {
    const userId = action.payload;

    const userIndex = state.findIndex(u => u.id === userId);
    if (userIndex !== -1) {
      state.splice(userIndex, 1);
    }
    return [...state];
  }

  if (action.type === "RESET") {
    return [];
  }
};

const t = (key, options) => i18n.t(`rebrand.usuarios.${key}`, options);

const MANAGEMENT = ["admin", "supervisor"];
const FILTERS = [
  { id: "all", label: "filtroTodos" },
  { id: "management", label: "filtroGestao" },
  { id: "agents", label: "filtroAtendentes" }
];

const matchesRole = (user, filter) => {
  const isManagement = MANAGEMENT.includes(user.profile || "user");
  if (filter === "management") return isManagement;
  if (filter === "agents") return !isManagement;
  return true;
};

const Disabled = ({ reason, children }) => (
  <Tooltip title={reason} arrow>
    <span className="usr-disabled">{children}</span>
  </Tooltip>
);

const Users = () => {
  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [searchParam, setSearchParam] = useState("");
  const [selectedQueueId, setSelectedQueueId] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [menu, setMenu] = useState({ anchor: null, user: null });
  const [queues, setQueues] = useState([]);
  const [users, dispatch] = useReducer(reducer, []);

  const socketManager = useContext(SocketContext);
  const { user: loggedInUser } = useContext(AuthContext);
  const isAdmin = loggedInUser.profile === "admin";

  useEffect(() => {
    const fetchQueues = async () => {
      try {
        const { data } = await api.get("/queue");
        setQueues(data);
      } catch (err) {
        toastError(err);
      }
    };

    fetchQueues();
  }, []);

  useEffect(() => {
    dispatch({ type: "RESET" });
    setPageNumber(1);
  }, [searchParam]);

  useEffect(() => {
    setLoading(true);
    const delayDebounceFn = setTimeout(() => {
      const fetchUsers = async () => {
        try {
          const { data } = await api.get("/users/", {
            params: { searchParam, pageNumber }
          });
          dispatch({ type: "LOAD_USERS", payload: data.users });
          setHasMore(data.hasMore);
          setLoading(false);
        } catch (err) {
          toastError(err);
        }
      };
      fetchUsers();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchParam, pageNumber]);

  useEffect(() => {
    const companyId = localStorage.getItem("companyId");
    const socket = socketManager.GetSocket(companyId);

    const onCompanyUser = data => {
      if (data.action === "update" || data.action === "create") {
        dispatch({ type: "UPDATE_USERS", payload: data.user });
      }

      if (data.action === "delete") {
        dispatch({ type: "DELETE_USER", payload: +data.userId });
      }
    };

    socket.on(`company-${companyId}-user`, onCompanyUser);

    return () => {
      socket.disconnect();
    };
  }, [socketManager]);

  const handleOpenUserModal = () => {
    setSelectedUser(null);
    setUserModalOpen(true);
  };

  const handleCloseUserModal = () => {
    setSelectedUser(null);
    setUserModalOpen(false);
  };

  const handleEditUser = user => {
    setSelectedUser(user);
    setUserModalOpen(true);
  };

  const handleDeleteUser = async userId => {
    try {
      await api.delete(`/users/${userId}`);
      toast.success(i18n.t("users.toasts.deleted"));
    } catch (err) {
      toastError(err);
    }
    setDeletingUser(null);
    setSearchParam("");
    setPageNumber(1);
  };

  const handleScroll = e => {
    if (!hasMore || loading) return;
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (scrollHeight - (scrollTop + 100) < clientHeight) {
      setPageNumber(prevState => prevState + 1);
    }
  };

  const closeMenu = () => setMenu({ anchor: null, user: null });

  const visibleUsers = filterUsersByQueue(users, selectedQueueId).filter(user =>
    matchesRole(user, roleFilter)
  );

  const limit = loggedInUser.company?.plan?.users;
  const used = users.length;
  const hasLimit = Number.isFinite(Number(limit)) && Number(limit) > 0;
  const percent = hasLimit ? Math.min(100, (used / Number(limit)) * 100) : 0;
  const filterIndex = Math.max(
    0,
    FILTERS.findIndex(f => f.id === roleFilter)
  );

  const roleLabel = profile =>
    t(`papeis.${profile || "user"}`, {
      defaultValue: i18n.t(`users.profiles.${profile || "user"}`, {
        defaultValue: profile
      })
    });

  const renderAvatar = user => {
    const photo = urlFotoUsuario(user.profilePicUrl);
    return (
      <span className={`r-av av-${(Number(user.id) % 7) + 1} usr-av`}>
        {photo ? (
          <img src={photo} alt="" className="usr-av-img" />
        ) : (
          getInitials(user.name)
        )}
      </span>
    );
  };

  return (
    <div className="r-page">
      <ConfirmationModal
        title={
          deletingUser &&
          `${i18n.t("users.confirmationModal.deleteTitle")} ${
            deletingUser.name
          }?`
        }
        open={confirmModalOpen}
        onClose={setConfirmModalOpen}
        onConfirm={() => handleDeleteUser(deletingUser.id)}
      >
        {i18n.t("users.confirmationModal.deleteMessage")}
      </ConfirmationModal>
      <UserModal
        open={userModalOpen}
        onClose={handleCloseUserModal}
        aria-labelledby="form-dialog-title"
        userId={selectedUser && selectedUser.id}
      />
      <header className="r-head">
        <div>
          <h1 className="r-title">{t("titulo")}</h1>
          <p className="r-lead">
            {hasLimit
              ? t("resumo", { used, limit })
              : t("resumoSemLimite", { used })}
          </p>
        </div>
        <div className="r-actions">
          {isAdmin && (
            <button
              type="button"
              className="r-btn pri"
              onClick={handleOpenUserModal}
            >
              <UserPlus size={16} />
              {t("convidar")}
            </button>
          )}
        </div>
      </header>

      <div className="r-toolbar">
        <label className="r-search usr-search">
          <Search size={16} />
          <input
            type="search"
            placeholder={t("buscar")}
            aria-label={t("buscar")}
            value={searchParam}
            onChange={e => setSearchParam(e.target.value.toLowerCase())}
          />
        </label>
        <div
          className="r-seg"
          style={{ "--n": FILTERS.length, "--i": filterIndex }}
          aria-label={t("papel")}
        >
          <span className="r-seg-ind" />
          {FILTERS.map(f => (
            <button
              key={f.id}
              type="button"
              className={f.id === roleFilter ? "on" : ""}
              onClick={() => setRoleFilter(f.id)}
            >
              {t(f.label)}
            </button>
          ))}
        </div>
        <select
          className="r-sel usr-queue"
          aria-label={t("fila")}
          value={selectedQueueId}
          onChange={e => setSelectedQueueId(e.target.value)}
        >
          <option value="">{t("todasFilas")}</option>
          {queues.map(queue => (
            <option key={queue.id} value={queue.id}>
              {queue.name}
            </option>
          ))}
        </select>
        <span className="r-sp" />
        <div className="usr-seats">
          <div
            className="r-f r-sub usr-seats-row"
            title={hasLimit ? undefined : t("lugaresSemLimite")}
          >
            <span>{t("lugares")}</span>
            <span className="num">
              {hasLimit ? t("lugaresDe", { used, limit }) : used}
            </span>
          </div>
          <div className="r-meter usr-meter">
            <i style={{ width: `${percent}%` }} />
          </div>
        </div>
      </div>

      <div className="r-scroll usr-scroll" onScroll={handleScroll}>
        <table className="r-table">
          <thead>
            <tr>
              <th>{t("pessoa")}</th>
              <th>{t("papel")}</th>
              <th>{t("filas")}</th>
              <th title={t("ultimaAtividadeMotivo")}>{t("ultimaAtividade")}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {visibleUsers.map(user => (
              <tr key={user.id}>
                <td>
                  <span className="r-who">
                    {renderAvatar(user)}
                    <span>
                      <b>{user.name}</b>
                      <small>{user.email}</small>
                    </span>
                  </span>
                </td>
                <td>
                  <span
                    className={`r-badge${
                      user.profile === "admin" ? " acc" : ""
                    }`}
                  >
                    {roleLabel(user.profile)}
                  </span>
                </td>
                <td>
                  {user.queues?.length ? (
                    <span className="r-f usr-queues">
                      {user.queues.map(queue => (
                        <span key={queue.id} className="r-tag">
                          <i style={{ background: queue.color }} />
                          {queue.name}
                        </span>
                      ))}
                    </span>
                  ) : (
                    <span className="dim">
                      {i18n.t("users.table.noQueues")}
                    </span>
                  )}
                </td>
                <td className="dim" title={t("ultimaAtividadeMotivo")}>
                  —
                </td>
                <td className="act">
                  {isAdmin && (
                    <>
                      <button
                        type="button"
                        className="r-ib"
                        aria-label={t("editar")}
                        onClick={() => handleEditUser(user)}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        className="r-ib"
                        aria-label={t("maisAcoes")}
                        onClick={e =>
                          setMenu({ anchor: e.currentTarget, user })
                        }
                      >
                        <Ellipsis size={16} />
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
            {!loading && visibleUsers.length === 0 && (
              <tr>
                <td colSpan={5} className="dim usr-empty">
                  {i18n.t("users.empty")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
        {hasMore && !loading && (
          <div className="usr-more">
            <button
              type="button"
              className="r-btn ghost sm"
              onClick={() => setPageNumber(prev => prev + 1)}
            >
              {t("carregarMais")}
            </button>
          </div>
        )}
      </div>

      <Menu
        anchorEl={menu.anchor}
        open={Boolean(menu.anchor)}
        onClose={closeMenu}
        getContentAnchorEl={null}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <MenuItem
          onClick={() => {
            handleEditUser(menu.user);
            closeMenu();
          }}
        >
          <Pencil size={16} className="usr-mi-ic" />
          {t("editarPapel")}
        </MenuItem>
        <Disabled reason={t("enviarSenhaMotivo")}>
          <MenuItem disabled>
            <KeyRound size={16} className="usr-mi-ic" />
            {t("enviarSenha")}
          </MenuItem>
        </Disabled>
        <Disabled reason={t("enviarSenhaMotivo")}>
          <MenuItem disabled>
            <Mail size={16} className="usr-mi-ic" />
            {t("reenviarConvite")}
          </MenuItem>
        </Disabled>
        <Disabled reason={t("desativarMotivo")}>
          <MenuItem disabled>
            <Pause size={16} className="usr-mi-ic" />
            {t("desativar")}
          </MenuItem>
        </Disabled>
        <MenuItem
          className="usr-mi-danger"
          onClick={() => {
            setDeletingUser(menu.user);
            setConfirmModalOpen(true);
            closeMenu();
          }}
        >
          <Trash2 size={16} className="usr-mi-ic" />
          {t("excluir")}
        </MenuItem>
      </Menu>
    </div>
  );
};

export default Users;
