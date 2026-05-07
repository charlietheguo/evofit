import { useMemo } from "react";
import { Link, Navigate } from "react-router-dom";
import { AppShellWithNav } from "../components/AppShellWithNav";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../i18n/I18nProvider";
import { clearAnalyticsEvents, readEvents } from "../lib/analytics";
import { clearFeedback, readFeedback } from "../lib/feedbackStore";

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

export default function BetaAdmin() {
  const { user } = useAuth();
  const { t } = useI18n();
  if (!user) return <Navigate to="/auth" replace />;

  const events = useMemo(() => readEvents(), []);
  const feedback = useMemo(() => readFeedback(), []);

  function exportEventsJson() {
    downloadText("evofit-analytics.json", JSON.stringify(events, null, 2), "application/json");
  }

  function exportEventsCsv() {
    const lines = [toCsvRow(["name", "at", "payload_json"])];
    for (const e of events) lines.push(toCsvRow([e.name, e.at, JSON.stringify(e.payload)]));
    downloadText("evofit-analytics.csv", lines.join("\n"), "text/csv;charset=utf-8");
  }

  function exportFeedbackJson() {
    downloadText("evofit-feedback.json", JSON.stringify(feedback, null, 2), "application/json");
  }

  function exportFeedbackCsv() {
    const lines = [toCsvRow(["id", "userId", "displayName", "message", "createdAt"])];
    for (const f of feedback) {
      lines.push(toCsvRow([f.id, f.userId, f.displayName, f.message, f.createdAt]));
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
