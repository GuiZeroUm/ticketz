import React, { useState, useEffect, useContext, useMemo } from "react";
import Tooltip from "@material-ui/core/Tooltip";
import { Plus, Search, Trash2 } from "lucide-react";
import { toast } from "react-toastify";

import ConfirmationModal from "../../components/ConfirmationModal";
import { i18n } from "../../translate/i18n";
import toastError from "../../errors/toastError";
import useQuickMessages from "../../hooks/useQuickMessages";
import { AuthContext } from "../../context/Auth/AuthContext";
import "./respostas.css";

const NOVA = "nova";

// Mesmas regras do dialogo antigo: atalho 3-50 caracteres, mensagem >= 3.
const validar = ({ shortcode, message }) => {
  const t = key => i18n.t(`rebrand.respostas.${key}`);
  if (shortcode.length < 3 || shortcode.length > 50) return t("atalhoInvalido");
  if (message.trim().length < 3) return t("mensagemInvalida");
  return null;
};

function QuickMessages() {
  const t = key => i18n.t(`rebrand.respostas.${key}`);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busca, setBusca] = useState("");
  const [selId, setSelId] = useState(null);
  const [form, setForm] = useState({ shortcode: "", message: "" });
  const [confirmDelete, setConfirmDelete] = useState(false);

  const {
    list: listMessages,
    save: saveMessage,
    update: updateMessage,
    deleteRecord: deleteMessage
  } = useQuickMessages();

  const { user } = useContext(AuthContext);

  const carregar = async () => {
    setLoading(true);
    try {
      const companyId = localStorage.getItem("companyId");
      const lista = await listMessages({ companyId, userId: user.id });
      setMessages(lista);
      return lista;
    } catch (e) {
      toastError(e);
      return [];
    } finally {
      setLoading(false);
    }
  };

  const selecionar = msg => {
    setSelId(msg.id);
    setForm({ shortcode: msg.shortcode || "", message: msg.message || "" });
  };

  useEffect(() => {
    carregar().then(lista => {
      if (lista && lista.length) selecionar(lista[0]);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visiveis = useMemo(() => {
    const q = busca.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter(m =>
      `${m.shortcode} ${m.message}`.toLowerCase().includes(q)
    );
  }, [messages, busca]);

  const handleNova = () => {
    setSelId(NOVA);
    setForm({ shortcode: "", message: "" });
  };

  const handleSave = async () => {
    const erro = validar(form);
    if (erro) {
      toast.error(erro);
      return;
    }
    setSaving(true);
    try {
      if (selId === NOVA) {
        await saveMessage({ ...form, userId: user.id });
        toast.success(t("criada"));
      } else {
        const atual = messages.find(m => m.id === selId);
        await updateMessage({ ...atual, ...form, userId: user.id });
        toast.success(t("atualizada"));
      }
      const lista = await carregar();
      if (selId === NOVA) {
        const criada = lista.find(m => m.shortcode === form.shortcode);
        if (criada) selecionar(criada);
      }
    } catch (e) {
      toastError(e);
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    try {
      await deleteMessage(selId);
      toast.success(t("excluida"));
      const lista = await carregar();
      if (lista.length) selecionar(lista[0]);
      else {
        setSelId(null);
        setForm({ shortcode: "", message: "" });
      }
    } catch (e) {
      toastError(e);
    }
  };

  const editando = selId !== null;
  const existente = selId !== null && selId !== NOVA;

  return (
    <div className="r-page sv-operations sv-screen-quick-messages">
      <header className="r-head">
        <div>
          <h1 className="r-title">{t("titulo")}</h1>
          <p className="r-lead">{t("lead")}</p>
        </div>
        <div className="r-actions">
          <button type="button" className="r-btn pri" onClick={handleNova}>
            <Plus size={16} />
            {t("nova")}
          </button>
        </div>
      </header>

      <div className="rq-wrap">
        <section className="rq-list">
          <label className="r-search" style={{ marginBottom: 12 }}>
            <Search size={16} />
            <input
              type="search"
              placeholder={t("buscar")}
              aria-label={t("buscarLabel")}
              value={busca}
              onChange={e => setBusca(e.target.value)}
            />
          </label>
          <div className="r-list">
            {visiveis.map(m => (
              <button
                key={m.id}
                type="button"
                className={m.id === selId ? "r-row on" : "r-row"}
                onClick={() => selecionar(m)}
              >
                <span className="r-badge line mono" style={{ flex: "none" }}>
                  /{m.shortcode}
                </span>
                <span className="rq-row-main">
                  <span className="r-sub r-trunc" style={{ display: "block" }}>
                    {m.message}
                  </span>
                </span>
              </button>
            ))}
            {!loading && messages.length === 0 && (
              <div className="r-empty">{t("vazio")}</div>
            )}
            {!loading && messages.length > 0 && visiveis.length === 0 && (
              <div className="r-empty">{t("vazioBusca")}</div>
            )}
            {loading && messages.length === 0 && (
              <div className="r-empty">{t("carregando")}</div>
            )}
          </div>
        </section>

        {editando && (
          <section className="rq-edit">
            <div className="r-f">
              <h2 className="r-h2 r-sp">
                {existente ? `/${form.shortcode}` : t("novaTitulo")}
              </h2>
              {existente && (
                <button
                  type="button"
                  className="r-ib"
                  aria-label={t("excluir")}
                  onClick={() => setConfirmDelete(true)}
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
            <div className="r-f" style={{ gap: 14, flexWrap: "wrap" }}>
              <label className="r-field" style={{ flex: "1 1 160px" }}>
                {t("atalho")}
                <input
                  className="r-in mono"
                  value={form.shortcode ? `/${form.shortcode}` : ""}
                  placeholder={`/${t("atalhoDica")}`}
                  onChange={e =>
                    setForm({
                      ...form,
                      shortcode: e.target.value.replace(/^\/+/, "")
                    })
                  }
                />
              </label>
              <Tooltip title={t("tituloTooltip")}>
                <label className="r-field rq-off" style={{ flex: "1 1 160px" }}>
                  {t("tituloCampo")}
                  <input
                    className="r-in"
                    placeholder={t("tituloDica")}
                    disabled
                    aria-disabled="true"
                  />
                </label>
              </Tooltip>
            </div>
            <Tooltip title={t("quemTooltip")}>
              <label className="r-field rq-off">
                {t("quem")}
                <select className="r-sel" disabled aria-disabled="true">
                  <option>{t("quemOpcao")}</option>
                </select>
              </label>
            </Tooltip>
            <label className="r-field">
              {t("mensagem")}
              <textarea
                className="r-ta"
                rows={5}
                placeholder={t("mensagemDica")}
                value={form.message}
                onChange={e => setForm({ ...form, message: e.target.value })}
              />
            </label>
            <div>
              <div className="r-sub" style={{ marginBottom: 10 }}>
                {t("comoRecebe")}
              </div>
              <div className="r-soft rq-prev">
                <div className="r-msg me">{form.message}</div>
              </div>
            </div>
            <div className="r-f">
              <Tooltip title={t("usoTooltip")}>
                <span className="r-sub r-sp rq-off">{t("usos")}: -</span>
              </Tooltip>
              <button
                type="button"
                className="r-btn pri"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? t("salvando") : t("salvar")}
              </button>
            </div>
          </section>
        )}
      </div>

      <ConfirmationModal
        title={t("excluirTitulo")}
        open={confirmDelete}
        onClose={setConfirmDelete}
        onConfirm={handleDelete}
      >
        {t("excluirMsg")}
      </ConfirmationModal>
    </div>
  );
}

export default QuickMessages;
