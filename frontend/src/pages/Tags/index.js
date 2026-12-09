import React, {
  useState,
  useEffect,
  useReducer,
  useCallback,
  useContext,
  useRef
} from "react";
import { toast } from "react-toastify";

import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import TagModal from "../../components/TagModal";
import ConfirmationModal from "../../components/ConfirmationModal";
import toastError from "../../errors/toastError";
import Tooltip from "@material-ui/core/Tooltip";
import { Pencil, Trash2 } from "lucide-react";
import { RE_BRAND_FALLBACK } from "../../theme/reFlags";
import "./etiquetas.css";
import { SocketContext } from "../../context/Socket/SocketContext";
import { AuthContext } from "../../context/Auth/AuthContext";

const reducer = (state, action) => {
  if (action.type === "LOAD_TAGS") {
    const tags = action.payload;
    const newTags = [];

    tags.forEach(tag => {
      const tagIndex = state.findIndex(s => s.id === tag.id);
      if (tagIndex !== -1) {
        state[tagIndex] = tag;
      } else {
        newTags.push(tag);
      }
    });

    return [...state, ...newTags];
  }

  if (action.type === "UPDATE_TAGS") {
    const tag = action.payload;
    const tagIndex = state.findIndex(s => s.id === tag.id);

    if (tagIndex !== -1) {
      state[tagIndex] = tag;
      return [...state];
    } else {
      return [tag, ...state];
    }
  }

  if (action.type === "DELETE_TAG") {
    const tagId = action.payload;

    const tagIndex = state.findIndex(s => s.id === tagId);
    if (tagIndex !== -1) {
      state.splice(tagIndex, 1);
    }
    return [...state];
  }

  if (action.type === "RESET") {
    return [];
  }
};

// Cores da paleta de criacao (ReTags). A primeira acompanha a marca da empresa.
const corMarca = () => {
  if (typeof document === "undefined") return RE_BRAND_FALLBACK;
  const v = getComputedStyle(document.documentElement)
    .getPropertyValue("--brand")
    .trim();
  return v || RE_BRAND_FALLBACK;
};

const paleta = () => [
  ["azul", corMarca()],
  ["verde", "#12A46B"],
  ["laranja", "#F59E0B"],
  ["vermelho", "#E5484D"],
  ["roxo", "#7C3AED"],
  ["cinza", "#6B7786"]
];

