// Configurações > Canais > WhatsApp (rebrand #314, tela 22 ReConexoes).
// Visual do design (lista .r-list.div, alerta .r-note.warn, chaves .r-set);
// a lógica (sessões, QR, passkey, Meta, socket via WhatsAppsContext) é a
// mesma da tabela antiga. O que não cabe no design ficou no menu "⋯".
import React, { useState, useCallback, useContext, useEffect } from "react";
import { toast } from "react-toastify";
import Tooltip from "@material-ui/core/Tooltip";
import Menu from "@material-ui/core/Menu";
import MenuItem from "@material-ui/core/MenuItem";
import Dialog from "@material-ui/core/Dialog";
import DialogTitle from "@material-ui/core/DialogTitle";
import DialogContent from "@material-ui/core/DialogContent";
import DialogActions from "@material-ui/core/DialogActions";
import {
  Smartphone,
  Plus,
  RotateCw,
  Ellipsis,
  Pencil,
  Star,
  ArrowRightLeft,
  Unplug,
  QrCode,
  WandSparkles,
  KeyRound,
  Lock,
  Trash2,
  Building2,
  Phone
} from "lucide-react";

import { AuthContext } from "../../context/Auth/AuthContext";
import StardewEmblem from "../../components/StardewEmblem";
import { WhatsAppsContext } from "../../context/WhatsApp/WhatsAppsContext";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import WhatsAppModal from "../../components/WhatsAppModal";
import ConfirmationModal from "../../components/ConfirmationModal";
import QrcodeModal from "../../components/QrcodeModal";
import PasskeyModal from "../../components/PasskeyModal";
import PrivacyModal from "../../components/PrivacyModal";
import WavoipModal from "../../components/WavoipModal";
import { wavoipAvailable } from "../../helpers/wavoipCallManager";
import MetaOnboardingStatus from "../../components/MetaOnboardingStatus";
import { formatWhatsappDigits } from "../../helpers/formatWhatsappDisplay";
import {
  STATUS,
  visualDoStatus,
  dicaDoStatus,
  caiu,
  conectado,
  oficial,
  podeDesconectar,
  podeReiniciar,
  tempoRelativo,
  mesmoDia,
  horaCurta,
  dataCurta
} from "./conexoesDados";
import "./conexoes.css";

const t = (chave, opcoes) => i18n.t(`rebrand.conexoes.${chave}`, opcoes);

// O atalho Wavoip estava desligado no código da tela antiga (`false && ...`);
// continua desligado, no mesmo lugar (menu "⋯"), até alguém ligar aqui.
const WAVOIP_NA_TELA = false;

// Elemento desabilitado com o motivo no tooltip (padrão officialApiRestriction:
// visível, nunca escondido).
const ComMotivo = ({ motivo, children, className }) =>
  motivo ? (
    <Tooltip title={motivo} arrow>
      <span className={className || "re-conexoes-tip"}>{children}</span>
    </Tooltip>
  ) : (
    children
  );

