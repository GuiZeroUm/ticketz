import React, {
  useState,
  useEffect,
  useReducer,
  useContext,
  useRef
} from "react";
import { toast } from "react-toastify";

import { useHistory } from "react-router-dom";

import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import ContactListDialog from "../../components/ContactListDialog";
import ConfirmationModal from "../../components/ConfirmationModal";
import toastError from "../../errors/toastError";
import Tooltip from "@material-ui/core/Tooltip";
import {
  List,
  Upload,
  ChevronRight,
  Plus,
  Pencil,
  Trash2,
  FileText,
  Search
} from "lucide-react";
import "./listas.css";

import planilhaExemplo from "../../assets/planilha.xlsx";
import { SocketContext } from "../../context/Socket/SocketContext";

const reducer = (state, action) => {
  if (action.type === "LOAD_CONTACTLISTS") {
    const contactLists = action.payload;
    const newContactLists = [];

    contactLists.forEach(contactList => {
      const contactListIndex = state.findIndex(u => u.id === contactList.id);
      if (contactListIndex !== -1) {
        state[contactListIndex] = contactList;
      } else {
        newContactLists.push(contactList);
      }
    });

    return [...state, ...newContactLists];
  }

  if (action.type === "UPDATE_CONTACTLIST") {
    const contactList = action.payload;
    const contactListIndex = state.findIndex(u => u.id === contactList.id);

    if (contactListIndex !== -1) {
      state[contactListIndex] = contactList;
      return [...state];
    } else {
      return [contactList, ...state];
    }
  }

  if (action.type === "DELETE_CONTACTLIST") {
    const contactListId = action.payload;

    const contactListIndex = state.findIndex(u => u.id === contactListId);
    if (contactListIndex !== -1) {
      state.splice(contactListIndex, 1);
    }
    return [...state];
  }

  if (action.type === "RESET") {
    return [];
  }
};

const formatarData = valor => {
  if (!valor) return "";
  const d = new Date(valor);
  if (Number.isNaN(d.getTime())) return "";
  try {
    return new Intl.DateTimeFormat((i18n.language || "pt").replace("_", "-"), {
      day: "numeric",
      month: "short",
      year: "numeric"
    }).format(d);
  } catch (e) {
    return d.toLocaleDateString();
  }
};

