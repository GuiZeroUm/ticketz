import React, { useEffect, useMemo, useState } from "react";

import {
  Box,
  CircularProgress,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography
} from "@material-ui/core";
import { Alert } from "@material-ui/lab";

import { i18n } from "../../translate/i18n";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { renderTemplateBody } from "../TemplateMessageModal/renderTemplateBody";

const MEDIA_HEADERS = ["IMAGE", "VIDEO", "DOCUMENT"];
const SOURCES = ["name", "number", "email", "fixed"];

// Dados de exemplo da pre-visualizacao: nunca sao enviados, so ilustram a
// substituicao das variaveis.
const SAMPLE = {
  name: "Maria",
  number: "5568999990000",
  email: "maria@exemplo.com"
};

export const templateKey = (name, language) => `${name}|${language}`;

export const defaultParams = count =>
  Array.from({ length: count }, (_, index) =>
    index === 0 ? { source: "name" } : { source: "fixed", value: "" }
  );

export const previewParams = params =>
  (params || []).map(param =>
    param.source === "fixed" ? param.value || "" : SAMPLE[param.source] || ""
  );

const resetLabel = reason =>
  reason
    ? i18n.t(`campaigns.official.unsupportedReason.${reason}`)
    : i18n.t("campaigns.official.unsupported");