const Tags = () => {
  const { user } = useContext(AuthContext);

  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [needMore, setNeedMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [selectedTag, setSelectedTag] = useState(null);
  const [deletingTag, setDeletingTag] = useState(null);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [searchParam] = useState("");
  const [tags, dispatch] = useReducer(reducer, []);
  const [tagModalOpen, setTagModalOpen] = useState(false);
  const [novoNome, setNovoNome] = useState("");
  const [corIdx, setCorIdx] = useState(0);
  const [criando, setCriando] = useState(false);
  const sentinela = useRef(null);
  const cores = paleta();
  const t = key => i18n.t(`rebrand.tags.${key}`);
  const podeEditar = user.profile === "admin" || user.profile === "supervisor";

  const fetchTags = useCallback(async () => {
    try {
      const { data } = await api.get("/tags/", {
        params: { searchParam, pageNumber }
      });
      dispatch({ type: "LOAD_TAGS", payload: data.tags, kanban: 0 });
      setHasMore(data.hasMore);
      setNeedMore(false);
      setLoading(false);
    } catch (err) {
      toastError(err);
    }
  }, [searchParam, pageNumber]);

  const socketManager = useContext(SocketContext);

  useEffect(() => {
    dispatch({ type: "RESET" });
    setPageNumber(1);
  }, [searchParam]);

  useEffect(() => {
    setLoading(true);
    const delayDebounceFn = setTimeout(() => {
      fetchTags();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchParam, pageNumber, fetchTags]);

  useEffect(() => {
    if (needMore && hasMore && !loading) {
      setPageNumber(prevPage => prevPage + 1);
    }
  }, [needMore]);

  useEffect(() => {
    const socket = socketManager.GetSocket(user.companyId);

    const onTag = data => {
      if (searchParam) {
        return;
      }

      if (data.action === "update" || data.action === "create") {
        dispatch({ type: "UPDATE_TAGS", payload: data.tag });
      }

      if (data.action === "delete") {
        dispatch({ type: "DELETE_TAG", payload: +data.tagId });
      }
    };

    socket.on("tag", onTag);

    return () => {
      socket.disconnect();
    };
  }, [user, socketManager]);

  // Rolagem infinita: carrega a proxima pagina quando o fim da lista aparece.
  useEffect(() => {
    const el = sentinela.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore && !loading) {
        setNeedMore(true);
      }
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, [hasMore, loading]);

  const handleCloseTagModal = () => {
    setSelectedTag(null);
    setTagModalOpen(false);
  };

  const handleEditTag = tag => {
    setSelectedTag(tag);
    setTagModalOpen(true);
  };

  const handleCreateTag = async () => {
    const name = novoNome.trim();
    if (!name) {
      toast.error(t("nomeObrigatorio"));
      return;
    }
    setCriando(true);
    try {
      await api.post("/tags", {
        name,
        color: cores[corIdx][1],
        userId: user.id,
        kanban: 0
      });
      toast.success(`${i18n.t("tagModal.success")}`);
      setNovoNome("");
      await fetchTags();
    } catch (err) {
      toastError(err);
    }
    setCriando(false);
  };

  const handleDeleteTag = async tagId => {
    try {
      await api.delete(`/tags/${tagId}`);
      toast.success(i18n.t("tags.toasts.deleted"));
    } catch (err) {
      toastError(err);
    }
    setDeletingTag(null);
    setPageNumber(1);

    dispatch({ type: "RESET" });
    setPageNumber(1);
    await fetchTags();
  };

  return (
    <div className="r-page sv-operations sv-screen-tags">
      <ConfirmationModal
        title={deletingTag && `${i18n.t("tags.confirmationModal.deleteTitle")}`}
        open={confirmModalOpen}
        onClose={setConfirmModalOpen}
        onConfirm={() => handleDeleteTag(deletingTag.id)}
      >
        {i18n.t("tags.confirmationModal.deleteMessage")}
      </ConfirmationModal>
      <TagModal
        open={tagModalOpen}
        onClose={handleCloseTagModal}
        reload={fetchTags}
        aria-labelledby="form-dialog-title"
        tagId={selectedTag && selectedTag.id}
        kanban={0}
      />
      <header className="r-head">
        <div>
          <h1 className="r-title">{t("titulo")}</h1>
          <p className="r-lead">{t("lead")}</p>
        </div>
      </header>

      <div className="r-soft r-f" style={{ flexWrap: "wrap", gap: 14 }}>
        <div
          className="r-f"
          style={{ gap: 8 }}
          role="radiogroup"
          aria-label={t("corLabel")}
        >
          {cores.map(([nome, cor], i) => (
            <button
              key={nome}
              type="button"
              role="radio"
              aria-checked={i === corIdx}
              className={i === corIdx ? "tg-sw on" : "tg-sw"}
              style={{ background: cor }}
              aria-label={t(`cores.${nome}`)}
              onClick={() => setCorIdx(i)}
            />
          ))}
        </div>
        <input
          className="r-in tg-input"
          placeholder={t("nomePlaceholder")}
          aria-label={t("nomePlaceholder")}
          value={novoNome}
          onChange={e => setNovoNome(e.target.value)}
          onKeyDown={e => {
            if (e.key === "Enter" && !criando) handleCreateTag();
          }}
        />
        <span className="r-tag" style={{ background: "var(--paper)" }}>
          <i style={{ background: cores[corIdx][1] }} />
          {novoNome.trim() || t("previa")}
        </span>
        <span className="r-sp" />
        <button
          type="button"
          className="r-btn pri"
          onClick={handleCreateTag}
          disabled={criando}
        >
          {t("criar")}
        </button>
      </div>

      <div className="r-scroll">
        <table className="r-table">
          <thead>
            <tr>
              <th>{t("colEtiqueta")}</th>
              <th>{t("colContatos")}</th>
              <th style={{ width: "30%" }}>{t("colUso")}</th>
              <th>{t("colFunil")}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {tags.map(tag => (
              <tr key={tag.id}>
                <td>
                  <span className="r-f" style={{ gap: 10 }}>
                    <span
                      className="r-dot"
                      style={{ background: tag.color, width: 10, height: 10 }}
                    />
                    <b style={{ fontWeight: 500 }}>{tag.name}</b>
                  </span>
                </td>
                <td className="num dim">{tag.contactsCount}</td>
                <td>
                  <Tooltip title={t("usoTooltip")}>
                    <span className="tg-meter-off" aria-disabled="true">
                      <span className="r-meter" />
                      <span
                        className="num dim"
                        style={{ minWidth: 28, textAlign: "right" }}
                      >
                        -
                      </span>
                    </span>
                  </Tooltip>
                </td>
                <td>
                  <Tooltip title={t("funilTooltip")}>
                    <span>
                      <button
                        type="button"
                        className="r-sw tg-off"
                        role="switch"
                        aria-checked="false"
                        aria-disabled="true"
                        aria-label={t("colFunil")}
                        disabled
                      />
                    </span>
                  </Tooltip>
                </td>
                <td className="act">
                  {podeEditar && (
                    <>
                      <button
                        type="button"
                        className="r-ib"
                        aria-label={t("renomear")}
                        onClick={() => handleEditTag(tag)}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        className="r-ib"
                        aria-label={t("excluir")}
                        onClick={() => {
                          setConfirmModalOpen(true);
                          setDeletingTag(tag);
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && tags.length === 0 && (
          <div className="r-empty">{t("vazio")}</div>
        )}
        <div ref={sentinela} style={{ height: 1 }} />
      </div>
      <p className="r-sub">{t("notaFunil")}</p>
    </div>
  );
};

export default Tags;
