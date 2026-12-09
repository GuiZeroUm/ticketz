import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import moment from "moment";
import { toast } from "react-toastify";
import Menu from "@material-ui/core/Menu";
import MenuItem from "@material-ui/core/MenuItem";
import Tooltip from "@material-ui/core/Tooltip";
import {
  Ellipsis,
  Megaphone,
  Pencil,
  Archive,
  SlidersHorizontal,
  Trash2,
  TriangleAlert,
  Play
} from "lucide-react";

import ConfirmationModal from "../../components/ConfirmationModal";
import AnnouncementModal from "../../components/AnnouncementModal";
import { AuthContext } from "../../context/Auth/AuthContext";
import { SocketContext } from "../../context/Socket/SocketContext";
import toastError from "../../errors/toastError";
import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import "./avisos.css";

const t = (key, options) => i18n.t(`rebrand.informativos.${key}`, options);

const PRIORITY_IMPORTANT = 1;
const PRIORITY_NORMAL = 2;

/**
 * Derived from the publication window, so an admin can tell at a glance whether
 * a notice is live, still waiting for its start date or already ended.
 */
const situationOf = announcement => {
  if (!announcement.status) return "inactive";
  const now = new Date();
  if (announcement.startsAt && new Date(announcement.startsAt) > now) {
    return "scheduled";
  }
  if (announcement.endsAt && new Date(announcement.endsAt) < now) {
    return "expired";
  }
  return "live";
};

const BADGES = {
  live: { cls: "ok", label: "noAr" },
  scheduled: { cls: "acc", label: "agendado" },
  expired: { cls: "", label: "encerrado" },
  inactive: { cls: "", label: "encerrado" }
};

const dotClass = priority => {
  if (priority === PRIORITY_IMPORTANT) return "warn";
  if (priority === PRIORITY_NORMAL) return "acc";
  return "off";
};

const audienceSummary = announcement => {
  if (announcement.audienceMode !== "SEGMENTED") {
    return [{ key: "all", label: i18n.t("announcements.audience.all") }];
  }

  const chips = [];
  (announcement.queues || []).forEach(queue =>
    chips.push({ key: `q-${queue.id}`, label: queue.name, color: queue.color })
  );
  (announcement.whatsapps || []).forEach(whatsapp =>
    chips.push({ key: `w-${whatsapp.id}`, label: whatsapp.name })
  );
  (announcement.profiles || []).forEach(profile =>
    chips.push({
      key: `p-${profile}`,
      label: i18n.t(`announcements.profiles.${profile}`)
    })
  );
  if ((announcement.users || []).length) {
    chips.push({
      key: "users",
      label: i18n.t("announcements.audience.users", {
        count: announcement.users.length
      })
    });
  }

  return chips.length
    ? chips
    : [{ key: "none", label: i18n.t("announcements.audience.none") }];
};

