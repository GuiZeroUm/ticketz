import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  Button,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  Link,
  Paper,
  Typography,
  makeStyles,
  useTheme
} from "@material-ui/core";
import { i18n } from "../../translate/i18n";
import useGoogleLogin, { googleErrorMessage } from "../../hooks/useGoogleLogin";
import { openApi } from "../../services/api";
import getCompanySlug from "../../helpers/getCompanySlug";
import {
  BrandLogo,
  publicBrandAsset
} from "../../components/LoginExperience/BrandPanel";
import { defaultWordmark } from "../../components/LoginExperience/wordmark";
import {
  beginMobileIntent,
  requireMobileIntent,
  clearMobileIntent,
  requireMobileConfiguration,
  authorizeMobileGoogle
} from "../../services/mobileAuth";

// Visual do redesenho: cartao unico sobre --ew-bg (tokens globais).
const useStyles = makeStyles(theme => ({
  page: {
    minHeight: "100dvh",
    boxSizing: "border-box",
    display: "grid",
    placeItems: "center",
    padding: 24,
    background: "var(--ew-bg)",
    color: "var(--ew-text)",
    fontFamily: "var(--ew-font-family)"
  },
  card: {
    width: "100%",
    maxWidth: 440,
    padding: "28px 22px",
    borderRadius: "var(--ew-radius-lg)",
    border: "1px solid var(--ew-border)",
    background: "var(--ew-surface)",
    color: "var(--ew-text)",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    gap: 16,
    animation: "$enter 360ms var(--ew-ease) both",
    "@media (prefers-reduced-motion: reduce)": { animation: "none" }
  },
  "@keyframes enter": {
    from: { opacity: 0, transform: "translateY(8px)" },
    to: { opacity: 1, transform: "none" }
  },
  wordmark: { width: 150, height: "auto", display: "block" },
  label: {
    width: "fit-content",
    display: "inline-flex",
    alignItems: "center",
    padding: "3px 7px",
    borderRadius: "var(--ew-radius-xs)",
    background: "var(--ew-warning-soft)",
    color: "var(--ew-warning-ink)",
    fontSize: 11,
    lineHeight: 1.4,
    whiteSpace: "nowrap"
  },
  title: {
    margin: 0,
    fontSize: 24,
    fontWeight: 600,
    lineHeight: 1.3,
    letterSpacing: "-0.02em",
    color: "var(--ew-text)"
  },
  description: {
    marginTop: 16,
    fontSize: 14,
    lineHeight: 1.55,
    color: "var(--ew-muted)"
  },
  button: {
    width: "100%",
    minHeight: 48,
    borderRadius: "var(--ew-radius-sm)",
    textTransform: "none",
    fontSize: 14,
    fontWeight: 600,
    boxShadow: "none",
    "&:hover": { boxShadow: "none" }
  },
  google: {
    border: "1px solid var(--ew-border)",
    background: "var(--ew-surface)",
    color: "var(--ew-text)",
    transition:
      "background-color var(--ew-duration-fast) var(--ew-ease), border-color var(--ew-duration-fast) var(--ew-ease)",
    "&:hover": {
      background: "var(--ew-soft)",
      borderColor: "var(--ew-border-strong)"
    },
    "& svg": { marginRight: 10, flexShrink: 0 }
  },
  ghost: {
    minHeight: 44,
    color: "var(--ew-text)",
    "&:hover": { background: "var(--ew-soft)" }
  },
  note: { fontSize: 12, lineHeight: 1.55, color: "var(--ew-muted)" },
  error: { color: "var(--ew-danger)", fontSize: 14, lineHeight: 1.5 },
  progress: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    fontSize: 14,
    color: "var(--ew-muted)"
  },
  legal: { display: "grid", gap: 12, fontSize: 14 }
}));

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"
      />
    </svg>
  );
}
const t = key => i18n.t(`mobileLogin.${key}`, { lng: "pt" });

