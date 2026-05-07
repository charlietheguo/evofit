import { useNavigate } from "react-router-dom";
import { useI18n } from "../i18n/I18nProvider";

type Props = {
  title: string;
  description: string;
  featureName: string;
  onLater?: () => void;
};

export function ProUpgradePrompt({ title, description, featureName, onLater }: Props) {
  const navigate = useNavigate();
  const { t } = useI18n();

  return (
    <div className="pro-paywall">
      <div className="pro-paywall__lock" aria-hidden title="Locked" />
      <h3 className="pro-paywall__title">{title}</h3>
      <p className="pro-paywall__feature">{featureName}</p>
      <p className="pro-paywall__desc">{description}</p>
      <button type="button" className="btn btn-primary" onClick={() => navigate("/account")}>
        {t("paywall.upgrade")}
      </button>
      {onLater ? (
        <button type="button" className="btn btn-ghost" style={{ marginTop: 8 }} onClick={() => onLater()}>
          {t("paywall.later")}
        </button>
      ) : null}
    </div>
  );
}