const Announcements = () => {
  const { user } = useContext(AuthContext);
  const socketManager = useContext(SocketContext);

  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchParam, setSearchParam] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [periodFrom, setPeriodFrom] = useState("");
  const [periodTo, setPeriodTo] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [menu, setMenu] = useState({ anchor: null, item: null });

  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [emphasis, setEmphasis] = useState(PRIORITY_NORMAL);
  const [until, setUntil] = useState("");
  const [publishing, setPublishing] = useState(false);

  const fetchAnnouncements = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/announcements", {
        params: {
          searchParam,
          status,
          priority,
          periodFrom,
          periodTo,
          pageNumber: 1
        }
      });
      setAnnouncements(data.records);
    } catch (err) {
      toastError(err);
    } finally {
      setLoading(false);
    }
  }, [searchParam, status, priority, periodFrom, periodTo]);

  useEffect(() => {
    const timeout = setTimeout(fetchAnnouncements, 350);
    return () => clearTimeout(timeout);
  }, [fetchAnnouncements]);

  useEffect(() => {
    const socket = socketManager.GetSocket(user.companyId);

    // The payload only signals a change: the audience is resolved server side,
    // so the authoritative list always comes from a refetch.
    const onAnnouncement = () => fetchAnnouncements();

    socket.on("company-announcement", onAnnouncement);

    return () => {
      socket.off("company-announcement", onAnnouncement);
    };
  }, [socketManager, user.companyId, fetchAnnouncements]);

  const publish = async () => {
    if (!title.trim()) {
      toast.warn(i18n.t("announcements.validation.titleRequired"));
      return;
    }
    if (!text.trim()) {
      toast.warn(i18n.t("announcements.validation.textRequired"));
      return;
    }

    setPublishing(true);
    try {
      await api.post("/announcements", {
        title: title.trim(),
        text: text.trim(),
        priority: emphasis,
        status: true,
        isGlobal: false,
        audienceMode: "ALL",
        startsAt: null,
        endsAt: until ? moment(until).endOf("day").toISOString() : null,
        profiles: [],
        userIds: [],
        queueIds: [],
        whatsappIds: []
      });
      toast.success(i18n.t("announcements.toasts.success"));
      setTitle("");
      setText("");
      setEmphasis(PRIORITY_NORMAL);
      setUntil("");
      fetchAnnouncements();
    } catch (err) {
      toastError(err);
    } finally {
      setPublishing(false);
    }
  };

  // Ending (or reactivating) keeps every other field, including the audience.
  const setStatusOf = async (announcement, value) => {
    try {
      await api.put(`/announcements/${announcement.id}`, {
        title: announcement.title,
        text: announcement.text,
        priority: announcement.priority,
        status: value,
        isGlobal: announcement.isGlobal,
        audienceMode: announcement.audienceMode,
        startsAt: announcement.startsAt || null,
        endsAt: announcement.endsAt || null,
        profiles: announcement.profiles || [],
        userIds: (announcement.users || []).map(item => item.id),
        queueIds: (announcement.queues || []).map(item => item.id),
        whatsappIds: (announcement.whatsapps || []).map(item => item.id)
      });
      fetchAnnouncements();
    } catch (err) {
      toastError(err);
    }
  };

  const remove = async () => {
    try {
      await api.delete(`/announcements/${deleting.id}`);
      toast.success(i18n.t("announcements.toasts.deleted"));
      fetchAnnouncements();
    } catch (err) {
      toastError(err);
    }
    setDeleting(null);
  };

  const openEdit = announcement => {
    setSelected(announcement);
    setModalOpen(true);
  };

  const closeMenu = () => setMenu({ anchor: null, item: null });

  const important = emphasis === PRIORITY_IMPORTANT;
  const previewClass = useMemo(
    () => `r-note ${important ? "warn" : "acc"}`,
    [important]
  );

  return (
    <div className="r-page">
      <ConfirmationModal
        title={i18n.t("announcements.confirmationModal.deleteTitle")}
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={remove}
      >
        {i18n.t("announcements.confirmationModal.deleteMessage")}
      </ConfirmationModal>
      <AnnouncementModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setSelected(null);
        }}
        reload={fetchAnnouncements}
        announcementId={selected?.id}
      />
      <header className="r-head">
        <div>
          <h1 className="r-title">{t("titulo")}</h1>
          <p className="r-lead">{t("lead")}</p>
        </div>
      </header>

      <div className="r-cols">
        <section className="avs-form">
          <h2 className="r-h2">{t("novo")}</h2>
          <label className="r-field">
            {t("campoTitulo")}
            <input
              className="r-in"
              placeholder={t("campoTituloDica")}
              value={title}
              onChange={e => setTitle(e.target.value)}
            />
          </label>
          <label className="r-field">
            {t("mensagem")}
            <textarea
              className="r-ta"
              rows={4}
              placeholder={t("mensagemDica")}
              value={text}
              onChange={e => setText(e.target.value)}
            />
          </label>
          <div className="avs-opts">
            <div className="r-field avs-emphasis">
              {t("destaque")}
              <div
                className="r-seg block"
                style={{ "--n": 2, "--i": important ? 1 : 0 }}
              >
                <span className="r-seg-ind" />
                <button
                  type="button"
                  className={important ? "" : "on"}
                  onClick={() => setEmphasis(PRIORITY_NORMAL)}
                >
                  {t("normal")}
                </button>
                <button
                  type="button"
                  className={important ? "on" : ""}
                  onClick={() => setEmphasis(PRIORITY_IMPORTANT)}
                >
                  {t("importante")}
                </button>
              </div>
            </div>
            <label className="r-field avs-until">
              {t("mostrarAte")}
              <input
                className="r-in num"
                type="date"
                value={until}
                title={t("mostrarAteDica")}
                onChange={e => setUntil(e.target.value)}
              />
            </label>
          </div>
          <div>
            <div className="r-sub avs-preview-label">{t("previa")}</div>
            <div className={previewClass}>
              {important ? (
                <TriangleAlert size={17} />
              ) : (
                <Megaphone size={17} />
              )}
              <span>
                <b className="avs-preview-title">
                  {title.trim() || t("previaTitulo")}
                </b>
                {text.trim() || t("previaTexto")}
              </span>
            </div>
          </div>
          <button
            type="button"
            className="r-btn pri avs-publish"
            disabled={publishing}
            onClick={publish}
          >
            {publishing ? t("publicando") : t("publicar")}
          </button>
        </section>

        <section className="avs-list">
          <div className="avs-list-head">
            <h2 className="r-h2">{t("publicados")}</h2>
            <button
              type="button"
              className="r-btn ghost sm"
              aria-expanded={showFilters}
              onClick={() => setShowFilters(prev => !prev)}
            >
              <SlidersHorizontal size={14} />
              {t("filtros")}
            </button>
          </div>
          {showFilters && (
            <div className="avs-filters">
              <input
                className="r-in"
                placeholder={i18n.t("announcements.searchPlaceholder")}
                value={searchParam}
                onChange={e => setSearchParam(e.target.value)}
              />
              <select
                className="r-sel"
                aria-label={i18n.t("announcements.filters.status")}
                value={status}
                onChange={e => setStatus(e.target.value)}
              >
                <option value="">
                  {i18n.t("announcements.filters.status")}
                </option>
                <option value="true">
                  {i18n.t("announcements.situations.active")}
                </option>
                <option value="false">
                  {i18n.t("announcements.situations.inactive")}
                </option>
              </select>
              <select
                className="r-sel"
                aria-label={i18n.t("announcements.filters.priority")}
                value={priority}
                onChange={e => setPriority(e.target.value)}
              >
                <option value="">
                  {i18n.t("announcements.filters.priority")}
                </option>
                <option value="1">
                  {i18n.t("announcements.priorities.high")}
                </option>
                <option value="2">
                  {i18n.t("announcements.priorities.medium")}
                </option>
                <option value="3">
                  {i18n.t("announcements.priorities.low")}
                </option>
              </select>
              <input
                className="r-in"
                type="date"
                aria-label={i18n.t("announcements.filters.from")}
                value={periodFrom}
                onChange={e => setPeriodFrom(e.target.value)}
              />
              <input
                className="r-in"
                type="date"
                aria-label={i18n.t("announcements.filters.to")}
                value={periodTo}
                onChange={e => setPeriodTo(e.target.value)}
              />
            </div>
          )}
          <div className="r-list div">
            {announcements.map(announcement => {
              const situation = situationOf(announcement);
              const badge = BADGES[situation];
              const live = situation === "live" || situation === "scheduled";
              return (
                <div key={announcement.id} className="r-row avs-row">
                  <span
                    className={`r-dot ${dotClass(announcement.priority)} avs-dot`}
                  />
                  <span className="r-sp">
                    <b className="avs-row-title">{announcement.title}</b>
                    <span className="r-sub avs-row-text">
                      {announcement.text}
                    </span>
                    <span className="r-f r-sub avs-row-meta">
                      {announcement.endsAt && (
                        <span className="num">
                          {t("ate", {
                            date: moment(announcement.endsAt).format("L")
                          })}
                        </span>
                      )}
                      {audienceSummary(announcement).map(chip => (
                        <span key={chip.key} className="r-tag">
                          {chip.color && (
                            <i style={{ background: chip.color }} />
                          )}
                          {chip.label}
                        </span>
                      ))}
                      <Tooltip title={t("leiturasMotivo")} arrow>
                        <span className="num avs-disabled">
                          {t("leituras")}
                        </span>
                      </Tooltip>
                    </span>
                  </span>
                  <span className={`r-badge ${badge.cls}`}>
                    {t(badge.label)}
                  </span>
                  <button
                    type="button"
                    className="r-ib"
                    aria-label={live ? t("encerrar") : t("reativar")}
                    title={live ? t("encerrar") : t("reativar")}
                    onClick={() => setStatusOf(announcement, !live)}
                  >
                    {live ? <Archive size={16} /> : <Play size={16} />}
                  </button>
                  <button
                    type="button"
                    className="r-ib"
                    aria-label={t("maisAcoes")}
                    onClick={e =>
                      setMenu({ anchor: e.currentTarget, item: announcement })
                    }
                  >
                    <Ellipsis size={16} />
                  </button>
                </div>
              );
            })}
            {!loading && announcements.length === 0 && (
              <p className="r-sub avs-empty">{t("vazio")}</p>
            )}
          </div>
        </section>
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
            openEdit(menu.item);
            closeMenu();
          }}
        >
          <Pencil size={16} className="avs-mi-ic" />
          {t("editarAvancado")}
        </MenuItem>
        <MenuItem
          className="avs-mi-danger"
          onClick={() => {
            setDeleting(menu.item);
            closeMenu();
          }}
        >
          <Trash2 size={16} className="avs-mi-ic" />
          {t("excluir")}
        </MenuItem>
      </Menu>
    </div>
  );
};

export default Announcements;
