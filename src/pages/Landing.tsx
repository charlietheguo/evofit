import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../i18n/I18nProvider";

export default function Landing() {
  const { user } = useAuth();
  const { t } = useI18n();
  if (user) return <Navigate to="/home" replace />;

  return (
    <div className="app-shell landing-shell">
      <div className="landing-hero card">
        <h1 className="landing-title">{t("landing.title")}</h1>
        <p className="landing-tagline">{t("landing.tagline")}</p>
        <p className="subtle">{t("landing.subtitle")}</p>
        <div className="landing-actions">
          <Link to="/auth" className="btn btn-primary" style={{ textAlign: "center", textDecoration: "none" }}>
            {t("landing.ctaStart")}
          </Link>
          <Link to="/auth" className="btn btn-ghost" style={{ textAlign: "center", textDecoration: "none" }}>
            {t("landing.ctaLogin")}
          </Link>
        </div>
      </div>

    </div>
  );
}
