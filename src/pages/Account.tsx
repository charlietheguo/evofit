import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { AppShellWithNav } from "../components/AppShellWithNav";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../i18n/I18nProvider";
import {
  effectivePlan,
  getDevPlanOverride,
  setDevPlanOverride,
  storedPlan,
} from "../lib/plan";
import type { PlanId } from "../types";

export default function Account() {
  const { user, saveUser, logout } = useAuth();
  const { t } = useI18n();
  const [email, setEmail] = useState(user?.email ?? "");
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  if (!user) return <Navigate to="/" replace />;

  const u = user;
  const effective = effectivePlan(u);
  const stored = storedPlan(u);
  const devOverride = getDevPlanOverride();

  function saveEmail() {
    saveUser({ ...u, email: email.trim() || null });
    setSavedMsg(t("account.saved"));
    setTimeout(() => setSavedMsg(null), 2000);
  }

  function setStoredPlan(plan: "free" | "pro") {
    saveUser({
      ...u,
      plan,
      subscription_status: plan === "pro" ? "active_demo" : "inactive",
    });
  }

  function setOverride(o: PlanId | null) {
    setDevPlanOverride(o);
    window.location.reload();
  }

  return (
    <AppShellWithNav>
      <div className="header-row">
        <div>
          <h1>{t("account.title")}</h1>
          <p className="subtle">{t("account.subtitle")}</p>
        </div>
        <button type="button" className="btn btn-ghost" onClick={logout} style={{ width: "auto", padding: "10px 12px", fontSize: "0.85rem" }}>
          {t("nav.logout")}
        </button>
      </div>

      <div className="card">
        <h2>{t("account.profile")}</h2>
        <div className="field">
          <label htmlFor="em">{t("account.email")}</label>
          <input
            id="em"
            type="email"
            autoComplete="email"
            placeholder={t("login.placeholderEmail")}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <button type="button" className="btn btn-primary" onClick={saveEmail}>
          {t("account.saveEmail")}
        </button>
        {savedMsg ? <p className="subtle" style={{ marginTop: 10 }}>{savedMsg}</p> : null}
      </div>

      <div className="card">
        <h2>{t("account.subscription")}</h2>
        <p className="subtle" style={{ marginTop: 0 }}>
          <strong>{t("account.storedPlan")}</strong> {stored} · <strong>{t("account.status")}</strong> {user.subscription_status}
        </p>
        <p className="subtle">
          <strong>{t("account.effectivePlan")}</strong> {effective}
          {devOverride ? ` ${t("account.devOverride", { v: devOverride })}` : ""}
        </p>
        {stored === "free" ? (
          <button type="button" className="btn btn-primary" style={{ marginTop: 8 }} onClick={() => setStoredPlan("pro")}>
            {t("account.upgradeDemo")}
          </button>
        ) : (
          <button type="button" className="btn btn-ghost" style={{ marginTop: 8 }} onClick={() => setStoredPlan("free")}>
            {t("account.manageFree")}
          </button>
        )}
        <p className="subtle" style={{ marginTop: 12, marginBottom: 0 }}>
          {t("account.stripeNote")}
        </p>
      </div>

      <div className="card">
        <h2>{t("account.proTools")}</h2>
        <ul className="account-links">
          <li>
            <Link to="/weekly">{t("account.linkWeekly")}</Link>
          </li>
          <li>
            <Link to="/trends">{t("account.linkTrends")}</Link>
          </li>
          <li>
            <Link to="/templates">{t("account.linkTemplates")}</Link>
          </li>
        </ul>
      </div>

      <div className="card">
        <h2>{t("account.groupTitle")}</h2>
        <p className="subtle" style={{ marginTop: 0, marginBottom: 0 }}>
          {t("account.groupBody")}
        </p>
      </div>

      <div className="card dev-card">
        <h2>{t("account.devTitle")}</h2>
        <p className="subtle" style={{ marginTop: 0 }}>
          {t("account.devDesc")}
        </p>
        <div className="dev-toggle-row">
          <button type="button" className="btn btn-ghost" onClick={() => setOverride(null)}>
            {t("account.devClear")}
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => setOverride("free")}>
            {t("account.devFree")}
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => setOverride("pro")}>
            {t("account.devPro")}
          </button>
        </div>
        <p style={{ marginTop: 12, marginBottom: 0 }}>
          <Link to="/test/companion-sim">{t("account.linkCompanionSim")}</Link>
        </p>
        <p style={{ marginTop: 8, marginBottom: 0 }}>
          <Link to="/beta-admin">{t("account.linkBetaAdmin")}</Link>
        </p>
      </div>

      <Link to="/home" className="btn btn-ghost" style={{ marginTop: 8, textAlign: "center", textDecoration: "none" }}>
        {t("nav.backHome")}
      </Link>
    </AppShellWithNav>
  );
}
