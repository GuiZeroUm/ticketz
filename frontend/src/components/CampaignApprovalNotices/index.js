import React, { useContext, useEffect } from "react";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import moment from "moment";

import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import { AuthContext } from "../../context/Auth/AuthContext";
import { SocketContext } from "../../context/Socket/SocketContext";
import { showLocalNotification } from "../../services/pushNotifications";
import { approvalReasonText } from "../CampaignModal/approval";

const MAX_SEEN = 100;
const noticeKey = notice =>
  `${notice.id}:${new Date(notice.resolvedAt).getTime()}`;
const storageKey = userId => `campaignApprovalSeen:${userId}`;

export const readSeen = userId => {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey(userId)));
    return Array.isArray(value) ? value : [];
  } catch (err) {
    return [];
  }
};

const markSeen = (userId, notice) => {
  const seen = readSeen(userId).filter(key => key !== noticeKey(notice));
  localStorage.setItem(
    storageKey(userId),
    JSON.stringify([...seen, noticeKey(notice)].slice(-MAX_SEEN))
  );
};

// O React ja escapa o texto; escapar tambem no i18n mostrava "24&#x2F;12".
const RAW = { interpolation: { escapeValue: false } };

export const noticeText = notice => {
  if (notice.outcome === "REJECTED")
    return i18n.t("campaigns.approval.notice.rejected", {
      reason: approvalReasonText(notice.reason),
      ...RAW
    });
  if (notice.outcome === "APPROVED_LATE")
    return i18n.t("campaigns.approval.notice.late");
  return i18n.t("campaigns.approval.notice.approved", {
    when: moment(notice.scheduledAt).format("DD/MM/YYYY HH:mm"),
    ...RAW
  });
};

const TOAST_TYPES = {
  APPROVED: "success",
  APPROVED_LATE: "warning",
  REJECTED: "error"
};

// Avisa, em qualquer tela, que a Meta decidiu sobre uma campanha. O aviso fica
// ate ser fechado; quem estava fora do sistema recebe ao entrar.
const CampaignApprovalNotices = () => {
  const { user } = useContext(AuthContext);
  const socketManager = useContext(SocketContext);
  const history = useHistory();
  const { id: userId, companyId, profile } = user;

  useEffect(() => {
    if (!userId || !companyId) return undefined;
    let active = true;

    const show = (notice, live) => {
      if (readSeen(userId).includes(noticeKey(notice))) return;
      const text = noticeText(notice);

      toast[TOAST_TYPES[notice.outcome] || "info"](
        <div>
          <strong>{notice.name}</strong>
          <div>{text}</div>
        </div>,
        {
          toastId: `campaign-approval-${noticeKey(notice)}`,
          autoClose: false,
          closeOnClick: true,
          onClick: () => history.push("/campaigns"),
          onClose: () => markSeen(userId, notice)
        }
      );

      if (live) {
        showLocalNotification(notice.name, {
          body: text,
          tag: `campaign-approval-${notice.id}`,
          url: "/campaigns"
        });
      }
    };

    api
      .get("/campaigns/approval-notices")
      .then(({ data }) => {
        if (active && Array.isArray(data))
          data.forEach(notice => show(notice, false));
      })
      .catch(() => {});

    const socket = socketManager.GetSocket(companyId);
    const onCampaign = data => {
      if (data?.action !== "approval" || !data.notice) return;
      if (profile !== "admin" && data.notice.requestedBy !== userId) return;
      show(data.notice, true);
    };
    socket.on(`company-${companyId}-campaign`, onCampaign);

    return () => {
      active = false;
      socket.disconnect();
    };
  }, [userId, companyId, profile, socketManager, history]);

  return null;
};

export default CampaignApprovalNotices;
