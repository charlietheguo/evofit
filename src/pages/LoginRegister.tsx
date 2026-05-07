import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { RegisterCompanionGrid } from "../companion/CompanionPicker";
import { isStarterCompanion } from "../companion/catalog";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../i18n/I18nProvider";
import { findUserByDisplayName } from "../lib/storage";
import type { CompanionId } from "../types";

export default function LoginRegister() {
  const { user, register, login } = useAuth();
  const { t } = useI18n();
  const [mode, setMode] = useState<"login" | "register">("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [registerCompanion, setRegisterCompanion] = useState<CompanionId | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (user) return <Navigate to="/home" replace />;

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const trimmed = name.trim();
    if (!trimmed) {
      setError(t("error.displayNameRequired"));
      return;
    }
    if (mode === "register") {
      if (findUserByDisplayName(trimmed)) {
        setError(t("error.nameTaken"));
        return;
      }
      if (!registerCompanion || !isStarterCompanion(registerCompanion)) {
        setError(t("companion.registerRequired"));
        return;
      }
      register(trimmed, email.trim() || null, registerCompanion);
      return;
    }
    const res = login(trimmed);
    if (!res.ok) setError(t("error.loginNotFound"));
  }

  return (
    <div className="app-shell">
      <div className="header-row">
        <div>
          <h1>{t("login.title")}</h1>
          <p className="subtle">{t("login.subtitle")}</p>
        </div>
        <span className="badge">{t("login.badge")}</span>
      </div>
      <p style={{ marginTop: -8, marginBottom: 12 }}>
        <Link to="/">{t("login.backLanding")}</Link>
      </p>

      <div className="card">
        <div className="tabs">
          <button
            type="button"
            className={`tab ${mode === "register" ? "active" : ""}`}
            onClick={() => {
              setMode("register");
              setError(null);
            }}
          >
            {t("login.tabRegister")}
          </button>
          <button
            type="button"
            className={`tab ${mode === "login" ? "active" : ""}`}
            onClick={() => {
              setMode("login");
              setError(null);
            }}
          >
            {t("login.tabLogin")}
          </button>
        </div>

        {error ? <div className="banner-error">{error}</div> : null}

        <form onSubmit={onSubmit}>
          <div className="field">
            <label htmlFor="dn">{t("login.displayName")}</label>
            <input
              id="dn"
              name="display_name"
              autoComplete="username"
              placeholder={t("login.placeholderName")}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          {mode === "register" ? (
            <div className="field">
              <label htmlFor="em">{t("login.emailOptional")}</label>
              <input
                id="em"
                name="email"
                type="email"
                autoComplete="email"
                placeholder={t("login.placeholderEmail")}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          ) : null}
          {mode === "register" ? (
            <RegisterCompanionGrid value={registerCompanion} onChange={setRegisterCompanion} />
          ) : null}
          <button className="btn btn-primary" type="submit">
            {mode === "register" ? t("login.submitRegister") : t("login.submitLogin")}
          </button>
        </form>
        <p className="subtle" style={{ marginTop: 14, marginBottom: 0 }}>
          {mode === "register" ? t("login.footerRegister") : t("login.footerLogin")}
        </p>
      </div>
    </div>
  );
}
