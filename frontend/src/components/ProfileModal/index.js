import React, { useContext, useEffect, useRef, useState } from "react";
import Dialog from "@material-ui/core/Dialog";
import Tooltip from "@material-ui/core/Tooltip";
import { toast } from "react-toastify";
import { LogOut, Moon, Sun, X } from "lucide-react";

import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import { AuthContext } from "../../context/Auth/AuthContext";
import ColorModeContext from "../../layout/themeContext";
import { urlFotoUsuario } from "../../helpers/urlFotoUsuario";
import { getInitials } from "../../helpers/getInitials";
import {
  disablePushNotifications,
  enablePushNotifications,
  getNotificationPermission,
  hasActivePushSubscription,
  isPushSupported
} from "../../services/pushNotifications";
import "./perfil.css";

const t = (key, options) => i18n.t(`rebrand.perfil.${key}`, options);

const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const PASSWORD_RULE = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

const Switch = ({ on, label, onToggle, disabled }) => (
  <button
    type="button"
    role="switch"
    aria-checked={on}
    aria-label={label}
    disabled={disabled}
    className={`r-sw${on ? " on" : ""}`}
    onClick={onToggle}
  />
);

/**
 * Janela "Meu perfil" (rebrand #314). Usa a mesma API de atualizacao do
 * UserModal: PUT /users/:id (+ POST/DELETE /users/:id/photo).
 */
