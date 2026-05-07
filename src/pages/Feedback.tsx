import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { AppShellWithNav } from "../components/AppShellWithNav";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../i18n/I18nProvider";
import { appendFeedback } from "../lib/feedbackStore";

export default function Feedback() {
  const { user } = useAuth();
  const { t } = useI18n();
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState(false);

  if (!user) return <Navigate to="/auth" replace />;
  const me = user;

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = message.trim();
    if (!text) return;
    appendFeedback({
      id: crypto.randomUUID(),
      userId: me.id,
      displayName: me.display_name,
      message: text,
      createdAt: new Date().toISOString(),
    });
    setMessage("");
    setSaved(true);
  }

  return (
    <AppShellWithNav>
      <div className="header-row">
        <div>
          <h1>{t("feedback.title")}</h1>
          <p className="subtle">{t("feedback.subtitle")}</p>
        </div>
      </div>

      <div className="card">
        <form onSubmit={onSubmit}>
          <div className="field">
            <label htmlFor="feedback-message">{t("feedback.messageLabel")}</label>
            <textarea
              id="feedback-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t("feedback.placeholder")}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            {t("feedback.submit")}
          </button>
        </form>
        {saved ? <p className="subtle" style={{ marginBottom: 0 }}>{t("feedback.saved")}</p> : null}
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
