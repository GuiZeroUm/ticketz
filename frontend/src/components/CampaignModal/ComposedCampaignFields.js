import React, { useEffect, useRef, useState } from "react";

import {
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  Grid,
  TextField,
  Typography
} from "@material-ui/core";
import { Alert } from "@material-ui/lab";

import { i18n } from "../../translate/i18n";
import { getBackendURL } from "../../services/config";
import CampaignHealth from "./CampaignHealth";
import { approvalReasonText, MESSAGE_LIMIT } from "./approval";

const VIDEO = /\.(mp4|mov|3gp|webm|avi|mkv)$/i;
const SAMPLE = { nome: "Maria", numero: "5568999990000", email: "maria@…" };

// Mesmo negrito do WhatsApp: *texto*.
export const renderMessage = text =>
  String(text || "")
    .replace(/\{(nome|numero|email)\}/gi, (_, key) => SAMPLE[key.toLowerCase()])
    .split(/(\*[^*\n]+\*)/g)
    .map((part, index) =>
      /^\*[^*\n]+\*$/.test(part) ? (
        <strong key={index}>{part.slice(1, -1)}</strong>
      ) : (
        part
      )
    );

const useMediaPreview = (attachment, mediaPath) => {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    if (!attachment) {
      setUrl(mediaPath ? `${getBackendURL()}/public/${mediaPath}` : null);
      return undefined;
    }
    const objectUrl = URL.createObjectURL(attachment);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [attachment, mediaPath]);

  return url;
};

const ApprovalBanner = ({ campaign }) => {
  if (campaign.status === "EM_APROVACAO")
    return (
      <Alert severity="info" style={{ marginBottom: 12 }}>
        {i18n.t("campaigns.approval.pendingBanner")}
      </Alert>
    );
  if (campaign.status === "REPROVADA")
    return (
      <Alert severity="error" style={{ marginBottom: 12 }}>
        <strong>{i18n.t("campaigns.approval.rejectedBanner")}</strong>{" "}
        {approvalReasonText(campaign.approvalReason)}
      </Alert>
    );
  if (campaign.approvalStatus === "APPROVED")
    return (
      <Alert severity="success" style={{ marginBottom: 12 }}>
        {i18n.t(
          campaign.status === "INATIVA"
            ? "campaigns.approval.lateBanner"
            : "campaigns.approval.approvedBanner"
        )}
      </Alert>
    );
  return (
    <Alert severity="info" style={{ marginBottom: 12 }}>
      {i18n.t("campaigns.approval.intro")}
    </Alert>
  );
};

const ComposedCampaignFields = ({
  campaign,
  values,
  setFieldValue,
  locked,
  attachment
}) => {
  const input = useRef(null);
  const preview = useMediaPreview(attachment, campaign.mediaPath);
  const text = values.message1 || "";
  const mediaName = attachment?.name || campaign.mediaName || "";
  const isVideo = attachment
    ? attachment.type.startsWith("video/")
    : VIDEO.test(campaign.mediaPath || "");

  const insertName = () => {
    const at = input.current?.selectionStart ?? text.length;
    setFieldValue("message1", `${text.slice(0, at)}{nome}${text.slice(at)}`);
  };

  return (
    <Grid xs={12} item>
      <ApprovalBanner campaign={campaign} />
      <CampaignHealth
        whatsappId={values.whatsappId}
        contactListId={values.contactListId}
      />
      <Grid container spacing={2}>
        <Grid item xs={12} md={7}>
          <TextField
            id="campaign-composed-message"
            label={i18n.t("campaigns.approval.message")}
            value={text}
            onChange={event => setFieldValue("message1", event.target.value)}
            inputRef={input}
            multiline
            minRows={10}
            maxRows={18}
            variant="outlined"
            fullWidth
            disabled={locked}
            error={text.length > MESSAGE_LIMIT}
            helperText={`${text.length}/${MESSAGE_LIMIT} · ${i18n.t(
              "campaigns.approval.messageHint"
            )}`}
          />
          {!locked && (
            <Button size="small" onClick={insertName}>
              {i18n.t("campaigns.approval.insertName")}
            </Button>
          )}
          <Box>
            <FormControlLabel
              control={
                <Checkbox
                  color="primary"
                  checked={values.optOutButton !== false}
                  onChange={event =>
                    setFieldValue("optOutButton", event.target.checked)
                  }
                  disabled={locked}
                />
              }
              label={i18n.t("campaigns.approval.optOut")}
            />
            <Typography variant="caption" color="textSecondary" component="div">
              {i18n.t("campaigns.approval.optOutHint")}
            </Typography>
          </Box>
        </Grid>
        <Grid item xs={12} md={5}>
          <Typography variant="caption" color="textSecondary">
            {i18n.t("campaigns.official.preview")}
          </Typography>
          <Box
            p={1.5}
            border={1}
            borderColor="divider"
            borderRadius={8}
            data-testid="campaign-composed-preview"
          >
            {preview &&
              (isVideo ? (
                <video
                  src={preview}
                  controls
                  style={{ width: "100%", borderRadius: 6 }}
                />
              ) : (
                <img
                  src={preview}
                  alt={mediaName}
                  style={{ width: "100%", borderRadius: 6 }}
                />
              ))}
            <Typography
              variant="body2"
              component="div"
              style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}
            >
              {renderMessage(text)}
            </Typography>
            {values.optOutButton !== false && (
              <Typography
                variant="caption"
                component="div"
                align="center"
                style={{ marginTop: 8 }}
              >
                ▸ {i18n.t("campaigns.approval.optOutButton")}
              </Typography>
            )}
          </Box>
          <Typography variant="caption" color="textSecondary">
            {i18n.t("campaigns.approval.mediaHint")}
          </Typography>
        </Grid>
      </Grid>
    </Grid>
  );
};

export default ComposedCampaignFields;
