import React, { useEffect, useState } from "react";

import { Box, Typography } from "@material-ui/core";
import { Alert } from "@material-ui/lab";

import { i18n } from "../../translate/i18n";
import api from "../../services/api";

const CampaignHealth = ({ whatsappId, contactListId }) => {
  const [health, setHealth] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!whatsappId) return undefined;
    let active = true;

    setFailed(false);
    api
      .get("/campaigns/health", {
        params: { whatsappId, contactListId: contactListId || undefined }
      })
      .then(({ data }) => active && setHealth(data))
      .catch(() => active && (setHealth(null), setFailed(true)));

    return () => {
      active = false;
    };
  }, [whatsappId, contactListId]);

  if (failed) {
    return (
      <Alert severity="warning" style={{ marginBottom: 12 }}>
        {i18n.t("campaigns.official.health.error")}
      </Alert>
    );
  }

  if (!health) return null;

  const daily = health.messagingLimit
    ? Math.floor(health.messagingLimit * 0.9)
    : null;
  const remaining =
    daily === null ? null : Math.max(daily - health.usedLast24h, 0);
  const recipients = health.recipients || 0;

  return (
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
          {health.messagingLimit ?? i18n.t("campaigns.official.health.unknown")}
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
      {daily !== null && recipients > daily ? (
        <Alert severity="warning" style={{ marginTop: 8 }}>
          {i18n.t("campaigns.official.health.overLimit", {
            recipients,
            daily,
            rest: recipients - daily
          })}
        </Alert>
      ) : (
        <Typography variant="caption" color="textSecondary">
          {i18n.t("campaigns.official.health.nearLimit")}
        </Typography>
      )}
      {health.qualityRating === "RED" && (
        <Alert severity="error" style={{ marginTop: 8 }}>
          {i18n.t("campaigns.official.health.red")}
        </Alert>
      )}
    </Box>
  );
};

export default CampaignHealth;
