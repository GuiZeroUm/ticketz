import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";

import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Switch,
  TextField,
  Typography
} from "@material-ui/core";

import { i18n } from "../../translate/i18n";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import ContactPicker from "./ContactPicker";
import {
  EMPTY_RULES,
  EMPTY_SELECTION,
  fromFilters,
  toFilters
} from "./filters";

const NAME_MIN = 3;
const NAME_MAX = 50;

const ContactListModal = ({ open, onClose, contactListId }) => {
  const [name, setName] = useState("");
  const [mode, setMode] = useState("filters");
  const [rules, setRules] = useState(EMPTY_RULES);
  const [selection, setSelection] = useState(EMPTY_SELECTION);
  const [autoUpdate, setAutoUpdate] = useState(true);
  const [ready, setReady] = useState(false);
  const [hadFilters, setHadFilters] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    let active = true;

    setName("");
    setMode("filters");
    setRules(EMPTY_RULES);
    setSelection(EMPTY_SELECTION);
    setAutoUpdate(true);
    setHadFilters(false);
    setReady(!contactListId);

    if (contactListId) {
      api
        .get(`/contact-lists/${contactListId}`)
        .then(({ data }) => {
          if (!active) return;
          setName(data.name || "");
          setMode(data.filters ? "filters" : "manual");
          setHadFilters(Boolean(data.filters));
          if (data.filters) {
            const saved = fromFilters(data.filters);
            setRules(saved.rules);
            setSelection(saved.selection);
            setAutoUpdate(Boolean(data.autoUpdate));
          }
          setReady(true);
        })
        .catch(err => active && toastError(err));
    }

    return () => {
      active = false;
    };
  }, [open, contactListId]);

  const byFilters = mode === "filters";
  const trimmed = name.trim();
  const validName = trimmed.length >= NAME_MIN && trimmed.length <= NAME_MAX;
  const nothingPicked = byFilters && selection.picked?.length === 0;

  const handleSave = async event => {
    event.preventDefault();
    if (!validName || nothingPicked || saving) return;
    setSaving(true);
    try {
      const payload = { name: trimmed };
      if (byFilters) {
        payload.filters = toFilters(rules, selection);
        payload.autoUpdate = !selection.picked && autoUpdate;
      } else if (hadFilters) {
        // Deixou de ser por filtros: fica com quem ja esta nela.
        payload.filters = null;
      }
      if (contactListId) {
        await api.put(`/contact-lists/${contactListId}`, payload);
      } else {
        await api.post("/contact-lists", payload);
      }
      toast.success(i18n.t("contactLists.toasts.created"));
      onClose();
    } catch (err) {
      toastError(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={saving ? undefined : onClose}
      maxWidth={byFilters ? "md" : "xs"}
      fullWidth
      scroll="paper"
    >
      <DialogTitle id="form-dialog-title">
        {i18n.t(`contactLists.dialog.${contactListId ? "edit" : "add"}`)}
      </DialogTitle>
      <DialogContent dividers>
        <form id="contact-list-form" onSubmit={handleSave}>
          <TextField
            id="contact-list-name"
            label={i18n.t("contactLists.dialog.name")}
            value={name}
            onChange={event => setName(event.target.value)}
            inputProps={{ maxLength: NAME_MAX }}
            autoFocus
            variant="outlined"
            margin="dense"
            fullWidth
          />
          <TextField
            id="contact-list-mode"
            select
            fullWidth
            label={i18n.t("contactLists.filters.mode")}
            value={mode}
            onChange={event => setMode(event.target.value)}
            variant="outlined"
            margin="dense"
          >
            <MenuItem value="filters">
              {i18n.t("contactLists.filters.modeFilters")}
            </MenuItem>
            <MenuItem value="manual">
              {i18n.t("contactLists.filters.modeManual")}
            </MenuItem>
          </TextField>
          {!byFilters && (
            <Typography variant="caption" color="textSecondary">
              {i18n.t("contactLists.filters.manualHint")}
            </Typography>
          )}
        </form>
        {byFilters && ready && (
          <>
            <ContactPicker
              rules={rules}
              onRulesChange={setRules}
              selection={selection}
              onSelectionChange={setSelection}
            />
            <FormControlLabel
              control={
                <Switch
                  color="primary"
                  checked={!selection.picked && autoUpdate}
                  disabled={Boolean(selection.picked)}
                  onChange={event => setAutoUpdate(event.target.checked)}
                />
              }
              label={i18n.t("contactLists.filters.autoUpdate")}
            />
            <Typography variant="caption" color="textSecondary" component="div">
              {i18n.t("contactLists.filters.autoUpdateHint")}
            </Typography>
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button
          onClick={onClose}
          color="secondary"
          disabled={saving}
          variant="outlined"
        >
          {i18n.t("contactLists.dialog.cancel")}
        </Button>
        <Button
          type="submit"
          form="contact-list-form"
          color="primary"
          disabled={saving || !ready || !validName || nothingPicked}
          variant="contained"
        >
          {saving ? (
            <CircularProgress size={22} />
          ) : (
            i18n.t(`contactLists.dialog.${contactListId ? "okEdit" : "okAdd"}`)
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ContactListModal;
