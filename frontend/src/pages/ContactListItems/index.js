import React, {
  useState,
  useEffect,
  useReducer,
  useContext,
  useRef
} from "react";

import { toast } from "react-toastify";
import { useParams, useHistory, Link } from "react-router-dom";
import Tooltip from "@material-ui/core/Tooltip";
import {
  ChevronRight,
  Megaphone,
  Pencil,
  Plus,
  Search,
  Upload,
  X
} from "lucide-react";

import api from "../../services/api";
import ContactListItemModal from "../../components/ContactListItemModal";
import ConfirmationModal from "../../components/ConfirmationModal/";

import { i18n } from "../../translate/i18n";
import toastError from "../../errors/toastError";
import { AuthContext } from "../../context/Auth/AuthContext";
import { WhatsAppsContext } from "../../context/WhatsApp/WhatsAppsContext";
import { Can } from "../../components/Can";
import useContactLists from "../../hooks/useContactLists";
import planilhaExemplo from "../../assets/planilha.xlsx";
import { SocketContext } from "../../context/Socket/SocketContext";
import "./itens.css";

const reducer = (state, action) => {
  if (action.type === "LOAD_CONTACTS") {
    const contacts = action.payload;
    const newContacts = [];

    contacts.forEach(contact => {
      const contactIndex = state.findIndex(c => c.id === contact.id);
      if (contactIndex !== -1) {
        state[contactIndex] = contact;
      } else {
        newContacts.push(contact);
      }
    });

    return [...state, ...newContacts];
  }

  if (action.type === "UPDATE_CONTACTS") {
    const contact = action.payload;
    const contactIndex = state.findIndex(c => c.id === contact.id);

    if (contactIndex !== -1) {
      state[contactIndex] = contact;
      return [...state];
    } else {
      return [contact, ...state];
    }
  }

  if (action.type === "DELETE_CONTACT") {
    const contactId = action.payload;

    const contactIndex = state.findIndex(c => c.id === contactId);
    if (contactIndex !== -1) {
      state.splice(contactIndex, 1);
    }
    return [...state];
  }

  if (action.type === "RESET") {
    return [];
  }
};

