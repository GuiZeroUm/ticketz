import React, { useState, useEffect } from "react";
import { Pencil, Trash2, X } from "lucide-react";
import { toast } from "react-toastify";
import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import { messages } from "../../translate/languages";

// Traducoes do backend (namespace "backend"), editadas pelo superadmin.
// Visual no padrao da tela de Etiquetas do rebrand (ReTags): barra suave com
// o seletor, tabela .r-table e janela .r-dialog para editar. Mesma API de
// antes: GET /translations, POST /translations (valor vazio = remover).

const t = (key, options) => i18n.t(`rebrand.config.idiomas.${key}`, options);

const languageOptions = Object.keys(messages).map(key => ({
  value: key,
  label: messages[key].translations.mainDrawer.appBar.i18n.language
}));

const I18nSettings = () => {
  const [selectedLanguage, setSelectedLanguage] = useState("");
  const [translations, setTranslations] = useState([]);
  const [editing, setEditing] = useState(null);
  const [editingValue, setEditingValue] = useState("");

  useEffect(() => {
    if (selectedLanguage) {
      fetchTranslations();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedLanguage]);

  const fetchTranslations = async () => {
    try {
      const { data } = await api.get("/translations", {
        params: { namespace: "backend", language: selectedLanguage }
      });
      setTranslations(data.translations);
    } catch (error) {
      toast.error(t("loadError"));
    }
  };

  const handleSaveTranslation = async (key, value) => {
    if (!key) return;

    try {
      await api.post("/translations", {
        namespace: "backend",
        language: selectedLanguage,
        key,
        value
      });
      fetchTranslations();
      setEditing(null);
      setEditingValue("");
      toast.success(t("saved"));
    } catch (error) {
      toast.error(t("saveError"));
    }
  };

  const handleDeleteTranslation = async key => {
    await handleSaveTranslation(key, "");
  };

  const openEditor = translation => {
    setEditing(translation.key);
    setEditingValue(translation.value || "");
  };

  const closeEditor = () => {
    setEditing(null);
    setEditingValue("");
  };

  return (
    <>
      <div className="r-soft r-f" style={{ flexWrap: "wrap", gap: 14 }}>
        <label className="r-field" style={{ flex: "1 1 220px", maxWidth: 360 }}>
          {i18n.t("common.language")}
          <select
            className="r-sel"
            value={selectedLanguage}
            onChange={event => setSelectedLanguage(event.target.value)}
          >
            <option value="" disabled>
              {t("chooseLanguage")}
            </option>
            {languageOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {selectedLanguage ? (
        <div className="r-scroll">
          <table className="r-table">
            <thead>
              <tr>
                <th>{t("key")}</th>
                <th>{t("value")}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {translations.map(translation => (
                <tr key={translation.key}>
                  <td>
                    <b className="mono" style={{ fontWeight: 500 }}>
                      {translation.key}
                    </b>
                  </td>
                  <td className="dim">{translation.value}</td>
                  <td className="act">
                    <button
                      type="button"
                      className="r-ib"
                      aria-label={t("edit")}
                      title={t("edit")}
                      onClick={() => openEditor(translation)}
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      className="r-ib"
                      aria-label={t("remove")}
                      title={t("remove")}
                      onClick={() => handleDeleteTranslation(translation.key)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="r-sub">{t("chooseLanguageHint")}</p>
      )}

      {editing !== null && (
        <div className="r-scrim" style={{ position: "fixed", zIndex: 1300 }}>
          <div
            className="r-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={t("editTitle")}
          >
            <div className="r-dialog-head">
              <div className="r-sp">
                <h2>{t("editTitle")}</h2>
                <p className="mono">{editing}</p>
              </div>
              <button
                type="button"
                className="r-ib"
                aria-label={i18n.t("common.close")}
                onClick={closeEditor}
              >
                <X size={16} />
              </button>
            </div>
            <div className="r-dialog-body">
              <label className="r-field">
                {t("value")}
                <textarea
                  className="r-ta"
                  rows={3}
                  value={editingValue}
                  onChange={event => setEditingValue(event.target.value)}
                />
              </label>
            </div>
            <div className="r-dialog-foot">
              <button
                type="button"
                className="r-btn ghost"
                onClick={closeEditor}
              >
                {i18n.t("common.cancel")}
              </button>
              <button
                type="button"
                className="r-btn pri"
                onClick={() => handleSaveTranslation(editing, editingValue)}
              >
                {i18n.t("common.save")}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default I18nSettings;