const OfficialCampaignFields = ({
  whatsapp,
  values,
  setFieldValue,
  disabled,
  onTemplateChange
}) => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [health, setHealth] = useState(null);
  const [healthFailed, setHealthFailed] = useState(false);

  const whatsappId = whatsapp?.id;

  useEffect(() => {
    if (!whatsappId) return undefined;
    let active = true;

    setLoading(true);
    api
      .get("/campaigns/templates", { params: { whatsappId } })
      .then(({ data }) => active && setTemplates(data))
      .catch(err => active && toastError(err))
      .finally(() => active && setLoading(false));

    setHealthFailed(false);
    api
      .get("/campaigns/health", { params: { whatsappId } })
      .then(({ data }) => active && setHealth(data))
      .catch(() => active && (setHealth(null), setHealthFailed(true)));

    return () => {
      active = false;
    };
  }, [whatsappId]);

  const selected = useMemo(
    () =>
      templates.find(
        item =>
          item.name === values.templateName &&
          item.language === values.templateLanguage
      ),
    [templates, values.templateName, values.templateLanguage]
  );

  useEffect(() => {
    if (onTemplateChange) onTemplateChange(selected || null);
  }, [selected, onTemplateChange]);

  const handleTemplate = event => {
    const [name, language] = String(event.target.value).split("|");
    const template = templates.find(
      item => item.name === name && item.language === language
    );
    if (!template) return;

    setFieldValue("templateName", template.name);
    setFieldValue("templateLanguage", template.language);
    setFieldValue("templateParams", defaultParams(template.variables));
    setFieldValue("confirmation", false);
  };

  const params = values.templateParams || [];

  const updateParam = (index, patch) => {
    setFieldValue(
      "templateParams",
      params.map((param, i) => (i === index ? { ...param, ...patch } : param))
    );
  };

  const remaining =
    health && health.messagingLimit
      ? Math.max(
          Math.floor(health.messagingLimit * 0.9) - health.usedLast24h,
          0
        )
      : null;

  const orphan =
    values.templateName && !selected && !loading
      ? templateKey(values.templateName, values.templateLanguage)
      : null;

  return (
    <Grid xs={12} item>
      <Alert severity="info" style={{ marginBottom: 12 }}>
        <strong>{i18n.t("campaigns.official.title")}.</strong>{" "}
        {i18n.t("campaigns.official.intro")}
      </Alert>

      {healthFailed && (
        <Alert severity="warning" style={{ marginBottom: 12 }}>
          {i18n.t("campaigns.official.health.error")}
        </Alert>
      )}

      {health && (
        <Box mb={2} data-testid="campaign-health">
          <Typography variant="subtitle2">
            {i18n.t("campaigns.official.health.title")}
          </Typography>
          <Typography variant="body2">
            {i18n.t("campaigns.official.health.quality")}:{" "}
            <strong>{health.qualityRating}</strong>
            {" · "}
            {i18n.t("campaigns.official.health.limit")}:{" "}
            <strong>
              {health.messagingLimit ??
                i18n.t("campaigns.official.health.unknown")}
            </strong>
            {" · "}
            {i18n.t("campaigns.official.health.used")}:{" "}
            <strong>{health.usedLast24h}</strong>
            {remaining !== null && (
              <>
                {" · "}
                {i18n.t("campaigns.official.health.remaining")}:{" "}
                <strong>{remaining}</strong>
              </>
            )}
          </Typography>
          <Typography variant="caption" color="textSecondary">
            {i18n.t("campaigns.official.health.nearLimit")}
          </Typography>
          {health.qualityRating === "RED" && (
            <Alert severity="error" style={{ marginTop: 8 }}>
              {i18n.t("campaigns.official.health.red")}
            </Alert>
          )}
        </Box>
      )}

      <FormControl variant="outlined" margin="dense" fullWidth>
        <InputLabel id="campaign-template-label">
          {i18n.t("campaigns.official.template")}
        </InputLabel>
        <Select
          labelId="campaign-template-label"
          id="campaign-template"
          label={i18n.t("campaigns.official.template")}
          value={
            selected
              ? templateKey(selected.name, selected.language)
              : orphan || ""
          }
          onChange={handleTemplate}
          disabled={disabled || loading}
        >
          {orphan && (
            <MenuItem value={orphan} disabled>
              {`${values.templateName} (${i18n.t("campaigns.official.unsupported")})`}
            </MenuItem>
          )}
          {templates.map(item => (
            <MenuItem
              key={templateKey(item.name, item.language)}
              value={templateKey(item.name, item.language)}
              disabled={!item.supported}
            >
              {item.supported
                ? `${item.name} (${item.language})`
                : `${item.name} (${item.language}) · ${resetLabel(item.unsupportedReason)}`}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {loading && <CircularProgress size={18} />}
      {!loading && templates.length === 0 && (
        <Alert severity="warning" style={{ marginTop: 8 }}>
          {i18n.t("campaigns.official.noTemplates")}
        </Alert>
      )}

      {selected && (
        <>
          <Box mt={2} p={2} border={1} borderColor="divider" borderRadius={8}>
            <Typography variant="caption" color="textSecondary">
              {i18n.t("campaigns.official.preview")} ·{" "}
              {i18n.t("campaigns.official.category")}: {selected.category}
            </Typography>
            {selected.headerType === "TEXT" && selected.headerText && (
              <Typography variant="subtitle2">{selected.headerText}</Typography>
            )}
            {MEDIA_HEADERS.includes(selected.headerType) && (
              <Typography variant="body2" color="primary">
                [
                {i18n.t(
                  `campaigns.official.headerTypes.${selected.headerType}`
                )}
                ]
              </Typography>
            )}
            <Typography
              variant="body2"
              style={{ whiteSpace: "pre-wrap" }}
              data-testid="campaign-template-preview"
            >
              {renderTemplateBody(selected.body, previewParams(params))}
            </Typography>
            {selected.footer && (
              <Typography variant="caption" color="textSecondary">
                {selected.footer}
              </Typography>
            )}
            {selected.buttons.length > 0 && (
              <Box mt={1}>
                {selected.buttons.map(button => (
                  <Typography
                    key={button.text}
                    variant="caption"
                    component="div"
                  >
                    ▸ {button.text}
                  </Typography>
                ))}
              </Box>
            )}
          </Box>

          {MEDIA_HEADERS.includes(selected.headerType) && (
            <Alert severity="warning" style={{ marginTop: 12 }}>
              {i18n.t("campaigns.official.headerMedia", {
                type: i18n.t(
                  `campaigns.official.headerTypes.${selected.headerType}`
                )
              })}
            </Alert>
          )}

          {selected.variables > 0 && (
            <Box mt={2}>
              <Typography variant="subtitle2">
                {i18n.t("campaigns.official.variables")}
              </Typography>
              {params.map((param, index) => (
                <Grid key={index} container spacing={1} alignItems="center">
                  <Grid item xs={12} md={3}>
                    <Typography variant="body2">
                      {i18n.t("campaigns.official.variable", { n: index + 1 })}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <FormControl variant="outlined" margin="dense" fullWidth>
                      <InputLabel id={`param-source-${index}`}>
                        {i18n.t("campaigns.official.source")}
                      </InputLabel>
                      <Select
                        labelId={`param-source-${index}`}
                        label={i18n.t("campaigns.official.source")}
                        value={param.source}
                        onChange={event =>
                          updateParam(index, {
                            source: event.target.value,
                            value: ""
                          })
                        }
                        disabled={disabled}
                      >
                        {SOURCES.map(source => (
                          <MenuItem key={source} value={source}>
                            {i18n.t(`campaigns.official.sources.${source}`)}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  {param.source === "fixed" && (
                    <Grid item xs={12} md={5}>
                      <TextField
                        label={i18n.t("campaigns.official.fixedValue")}
                        value={param.value || ""}
                        onChange={event =>
                          updateParam(index, { value: event.target.value })
                        }
                        variant="outlined"
                        margin="dense"
                        fullWidth
                        disabled={disabled}
                      />
                    </Grid>
                  )}
                </Grid>
              ))}
            </Box>
          )}
        </>
      )}

      <Typography
        variant="caption"
        color="textSecondary"
        component="div"
        style={{ marginTop: 12 }}
      >
        {i18n.t("campaigns.official.optOutHint")}
      </Typography>
    </Grid>
  );
};

export default OfficialCampaignFields;