const iniciais = nome =>
  (nome || "?")
    .split(" ")
    .filter(Boolean)
    .map(p => p.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

const formatarData = valor => {
  if (!valor) return "";
  const d = new Date(valor);
  if (Number.isNaN(d.getTime())) return "";
  try {
    return new Intl.DateTimeFormat((i18n.language || "pt").replace("_", "-"), {
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(d);
  } catch (e) {
    return d.toLocaleDateString();
  }
};

const ContactListItems = () => {
  const t = (key, opts) => i18n.t(`rebrand.listaItens.${key}`, opts);
  const { user } = useContext(AuthContext);
  const { whatsApps } = useContext(WhatsAppsContext) || {};
  const { contactListId } = useParams();
  const history = useHistory();

  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [searchParam, setSearchParam] = useState("");
  const [contacts, dispatch] = useReducer(reducer, []);
  const [total, setTotal] = useState(0);
  const [selectedContactId, setSelectedContactId] = useState(null);
  const [contactListItemModalOpen, setContactListItemModalOpen] =
    useState(false);
  const [deletingContact, setDeletingContact] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [contactList, setContactList] = useState({});

  const fileUploadRef = useRef(null);

  const { findById: findContactList } = useContactLists();

  const socketManager = useContext(SocketContext);

  // Sem checagem previa de numero na API oficial: a validade nao se aplica.
  const soOficial =
    Array.isArray(whatsApps) &&
    whatsApps.length > 0 &&
    whatsApps.every(w => w.apiMode === "official");
  const validadeTooltip = soOficial
    ? t("validadeOficialTooltip")
    : t("validadeTooltip");

  useEffect(() => {
    findContactList(contactListId).then(data => {
      setContactList(data);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contactListId]);

  useEffect(() => {
    dispatch({ type: "RESET" });
    setPageNumber(1);
  }, [searchParam]);

  useEffect(() => {
    setLoading(true);
    const delayDebounceFn = setTimeout(() => {
      const fetchContacts = async () => {
        try {
          const { data } = await api.get(`contact-list-items`, {
            params: { searchParam, pageNumber, contactListId }
          });
          // Paginacao por paginas (Anterior/Proxima): substitui a pagina atual.
          dispatch({ type: "RESET" });
          dispatch({ type: "LOAD_CONTACTS", payload: data.contacts });
          setHasMore(data.hasMore);
          if (typeof data.count === "number") setTotal(data.count);
          setLoading(false);
        } catch (err) {
          toastError(err);
        }
      };
      fetchContacts();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchParam, pageNumber, contactListId]);

  useEffect(() => {
    const companyId = localStorage.getItem("companyId");
    const socket = socketManager.GetSocket(companyId);

    const onContactListItem = data => {
      if (data.action === "update" || data.action === "create") {
        dispatch({ type: "UPDATE_CONTACTS", payload: data.record });
      }

      if (data.action === "delete") {
        dispatch({ type: "DELETE_CONTACT", payload: +data.id });
      }

      if (data.action === "reload") {
        dispatch({ type: "LOAD_CONTACTS", payload: data.records });
      }
    };

    const onContactListItemId = data => {
      if (data.action === "reload") {
        dispatch({ type: "LOAD_CONTACTS", payload: data.records });
      }
    };

    socket.on(`company-${companyId}-ContactListItem`, onContactListItem);
    socket.on(
      `company-${companyId}-ContactListItem-${contactListId}`,
      onContactListItemId
    );

    return () => {
      socket.disconnect();
    };
  }, [contactListId, socketManager]);

  const handleOpenContactListItemModal = () => {
    setSelectedContactId(null);
    setContactListItemModalOpen(true);
  };

  const handleCloseContactListItemModal = () => {
    setSelectedContactId(null);
    setContactListItemModalOpen(false);
  };

  const hadleEditContact = contactId => {
    setSelectedContactId(contactId);
    setContactListItemModalOpen(true);
  };

  const handleDeleteContact = async contactId => {
    try {
      await api.delete(`/contact-list-items/${contactId}`);
      toast.success(i18n.t("contacts.toasts.deleted"));
      setTotal(prev => Math.max(0, prev - 1));
    } catch (err) {
      toastError(err);
    }
    setDeletingContact(null);
    setSearchParam("");
    setPageNumber(1);
  };

  const handleImportContacts = async () => {
    try {
      const formData = new FormData();
      formData.append("file", fileUploadRef.current.files[0]);
      await api.request({
        url: `contact-lists/${contactListId}/upload`,
        method: "POST",
        data: formData
      });
    } catch (err) {
      toastError(err);
    }
  };

  const mostrando = contacts.length;
  const data = formatarData(contactList.createdAt);

  const chip = contact => {
    if (soOficial) {
      return (
        <Tooltip title={t("validadeOficialTooltip")}>
          <span className="r-badge">{t("chipNaoVerificado")}</span>
        </Tooltip>
      );
    }
    return contact.isWhatsappValid ? (
      <span className="r-badge ok">{t("chipValido")}</span>
    ) : (
      <span className="r-badge bad">{t("chipSem")}</span>
    );
  };

  return (
    <div className="r-page sv-operations sv-screen-contact-list-items">
      <ContactListItemModal
        open={contactListItemModalOpen}
        onClose={handleCloseContactListItemModal}
        aria-labelledby="form-dialog-title"
        contactId={selectedContactId}
      ></ContactListItemModal>
      <ConfirmationModal
        title={
          deletingContact
            ? `${i18n.t("contactListItems.confirmationModal.deleteTitle")} ${
                deletingContact.name
              }?`
            : `${i18n.t("contactListItems.confirmationModal.importTitlte")}`
        }
        open={confirmOpen}
        onClose={setConfirmOpen}
        onConfirm={() =>
          deletingContact
            ? handleDeleteContact(deletingContact.id)
            : handleImportContacts()
        }
      >
        {deletingContact ? (
          `${i18n.t("contactListItems.confirmationModal.deleteMessage")}`
        ) : (
          <>
            {i18n.t("contactListItems.confirmationModal.importMessage")}
            <a href={planilhaExemplo} download="planilha.xlsx">
              Clique aqui para baixar planilha exemplo.
            </a>
          </>
        )}
      </ConfirmationModal>
      <input
        className="li-hidden-input"
        id="upload"
        name="file"
        type="file"
        accept=".xls,.xlsx"
        onChange={() => {
          setConfirmOpen(true);
        }}
        ref={fileUploadRef}
      />

      <header className="r-head">
        <div>
          <nav className="r-crumb" aria-label={t("crumbLabel")}>
            <Link to="/contacts">{t("crumbContatos")}</Link>
            <ChevronRight size={12} />
            <Link to="/contact-lists">{t("crumbListas")}</Link>
          </nav>
          <h1 className="r-title">{contactList.name}</h1>
          <p className="r-lead">
            {data
              ? t("leadComData", { n: total, data })
              : t("lead", { n: total })}
          </p>
        </div>
        <div className="r-actions">
          <button
            type="button"
            className="r-btn"
            onClick={() => {
              fileUploadRef.current.value = null;
              fileUploadRef.current.click();
            }}
          >
            <Upload size={16} />
            {t("importar")}
          </button>
          <button
            type="button"
            className="r-btn"
            onClick={() => history.push("/campaigns")}
          >
            <Megaphone size={16} />
            {t("enviarCampanha")}
          </button>
          <button
            type="button"
            className="r-btn pri"
            onClick={handleOpenContactListItemModal}
          >
            <Plus size={16} />
            {t("adicionar")}
          </button>
        </div>
      </header>

      <div className="r-strip li-strip">
        <div className="r-stat">
          <b>{total}</b>
          <span>{t("kTotal")}</span>
        </div>
        <Tooltip title={validadeTooltip}>
          <div className="r-stat li-off">
            <b>-</b>
            <span>{t("kValidos")}</span>
          </div>
        </Tooltip>
        <Tooltip title={validadeTooltip}>
          <div className="r-stat li-off">
            <b>-</b>
            <span>{t("kSem")}</span>
          </div>
        </Tooltip>
        <Tooltip title={t("campanhasTooltip")}>
          <div className="r-stat li-off">
            <b>-</b>
            <span>{t("kCampanhas")}</span>
          </div>
        </Tooltip>
      </div>

      <div className="r-toolbar">
        <label
          className="r-search"
          style={{ flex: "1 1 280px", maxWidth: 420 }}
        >
          <Search size={16} />
          <input
            type="search"
            placeholder={t("buscar")}
            aria-label={t("buscar")}
            value={searchParam}
            onChange={e => setSearchParam(e.target.value.toLowerCase())}
          />
        </label>
        <Tooltip title={validadeTooltip}>
          <div
            className="r-seg li-off"
            style={{ "--n": 3, "--i": 0 }}
            role="group"
            aria-label={t("filtroLabel")}
          >
            <span className="r-seg-ind" />
            <button type="button" className="on" disabled>
              {t("todos")}
            </button>
            <button type="button" disabled>
              {t("validos")}
            </button>
            <button type="button" disabled>
              {t("semWhatsapp")}
            </button>
          </div>
        </Tooltip>
      </div>

      <div className="r-scroll">
        <table className="r-table">
          <thead>
            <tr>
              <th>{t("colNome")}</th>
              <th>{t("colNumero")}</th>
              <th>{t("colEmail")}</th>
              <th>{t("colWhatsapp")}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {contacts.map(contact => (
              <tr key={contact.id}>
                <td>
                  <span className="r-who li-who">
                    <span className={`r-av av-${(contact.id % 7) + 1}`}>
                      {iniciais(contact.name)}
                    </span>
                    <b>{contact.name}</b>
                  </span>
                </td>
                <td className="num dim">{contact.number}</td>
                <td className="dim">{contact.email || t("semEmail")}</td>
                <td>{chip(contact)}</td>
                <td className="act">
                  <button
                    type="button"
                    className="r-ib"
                    aria-label={t("editar")}
                    onClick={() => hadleEditContact(contact.id)}
                  >
                    <Pencil size={16} />
                  </button>
                  <Can
                    role={user.profile}
                    perform="contacts-page:deleteContact"
                    yes={() => (
                      <button
                        type="button"
                        className="r-ib"
                        aria-label={t("tirar")}
                        onClick={() => {
                          setConfirmOpen(true);
                          setDeletingContact(contact);
                        }}
                      >
                        <X size={16} />
                      </button>
                    )}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && contacts.length === 0 && (
          <div className="r-empty">{t("vazio")}</div>
        )}
        {loading && contacts.length === 0 && (
          <div className="r-empty">{t("carregando")}</div>
        )}
      </div>
      <div className="r-foot">
        <span className="num">
          {t("rodape", {
            n: (pageNumber - 1) * 20 + mostrando,
            total
          })}
        </span>
        <span className="r-f" style={{ gap: 6 }}>
          <button
            type="button"
            className="r-btn sm"
            disabled={pageNumber <= 1 || loading}
            style={pageNumber <= 1 ? { opacity: 0.5 } : undefined}
            onClick={() => setPageNumber(p => Math.max(1, p - 1))}
          >
            {t("anterior")}
          </button>
          <button
            type="button"
            className="r-btn sm"
            disabled={!hasMore || loading}
            style={!hasMore ? { opacity: 0.5 } : undefined}
            onClick={() => setPageNumber(p => p + 1)}
          >
            {t("proxima")}
          </button>
        </span>
      </div>
    </div>
  );
};

export default ContactListItems;