const Connections = () => {
  const { user } = useContext(AuthContext);
  const { whatsApps, loading, loadError, reload } =
    useContext(WhatsAppsContext);
  const idioma = i18n.language;

  const [whatsAppModalOpen, setWhatsAppModalOpen] = useState(false);
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [selectedWhatsApp, setSelectedWhatsApp] = useState(null);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const confirmationModalInitialState = {
    action: "",
    title: "",
    message: "",
    whatsAppId: "",
    open: false
  };
  const [confirmModalInfo, setConfirmModalInfo] = useState(
    confirmationModalInitialState
  );
  const [wavoipModalOpen, setWavoipModalOpen] = useState(false);
  const [passkeyModalOpen, setPasskeyModalOpen] = useState(false);
  const [passkeyInitialToken, setPasskeyInitialToken] = useState("");
  const [connectorReady, setConnectorReady] = useState(false);
  const [metaWhatsApp, setMetaWhatsApp] = useState(null);
  const [menu, setMenu] = useState(null); // { anchor, whatsApp }
  const [reiniciando, setReiniciando] = useState({});
  const [limitePlano, setLimitePlano] = useState(null);
  const [metaConfig, setMetaConfig] = useState({
    appId: null,
    configId: null,
    signupAvailable: false,
    loading: true
  });
  const [metaConfigRefresh, setMetaConfigRefresh] = useState(0);
  const refreshMetaConfig = useCallback(
    () => setMetaConfigRefresh(value => value + 1),
    []
  );

  useEffect(() => {
    setMetaConfig({
      appId: null,
      configId: null,
      signupAvailable: false,
      loading: true
    });
    if (user?.company?.whatsappMode !== "meta") return undefined;
    let active = true;
    const controller = new AbortController();
    api
      .get("/whatsapp/meta/config", {
        signal: controller.signal,
        timeout: 15000
      })
      .then(({ data }) => {
        if (active) setMetaConfig({ ...data, loading: false, failed: false });
      })
      .catch(() => {
        if (active)
          setMetaConfig({
            appId: null,
            configId: null,
            signupAvailable: false,
            loading: false,
            failed: true
          });
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [user?.companyId, user?.company?.whatsappMode, metaConfigRefresh]);

  // "Seu plano permite até N números": empresa -> plano (endpoints que já
  // existem). Sem plano/limite, a frase não aparece (nada de número fictício).
  useEffect(() => {
    if (!user?.companyId) return undefined;
    let active = true;
    api
      .get(`/companies/${user.companyId}`)
      .then(({ data }) =>
        data?.planId ? api.get(`/plans/${data.planId}`) : null
      )
      .then(res => {
        const n = Number(res?.data?.connections);
        if (active) setLimitePlano(n > 0 ? n : null);
      })
      .catch(() => {
        if (active) setLimitePlano(null);
      });
    return () => {
      active = false;
    };
  }, [user?.companyId]);

  const handleStartWhatsAppSession = async whatsAppId => {
    try {
      await api.post(`/whatsappsession/${whatsAppId}`);
    } catch (err) {
      toastError(err);
    }
  };

  const handleRequestNewQrCode = async whatsAppId => {
    try {
      await api.put(`/whatsappsession/${whatsAppId}`);
    } catch (err) {
      toastError(err);
    }
  };

  const handleOpenWhatsAppModal = () => {
    setSelectedWhatsApp(null);
    setWhatsAppModalOpen(true);
  };

  const handleCloseWhatsAppModal = useCallback(() => {
    setWhatsAppModalOpen(false);
    setSelectedWhatsApp(null);
  }, [setSelectedWhatsApp, setWhatsAppModalOpen]);

  const handleOpenQrModal = whatsApp => {
    setSelectedWhatsApp(whatsApp);
    setQrModalOpen(true);
  };

  const handleCloseQrModal = useCallback(() => {
    setSelectedWhatsApp(null);
    setQrModalOpen(false);
  }, [setQrModalOpen, setSelectedWhatsApp]);

  const handleOpenPasskeyModal = whatsApp => {
    setSelectedWhatsApp(whatsApp);
    setPasskeyModalOpen(true);
  };

  const handleResetPasskeySession = async whatsAppId => {
    try {
      await api.post(`/whatsappsession/${whatsAppId}/reset`);
    } catch (err) {
      toastError(err);
    }
  };

  const handleClosePasskeyModal = useCallback(() => {
    setSelectedWhatsApp(null);
    setPasskeyInitialToken("");
    setPasskeyModalOpen(false);
  }, [setPasskeyModalOpen, setSelectedWhatsApp, setPasskeyInitialToken]);

  const handleOpenInstallInstructionsFromQr = useCallback(() => {
    setQrModalOpen(false);
    setPasskeyInitialToken("");
    setPasskeyModalOpen(true);
  }, [setQrModalOpen, setPasskeyInitialToken, setPasskeyModalOpen]);

  const handleEditWhatsApp = whatsApp => {
    setSelectedWhatsApp(whatsApp);
    setWhatsAppModalOpen(true);
  };

  const handleOpenPrivacyWhatsApp = whatsApp => {
    setSelectedWhatsApp(whatsApp);
    setPrivacyModalOpen(true);
  };

  const handleClosePrivacyWhatsAppModal = useCallback(() => {
    setSelectedWhatsApp(null);
    setPrivacyModalOpen(false);
  }, [setPrivacyModalOpen, setSelectedWhatsApp]);

  const handleOpenConfirmationModal = (action, whatsAppId) => {
    if (action === "disconnect") {
      setConfirmModalInfo({
        action: action,
        title: i18n.t("connections.confirmationModal.disconnectTitle"),
        message: i18n.t("connections.confirmationModal.disconnectMessage"),
        whatsAppId: whatsAppId
      });
    }

    if (action === "delete") {
      setConfirmModalInfo({
        action: action,
        title: i18n.t("connections.confirmationModal.deleteTitle"),
        message: i18n.t("connections.confirmationModal.deleteMessage"),
        whatsAppId: whatsAppId
      });
    }
    setConfirmModalOpen(true);
  };

  const handleSubmitConfirmationModal = async checked => {
    if (confirmModalInfo.action === "disconnect") {
      try {
        await api.delete(`/whatsappsession/${confirmModalInfo.whatsAppId}`);
      } catch (err) {
        toastError(err);
      }
    }

    if (confirmModalInfo.action === "delete") {
      try {
        await api.delete(`/whatsapp/${confirmModalInfo.whatsAppId}`, {
          params: { closeTickets: checked }
        });
        toast.success(i18n.t("connections.toasts.deleted"));
      } catch (err) {
        toastError(err);
      }
    }

    setConfirmModalInfo(confirmationModalInitialState);
  };

  const handleOpenWavoipModal = whatsApp => {
    setSelectedWhatsApp(whatsApp);
    setWavoipModalOpen(true);
  };

  const handleCloseWavoipModal = useCallback(() => {
    setWavoipModalOpen(false);
    setSelectedWhatsApp(null);
  }, [setWavoipModalOpen, setSelectedWhatsApp]);

  // "Reiniciar" do design = "Refazer conexão" de hoje (/whatsappsession/refresh).
  const refreshWhatsApp = async whatsApp => {
    setReiniciando(r => ({ ...r, [whatsApp.id]: true }));
    try {
      await api.get(`/whatsappsession/refresh/${whatsApp.id}`);
    } catch (err) {
      toastError(err);
    } finally {
      setReiniciando(r => ({ ...r, [whatsApp.id]: false }));
    }
  };

  // "Reconectar": no não oficial é o "Tentar novamente" de hoje (retoma a
  // sessão; se precisar de QR, o status vira qrcode e aparece "Conectar com
  // QR"). No oficial abre a conta da Meta (Embedded Signup), pois não há QR.
  const reconectar = whatsApp => {
    if (oficial(whatsApp)) {
      setMetaWhatsApp(whatsApp);
      return;
    }
    handleStartWhatsAppSession(whatsApp.id);
  };

  const abrirMenu = (e, whatsApp) =>
    setMenu({ anchor: e.currentTarget, whatsApp });
  const fecharMenu = () => setMenu(null);
  const doMenu = fn => () => {
    const w = menu?.whatsApp;
    fecharMenu();
    if (w) fn(w);
  };

  const lista = whatsApps || [];
  const total = lista.length;
  const conectados = lista.filter(conectado).length;
  const caidos = lista.filter(caiu);
  const agora = new Date();

  const desde = w => {
    if (!w.updatedAt) return "";
    const quando = tempoRelativo(w.updatedAt, idioma, agora);
    if (conectado(w)) return t("desde.conectado", { quando });
    if (w.status === STATUS.DESCONECTADO || w.status === STATUS.TIMEOUT) {
      const d = new Date(w.updatedAt);
      return mesmoDia(d, agora)
        ? t("desde.caiuHora", { hora: horaCurta(d, idioma) })
        : t("desde.caiuData", { data: dataCurta(d, idioma) });
    }
    return t("desde.atualizado", { quando });
  };

  const dicaStatus = w => {
    const k = dicaDoStatus(w.status);
    if (!k) return "";
    const titulo = i18n.t(`connections.toolTips.${k}.title`);
    const conteudo =
      k === "connected" ? "" : i18n.t(`connections.toolTips.${k}.content`);
    return conteudo ? `${titulo}. ${conteudo}` : titulo;
  };

  const semMetrica = (
    <Tooltip title={t("indisponivel.mensagensHoje")} arrow>
      <b className="num re-conexoes-off" tabIndex={0}>
        —
      </b>
    </Tooltip>
  );

  const acaoPrincipal = w => {
    const isOficial = oficial(w);
    if (isOficial) {
      if (conectado(w)) {
        return (
          <ComMotivo motivo={t("indisponivel.reiniciarOficial")}>
            <button type="button" className="r-btn sm" disabled>
              <RotateCw size={14} aria-hidden="true" />
              {t("acoes.reiniciar")}
            </button>
          </ComMotivo>
        );
      }
      return (
        <button
          type="button"
          className="r-btn sm acc"
          onClick={() => reconectar(w)}
        >
          {t("acoes.reconectar")}
        </button>
      );
    }
    if (w.status === STATUS.QRCODE) {
      return (
        <button
          type="button"
          className="r-btn sm acc"
          onClick={() => handleOpenQrModal(w)}
        >
          <QrCode size={14} aria-hidden="true" />
          {t("acoes.conectarQr")}
        </button>
      );
    }
    if (w.status === STATUS.PASSKEY) {
      return (
        <button
          type="button"
          className="r-btn sm acc"
          onClick={() => handleOpenPasskeyModal(w)}
        >
          <KeyRound size={14} aria-hidden="true" />
          {t("acoes.passkey")}
        </button>
      );
    }
    if (caiu(w)) {
      return (
        <button
          type="button"
          className="r-btn sm acc"
          onClick={() => reconectar(w)}
        >
          {t("acoes.reconectar")}
        </button>
      );
    }
    if (podeReiniciar(w)) {
      const re = !!reiniciando[w.id];
      return (
        <button
          type="button"
          className="r-btn sm"
          onClick={() => refreshWhatsApp(w)}
          disabled={re}
        >
          <RotateCw size={14} aria-hidden="true" />
          {re ? t("acoes.reiniciando") : t("acoes.reiniciar")}
        </button>
      );
    }
    return null;
  };

  // Itens do menu "⋯": os 4 do design + as ações de hoje que não têm lugar
  // na linha. Ação de um modo no outro: visível, desabilitada, com motivo.
  const itensMenu = w => {
    if (!w) return [];
    const isOficial = oficial(w);
    const itens = [
      {
        k: "renomear",
        Icone: Pencil,
        nome: t("menu.renomear"),
        go: handleEditWhatsApp
      },
      {
        k: "padrao",
        Icone: Star,
        nome: t("menu.padrao"),
        go: handleEditWhatsApp
      },
      {
        k: "fila",
        Icone: ArrowRightLeft,
        nome: t("menu.fila"),
        go: handleEditWhatsApp
      }
    ];
    if (isOficial) {
      itens.push({
        k: "qr",
        Icone: QrCode,
        nome: t("acoes.conectarQr"),
        motivo: t("indisponivel.qrOficial")
      });
    } else if (w.status === STATUS.DESCONECTADO) {
      itens.push({
        k: "novoQr",
        Icone: WandSparkles,
        nome: t("menu.novoQr"),
        go: x => handleRequestNewQrCode(x.id)
      });
    }
    if (!isOficial && w.status === STATUS.PASSKEY) {
      itens.push({
        k: "resetPasskey",
        Icone: RotateCw,
        nome: t("menu.resetPasskey"),
        go: x => handleResetPasskeySession(x.id)
      });
    }
    if (conectado(w)) {
      itens.push({
        k: "privacidade",
        Icone: Lock,
        nome: t("menu.privacidade"),
        go: handleOpenPrivacyWhatsApp,
        motivo: isOficial ? t("indisponivel.privacidadeOficial") : null
      });
    }
    itens.push({
      k: "meta",
      Icone: Building2,
      nome: t("menu.contaMeta"),
      go: setMetaWhatsApp,
      motivo: isOficial ? null : t("indisponivel.soOficial")
    });
    if (WAVOIP_NA_TELA && w.channel === "whatsapp" && wavoipAvailable()) {
      itens.push({
        k: "wavoip",
        Icone: Phone,
        nome: t("menu.wavoip"),
        go: handleOpenWavoipModal
      });
    }
    if (podeDesconectar(w)) {
      itens.push({
        k: "desconectar",
        Icone: Unplug,
        nome: t("menu.desconectar"),
        perigo: true,
        go: x => handleOpenConfirmationModal("disconnect", x.id)
      });
    }
    itens.push({
      k: "excluir",
      Icone: Trash2,
      nome: t("menu.excluir"),
      perigo: true,
      go: x => handleOpenConfirmationModal("delete", x.id)
    });
    return itens;
  };

  const linha = w => {
    const visual = visualDoStatus(w.status);
    const numero = formatWhatsappDigits(w.number);
    const filas = w.queues || [];
    // Tooltip do status: textos de hoje (connections.toolTips.*) + a antiga
    // coluna "Última atualização".
    const dica = [
      dicaStatus(w),
      w.updatedAt
        ? `${i18n.t("connections.table.lastUpdate")}: ${dataCurta(
            w.updatedAt,
            idioma
          )}`
        : ""
    ]
      .filter(Boolean)
      .join(" · ");
    const status = (
      <span className="r-f" style={{ flex: "1 1 190px", gap: 8 }}>
        <span className={visual.dot} style={{ color: "var(--signal)" }} />
        <span>
          <span style={{ display: "block", fontWeight: 500 }}>
            {t(`status.${visual.chave}`)}
          </span>
          <span className="r-sub" style={{ display: "block", fontSize: 12.5 }}>
            {desde(w)}
          </span>
        </span>
      </span>
    );
    return (
      <div
        key={w.id}
        className="r-row"
        style={{ gap: 20, padding: "20px 4px" }}
      >
        <span className="r-av l" style={{ borderRadius: 16 }}>
          <Smartphone size={24} aria-hidden="true" />
        </span>
        <span style={{ flex: "1.6 1 220px", minWidth: 0 }}>
          <span className="r-f" style={{ gap: 8 }}>
            <b className="re-conexoes-nome">{w.name}</b>
            {w.isDefault && <span className="r-badge">{t("padrao")}</span>}
          </span>
          <span className="r-sub num" style={{ display: "block" }}>
            {numero || "—"}
          </span>
        </span>
        {dica ? (
          <Tooltip title={dica} arrow>
            {status}
          </Tooltip>
        ) : (
          status
        )}
        <span className="re-conexoes-filas">
          {filas.map(q => (
            <span key={q.id} className="r-tag" style={{ flex: "none" }}>
              <i style={{ background: q.color }} />
              {t("fila", { nome: q.name })}
            </span>
          ))}
        </span>
        <span className="r-col" style={{ flex: "0 0 110px" }}>
          {semMetrica}
          <span className="r-sub" style={{ fontSize: 12.5 }}>
            {t("mensagensHoje")}
          </span>
        </span>
        <span className="r-f" style={{ gap: 4, flex: "0 0 auto" }}>
          {acaoPrincipal(w)}
          <button
            type="button"
            className="r-ib"
            aria-label={t("acoes.maisAcoes")}
            aria-haspopup="menu"
            onClick={e => abrirMenu(e, w)}
          >
            <Ellipsis size={18} aria-hidden="true" />
          </button>
        </span>
      </div>
    );
  };

  const resumo = () => {
    const partes = [t("resumo", { conectados, total })];
    if (limitePlano) partes.push(t("resumoPlano", { count: limitePlano }));
    return partes.join(" ");
  };

  const isOficialEmpresa = user?.company?.whatsappMode === "meta";

  return (
    <div className="r-page re-conexoes sv-screen-connections">
      <ConfirmationModal
        title={confirmModalInfo.title}
        open={confirmModalOpen}
        onClose={setConfirmModalOpen}
        onConfirm={handleSubmitConfirmationModal}
        checkbox={
          confirmModalInfo.action === "delete"
            ? i18n.t("connections.confirmationModal.closeTickets")
            : undefined
        }
      >
        {confirmModalInfo.message}
      </ConfirmationModal>
      <QrcodeModal
        open={qrModalOpen}
        onClose={handleCloseQrModal}
        onOpenPasskeyModal={handleOpenInstallInstructionsFromQr}
        connectorReady={connectorReady}
        whatsAppId={
          !whatsAppModalOpen && !privacyModalOpen && selectedWhatsApp?.id
        }
      />
      <PasskeyModal
        open={passkeyModalOpen}
        onClose={handleClosePasskeyModal}
        captureToken={passkeyInitialToken}
        onConnectorReady={() => setConnectorReady(true)}
        whatsAppId={
          !whatsAppModalOpen && !privacyModalOpen && selectedWhatsApp?.id
        }
      />
      <WhatsAppModal
        open={whatsAppModalOpen}
        onClose={handleCloseWhatsAppModal}
        whatsAppId={!qrModalOpen && !privacyModalOpen && selectedWhatsApp?.id}
      />
      <PrivacyModal
        open={privacyModalOpen}
        onClose={handleClosePrivacyWhatsAppModal}
        whatsAppId={!qrModalOpen && !whatsAppModalOpen && selectedWhatsApp?.id}
      />
      <WavoipModal
        open={wavoipModalOpen}
        onClose={handleCloseWavoipModal}
        whatsappId={selectedWhatsApp?.id}
      />
      <Dialog
        open={!!metaWhatsApp}
        onClose={() => setMetaWhatsApp(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>
          {t("meta.titulo", { nome: metaWhatsApp?.name || "" })}
        </DialogTitle>
        <DialogContent>
          {metaWhatsApp && (
            <>
              <MetaOnboardingStatus
                key={`${user?.companyId}-${metaWhatsApp.id}`}
                whatsapp={metaWhatsApp}
                config={metaConfig}
                onRefreshConfig={refreshMetaConfig}
                companyId={user?.companyId}
              />
              <div className="r-f re-conexoes-token">
                <span className="r-sp">{t("meta.token")}</span>
                <ComMotivo motivo={t("indisponivel.token")}>
                  <span className="r-badge re-conexoes-off" tabIndex={0}>
                    —
                  </span>
                </ComMotivo>
              </div>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <button
            type="button"
            className="r-btn ghost"
            onClick={() => setMetaWhatsApp(null)}
          >
            {t("fechar")}
          </button>
        </DialogActions>
      </Dialog>

      <header className="r-head">
        <div>
          <StardewEmblem item="lamp" />
          <h1 className="r-title">{t("titulo")}</h1>
          {!loading && !loadError && <p className="r-lead">{resumo()}</p>}
        </div>
        <div className="r-actions">
          <button
            type="button"
            className="r-btn pri"
            onClick={handleOpenWhatsAppModal}
          >
            <Plus size={16} aria-hidden="true" />
            {t("conectarNumero")}
          </button>
        </div>
      </header>

      {caidos.map(w => (
        <div
          key={w.id}
          className="r-note warn"
          style={{ alignItems: "center" }}
          role="status"
        >
          <span
            className="r-dot warn live"
            style={{ color: "var(--signal)", margin: "0 4px" }}
          />
          <span className="r-sp">
            {t("alerta.caiu", {
              nome: w.name,
              quando: tempoRelativo(w.updatedAt, idioma, agora)
            })}{" "}
            <Tooltip title={t("indisponivel.conversasAfetadas")} arrow>
              <span className="re-conexoes-off" tabIndex={0}>
                —
              </span>
            </Tooltip>{" "}
            {t("alerta.conversas")}
          </span>
          <button
            type="button"
            className="r-btn sm acc"
            onClick={() => reconectar(w)}
          >
            {t("alerta.reconectarAgora")}
          </button>
        </div>
      ))}

      {loading ? (
        <div className="r-empty">{t("carregando")}</div>
      ) : loadError ? (
        <div className="r-empty">
          <span>{i18n.t("connections.errors.load")}</span>
          <button type="button" className="r-btn sm" onClick={reload}>
            {i18n.t("connections.buttons.tryAgain")}
          </button>
        </div>
      ) : total === 0 ? (
        <div className="r-empty">
          <Smartphone size={24} aria-hidden="true" />
          <span>{t("vazio")}</span>
          <button
            type="button"
            className="r-btn pri"
            onClick={handleOpenWhatsAppModal}
          >
            <Plus size={16} aria-hidden="true" />
            {t("conectarNumero")}
          </button>
        </div>
      ) : (
        <div className="r-list div">{lista.map(linha)}</div>
      )}

      <div className="r-cols" style={{ gap: 28 }}>
        <div
          className="r-set"
          style={{ flex: "1 1 320px", border: 0, padding: 0 }}
        >
          <div>
            <b>{t("ajustes.avisar.titulo")}</b>
            <p>{t("ajustes.avisar.descricao")}</p>
          </div>
          <ComMotivo motivo={t("indisponivel.avisar")}>
            <button
              type="button"
              className="r-sw"
              role="switch"
              aria-checked="false"
              aria-label={t("ajustes.avisar.titulo")}
              disabled
            />
          </ComMotivo>
        </div>
        <div
          className="r-set"
          style={{ flex: "1 1 320px", border: 0, padding: 0 }}
        >
          <div>
            <b>{t("ajustes.importar.titulo")}</b>
            <p>{t("ajustes.importar.descricao")}</p>
          </div>
          <ComMotivo
            motivo={
              isOficialEmpresa
                ? t("indisponivel.importarOficial")
                : t("indisponivel.importar")
            }
          >
            <button
              type="button"
              className="r-sw"
              role="switch"
              aria-checked="false"
              aria-label={t("ajustes.importar.titulo")}
              disabled
            />
          </ComMotivo>
        </div>
      </div>

      <Menu
        anchorEl={menu?.anchor || null}
        open={!!menu}
        onClose={fecharMenu}
        getContentAnchorEl={null}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        PaperProps={{ style: { minWidth: 220 } }}
      >
        {itensMenu(menu?.whatsApp).map(
          ({ k, Icone, nome, go, motivo, perigo }) =>
            motivo ? (
              <Tooltip key={k} title={motivo} arrow placement="left">
                <span>
                  <MenuItem disabled>
                    <Icone size={16} aria-hidden="true" />
                    {nome}
                  </MenuItem>
                </span>
              </Tooltip>
            ) : (
              <MenuItem
                key={k}
                onClick={doMenu(go)}
                className={perigo ? "re-conexoes-perigo" : undefined}
              >
                <Icone size={16} aria-hidden="true" />
                {nome}
              </MenuItem>
            )
        )}
      </Menu>
    </div>
  );
};

export default Connections;
