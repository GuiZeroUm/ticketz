import React, { useEffect, useState, useContext } from "react";
import QRCode from "qrcode.react";
import { Tooltip } from "@material-ui/core";
import { Hash, Puzzle, RotateCw } from "lucide-react";

import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import api from "../../services/api";
import { SocketContext } from "../../context/Socket/SocketContext";
import ReDialog from "../TransferTicketModalCustom/ReDialog";

// Segundos de validade mostrados a cada QR novo. O Baileys troca o QR por
// volta de 20 s; o tempo e' contado aqui no navegador, a partir de quando o
// QR chega.
const QR_TTL_SECONDS = 20;
const QR_SIZE = 184;

const QrcodeModal = ({
  open,
  onClose,
  whatsAppId,
  onOpenPasskeyModal,
  connectorReady = false
}) => {
  const [requestingCapture, setRequestingCapture] = useState(false);
  const [requestingNew, setRequestingNew] = useState(false);
  const [qrCode, setQrCode] = useState("");
  const [channelName, setChannelName] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(QR_TTL_SECONDS);

  const socketManager = useContext(SocketContext);

  useEffect(() => {
    const fetchSession = async () => {
      if (!whatsAppId) return;

      try {
        const { data } = await api.get(`/whatsapp/${whatsAppId}`);
        setQrCode(data.qrcode);
        setChannelName(data.name || "");
      } catch (err) {
        toastError(err);
      }
    };
    fetchSession();
  }, [whatsAppId]);

  useEffect(() => {
    if (!whatsAppId) return;
    const companyId = localStorage.getItem("companyId");
    const socket = socketManager.GetSocket(companyId);

    const onCompanyWhatsappSession = data => {
      if (data.action === "update" && data.session.id === whatsAppId) {
        setQrCode(data.session.qrcode);

        if (data.session.status === "passkey_required" && onOpenPasskeyModal) {
          onOpenPasskeyModal();
        }
      }

      if (data.action === "update" && data.session.qrcode === "") {
        onClose();
      }
    };

    socket.on(`company-${companyId}-whatsappSession`, onCompanyWhatsappSession);

    return () => {
      socket.disconnect();
    };
  }, [whatsAppId, onClose, socketManager]);

  // Contagem de validade: reinicia a cada QR novo.
  useEffect(() => {
    if (!qrCode) return undefined;
    setSecondsLeft(QR_TTL_SECONDS);
    const timer = setInterval(() => {
      setSecondsLeft(current => (current > 0 ? current - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [qrCode]);

  const requestNewQrCode = async () => {
    if (!whatsAppId || requestingNew) return;
    setRequestingNew(true);
    try {
      await api.put(`/whatsappsession/${whatsAppId}`);
    } catch (err) {
      toastError(err);
    } finally {
      setRequestingNew(false);
    }
  };

  const expired = !!qrCode && secondsLeft === 0;

  return (
    <ReDialog
      open={!!open}
      onClose={onClose}
      wide
      title={
        channelName
          ? i18n.t("reF2C.qr.title", { name: channelName })
          : i18n.t("reF2C.qr.titleNoName")
      }
      lead={i18n.t("reF2C.qr.lead")}
      bodyStyle={{
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 32,
        alignItems: "center",
        paddingTop: 24,
        paddingBottom: 28
      }}
      footer={
        <>
          <Tooltip title={i18n.t("reF2C.qr.byCodeDisabled")} arrow>
            <span style={{ marginRight: "auto", display: "inline-flex" }}>
              <button
                type="button"
                className="r-btn ghost"
                aria-disabled="true"
                disabled
              >
                <Hash size={16} strokeWidth={1.75} />
                {i18n.t("reF2C.qr.byCode")}
              </button>
            </span>
          </Tooltip>
          <button type="button" className="r-btn" onClick={() => onClose()}>
            {i18n.t("reF2C.common.close")}
          </button>
        </>
      }
    >
      <ol className="r-col" style={{ flex: "1 1 280px", gap: 20 }}>
        {[1, 2, 3].map(step => (
          <li className="r-step" key={step}>
            <i>{step}</i>
            <span>
              <b style={{ display: "block", fontWeight: 500 }}>
                {i18n.t(`reF2C.qr.s${step}`)}
              </b>
              <span className="r-sub">{i18n.t(`reF2C.qr.s${step}sub`)}</span>
            </span>
          </li>
        ))}
      </ol>
      <div
        className="r-col"
        style={{
          flex: "0 0 auto",
          alignItems: "center",
          gap: 12,
          margin: "0 auto"
        }}
      >
        <div className="r-qr" style={{ position: "relative" }}>
          {qrCode ? (
            <div
              role="img"
              aria-label={i18n.t("reF2C.qr.alt")}
              className="re-qr-img"
              style={{ opacity: expired ? 0.12 : 1 }}
            >
              <QRCode value={qrCode} size={QR_SIZE} fgColor="#161D27" />
            </div>
          ) : (
            <div className="re-qr-wait">{i18n.t("reF2C.qr.waiting")}</div>
          )}
          {expired && (
            <button
              type="button"
              className="r-btn pri"
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                transform: "translate(-50%, -50%)"
              }}
              disabled={requestingNew}
              onClick={requestNewQrCode}
            >
              <RotateCw size={16} strokeWidth={1.75} />
              {i18n.t("reF2C.qr.genNew")}
            </button>
          )}
        </div>
        <div style={{ width: 208 }}>
          <div
            className="r-f r-sub"
            style={{ justifyContent: "space-between", fontSize: 12.5 }}
          >
            <span>
              {!qrCode
                ? ""
                : expired
                  ? i18n.t("reF2C.qr.expired")
                  : i18n.t("reF2C.qr.expiresIn", { seconds: secondsLeft })}
            </span>
            <button
              type="button"
              className="r-link"
              style={{
                border: 0,
                background: "none",
                padding: 0,
                fontSize: 12.5
              }}
              disabled={requestingNew}
              onClick={requestNewQrCode}
            >
              {i18n.t("reF2C.qr.genOther")}
            </button>
          </div>
          <div className="r-meter" style={{ marginTop: 6 }}>
            <i
              className="re-meter-run"
              style={{
                width: `${qrCode ? (secondsLeft / QR_TTL_SECONDS) * 100 : 0}%`
              }}
            />
          </div>
        </div>
        {connectorReady && (
          <button
            type="button"
            className="r-btn sm"
            disabled={requestingCapture}
            onClick={async () => {
              if (!whatsAppId) return;
              setRequestingCapture(true);
              try {
                await api.post(`/whatsappsession/${whatsAppId}/capture-token`);
              } catch (err) {
                toastError(err);
              } finally {
                setRequestingCapture(false);
              }
            }}
          >
            <Puzzle size={16} strokeWidth={1.75} />
            {i18n.t("qrCode.startCapture")}
          </button>
        )}
        {!connectorReady && onOpenPasskeyModal && (
          <button
            type="button"
            className="r-btn sm"
            onClick={onOpenPasskeyModal}
          >
            <Puzzle size={16} strokeWidth={1.75} />
            {i18n.t("qrCode.installExtension")}
          </button>
        )}
      </div>
    </ReDialog>
  );
};

export default React.memo(QrcodeModal);
