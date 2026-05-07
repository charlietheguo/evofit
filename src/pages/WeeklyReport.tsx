import { useMemo } from "react";
import { Link, Navigate } from "react-router-dom";
import { AppShellWithNav } from "../components/AppShellWithNav";
import { ProUpgradePrompt } from "../components/ProUpgradePrompt";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../i18n/I18nProvider";
import { buildWeeklyDisciplineSignals } from "../lib/discipline";
import { addDaysLocal, startOfWeekMonday, todayLocal } from "../lib/dates";
import { isPro } from "../lib/plan";
import { buildWeeklyReport } from "../lib/weeklyReport";
import { actionLogsForUser, checkinsForUser } from "../lib/storage";

export default function WeeklyReport() {
  const { user } = useAuth();
  const { t, locale } = useI18n();
  const today = todayLocal();

  const report = useMemo(() => {
    if (!user) return buildWeeklyReport([], locale);
    const start = startOfWeekMonday(today);
    const week = checkinsForUser(user.id).filter((c) => c.date >= start && c.date <= today);
    return buildWeeklyReport(week, locale);
  }, [user, today, locale]);

  const identity = useMemo<{
    consistencyScore: number;
    disciplineDelta: number;
    totalHealthyActions: number;
    healthierThanLastWeek: boolean;
    encouragement: string;
    evolved: boolean;
    lastWeekActions: number;
  }>(() => {
    if (!user) {
      return {
        ...buildWeeklyDisciplineSignals({
          thisWeekActions: 0,
          lastWeekActions: 0,
          thisWeekScore: 0,
          lastWeekScore: 0,
        }),
        evolved: false,
        lastWeekActions: 0,
      };
    }
    const start = startOfWeekMonday(today);
    const lastStart = addDaysLocal(start, -7);
    const lastEnd = addDaysLocal(start, -1);
    const thisWeekActions = actionLogsForUser(user.id).filter((a) => a.date >= start && a.date <= today);
    const lastWeekActions = actionLogsForUser(user.id).filter(
      (a) => a.date >= lastStart && a.date <= lastEnd,
    );
    const thisWeekCheckins = checkinsForUser(user.id).filter((c) => c.date >= start && c.date <= today);
    const lastWeekCheckins = checkinsForUser(user.id).filter(
      (c) => c.date >= lastStart && c.date <= lastEnd,
    );
    const avgThis =
      thisWeekCheckins.length > 0
        ? thisWeekCheckins.reduce((sum, c) => sum + c.discipline_score, 0) / thisWeekCheckins.length
        : 0;
    const avgLast =
      lastWeekCheckins.length > 0
        ? lastWeekCheckins.reduce((sum, c) => sum + c.discipline_score, 0) / lastWeekCheckins.length
        : 0;
    return {
      ...buildWeeklyDisciplineSignals({
        thisWeekActions: thisWeekActions.length,
        lastWeekActions: lastWeekActions.length,
        thisWeekScore: avgThis,
        lastWeekScore: avgLast,
      }),
      evolved: thisWeekActions.some((a) => a.evolution_stage_after > 1),
      lastWeekActions: lastWeekActions.length,
    };
  }, [user, today]);

  if (!user) return <Navigate to="/" replace />;

  const pro = isPro(user);

  return (
    <AppShellWithNav>
      <div className="header-row">
        <div>
          <h1>{t("weekly.title")}</h1>
          <p className="subtle">{t("weekly.subtitle")}</p>
        </div>
      </div>

      {!pro ? (
        <div className="card">
          <ProUpgradePrompt
            title={t("weekly.paywallTitle")}
            featureName={t("weekly.paywallFeature")}
            description={t("weekly.paywallDesc")}
          />
        </div>
      ) : (
        <div className="card">
          <p className="subtle" style={{ marginTop: 0 }}>
            {t(identity.encouragement)}
          </p>
          <p className="subtle" style={{ marginTop: 0 }}>
            {t("identity.scoreImproved", { n: identity.disciplineDelta })}
          </p>
          <p className="subtle" style={{ marginTop: 0 }}>
            {t("identity.actionsVsLastWeek", {
              now: identity.totalHealthyActions,
              prev: identity.lastWeekActions,
            })}
          </p>
          {identity.evolved ? (
            <p className="subtle" style={{ marginTop: 0 }}>
              {t("identity.newForm")}
            </p>
          ) : null}
          <div className="stat-grid">
            <div className="stat">
              <div className="label">{t("weekly.lblCheckins")}</div>
              <div className="value">{report?.checkin_count ?? 0}</div>
            </div>
            <div className="stat">
              <div className="label">{t("weekly.lblWorkoutCount")}</div>
              <div className="value">{report?.workout_count ?? 0}</div>
            </div>
            <div className="stat">
              <div className="label">{t("weekly.lblMealCount")}</div>
              <div className="value">{report?.meal_checkin_count ?? 0}</div>
            </div>
            <div className="stat">
              <div className="label">{t("weekly.lblSleepCount")}</div>
              <div className="value">{report?.sleep_checkin_count ?? 0}</div>
            </div>
            <div className="stat">
              <div className="label">{t("weekly.lblAvg")}</div>
              <div className="value">{report?.avg_discipline_score ?? 0}</div>
            </div>
            <div className="stat">
              <div className="label">{t("identity.consistencyScore")}</div>
              <div className="value">{identity.consistencyScore}</div>
            </div>
            <div className="stat">
              <div className="label">{t("weekly.lblXpEarned")}</div>
              <div className="value">{report?.total_xp_earned ?? 0}</div>
            </div>
            <div className="stat">
              <div className="label">{t("weekly.lblLevelGain")}</div>
              <div className="value">+{report?.level_gain ?? 0}</div>
            </div>
          </div>
          <p className="subtle" style={{ marginTop: 10, marginBottom: 0 }}>
            {report?.growth_summary}
          </p>
          <ul className="report-list">
            <li>
              <strong>{t("weekly.lblWorkout")}</strong> {report?.workout_consistency}
            </li>
            <li>
              <strong>{t("weekly.lblNutrition")}</strong> {report?.nutrition_consistency}
            </li>
            <li>
              <strong>{t("weekly.lblSleep")}</strong> {report?.sleep_pattern}
            </li>
            <li>
              <strong>{t("weekly.lblBest")}</strong> {report?.best_day}
            </li>
            <li>
              <strong>{t("weekly.lblWeak")}</strong> {report?.main_weakness}
            </li>
            <li>
              <strong>{t("weekly.lblNext")}</strong> {report?.next_week_focus}
            </li>
          </ul>
        </div>
      )}

      <Link to="/account" className="btn btn-ghost" style={{ marginTop: 12, textAlign: "center", textDecoration: "none" }}>
        {t("weekly.linkAccount")}
      </Link>
    </AppShellWithNav>
  );
}
