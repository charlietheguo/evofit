import { useI18n } from "../i18n/I18nProvider";
import type { Locale } from "../i18n/locale";

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useI18n();

  function pick(next: Locale) {
    setLocale(next);
  }

  return (
    <div className="lang-switcher" role="navigation" aria-label="Language">
      <button
        type="button"
        className={`lang-switcher__btn ${locale === "en" ? "is-active" : ""}`}
        onClick={() => pick("en")}
      >
        {t("lang.en")}
      </button>
      <span className="lang-switcher__sep" aria-hidden>
        |
      </span>
      <button
        type="button"
        className={`lang-switcher__btn ${locale === "zh" ? "is-active" : ""}`}
        onClick={() => pick("zh")}
      >
        {t("lang.zh")}
      </button>
    </div>
  );
}
