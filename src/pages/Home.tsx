import { useEffect } from "react";
import { Link, Navigate } from "react-router-dom";
import { AppShellWithNav } from "../components/AppShellWithNav";
import { TodayStatDeck } from "../components/TodayStatDeck";
import { AvatarCompanion } from "../companion/AvatarCompanion";
import { companionMetricsFromUser } from "../companion/metrics";
import { CompanionEvolutionFrame } from "../components/CompanionEvolutionFrame";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../i18n/I18nProvider";
import { isYesterday, todayLocal } from "../lib/dates";
import { trackReturnNextDay } from "../lib/analytics";
import { calculateCurrentLevelProgress, updateCompanionStage } from "../lib/mvpProgression";
import { companionDisplayName } from "../companion/displayName";

export default function Home() {
  const { user, logout } = useAuth();
  const { t } = useI18n();
  if (!user) return <Navigate to="/" replace />;
  const me = user;

  const today = todayLocal();
  const checkedInToday = me.last_checkin_date === today;
  const scoreToday = checkedInToday ? me.latest_score : null;
  const levelProgress = calculateCurrentLevelProgress(me.avatar_exp);
  const stage = updateCompanionStage(me.avatar_level);

  useEffect(() => {
    if (!me.last_checkin_date) return;
    if (isYesterday(me.last_checkin_date, today)) {
      trackReturnNextDay(me.id, today, me.last_checkin_date);
    }
  }, [me.id, me.last_checkin_date, today]);

  return (
    <AppShellWithNav>
      <div className="header-row">
        <div>
          <h1>{t("home.greeting", { name: me.display_name })}</h1>
          <p className="subtle">{t("home.subtitle")}</p>
        </div>
        <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
          <Link to="/account" className="btn btn-ghost" style={{ width: "auto", padding: "10px 12px", fontSize: "0.85rem" }}>
            {t("nav.account")}
          </Link>
          <button type="button" className="btn btn-ghost" onClick={logout} style={{ width: "auto", padding: "10px 12px", fontSize: "0.85rem" }}>
            {t("nav.logout")}
          </button>
        </div>
      </div>

      <div className="card">
        <h2>{t("home.today")}</h2>
        <TodayStatDeck user={user} checkedInToday={checkedInToday} scoreToday={scoreToday} />
        <p style={{ marginTop: 12, marginBottom: 0 }}>
          <Link to="/calendar">{t("home.linkCalendar")}</Link>
        </p>
      </div>

      <div className="card">
        <h2>{companionDisplayName(me, (id) => t(`companion.name.${id}`))}</h2>
        <p className="subtle" style={{ marginBottom: 12 }}>
          {t("companion.cardHelp")}
        </p>
        <div className="companion-arena">
          <CompanionEvolutionFrame user={user}>
            <AvatarCompanion
              companionId={me.companion_id}
              metrics={companionMetricsFromUser(me)}
              size="lg"
            />
          </CompanionEvolutionFrame>
        </div>
        <div className="stat-grid">
          <div className="stat">
            <div className="label">{t("home.avatarLevel")}</div>
            <div className="value">{me.avatar_level}</div>
          </div>
          <div className="stat">
            <div className="label">{t("growth.currentStage")}</div>
            <div className="value">{t(`evolution.stage.${stage.stage}`)}</div>
          </div>
          <div className="stat">
            <div className="label">{t("home.avatarExp")}</div>
            <div className="value">{me.avatar_exp}</div>
          </div>
          <div className="stat">
            <div className="label">{t("growth.nextEvolution")}</div>
            <div className="value">{stage.nextEvolutionLevel ?? 100}</div>
          </div>
        </div>
        <p className="subtle" style={{ marginTop: 10, marginBottom: 0 }}>
          {t("growth.levelProgress", {
            cur: levelProgress.currentXpInLevel,
            need: levelProgress.xpNeededForNextLevel,
          })}
        </p>
      </div>

      {checkedInToday ? (
        <p className="subtle" style={{ marginTop: 14, textAlign: "center" }}>
          {t("home.checkedInToday")}
        </p>
      ) : (
        <Link
          to="/checkin"
          className="btn btn-primary"
          style={{ marginTop: 14, textAlign: "center", textDecoration: "none" }}
        >
          {t("home.startCheckin")}
        </Link>
      )}

      <Link
        to="/feedback"
        className="btn btn-ghost"
        style={{ marginTop: 10, textAlign: "center", textDecoration: "none" }}
      >
        {t("feedback.quickBtn")}
      </Link>
    </AppShellWithNav>
  );
}
