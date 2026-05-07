import { Link, Navigate } from "react-router-dom";
import { AppShellWithNav } from "../components/AppShellWithNav";
import { AvatarCompanion } from "../companion/AvatarCompanion";
import { companionMetricsFromUser } from "../companion/metrics";
import { CompanionEvolutionFrame } from "../components/CompanionEvolutionFrame";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../i18n/I18nProvider";
import {
  calculateCompanionStage,
  calculateCurrentLevelProgress,
  calculateMinorVisualUpgrade,
  calculateNextEvolutionLevel,
} from "../lib/mvpProgression";
import { companionDisplayName } from "../companion/displayName";

export default function CompanionGrowth() {
  const { user } = useAuth();
  const { t } = useI18n();
  if (!user) return <Navigate to="/" replace />;

  const progress = calculateCurrentLevelProgress(user.avatar_exp);
  const stage = calculateCompanionStage(user.avatar_level);
  const minor = calculateMinorVisualUpgrade(user.avatar_level);
  const nextEvo = calculateNextEvolutionLevel(user.avatar_level);

  return (
    <AppShellWithNav>
      <div className="header-row">
        <div>
          <h1>{t("growth.title")}</h1>
          <p className="subtle">{t("growth.subtitle")}</p>
        </div>
      </div>

      <div className="card">
        <h2 style={{ color: "var(--text)", marginTop: 0, marginBottom: 12 }}>
          {companionDisplayName(user, (id) => t(`companion.name.${id}`))}
        </h2>
        <div className="companion-arena">
          <CompanionEvolutionFrame user={user}>
            <AvatarCompanion
              companionId={user.companion_id}
              metrics={companionMetricsFromUser(user)}
              size="lg"
            />
          </CompanionEvolutionFrame>
        </div>
        <div className="stat-grid">
          <div className="stat">
            <div className="label">{t("growth.currentStage")}</div>
            <div className="value">{t(`evolution.stage.${stage}`)}</div>
          </div>
          <div className="stat">
            <div className="label">{t("home.avatarLevel")}</div>
            <div className="value">{user.avatar_level}</div>
          </div>
          <div className="stat">
            <div className="label">{t("growth.minorUpgrade")}</div>
            <div className="value">{minor}/10</div>
          </div>
          <div className="stat">
            <div className="label">{t("growth.nextEvolution")}</div>
            <div className="value">{nextEvo ?? 100}</div>
          </div>
        </div>
        <p className="subtle" style={{ marginTop: 10 }}>
          {t("growth.levelProgress", {
            cur: progress.currentXpInLevel,
            need: progress.xpNeededForNextLevel,
          })}
        </p>
      </div>

      <div className="card">
        <h2>{t("growth.timelineTitle")}</h2>
        <ul className="report-list">
          {Array.from({ length: 10 }).map((_, idx) => {
            const s = idx + 1;
            const lo = s === 1 ? 1 : (s - 1) * 10;
            const hi = s === 10 ? 100 : s * 10 - 1;
            const unlocked = user.avatar_level >= lo;
            return (
              <li key={s}>
                <strong>{t(`evolution.stage.${s}`)}</strong> · Lv.{lo}-{hi} ·{" "}
                {unlocked ? t("growth.unlocked") : t("growth.locked")}
              </li>
            );
          })}
        </ul>
      </div>

      <Link
        to="/home"
        className="btn btn-ghost"
        style={{ marginTop: 12, textAlign: "center", textDecoration: "none" }}
      >
        {t("nav.backHome")}
      </Link>
    </AppShellWithNav>
  );
}