const ContactLists = () => {
  const history = useHistory();
  const t = (key, opts) => i18n.t(`rebrand.listas.${key}`, opts);

  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [selectedContactList, setSelectedContactList] = useState(null);
  const [deletingContactList, setDeletingContactList] = useState(null);
  const [contactListModalOpen, setContactListModalOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [searchParam, setSearchParam] = useState("");
  const [contactLists, dispatch] = useReducer(reducer, []);
  const [importing, setImporting] = useState(false);
  const fileRef = useRef(null);
  const sentinela = useRef(null);

  const socketManager = useContext(SocketContext);

  useEffect(() => {
    dispatch({ type: "RESET" });
    setPageNumber(1);
  }, [searchParam]);

  useEffect(() => {
    setLoading(true);
    const delayDebounceFn = setTimeout(() => {
      const fetchContactLists = async () => {
        try {
          const { data } = await api.get("/contact-lists/", {
            params: { searchParam, pageNumber }
          });
          dispatch({ type: "LOAD_CONTACTLISTS", payload: data.records });
          setHasMore(data.hasMore);
          setLoading(false);
        } catch (err) {
          toastError(err);
        }
      };
      fetchContactLists();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchParam, pageNumber]);

  useEffect(() => {
    const companyId = localStorage.getItem("companyId");
    const socket = socketManager.GetSocket(companyId);

    const onContactList = data => {
      if (data.action === "update" || data.action === "create") {
        dispatch({ type: "UPDATE_CONTACTLIST", payload: data.record });
      }

      if (data.action === "delete") {
        dispatch({ type: "DELETE_CONTACTLIST", payload: +data.id });
      }
    };

    socket.on(`company-${companyId}-ContactList`, onContactList);

    return () => {
      socket.disconnect();
    };
  }, [socketManager]);

  // Rolagem infinita: proxima pagina quando o fim da lista aparece.
  useEffect(() => {
    const el = sentinela.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore && !loading) {
        setPageNumber(prevState => prevState + 1);
      }
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, [hasMore, loading]);

  const handleOpenContactListModal = () => {
    setSelectedContactList(null);
    setContactListModalOpen(true);
  };

  const handleCloseContactListModal = () => {
    setSelectedContactList(null);
    setContactListModalOpen(false);
  };

  const handleEditContactList = contactList => {
    setSelectedContactList(contactList);
    setContactListModalOpen(true);
  };

  const handleDeleteContactList = async contactListId => {
    try {
      await api.delete(`/contact-lists/${contactListId}`);
      toast.success(i18n.t("contactLists.toasts.deleted"));
    } catch (err) {
      toastError(err);
    }
    setDeletingContactList(null);
    setSearchParam("");
    setPageNumber(1);
  };

  const goToContacts = id => {
    history.push(`/contact-lists/${id}/contacts`);
  };

  // "Importar planilha": cria a lista com o nome do arquivo, envia a planilha
  // para ela (mesmo endpoint da tela de itens) e abre a lista.
  const handleImportFile = async event => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    setImporting(true);
    try {
      const name = file.name.replace(/\.[^.]+$/, "") || file.name;
      const { data: lista } = await api.post("/contact-lists", { name });
      const formData = new FormData();
      formData.append("file", file);
      await api.request({
        url: `contact-lists/${lista.id}/upload`,
        method: "POST",
        data: formData
      });
      toast.success(t("importadaOk"));
      goToContacts(lista.id);
    } catch (err) {
      toastError(err);
    }
    setImporting(false);
  };

  return (
    <div className="r-page sv-operations sv-screen-contact-lists">
      <ConfirmationModal
        title={
          deletingContactList &&
          `${i18n.t("contactLists.confirmationModal.deleteTitle")} ${
            deletingContactList.name
          }?`
        }
        open={confirmModalOpen}
        onClose={setConfirmModalOpen}
        onConfirm={() => handleDeleteContactList(deletingContactList.id)}
      >
        {i18n.t("contactLists.confirmationModal.deleteMessage")}
      </ConfirmationModal>
      <ContactListDialog
        open={contactListModalOpen}
        onClose={handleCloseContactListModal}
        aria-labelledby="form-dialog-title"
        contactListId={selectedContactList && selectedContactList.id}
      />
      <input
        ref={fileRef}
        className="cl-hidden-input"
        type="file"
        accept=".xls,.xlsx"
        onChange={handleImportFile}
      />
      <header className="r-head">
        <div>
          <h1 className="r-title">{t("titulo")}</h1>
          <p className="r-lead">{t("lead")}</p>
        </div>
        <div className="r-actions">
          <button
            type="button"
            className="r-btn"
            disabled={importing}
            onClick={() => {
              fileRef.current.value = null;
              fileRef.current.click();
            }}
          >
            <Upload size={16} />
            {t("importar")}
          </button>
          <button
            type="button"
            className="r-btn pri"
            onClick={handleOpenContactListModal}
          >
            <Plus size={16} />
            {t("nova")}
          </button>
        </div>
      </header>

      <label className="r-search" style={{ maxWidth: 360 }}>
        <Search size={16} />
        <input
          type="search"
          placeholder={t("buscar")}
          aria-label={t("buscar")}
          value={searchParam}
          onChange={e => setSearchParam(e.target.value.toLowerCase())}
        />
      </label>

      <div className="r-list div">
        {contactLists.map(contactList => (
          <div
            key={contactList.id}
            className="r-row cl-row"
            role="link"
            tabIndex={0}
            aria-label={`${t("abrir")}: ${contactList.name}`}
            onClick={() => goToContacts(contactList.id)}
            onKeyDown={e => {
              if (e.key === "Enter") goToContacts(contactList.id);
            }}
          >
            <span className="r-av m cl-ic">
              <List size={18} />
            </span>
            <span className="cl-name">
              <b style={{ display: "block", fontWeight: 500 }}>
                {contactList.name}
              </b>
              <Tooltip title={t("origemTooltip")}>
                <span className="r-sub cl-off" style={{ display: "block" }}>
                  {t("origemNd")}
                </span>
              </Tooltip>
            </span>
            <span className="cl-bar">
              <span
                className="r-f"
                style={{ justifyContent: "space-between", fontSize: 13 }}
              >
                <span className="num">
                  {t("contatosN", { n: contactList.contactsCount || 0 })}
                </span>
                <Tooltip title={t("validosTooltip")}>
                  <span className="r-sub num cl-off">- {t("validos")}</span>
                </Tooltip>
              </span>
              <span
                className="r-meter ok cl-off"
                style={{ display: "block", marginTop: 6 }}
              />
            </span>
            <Tooltip title={t("usoTooltip")}>
              <span className="r-sub cl-uso cl-off">{t("usoNd")}</span>
            </Tooltip>
            <span className="r-sub num cl-data">
              {formatarData(contactList.createdAt)}
            </span>
            <span className="cl-acts">
              <button
                type="button"
                className="r-ib"
                aria-label={t("editar")}
                onClick={e => {
                  e.stopPropagation();
                  handleEditContactList(contactList);
                }}
                onKeyDown={e => e.stopPropagation()}
              >
                <Pencil size={16} />
              </button>
              <button
                type="button"
                className="r-ib"
                aria-label={t("excluir")}
                onClick={e => {
                  e.stopPropagation();
                  setConfirmModalOpen(true);
                  setDeletingContactList(contactList);
                }}
                onKeyDown={e => e.stopPropagation()}
              >
                <Trash2 size={16} />
              </button>
              <ChevronRight size={16} className="r-muted" />
            </span>
          </div>
        ))}
        {!loading && contactLists.length === 0 && (
          <div className="r-empty">
            {searchParam ? t("vazioBusca") : t("vazio")}
          </div>
        )}
        {loading && contactLists.length === 0 && (
          <div className="r-empty">{t("carregando")}</div>
        )}
        <div ref={sentinela} style={{ height: 1 }} />
      </div>

      <div className="r-note">
        <FileText size={16} style={{ marginTop: 2, flex: "none" }} />
        <span>
          {t("nota")}{" "}
          <a className="r-link" href={planilhaExemplo} download="planilha.xlsx">
            {t("baixarModelo")}
          </a>
        </span>
      </div>
    </div>
  );
};

export default ContactLists;
