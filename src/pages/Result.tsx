import { Link, Navigate, useLocation } from "react-router-dom";
import { AvatarCompanion } from "../companion/AvatarCompanion";
import { companionMetricsFromStats } from "../companion/metrics";
import { CompanionEvolutionFrame } from "../components/CompanionEvolutionFrame";
import { useI18n } from "../i18n/I18nProvider";
import type { CheckInResultState } from "../types";
import { companionDisplayName, sanitizeCompanionNickname } from "../companion/displayName";
import { useAuth } from "../context/AuthContext";

function CoachDetailCard({ d }: { d: NonNullable<CheckInResultState["coach_detail"]> }) {
  return (
    <div className="coach-detail">
      <p>{d.training}</p>
      <p>{d.nutrition}</p>
      <p>{d.recovery}</p>
      <p>{d.tomorrow_focus}</p>
      <p style={{ marginBottom: 0 }}>{d.action_step}</p>
    </div>
  );
}

export default function Result() {
  const { t } = useI18n();
  const { user } = useAuth();
  const location = useLocation();
  const state = location.state as CheckInResultState | undefined;

  if (!state) {
    return <Navigate to="/home" replace />;
  }

  const companionId = state.companion_id ?? "blob";
  const buddyTitle =
    sanitizeCompanionNickname(state.companion_nickname) ??
    (user && user.companion_id === companionId
      ? companionDisplayName(user, (id) => t(`companion.name.${id}`))
      : t(`companion.name.${companionId}`));
  const metrics = companionMetricsFromStats({
    avatar_strength: typeof state.avatar_strength === "number" ? state.avatar_strength : 0,
    avatar_health: typeof state.avatar_health === "number" ? state.avatar_health : 0,
    avatar_recovery: typeof state.avatar_recovery === "number" ? state.avatar_recovery : 0,
    avatar_level: typeof state.avatar_level === "number" ? state.avatar_level : 1,
  });
  const g = state.growth;

  return (
    <div className="app-shell">
      <div className="header-row">
        <div>
          <h1>{t("result.title")}</h1>
          <p className="subtle">{t("result.subtitle")}</p>
        </div>
      </div>

      <div className="card">
        <h2 style={{ color: "var(--text)" }}>{buddyTitle}</h2>
        <p className="subtle" style={{ marginTop: 4, marginBottom: 12 }}>
          {t("result.companionTitle")}
        </p>
        <div className="companion-arena companion-arena--result">
          <CompanionEvolutionFrame user={{ avatar_level: metrics.level }}>
            <AvatarCompanion companionId={companionId} metrics={metrics} celebrate size="lg" />
          </CompanionEvolutionFrame>
        </div>
        {g && (g.levelUp || g.dStrength > 0 || g.dHealth > 0 || g.dRecovery > 0) ? (
          <div className="companion-growth-badges">
            {g.levelUp ? <span className="growth-pill growth-pill--level">{t("result.levelUpBadge")}</span> : null}
            {g.dStrength > 0 ? (
              <span className="growth-pill">{t("result.growthStrength", { n: g.dStrength })}</span>
            ) : null}
            {g.dHealth > 0 ? (
              <span className="growth-pill">{t("result.growthHealth", { n: g.dHealth })}</span>
            ) : null}
            {g.dRecovery > 0 ? (
              <span className="growth-pill">{t("result.growthRecovery", { n: g.dRecovery })}</span>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="card">
        <div className="stat-grid">
          <div className="stat">
            <div className="label">{t("home.disciplineScore")}</div>
            <div className="value">{state.discipline_score}</div>
          </div>
          <div className="stat">
            <div className="label">{t("result.expGained")}</div>
            <div className="value">+{state.exp_gained}</div>
          </div>
          <div className="stat">
            <div className="label">{t("home.avatarLevel")}</div>
            <div className="value">{state.avatar_level}</div>
          </div>
          <div className="stat">
            <div className="label">{t("home.avatarExp")}</div>
            <div className="value">{state.avatar_exp}</div>
          </div>
        </div>
        <div className="stat" style={{ marginTop: 10 }}>
          <div className="label">{t("home.streak")}</div>
          <div className="value">{t("home.days", { n: state.streak_count })}</div>
        </div>
      </div>

      <div className="card">
        <h2 style={{ color: "var(--text)" }}>{t("result.coachTitle")}</h2>
        {state.coach_detail ? (
          <CoachDetailCard d={state.coach_detail} />
        ) : (
          <p style={{ margin: 0, lineHeight: 1.55 }}>{state.ai_summary}</p>
        )}
      </div>

      <Link
        to="/home"
        className="btn btn-primary"
        style={{ marginTop: 8, textAlign: "center", textDecoration: "none" }}
      >
        {t("nav.backHome")}
      </Link>
    </div>
  );
}
