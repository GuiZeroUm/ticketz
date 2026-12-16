import React, { useCallback, useEffect, useState } from "react";

import {
  Box,
  Button,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography
} from "@material-ui/core";
import { Alert } from "@material-ui/lab";

import { i18n } from "../../translate/i18n";
import api from "../../services/api";
import toastError from "../../errors/toastError";

const STATUSES = [
  "PREPARING",
  "SENDING",
  "SENT",
  "DELIVERED",
  "READ",
  "FAILED",
  "UNCERTAIN",
  "SKIPPED"
];

const POLL_MS = 10000;

// Motivo legivel: codigo de sistema (OPTED_OUT...) tem traducao propria; o
// resto e o texto/codigo que a Meta devolveu.
const reasonOf = record => {
  if (!record.failureReason && !record.failureCode) return "";
  const key = `campaigns.report.reasons.${record.failureReason}`;
  const translated = i18n.t(key);
  const text = translated !== key ? translated : record.failureReason || "";
  return record.failureCode ? `${text} (${record.failureCode})` : text;
};

// Relatorio por destinatario de uma campanha oficial: contadores por estado,
// filtro e lista paginada. Atualiza sozinho enquanto a campanha esta rodando.
const CampaignRecipients = ({
  campaignId,
  campaignStatus,
  refreshKey,
  pollMs = POLL_MS
}) => {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [records, setRecords] = useState([]);
  const [counters, setCounters] = useState({});
  const [haltReason, setHaltReason] = useState(null);
  const [hasMore, setHasMore] = useState(false);

  const load = useCallback(
    async (pageNumber, replace) => {
      try {
        const { data } = await api.get(`/campaigns/${campaignId}/shipping`, {
          params: { status: status || undefined, pageNumber }
        });
        setRecords(prev =>
          replace ? data.records : [...prev, ...data.records]
        );
        setCounters(data.counters || {});
        setHaltReason(data.haltReason);
        setHasMore(data.hasMore);
      } catch (err) {
        toastError(err);
      }
    },
    [campaignId, status]
  );

  useEffect(() => {
    setPage(1);
    load(1, true);
  }, [load, refreshKey]);

  useEffect(() => {
    if (campaignStatus !== "EM_ANDAMENTO") return undefined;
    const timer = setInterval(() => load(1, true), pollMs);
    return () => clearInterval(timer);
  }, [campaignStatus, load, pollMs]);

  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    load(next, false);
  };

  return (
    <Box mt={3} data-testid="campaign-recipients">
      <Typography variant="h6" component="h3">
        {i18n.t("campaigns.report.title")}
      </Typography>

      {haltReason && (
        <Alert severity="error" style={{ margin: "12px 0" }}>
          {i18n.t("campaigns.report.halted", {
            reason: i18n.t(`campaigns.report.haltReasons.${haltReason}`)
          })}
        </Alert>
      )}

      <Box my={1}>
        <Chip
          label={i18n.t("campaigns.report.all")}
          color={status === "" ? "primary" : "default"}
          onClick={() => setStatus("")}
          style={{ marginRight: 6 }}
        />
        {STATUSES.filter(item => counters[item]).map(item => (
          <Chip
            key={item}
            label={`${i18n.t(`campaigns.report.statuses.${item}`)}: ${counters[item]}`}
            color={status === item ? "primary" : "default"}
            onClick={() => setStatus(item)}
            style={{ marginRight: 6, marginBottom: 6 }}
          />
        ))}
      </Box>

      {records.length === 0 ? (
        <Typography variant="body2" color="textSecondary">
          {i18n.t("campaigns.report.empty")}
        </Typography>
      ) : (
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{i18n.t("campaigns.report.number")}</TableCell>
              <TableCell>{i18n.t("campaigns.report.status")}</TableCell>
              <TableCell>{i18n.t("campaigns.report.reason")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {records.map(record => (
              <TableRow key={record.id}>
                <TableCell>{record.number}</TableCell>
                <TableCell>
                  {record.status
                    ? i18n.t(`campaigns.report.statuses.${record.status}`)
                    : "-"}
                </TableCell>
                <TableCell>{reasonOf(record)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {hasMore && (
        <Button onClick={loadMore} style={{ marginTop: 8 }}>
          +
        </Button>
      )}
    </Box>
  );
};

export default CampaignRecipients;
