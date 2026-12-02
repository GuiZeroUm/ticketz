import React, { useEffect, useRef, useState } from "react";
import {
  Button,
  FormControlLabel,
  Grid,
  Switch,
  TextField,
  Tooltip,
  Typography
} from "@material-ui/core";
import { Alert } from "@material-ui/lab";
import { toast } from "react-toastify";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import "./inactivity-automation.css";

const ENDPOINT = "/ticket-inactivity/settings";
const MAX_MESSAGE_LENGTH = 1000;
const MAX_MINUTES = 7 * 24 * 60;
const t = (key, options) => i18n.t(`ticketInactivity.settings.${key}`, options);

const DEFAULT_FORM = {
  enabled: false,
  warningMessage: "",
  warningMinutes: "30",
  closeMinutes: "60"
};

const parseMinutes = value => {
  const text = String(value ?? "").trim();
  if (!/^\d{1,6}$/.test(text)) return null;
  const parsed = Number(text);
  return parsed > 0 && parsed <= MAX_MINUTES ? parsed : null;
};

export const validateForm = form => {
  const errors = {};
  if (!form.warningMessage.trim()) {
    errors.warningMessage = t("errors.messageRequired");
  } else if (form.warningMessage.length > MAX_MESSAGE_LENGTH) {
    errors.warningMessage = t("errors.messageTooLong", {
      max: MAX_MESSAGE_LENGTH
    });
  }
  const warning = parseMinutes(form.warningMinutes);
  const close = parseMinutes(form.closeMinutes);
  if (warning === null) errors.warningMinutes = t("errors.minutes");
  if (close === null) errors.closeMinutes = t("errors.minutes");
  if (warning !== null && close !== null && close <= warning) {
    errors.closeMinutes = t("errors.closeAfterWarning");
  }
  return errors;
};

const toForm = data => ({
  enabled: data?.enabled === true,
  warningMessage: data?.warningMessage || "",
  warningMinutes: String(data?.warningMinutes ?? DEFAULT_FORM.warningMinutes),
  closeMinutes: String(data?.closeMinutes ?? DEFAULT_FORM.closeMinutes)
});

// Tooltips do not fire on disabled inputs; the wrapper keeps them working.
const WithTooltip = ({ title, children }) =>
  title ? (
    <Tooltip title={title} placement="top-start">
      <span style={{ display: "block" }}>{children}</span>
    </Tooltip>
  ) : (
    children
  );

