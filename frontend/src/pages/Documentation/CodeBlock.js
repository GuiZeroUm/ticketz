import React, { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { i18n } from "../../translate/i18n";

const t = key =>
  i18n.t(`documentation.${key}`, { interpolation: { escapeValue: false } });

export default function CodeBlock({ value, label = "cURL" }) {
  const [status, setStatus] = useState("");
  useEffect(() => {
    setStatus("");
  }, [value]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setStatus("copied");
    } catch {
      setStatus("copyError");
    }
  };
  return (
    <div className="docs-code">
      <div className="docs-code-toolbar">
        <span>{label}</span>
        <button
          onClick={copy}
          aria-label={t(status === "copied" ? "copied" : "copy")}
          title={t("copy")}
        >
          {status === "copied" ? <Check size={15} /> : <Copy size={15} />}
          <span>{t(status === "copied" ? "copied" : "copy")}</span>
        </button>
      </div>
      <pre tabIndex={0}>
        <code>{value}</code>
      </pre>
      <span
        className={status === "copyError" ? "docs-code-error" : "docs-sr-only"}
        role="status"
      >
        {status && t(status)}
      </span>
    </div>
  );
}