function MobileGoogleFlow({ onCancel }) {
  const classes = useStyles();
  const [callbackURL, setCallbackURL] = useState("");
  const canceled = useRef(false);
  const google = useGoogleLogin(async token => {
    const url = await authorizeMobileGoogle(token);
    if (!canceled.current) {
      setCallbackURL(url);
    }
  }, "mobile");
  useEffect(() => {
    if (google.error) clearMobileIntent();
  }, [google.error]);
  useEffect(
    () => () => {
      canceled.current = true;
    },
    []
  );
  // A single-use authorization code is only retained in this component's memory.
  // Explicit user activation reliably opens ASWebAuthenticationSession's callback.
  if (callbackURL)
    return (
      <>
        <Typography role="status" className={classes.description}>
          {t("returning")}
        </Typography>
        <Button
          className={classes.button}
          color="primary"
          variant="contained"
          href={callbackURL}
        >
          {t("returnToApp")}
        </Button>
      </>
    );
  return (
    <>
      {google.busy && (
        <div className={classes.progress} role="status">
          <CircularProgress size={22} />
          <Typography>{t("loading")}</Typography>
        </div>
      )}
      {google.error && (
        <Typography role="alert" className={classes.error}>
          {google.error}
        </Typography>
      )}
      {google.legal ? (
        <form className={classes.legal} onSubmit={google.accept}>
          <Typography className={classes.description}>
            {i18n.t("socialLogin.legalDescription", { lng: "pt" })}
          </Typography>
          <FormControlLabel
            control={
              <Checkbox
                color="primary"
                checked={google.accepted}
                onChange={event => google.setAccepted(event.target.checked)}
              />
            }
            label={
              <span>
                {i18n.t("socialLogin.accept", { lng: "pt" })}{" "}
                <Link
                  href="https://espacowhats.com.br/termos/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {i18n.t("socialLogin.terms", { lng: "pt" })}
                </Link>{" "}
                {i18n.t("socialLogin.and", { lng: "pt" })}{" "}
                <Link
                  href="https://espacowhats.com.br/privacidade/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {i18n.t("socialLogin.privacy", { lng: "pt" })}
                </Link>
              </span>
            }
          />
          <Button
            type="submit"
            color="primary"
            variant="contained"
            className={classes.button}
            disabled={!google.accepted || google.busy}
          >
            {t("finishLegal")}
          </Button>
        </form>
      ) : (
        !google.callback && (
          <Button
            className={`${classes.button} ${classes.google}`}
            variant="outlined"
            disabled={!google.ready || google.busy || !!google.error}
            onClick={google.start}
            startIcon={<GoogleIcon />}
          >
            {t("google")}
          </Button>
        )
      )}
      <div id="clerk-captcha" />
      <Button
        className={`${classes.button} ${classes.ghost}`}
        onClick={() => {
          canceled.current = true;
          clearMobileIntent();
          onCancel();
        }}
      >
        {t("cancel")}
      </Button>
    </>
  );
}

export default function MobileLogin() {
  const classes = useStyles();
  const theme = useTheme();
  const { pathname, search } = useLocation();
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [branding, setBranding] = useState({});
  useEffect(() => {
    let live = true;
    (async () => {
      try {
        if (pathname === "/login/mobile") {
          // A reload after URL cleanup may resume only the same fresh,
          // origin-bound sessionStorage intent; it cannot invent a destination.
          if (search) beginMobileIntent(search);
          else requireMobileIntent();
          // Remove PKCE intent parameters from history before any provider redirect.
          window.history.replaceState(null, "", "/login/mobile");
        } else {
          requireMobileIntent();
        }
        await requireMobileConfiguration();
        if (live) setStatus("ready");
      } catch (err) {
        clearMobileIntent();
        if (live) {
          setError(googleErrorMessage(err, "pt"));
          setStatus("error");
        }
      }
    })();
    return () => {
      live = false;
    };
    // Each OAuth redirect performs a full page navigation; no live URL destination is accepted.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    let live = true;
    Promise.all(
      ["appName", "appLogoLight", "appLogoDark"].map(async key => {
        try {
          const { data } = await openApi.get(`/public-settings/${key}`, {
            params: { slug: getCompanySlug() }
          });
          return [key, data];
        } catch (_) {
          return [key, ""];
        }
      })
    ).then(values => {
      if (live) setBranding(Object.fromEntries(values));
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const dark = theme.palette.type === "dark";
  const logo = publicBrandAsset(
    dark
      ? branding.appLogoDark || branding.appLogoLight
      : branding.appLogoLight || branding.appLogoDark
  );
  return (
    <main className={classes.page} lang="pt-BR">
      <Paper elevation={0} className={classes.card}>
        {logo || branding.appName ? (
          <BrandLogo
            logo={logo}
            name={branding.appName || "Espaço Whats"}
            compact
          />
        ) : (
          <img
            className={classes.wordmark}
            src={defaultWordmark(dark)}
            alt="Espaço Whats"
          />
        )}
        <Typography component="span" className={classes.label}>
          {t("environment")}
        </Typography>
        <div>
          <Typography component="h1" className={classes.title}>
            {status === "canceled" ? t("canceled") : t("title")}
          </Typography>
          <Typography className={classes.description}>
            {status === "canceled"
              ? t("canceledDescription")
              : t("description")}
          </Typography>
        </div>
        {status === "loading" && (
          <div className={classes.progress} role="status">
            <CircularProgress size={22} />
            {t("loading")}
          </div>
        )}
        {status === "error" && (
          <Typography role="alert" className={classes.error}>
            {error || t("unavailable")}
          </Typography>
        )}
        {status === "ready" && (
          <MobileGoogleFlow onCancel={() => setStatus("canceled")} />
        )}
        <Typography className={classes.note}>{t("membership")}</Typography>
        <Typography className={classes.note}>
          {t("noAutomaticSignup")}
        </Typography>
      </Paper>
    </main>
  );
}
