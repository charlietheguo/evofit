import { useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../i18n/I18nProvider";
import { labelEnergy, labelNutrition, labelSleep, labelWorkout } from "../lib/choiceLabels";
import { trackEvent } from "../lib/analytics";
import { calculateCompanionStage } from "../lib/mvpProgression";
import { appendCheckin } from "../lib/storage";
import { applyCheckIn } from "../lib/scoring";
import { todayLocal } from "../lib/dates";
import type {
  CheckInResultState,
  EnergyStatus,
  NutritionStatus,
  SleepStatus,
  WorkoutStatus,
} from "../types";

const WORKOUTS: WorkoutStatus[] = [
  "Rest Day",
  "Light Workout",
  "Normal Workout",
  "Hard Workout",
];
const NUTRITION: NutritionStatus[] = ["Clean", "Okay", "Messy", "Overeating"];
const SLEEP: SleepStatus[] = ["Good", "Okay", "Bad"];
const ENERGY: EnergyStatus[] = ["High", "Normal", "Low"];

export default function CheckIn() {
  const { user, saveUser } = useAuth();
  const { t, locale } = useI18n();
  const navigate = useNavigate();
  const [workout, setWorkout] = useState<WorkoutStatus>("Rest Day");
  const [nutrition, setNutrition] = useState<NutritionStatus>("Okay");
  const [sleep, setSleep] = useState<SleepStatus>("Okay");
  const [energy, setEnergy] = useState<EnergyStatus>("Normal");
  const [note, setNote] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const submitLock = useRef(false);

  if (!user) return <Navigate to="/" replace />;

  const today = todayLocal();
  const already = user.last_checkin_date === today;

  if (already) {
    return (
      <div className="app-shell">
        <div className="header-row">
          <div>
            <h1>{t("checkin.doneTitle")}</h1>
            <p className="subtle">{t("checkin.doneSubtitle")}</p>
          </div>
        </div>
        <div className="card">
          <p style={{ margin: 0, lineHeight: 1.5 }}>{t("checkin.doneBody")}</p>
        </div>
        <Link
          to="/home"
          className="btn btn-primary"
          style={{ marginTop: 12, textAlign: "center", textDecoration: "none" }}
        >
          {t("nav.backHome")}
        </Link>
      </div>
    );
  }

  const currentUser = user;

  function onComplete() {
    if (submitLock.current) return;
    setFormError(null);
    submitLock.current = true;
    const before = currentUser;
    const out = applyCheckIn({
      user: currentUser,
      workout,
      nutrition,
      sleep,
      energy,
      note,
      locale,
    });
    if ("error" in out) {
      submitLock.current = false;
      if (out.error === "duplicate_checkin") setFormError(t("checkin.errorDuplicate"));
      return;
    }
    appendCheckin(out.checkin);
    saveUser(out.user);
    trackEvent("daily_checkin_completed", {
      user_id: out.user.id,
      date: out.checkin.date,
      score: out.checkin.discipline_score,
    });
    trackEvent("xp_earned", {
      user_id: out.user.id,
      gained_xp: out.checkin.exp_gained,
      total_xp: out.user.avatar_exp,
    });
    if (out.user.avatar_level > before.avatar_level) {
      trackEvent("level_up", {
        user_id: out.user.id,
        from_level: before.avatar_level,
        to_level: out.user.avatar_level,
      });
    }
    const beforeStage = calculateCompanionStage(before.avatar_level);
    const afterStage = calculateCompanionStage(out.user.avatar_level);
    if (afterStage > beforeStage) {
      trackEvent("companion_evolved", {
        user_id: out.user.id,
        from_stage: beforeStage,
        to_stage: afterStage,
      });
    }
    const growth = {
      dStrength: out.user.avatar_strength - before.avatar_strength,
      dHealth: out.user.avatar_health - before.avatar_health,
      dRecovery: out.user.avatar_recovery - before.avatar_recovery,
      levelUp: out.user.avatar_level > before.avatar_level,
    };
    const state: CheckInResultState = {
      discipline_score: out.checkin.discipline_score,
      exp_gained: out.checkin.exp_gained,
      avatar_level: out.user.avatar_level,
      avatar_exp: out.user.avatar_exp,
      streak_count: out.user.streak_count,
      avatar_strength: out.user.avatar_strength,
      avatar_health: out.user.avatar_health,
      avatar_recovery: out.user.avatar_recovery,
      companion_id: out.user.companion_id,
      companion_nickname: out.user.companion_nickname,
      growth,
      ai_summary: out.checkin.ai_summary,
    };
    navigate("/result", { state });
  }

  return (
    <div className="app-shell">
      <div className="header-row">
        <div>
          <h1>{t("checkin.title")}</h1>
          <p className="subtle">{t("checkin.subtitle")}</p>
        </div>
        <Link to="/home" className="btn btn-ghost" style={{ width: "auto", padding: "10px 12px", fontSize: "0.85rem" }}>
          {t("nav.home")}
        </Link>
      </div>

      {formError ? <div className="banner-error">{formError}</div> : null}

      <section className="card">
        <h2>{t("checkin.sectionWorkout")}</h2>
        {WORKOUTS.map((w) => (
          <button
            key={w}
            type="button"
            className={`choice ${workout === w ? "selected" : ""}`}
            onClick={() => setWorkout(w)}
          >
            {labelWorkout(locale, w)}
          </button>
        ))}
      </section>

      <section className="card">
        <h2>{t("checkin.sectionNutrition")}</h2>
        {NUTRITION.map((n) => (
          <button
            key={n}
            type="button"
            className={`choice ${nutrition === n ? "selected" : ""}`}
            onClick={() => setNutrition(n)}
          >
            {labelNutrition(locale, n)}
          </button>
        ))}
      </section>

      <section className="card">
        <h2>{t("checkin.sectionSleep")}</h2>
        {SLEEP.map((s) => (
          <button
            key={s}
            type="button"
            className={`choice ${sleep === s ? "selected" : ""}`}
            onClick={() => setSleep(s)}
          >
            {labelSleep(locale, s)}
          </button>
        ))}
      </section>

      <section className="card">
        <h2>{t("checkin.sectionEnergy")}</h2>
        {ENERGY.map((e) => (
          <button
            key={e}
            type="button"
            className={`choice ${energy === e ? "selected" : ""}`}
            onClick={() => setEnergy(e)}
          >
            {labelEnergy(locale, e)}
          </button>
        ))}
      </section>

      <section className="card">
        <h2>{t("checkin.optionalNote")}</h2>
        <textarea
          placeholder={t("checkin.notePlaceholder")}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </section>

      <button
        type="button"
        className="btn btn-primary"
        style={{ marginTop: 4 }}
        onClick={onComplete}
      >
        {t("checkin.submit")}
      </button>
    </div>
  );
}