const ProfileModal = ({ open, onClose, userId }) => {
  const { user: loggedInUser, handleLogout } = useContext(AuthContext);
  const { colorMode } = useContext(ColorModeContext);
  const id = userId || loggedInUser?.id;

  const [data, setData] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photo, setPhoto] = useState(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [preview, setPreview] = useState(null);
  const [saving, setSaving] = useState(false);
  const [sound, setSound] = useState(true);
  const [push, setPush] = useState(false);
  const [pushBlocked, setPushBlocked] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const fileInput = useRef(null);

  const pushSupported = isPushSupported();
  const themeName = colorMode?.themeName;
  const dark = themeName === "dark";

  useEffect(() => {
    if (!open || !id) return undefined;
    let active = true;
    setPhoto(null);
    setRemovePhoto(false);
    setPasswordOpen(false);
    setSound(Number(localStorage.getItem("volume") ?? 1) > 0);
    setPushBlocked(pushSupported && getNotificationPermission() === "denied");
    if (pushSupported) {
      hasActivePushSubscription()
        .then(value => active && setPush(Boolean(value)))
        .catch(() => {});
    }
    api
      .get(`/users/${id}`)
      .then(({ data: loaded }) => {
        if (!active) return;
        setData(loaded);
        setName(loaded.name || "");
        setEmail(loaded.email || "");
      })
      .catch(toastError);
    return () => {
      active = false;
    };
  }, [open, id, pushSupported]);

  useEffect(() => {
    if (!photo) {
      setPreview(null);
      return undefined;
    }
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const pickPhoto = event => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024 || !PHOTO_TYPES.includes(file.type)) {
      toast.error(i18n.t("perfilFoto.invalida"));
      return;
    }
    setPhoto(file);
    setRemovePhoto(false);
  };

  const toggleSound = () => {
    const next = !sound;
    setSound(next);
    localStorage.setItem("volume", next ? "1" : "0");
  };

  const togglePush = async () => {
    if (push) {
      await disablePushNotifications();
      setPush(false);
      return;
    }
    const result = await enablePushNotifications();
    setPush(Boolean(result?.ok));
    setPushBlocked(getNotificationPermission() === "denied");
  };

  // Mesmo payload do UserModal: o backend regrava as filas do usuario, entao
  // elas (e perfil/telas/grupos) voltam como foram carregadas.
  const buildPayload = extra => ({
    name: name.trim(),
    email: email.trim(),
    profile: data.profile,
    queueIds: (data.queues || []).map(queue => queue.id),
    visibleScreens: data.visibleScreens,
    groupAccessIds: data.groupAccessIds,
    ...extra
  });

  const save = async () => {
    if (!data || saving) return;
    setSaving(true);
    try {
      await api.put(`/users/${id}`, buildPayload());
      if (photo) {
        const form = new FormData();
        form.append("photo", photo);
        await api.post(`/users/${id}/photo`, form);
      } else if (removePhoto) {
        await api.delete(`/users/${id}/photo`);
      }
      toast.success(i18n.t("userModal.success"));
      onClose();
    } catch (err) {
      toastError(err);
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async () => {
    if (!PASSWORD_RULE.test(newPassword)) {
      toast.warn(t("senhaInvalida"));
      return;
    }
    if (newPassword !== repeatPassword) {
      toast.warn(t("senhaDiferente"));
      return;
    }
    setSavingPassword(true);
    try {
      await api.put(`/users/${id}`, buildPayload({ password: newPassword }));
      toast.success(i18n.t("userModal.success"));
      setPasswordOpen(false);
      setNewPassword("");
      setRepeatPassword("");
    } catch (err) {
      toastError(err);
    } finally {
      setSavingPassword(false);
    }
  };

  const shownPhoto =
    preview || (removePhoto ? null : urlFotoUsuario(data?.profilePicUrl));
  const profile = data?.profile || loggedInUser?.profile || "user";

  return (
    <>
      <Dialog
        open={Boolean(open)}
        onClose={onClose}
        PaperProps={{ className: "r-dialog prf-dialog", role: "dialog" }}
        aria-label={t("titulo")}
      >
        <div className="r-dialog-head">
          <div className="r-sp">
            <h2>{t("titulo")}</h2>
            <p>{t("lead")}</p>
          </div>
          <button
            type="button"
            className="r-ib"
            aria-label={t("fechar")}
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>
        <div className="r-dialog-body prf-body">
          <div className="r-col prf-side">
            <span className={`r-av xl av-${(Number(id) % 7) + 1} prf-av`}>
              {shownPhoto ? (
                <img src={shownPhoto} alt="" className="prf-av-img" />
              ) : (
                getInitials(name || data?.name)
              )}
            </span>
            <input
              ref={fileInput}
              hidden
              type="file"
              accept={PHOTO_TYPES.join(",")}
              onChange={pickPhoto}
            />
            <button
              type="button"
              className="r-btn sm"
              onClick={() => fileInput.current?.click()}
            >
              {t("trocarFoto")}
            </button>
            {(photo || (!removePhoto && data?.profilePicUrl)) && (
              <button
                type="button"
                className="r-btn ghost sm"
                onClick={() => {
                  setPhoto(null);
                  setRemovePhoto(true);
                }}
              >
                {t("removerFoto")}
              </button>
            )}
            <Tooltip title={t("desdeMotivo")} arrow>
              <span className="r-sub prf-role">
                {t(`papeis.${profile}`, { defaultValue: profile })}
              </span>
            </Tooltip>
          </div>
          <div className="r-col prf-main">
            <label className="r-field">
              {t("nome")}
              <input
                className="r-in"
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </label>
            <label className="r-field">
              {t("email")}
              <input
                className="r-in"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </label>
            <div className="r-f">
              <span className="r-sp">
                <span className="prf-label">{t("senha")}</span>
                <span className="r-hint">{t("senhaDica")}</span>
              </span>
              <button
                type="button"
                className="r-btn sm"
                onClick={() => setPasswordOpen(true)}
              >
                {t("trocarSenha")}
              </button>
            </div>
            <div className="r-field">
              {t("aparencia")}
              <div
                className="r-seg block"
                style={{ "--n": 2, "--i": dark ? 1 : 0 }}
              >
                <span className="r-seg-ind" />
                <button
                  type="button"
                  className={dark ? "" : "on"}
                  onClick={() => colorMode?.setTheme("light")}
                >
                  <Sun size={14} />
                  {t("claro")}
                </button>
                <button
                  type="button"
                  className={dark ? "on" : ""}
                  onClick={() => colorMode?.setTheme("dark")}
                >
                  <Moon size={14} />
                  {t("escuro")}
                </button>
              </div>
            </div>
            <div className="r-f">
              <span className="r-sp prf-label">
                {t("som")}
                <span className="r-hint prf-note">{t("somNota")}</span>
              </span>
              <Switch on={sound} label={t("som")} onToggle={toggleSound} />
            </div>
            <div className="r-f">
              <span className="r-sp prf-label">{t("navegador")}</span>
              <Tooltip
                title={
                  !pushSupported
                    ? t("navegadorMotivo")
                    : pushBlocked
                      ? t("navegadorNegado")
                      : ""
                }
                arrow
              >
                <span>
                  <Switch
                    on={push}
                    label={t("navegador")}
                    disabled={!pushSupported || (pushBlocked && !push)}
                    onToggle={togglePush}
                  />
                </span>
              </Tooltip>
            </div>
            <div className="r-f">
              <span className="r-sp prf-label">{t("ausente")}</span>
              <Tooltip title={t("ausenteMotivo")} arrow>
                <span>
                  <Switch on={false} label={t("ausente")} disabled />
                </span>
              </Tooltip>
            </div>
          </div>
        </div>
        <div className="r-dialog-foot">
          <button
            type="button"
            className="r-btn ghost danger prf-logout"
            onClick={() => {
              onClose();
              handleLogout();
            }}
          >
            <LogOut size={16} />
            {t("sair")}
          </button>
          <button type="button" className="r-btn ghost" onClick={onClose}>
            {t("cancelar")}
          </button>
          <button
            type="button"
            className="r-btn pri"
            disabled={saving || !data}
            onClick={save}
          >
            {saving ? t("salvando") : t("salvar")}
          </button>
        </div>
      </Dialog>

      <Dialog
        open={Boolean(open) && passwordOpen}
        onClose={() => setPasswordOpen(false)}
        PaperProps={{ className: "r-dialog prf-dialog prf-dialog-sm" }}
        aria-label={t("trocarSenha")}
      >
        <div className="r-dialog-head">
          <div className="r-sp">
            <h2>{t("trocarSenha")}</h2>
            <p>{t("senhaLead")}</p>
          </div>
          <button
            type="button"
            className="r-ib"
            aria-label={t("fechar")}
            onClick={() => setPasswordOpen(false)}
          >
            <X size={18} />
          </button>
        </div>
        <div className="r-dialog-body">
          <Tooltip title={t("senhaAtualMotivo")} arrow>
            <label className="r-field">
              {t("senhaAtual")}
              <input className="r-in" type="password" disabled />
            </label>
          </Tooltip>
          <label className="r-field">
            {t("senhaNova")}
            <input
              className="r-in"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
            />
            <span className="r-hint">{t("senhaNovaDica")}</span>
          </label>
          <label className="r-field">
            {t("senhaRepita")}
            <input
              className="r-in"
              type="password"
              autoComplete="new-password"
              value={repeatPassword}
              onChange={e => setRepeatPassword(e.target.value)}
            />
          </label>
        </div>
        <div className="r-dialog-foot">
          <button
            type="button"
            className="r-btn ghost"
            onClick={() => setPasswordOpen(false)}
          >
            {t("cancelar")}
          </button>
          <button
            type="button"
            className="r-btn pri"
            disabled={savingPassword}
            onClick={savePassword}
          >
            {t("senhaSalvar")}
          </button>
        </div>
      </Dialog>
    </>
  );
};

export default ProfileModal;