export default function InactivityAutomationSettings() {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [meta, setMeta] = useState({
    available: false,
    whatsappMode: "normal",
    hasOfficialConnection: false
  });
  const [status, setStatus] = useState("loading");
  const [saving, setSaving] = useState(false);
  const [touched, setTouched] = useState(false);
  const mounted = useRef(true);

  const load = async () => {
    setStatus("loading");
    try {
      const { data } = await api.get(ENDPOINT);
      if (!mounted.current) return;
      setForm(toForm(data));
      setMeta({
        available: data?.available === true,
        whatsappMode: data?.whatsappMode === "meta" ? "meta" : "normal",
        hasOfficialConnection: data?.hasOfficialConnection === true
      });
      setTouched(false);
      setStatus("ready");
    } catch (error) {
      if (mounted.current) setStatus("error");
    }
  };

  useEffect(() => {
    mounted.current = true;
    load();
    return () => {
      mounted.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const errors = validateForm(form);
  const hasErrors = Object.keys(errors).length > 0;
  const disabled = !meta.available || saving;
  const unavailableTip = meta.available ? "" : t("unavailableTooltip");
  const showMetaNotice =
    meta.whatsappMode === "meta" || meta.hasOfficialConnection;

  const change = field => event => {
    const value =
      field === "enabled" ? event.target.checked : event.target.value;
    setTouched(true);
    setForm(current => ({ ...current, [field]: value }));
  };

  const save = async () => {
    if (hasErrors || !meta.available) return;
    setSaving(true);
    try {
      const { data } = await api.put(ENDPOINT, {
        enabled: form.enabled,
        warningMessage: form.warningMessage,
        warningMinutes: Number(form.warningMinutes),
        closeMinutes: Number(form.closeMinutes)
      });
      if (!mounted.current) return;
      setForm(toForm(data));
      setTouched(false);
      toast.success(t("saved"));
    } catch (error) {
      if (mounted.current) toastError(error);
    } finally {
      if (mounted.current) setSaving(false);
    }
  };

  if (status === "loading") {
    return (
      <Typography role="status" variant="body2" color="textSecondary">
        {t("loading")}
      </Typography>
    );
  }

  if (status === "error") {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={load}>
            {t("retry")}
          </Button>
        }
      >
        {t("loadError")}
      </Alert>
    );
  }

  return (
    <Grid container spacing={2} style={{ maxWidth: 720 }}>
      <Grid item xs={12}>
        <Typography variant="body2" color="textSecondary">
          {t("description")}
        </Typography>
      </Grid>
      {!meta.available && (
        <Grid item xs={12}>
          <Alert severity="warning">{t("unavailable")}</Alert>
        </Grid>
      )}
      {showMetaNotice && (
        <Grid item xs={12}>
          <Tooltip title={t("metaWindowTooltip")} placement="top-start">
            <Alert severity="info">{t("metaWindowNotice")}</Alert>
          </Tooltip>
        </Grid>
      )}
      <Grid item xs={12}>
        <WithTooltip title={unavailableTip}>
          <FormControlLabel
            control={
              <Switch
                color="primary"
                checked={form.enabled}
                onChange={change("enabled")}
                disabled={disabled}
                inputProps={{ "aria-label": t("enabled") }}
              />
            }
            label={t("enabled")}
          />
        </WithTooltip>
      </Grid>
      <Grid item xs={12}>
        <WithTooltip title={unavailableTip}>
          <TextField
            id="inactivity-warning-message"
            label={t("warningMessage")}
            placeholder={t("warningMessagePlaceholder")}
            value={form.warningMessage}
            onChange={change("warningMessage")}
            disabled={disabled}
            error={touched && Boolean(errors.warningMessage)}
            helperText={
              (touched && errors.warningMessage) || t("warningMessageHelp")
            }
            inputProps={{ maxLength: MAX_MESSAGE_LENGTH }}
            variant="outlined"
            size="small"
            multiline
            minRows={2}
            fullWidth
          />
        </WithTooltip>
      </Grid>
      <Grid item xs={12} sm={6}>
        <WithTooltip title={unavailableTip}>
          <TextField
            id="inactivity-warning-minutes"
            className="inactivity-field"
            label={t("warningMinutes")}
            type="number"
            value={form.warningMinutes}
            onChange={change("warningMinutes")}
            disabled={disabled}
            error={touched && Boolean(errors.warningMinutes)}
            helperText={
              (touched && errors.warningMinutes) || t("warningMinutesHelp")
            }
            inputProps={{ min: 1, max: MAX_MINUTES, step: 1 }}
            variant="outlined"
            size="small"
            fullWidth
          />
        </WithTooltip>
      </Grid>
      <Grid item xs={12} sm={6}>
        <WithTooltip title={unavailableTip}>
          <TextField
            id="inactivity-close-minutes"
            className="inactivity-field"
            label={t("closeMinutes")}
            type="number"
            value={form.closeMinutes}
            onChange={change("closeMinutes")}
            disabled={disabled}
            error={touched && Boolean(errors.closeMinutes)}
            helperText={
              (touched && errors.closeMinutes) || t("closeMinutesHelp")
            }
            inputProps={{ min: 2, max: MAX_MINUTES, step: 1 }}
            variant="outlined"
            size="small"
            fullWidth
          />
        </WithTooltip>
      </Grid>
      <Grid item xs={12}>
        <Typography variant="caption" color="textSecondary">
          {t("rules")}
        </Typography>
      </Grid>
      <Grid
        item
        xs={12}
        style={{ display: "flex", justifyContent: "flex-end" }}
      >
        <WithTooltip title={unavailableTip}>
          <Button
            variant="contained"
            color="primary"
            onClick={save}
            disabled={disabled || hasErrors}
          >
            {saving ? t("saving") : t("save")}
          </Button>
        </WithTooltip>
      </Grid>
    </Grid>
  );
}
