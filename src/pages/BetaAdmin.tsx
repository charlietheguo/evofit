import { useMemo } from "react";
import { Link, Navigate } from "react-router-dom";
import { AppShellWithNav } from "../components/AppShellWithNav";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../i18n/I18nProvider";
import { isAdminUser } from "../lib/admin";
import { clearAnalyticsEvents, readEvents } from "../lib/analytics";
import { clearFeedback, readFeedback } from "../lib/feedbackStore";
import { loadCheckins, loadUsers } from "../lib/storage";
import type { DailyCheckin, User } from "../types";

function downloadText(filename: string, body: string, mime = "text/plain;charset=utf-8") {
  const blob = new Blob([body], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function toCsvRow(values: (string | number)[]): string {
  return values
    .map((v) => {
      const s = String(v ?? "");
      const escaped = s.replaceAll('"', '""');
      return `"${escaped}"`;
    })
    .join(",");
}

function checkinsWithNames(checkins: DailyCheckin[], usersById: Record<string, User>) {
  return checkins.map((c) => ({
    ...c,
    display_name: usersById[c.userId]?.display_name ?? "",
  }));
}

function exportProfilesJson(users: User[]) {
  const rows = users.map((u) => {
    const { id: _id, ...rest } = u;
    return rest;
  });
  downloadText("evofit-profiles.json", JSON.stringify(rows, null, 2), "application/json");
}

function exportProfilesCsv(users: User[]) {
  const lines = [
    toCsvRow(["display_name", "email", "joined_at", "plan", "streak_count", "companion_id", "last_checkin_date"]),
  ];
  for (const u of users) {
    lines.push(
      toCsvRow([
        u.display_name,
        u.email ?? "",
        u.joined_at,
        u.plan,
        u.streak_count,
        u.companion_id,
        u.last_checkin_date ?? "",
      ]),
    );
  }
  downloadText("evofit-profiles.csv", lines.join("\n"), "text/csv;charset=utf-8");
}

type CheckinRow = ReturnType<typeof checkinsWithNames>[number];

function exportCheckinsJson(rows: CheckinRow[]) {
  const out = rows.map((r) => {
    const { id: _id, userId: _uid, ...rest } = r;
    return rest;
  });
  downloadText("evofit-checkins.json", JSON.stringify(out, null, 2), "application/json");
}

function exportCheckinsCsv(rows: CheckinRow[]) {
  const lines = [
    toCsvRow([
      "display_name",
      "date",
      "discipline_score",
      "exp_gained",
      "workout_status",
      "nutrition_status",
      "sleep_status",
      "energy_status",
      "note",
    ]),
  ];
  for (const r of rows) {
    lines.push(
      toCsvRow([
        r.display_name,
        r.date,
        r.discipline_score,
        r.exp_gained,
        r.workout_status,
        r.nutrition_status,
        r.sleep_status,
        r.energy_status,
        r.note,
      ]),
    );
  }
  downloadText("evofit-checkins.csv", lines.join("\n"), "text/csv;charset=utf-8");
}

export default function BetaAdmin() {
  const { user } = useAuth();
  const { t } = useI18n();
  if (!user) return <Navigate to="/auth" replace />;
  if (!isAdminUser(user)) return <Navigate to="/home" replace />;

  const events = useMemo(() => readEvents(), []);
  const feedback = useMemo(() => readFeedback(), []);
  const usersById = loadUsers();
  const profileList = Object.values(usersById);
  const checkins = loadCheckins();
  const checkinRows = checkinsWithNames(checkins, usersById);

  function exportEventsJson() {
    downloadText("evofit-analytics.json", JSON.stringify(events, null, 2), "application/json");
  }

  function exportEventsCsv() {
    const lines = [toCsvRow(["name", "at", "payload_json"])];
    for (const e of events) lines.push(toCsvRow([e.name, e.at, JSON.stringify(e.payload)]));
    downloadText("evofit-analytics.csv", lines.join("\n"), "text/csv;charset=utf-8");
  }

  function exportFeedbackJson() {
    const rows = feedback.map((f) => {
      const { id: _id, userId: _uid, ...rest } = f;
      return rest;
    });
    downloadText("evofit-feedback.json", JSON.stringify(rows, null, 2), "application/json");
  }

  function exportFeedbackCsv() {
    const lines = [toCsvRow(["displayName", "message", "createdAt"])];
    for (const f of feedback) {
      lines.push(toCsvRow([f.displayName, f.message, f.createdAt]));
    }
    downloadText("evofit-feedback.csv", lines.join("\n"), "text/csv;charset=utf-8");
  }

  function clearAll() {
    clearAnalyticsEvents();
    clearFeedback();
    window.location.reload();
  }

  return (
    <AppShellWithNav>
      <div className="header-row">
        <div>
          <h1>{t("betaAdmin.title")}</h1>
          <p className="subtle">{t("betaAdmin.subtitle")}</p>
        </div>
      </div>

      <div className="card">
        <div className="stat-grid">
          <div className="stat">
            <div className="label">{t("betaAdmin.profileCount")}</div>
            <div className="value">{profileList.length}</div>
          </div>
          <div className="stat">
            <div className="label">{t("betaAdmin.checkinCount")}</div>
            <div className="value">{checkins.length}</div>
          </div>
          <div className="stat">
            <div className="label">{t("betaAdmin.analyticsCount")}</div>
            <div className="value">{events.length}</div>
          </div>
          <div className="stat">
            <div className="label">{t("betaAdmin.feedbackCount")}</div>
            <div className="value">{feedback.length}</div>
          </div>
        </div>
      </div>

      <div className="card">
        <h2>{t("betaAdmin.profilesTitle")}</h2>
        <p className="subtle" style={{ marginTop: 0 }}>
          {t("betaAdmin.profilesDesc")}
        </p>
        <div className="dev-toggle-row">
          <button type="button" className="btn btn-ghost" onClick={() => exportProfilesJson(profileList)}>
            JSON
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => exportProfilesCsv(profileList)}>
            CSV
          </button>
        </div>
      </div>

      <div className="card">
        <h2>{t("betaAdmin.checkinsTitle")}</h2>
        <p className="subtle" style={{ marginTop: 0 }}>
          {t("betaAdmin.checkinsDesc")}
        </p>
        <div className="dev-toggle-row">
          <button type="button" className="btn btn-ghost" onClick={() => exportCheckinsJson(checkinRows)}>
            JSON
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => exportCheckinsCsv(checkinRows)}>
            CSV
          </button>
        </div>
      </div>

      <div className="card">
        <h2>{t("betaAdmin.analyticsExport")}</h2>
        <div className="dev-toggle-row">
          <button type="button" className="btn btn-ghost" onClick={exportEventsJson}>
            JSON
          </button>
          <button type="button" className="btn btn-ghost" onClick={exportEventsCsv}>
            CSV
          </button>
        </div>
      </div>

      <div className="card">
        <h2>{t("betaAdmin.feedbackExport")}</h2>
        <div className="dev-toggle-row">
          <button type="button" className="btn btn-ghost" onClick={exportFeedbackJson}>
            JSON
          </button>
          <button type="button" className="btn btn-ghost" onClick={exportFeedbackCsv}>
            CSV
          </button>
        </div>
      </div>

      <div className="card dev-card">
        <h2>{t("betaAdmin.dangerTitle")}</h2>
        <p className="subtle" style={{ marginTop: 0 }}>
          {t("betaAdmin.dangerDesc")}
        </p>
        <button type="button" className="btn btn-ghost" onClick={clearAll}>
          {t("betaAdmin.clearAll")}
        </button>
      </div>

      <Link
        to="/account"
        className="btn btn-ghost"
        style={{ marginTop: 12, textAlign: "center", textDecoration: "none" }}
      >
        {t("nav.account")}
      </Link>
    </AppShellWithNav>
  );
}
