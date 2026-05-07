import { useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { AppShellWithNav } from "../components/AppShellWithNav";
import { ProUpgradePrompt } from "../components/ProUpgradePrompt";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../i18n/I18nProvider";
import { isPro } from "../lib/plan";
import {
  addMeal,
  addWorkout,
  deleteMeal,
  deleteWorkout,
  listMeals,
  listWorkouts,
} from "../lib/templatesStore";

export default function Templates() {
  const { user } = useAuth();
  const { t } = useI18n();
  const uid = user?.id ?? "";
  const pro = user ? isPro(user) : false;
  const [mealName, setMealName] = useState("");
  const [mealNotes, setMealNotes] = useState("");
  const [woName, setWoName] = useState("");
  const [woNotes, setWoNotes] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [, bump] = useState(0);

  const meals = useMemo(() => (uid ? listMeals(uid) : []), [uid, bump]);
  const workouts = useMemo(() => (uid ? listWorkouts(uid) : []), [uid, bump]);

  if (!user) return <Navigate to="/" replace />;

  function refresh() {
    bump((n) => n + 1);
  }

  function onAddMeal(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    const r = addMeal(uid, mealName, mealNotes, pro);
    if (!r.ok) {
      setErr(t("templates.limitError"));
      return;
    }
    setMealName("");
    setMealNotes("");
    refresh();
  }

  function onAddWorkout(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    const r = addWorkout(uid, woName, woNotes, pro);
    if (!r.ok) {
      setErr(t("templates.limitError"));
      return;
    }
    setWoName("");
    setWoNotes("");
    refresh();
  }

  return (
    <AppShellWithNav>
      <div className="header-row">
        <div>
          <h1>{t("templates.title")}</h1>
          <p className="subtle">
            {pro ? t("templates.subtitlePro") : t("templates.subtitleFree")}
          </p>
        </div>
      </div>

      {err ? (
        <div className="card">
          <div className="banner-error" style={{ marginBottom: 0 }}>
            {err}
          </div>
          <ProUpgradePrompt
            title={t("templates.paywallTitle")}
            featureName={t("templates.paywallFeature")}
            description={t("templates.paywallDesc")}
            onLater={() => setErr(null)}
          />
        </div>
      ) : null}

      <div className="card">
        <h2>{t("templates.mealsTitle", { n: meals.length })}</h2>
        <ul className="template-list">
          {meals.map((m) => (
            <li key={m.id} className="template-row">
              <div>
                <strong>{m.name}</strong>
                {m.notes ? <p className="subtle" style={{ margin: "4px 0 0" }}>{m.notes}</p> : null}
              </div>
              <button type="button" className="btn-text-danger" onClick={() => { deleteMeal(m.id, uid); refresh(); }}>
                {t("templates.delete")}
              </button>
            </li>
          ))}
        </ul>
        <form onSubmit={onAddMeal}>
          <div className="field">
            <label>{t("templates.name")}</label>
            <input value={mealName} onChange={(e) => setMealName(e.target.value)} placeholder={t("templates.mealNamePh")} />
          </div>
          <div className="field">
            <label>{t("templates.notes")}</label>
            <input value={mealNotes} onChange={(e) => setMealNotes(e.target.value)} placeholder={t("templates.mealNotesPh")} />
          </div>
          <button type="submit" className="btn btn-primary">
            {t("templates.addMeal")}
          </button>
        </form>
      </div>

      <div className="card">
        <h2>{t("templates.workoutsTitle", { n: workouts.length })}</h2>
        <ul className="template-list">
          {workouts.map((w) => (
            <li key={w.id} className="template-row">
              <div>
                <strong>{w.name}</strong>
                {w.notes ? <p className="subtle" style={{ margin: "4px 0 0" }}>{w.notes}</p> : null}
              </div>
              <button type="button" className="btn-text-danger" onClick={() => { deleteWorkout(w.id, uid); refresh(); }}>
                {t("templates.delete")}
              </button>
            </li>
          ))}
        </ul>
        <form onSubmit={onAddWorkout}>
          <div className="field">
            <label>{t("templates.name")}</label>
            <input value={woName} onChange={(e) => setWoName(e.target.value)} placeholder={t("templates.woNamePh")} />
          </div>
          <div className="field">
            <label>{t("templates.notes")}</label>
            <input value={woNotes} onChange={(e) => setWoNotes(e.target.value)} placeholder={t("templates.woNotesPh")} />
          </div>
          <button type="submit" className="btn btn-primary">
            {t("templates.addWorkout")}
          </button>
        </form>
      </div>

      <Link to="/account" className="btn btn-ghost" style={{ marginTop: 12, textAlign: "center", textDecoration: "none" }}>
        {t("templates.linkAccount")}
      </Link>
    </AppShellWithNav>
  );
}
