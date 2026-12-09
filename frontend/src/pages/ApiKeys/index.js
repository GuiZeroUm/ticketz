import React, { useCallback, useContext, useEffect, useState } from "react";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography
} from "@material-ui/core";
import Alert from "@material-ui/lab/Alert";
import { makeStyles } from "@material-ui/core/styles";
import AddIcon from "@material-ui/icons/Add";
import CheckIcon from "@material-ui/icons/Check";
import FileCopyOutlinedIcon from "@material-ui/icons/FileCopyOutlined";
import MenuBookOutlinedIcon from "@material-ui/icons/MenuBookOutlined";
import SettingsEthernetOutlinedIcon from "@material-ui/icons/SettingsEthernetOutlined";
import { toast } from "react-toastify";
import ConfirmationModal from "../../components/ConfirmationModal";
import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import Title from "../../components/Title";
import { AuthContext } from "../../context/Auth/AuthContext";
import toastError from "../../errors/toastError";
import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import {
  DOCS_API_URL,
  DOCS_MCP_URL,
  apiKeyStatus,
  availableRoles,
  buildCreatePayload,
  canManageApiKeys,
  maskedPrefix,
  normalizeApiKeys
} from "./apiKeysHelpers";

const t = (key, options) => i18n.t(`apiKeys.${key}`, options);

const useStyles = makeStyles(theme => ({
  root: { flex: 1 },
  content: {
    overflowY: "auto",
    padding: theme.spacing(2),
    display: "flex",
    flexDirection: "column",
    gap: theme.spacing(2)
  },
  links: {
    display: "flex",
    flexWrap: "wrap",
    gap: theme.spacing(1)
  },
  tableWrapper: { overflowX: "auto" },
  prefix: {
    fontFamily: "monospace",
    whiteSpace: "nowrap"
  },
  roleSuperadmin: {
    backgroundColor: theme.palette.error.main,
    color: theme.palette.error.contrastText
  },
  statusActive: {
    borderColor: theme.palette.success.main,
    color: theme.palette.success.main
  },
  tokenBox: {
    fontFamily: "monospace",
    fontSize: "0.95rem",
    wordBreak: "break-all",
    padding: theme.spacing(1.5, 2),
    margin: theme.spacing(2, 0),
    borderRadius: theme.shape.borderRadius,
    border: `1px solid ${theme.palette.divider}`,
    backgroundColor: theme.palette.background.default,
    color: theme.palette.text.primary,
    userSelect: "all"
  },
  field: { marginTop: theme.spacing(2) },
  empty: { padding: theme.spacing(4), textAlign: "center" }
}));

const formatDate = value =>
  value
    ? new Intl.DateTimeFormat(i18n.language || undefined, {
        dateStyle: "short",
        timeStyle: "short"
      }).format(new Date(value))
    : null;

const emptyForm = { name: "", role: "user", expiresAt: "" };

function RoleBadge({ role, classes }) {
  return (
    <Chip
      size="small"
      label={t(`roles.${role}`)}
      color={role === "admin" ? "primary" : "default"}
      variant={role === "user" ? "outlined" : "default"}
      className={role === "superadmin" ? classes.roleSuperadmin : undefined}
      data-role={role}
    />
  );
}

function StatusBadge({ status, classes }) {
  return (
    <Chip
      size="small"
      variant="outlined"
      label={t(`status.${status}`)}
      color={status === "revoked" ? "secondary" : "default"}
      className={status === "active" ? classes.statusActive : undefined}
    />
  );
}

