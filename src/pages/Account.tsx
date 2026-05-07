import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { AppShellWithNav } from "../components/AppShellWithNav";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../i18n/I18nProvider";
import { isValidEmailAddress } from "../lib/emailValidation";
import {
  allProFeaturesUnlocked,
  effectivePlan,
  getDevPlanOverride,
  setDevPlanOverride,
  storedPlan,
} from "../lib/plan";
import { isAdminUser } from "../lib/admin";
import { clearAllAccountAndProgressData, findUserByEmail } from "../lib/storage";
import type { PlanId } from "../types";
import { COMPANION_NICKNAME_MAX, sanitizeCompanionNickname } from "../companion/displayName";

export default function Account() {
  const { user, saveUser, logout } = useAuth();
  const { t } = useI18n();
  const [email, setEmail] = useState(user?.email ?? "");
  const [buddyName, setBuddyName] = useState(user?.companion_nickname ?? "");
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  if (!user) return <Navigate to="/" replace />;

  const u = user;

  useEffect(() => {
    setEmail(u.email ?? "");
    setBuddyName(u.companion_nickname ?? "");
  }, [u.id, u.email, u.companion_nickname]);
  const effective = effectivePlan(u);
  const stored = storedPlan(u);
  const devOverride = getDevPlanOverride();
  const stripeNote = t("account.stripeNote");
  const betaProUnlock = t("account.betaProUnlock");

  function saveProfile() {
    const trimmed = email.trim();
    if (!trimmed) {
      setProfileError(t("error.emailRequired"));
      return;
    }
    if (!isValidEmailAddress(trimmed)) {
      setProfileError(t("error.emailInvalid"));
      return;
    }
    const norm = trimmed.toLowerCase();
    const other = findUserByEmail(norm);
    if (other && other.id !== u.id) {
      setProfileError(t("error.emailTaken"));
      return;
    }
    setProfileError(null);
    saveUser({
      ...u,
      email: norm,
      companion_nickname: sanitizeCompanionNickname(buddyName),
    });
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
        {profileError ? <div className="banner-error" style={{ marginBottom: 12 }}>{profileError}</div> : null}
        <div className="field">
          <label htmlFor="em">{t("account.email")}</label>
          <input
            id="em"
            type="email"
            autoComplete="email"
            placeholder={t("login.placeholderEmail")}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setProfileError(null);
            }}
          />
          <p className="subtle" style={{ marginTop: 6, marginBottom: 0 }}>
            {t("account.emailHint")}
          </p>
        </div>
        <div className="field">
          <label htmlFor="buddy">{t("account.companionNickname")}</label>
          <input
            id="buddy"
            type="text"
            autoComplete="off"
            maxLength={COMPANION_NICKNAME_MAX}
            placeholder={t(`companion.name.${u.companion_id}`)}
            value={buddyName}
            onChange={(e) => setBuddyName(e.target.value)}
          />
          <p className="subtle" style={{ marginTop: 6, marginBottom: 0 }}>
            {t("account.companionNicknameHint")}
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={saveProfile}>
          {t("account.saveProfile")}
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
        {!allProFeaturesUnlocked() ? (
          stored === "free" ? (
            <button type="button" className="btn btn-primary" style={{ marginTop: 8 }} onClick={() => setStoredPlan("pro")}>
              {t("account.upgradeDemo")}
            </button>
          ) : (
            <button type="button" className="btn btn-ghost" style={{ marginTop: 8 }} onClick={() => setStoredPlan("free")}>
              {t("account.manageFree")}
            </button>
          )
        ) : null}
        {allProFeaturesUnlocked() && betaProUnlock.trim() ? (
          <p className="subtle" style={{ marginTop: 12, marginBottom: 0 }}>
            {betaProUnlock}
          </p>
        ) : null}
        {stripeNote.trim() ? (
          <p className="subtle" style={{ marginTop: 12, marginBottom: 0 }}>
            {stripeNote}
          </p>
        ) : null}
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
        </ul>
      </div>

      <div className="card">
        <h2>{t("account.groupTitle")}</h2>
        <p className="subtle" style={{ marginTop: 0, marginBottom: 0 }}>
          {t("account.groupBody")}
        </p>
      </div>

      {isAdminUser(u) ? (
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
          <button
            type="button"
            className="btn btn-ghost"
            style={{ marginTop: 14, width: "100%" }}
            onClick={() => {
              if (!window.confirm(t("account.devWipeAccountsConfirm"))) return;
              clearAllAccountAndProgressData();
              window.location.assign("/");
            }}
          >
            {t("account.devWipeAccounts")}
          </button>
          <p style={{ marginTop: 12, marginBottom: 0 }}>
            <Link to="/test/companion-sim">{t("account.linkCompanionSim")}</Link>
          </p>
          <p style={{ marginTop: 8, marginBottom: 0 }}>
            <Link to="/beta-admin">{t("account.linkBetaAdmin")}</Link>
          </p>
        </div>
      ) : null}

      <Link to="/home" className="btn btn-ghost" style={{ marginTop: 8, textAlign: "center", textDecoration: "none" }}>
        {t("nav.backHome")}
      </Link>
    </AppShellWithNav>
  );
}