export function TokenDialog({ token, onClose }) {
  const classes = useStyles();
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    setCopied(false);
  }, [token]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(token);
      setCopied(true);
      toast.success(t("token.copied"));
    } catch {
      toast.error(t("token.copyError"));
    }
  };
  return (
    <Dialog
      open={Boolean(token)}
      onClose={(_, reason) => {
        if (reason !== "backdropClick") onClose();
      }}
      maxWidth="sm"
      fullWidth
      aria-labelledby="api-key-token-title"
    >
      <DialogTitle id="api-key-token-title">{t("token.title")}</DialogTitle>
      <DialogContent>
        <Alert severity="warning">{t("token.warning")}</Alert>
        <div className={classes.tokenBox} data-testid="api-key-token">
          {token}
        </div>
        <Typography variant="body2" color="textSecondary">
          {t("token.usage")}
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button
          variant="outlined"
          color="primary"
          onClick={copy}
          startIcon={copied ? <CheckIcon /> : <FileCopyOutlinedIcon />}
        >
          {copied ? t("token.copiedButton") : t("token.copy")}
        </Button>
        <Button variant="contained" color="primary" onClick={onClose}>
          {t("token.close")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export function CreateApiKeyDialog({ open, user, onClose, onCreated }) {
  const classes = useStyles();
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const roles = availableRoles(user);
  useEffect(() => {
    if (open) setForm(emptyForm);
  }, [open]);
  const change = field => event =>
    setForm(current => ({ ...current, [field]: event.target.value }));
  const submit = async event => {
    event.preventDefault();
    if (!form.name.trim() || saving) return;
    setSaving(true);
    try {
      const { data } = await api.post("/api-keys", buildCreatePayload(form));
      onCreated(data);
    } catch (error) {
      toastError(error);
    } finally {
      setSaving(false);
    }
  };
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby="api-key-create-title"
    >
      <form onSubmit={submit} noValidate>
        <DialogTitle id="api-key-create-title">{t("create.title")}</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="textSecondary">
            {t("create.description")}
          </Typography>
          <TextField
            className={classes.field}
            id="api-key-name"
            label={t("create.name")}
            placeholder={t("create.namePlaceholder")}
            value={form.name}
            onChange={change("name")}
            variant="outlined"
            fullWidth
            required
            autoFocus
            inputProps={{ maxLength: 100 }}
          />
          <TextField
            className={classes.field}
            select
            id="api-key-role"
            label={t("create.role")}
            value={form.role}
            onChange={change("role")}
            variant="outlined"
            fullWidth
            SelectProps={{ native: true }}
            helperText={t(`roleHelp.${form.role}`)}
          >
            {roles.map(role => (
              <option key={role} value={role}>
                {t(`roles.${role}`)}
              </option>
            ))}
          </TextField>
          <TextField
            className={classes.field}
            type="date"
            id="api-key-expires"
            label={t("create.expiresAt")}
            value={form.expiresAt}
            onChange={change("expiresAt")}
            variant="outlined"
            fullWidth
            InputLabelProps={{ shrink: true }}
            helperText={t("create.expiresAtHelp")}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>{t("create.cancel")}</Button>
          <Button
            type="submit"
            variant="contained"
            color="primary"
            disabled={!form.name.trim() || saving}
          >
            {saving ? <CircularProgress size={20} /> : t("create.submit")}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

const ApiKeys = () => {
  const classes = useStyles();
  const { user } = useContext(AuthContext);
  const [apiKeys, setApiKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [token, setToken] = useState("");
  const [revoking, setRevoking] = useState(null);
  const allowed = canManageApiKeys(user);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/api-keys");
      setApiKeys(normalizeApiKeys(data));
    } catch (error) {
      toastError(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (allowed) load();
  }, [allowed, load]);

  if (!allowed)
    return (
      <MainContainer>
        <Alert severity="warning">{t("forbidden")}</Alert>
      </MainContainer>
    );

  const created = data => {
    setCreating(false);
    setToken(data?.token || "");
    if (data?.apiKey) {
      setApiKeys(current => [
        data.apiKey,
        ...current.filter(item => item.id !== data.apiKey.id)
      ]);
    } else load();
  };

  const revoke = async () => {
    const target = revoking;
    setRevoking(null);
    if (!target) return;
    try {
      await api.delete(`/api-keys/${target.id}`);
      toast.success(t("revoke.success"));
      load();
    } catch (error) {
      toastError(error);
    }
  };

  const mode = user?.company?.whatsappMode === "meta" ? "meta" : "normal";

  return (
    <MainContainer className={classes.root}>
      <ConfirmationModal
        open={Boolean(revoking)}
        title={t("revoke.title")}
        onClose={() => setRevoking(null)}
        onConfirm={revoke}
      >
        {t("revoke.message", { name: revoking?.name || "" })}
      </ConfirmationModal>
      <CreateApiKeyDialog
        open={creating}
        user={user}
        onClose={() => setCreating(false)}
        onCreated={created}
      />
      <TokenDialog token={token} onClose={() => setToken("")} />
      <MainHeader>
        <Title>{t("title")}</Title>
        <MainHeaderButtonsWrapper>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => setCreating(true)}
          >
            {t("new")}
          </Button>
        </MainHeaderButtonsWrapper>
      </MainHeader>
      <Paper className={classes.content} variant="outlined">
        <Typography variant="body2" color="textSecondary">
          {t("description")}
        </Typography>
        <div className={classes.links}>
          <Button
            component="a"
            href={DOCS_API_URL}
            target="_blank"
            rel="noopener noreferrer"
            variant="outlined"
            size="small"
            startIcon={<MenuBookOutlinedIcon />}
          >
            {t("links.api")}
          </Button>
          <Button
            component="a"
            href={DOCS_MCP_URL}
            target="_blank"
            rel="noopener noreferrer"
            variant="outlined"
            size="small"
            startIcon={<SettingsEthernetOutlinedIcon />}
          >
            {t("links.mcp")}
          </Button>
        </div>
        <Alert severity="info" data-mode={mode}>
          {t(`mode.${mode}`)}
        </Alert>
        {loading ? (
          <Box display="flex" justifyContent="center" p={5}>
            <CircularProgress />
          </Box>
        ) : apiKeys.length === 0 ? (
          <div className={classes.empty}>
            <Typography color="textSecondary">{t("empty")}</Typography>
          </div>
        ) : (
          <div className={classes.tableWrapper}>
            <Table size="small" aria-label={t("title")}>
              <TableHead>
                <TableRow>
                  <TableCell>{t("columns.name")}</TableCell>
                  <TableCell>{t("columns.prefix")}</TableCell>
                  <TableCell>{t("columns.role")}</TableCell>
                  <TableCell>{t("columns.expiresAt")}</TableCell>
                  <TableCell>{t("columns.lastUsedAt")}</TableCell>
                  <TableCell>{t("columns.status")}</TableCell>
                  <TableCell align="right">{t("columns.actions")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {apiKeys.map(apiKey => {
                  const status = apiKeyStatus(apiKey);
                  return (
                    <TableRow key={apiKey.id} data-testid="api-key-row">
                      <TableCell>
                        {apiKey.name}
                        {apiKey.companyId === null && (
                          <Typography
                            variant="caption"
                            color="textSecondary"
                            component="div"
                          >
                            {t("global")}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell className={classes.prefix}>
                        {maskedPrefix(apiKey)}
                      </TableCell>
                      <TableCell>
                        <RoleBadge role={apiKey.role} classes={classes} />
                      </TableCell>
                      <TableCell>
                        {formatDate(apiKey.expiresAt) || t("never")}
                      </TableCell>
                      <TableCell>
                        {formatDate(apiKey.lastUsedAt) || t("neverUsed")}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={status} classes={classes} />
                      </TableCell>
                      <TableCell align="right">
                        <Button
                          color="secondary"
                          size="small"
                          disabled={status === "revoked"}
                          onClick={() => setRevoking(apiKey)}
                        >
                          {t("revoke.button")}
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </Paper>
    </MainContainer>
  );
};

export default ApiKeys;
