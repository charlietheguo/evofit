import { NavLink } from "react-router-dom";
import type { ReactNode } from "react";
import { useI18n } from "../i18n/I18nProvider";

export function AppShellWithNav({ children }: { children: ReactNode }) {
  const { t } = useI18n();

  return (
    <>
      <div className="app-shell app-shell--with-nav">{children}</div>
      <nav className="bottom-nav" aria-label="Primary">
        <NavLink
          to="/home"
          className={({ isActive }) => (isActive ? "bottom-nav__link is-active" : "bottom-nav__link")}
          end
        >
          {t("nav.home")}
        </NavLink>
        <NavLink
          to="/friends"
          className={({ isActive }) => (isActive ? "bottom-nav__link is-active" : "bottom-nav__link")}
        >
          {t("nav.friends")}
        </NavLink>
        <NavLink
          to="/rankings"
          className={({ isActive }) => (isActive ? "bottom-nav__link is-active" : "bottom-nav__link")}
        >
          {t("nav.rankings")}
        </NavLink>
        <NavLink
          to="/calendar"
          className={({ isActive }) => (isActive ? "bottom-nav__link is-active" : "bottom-nav__link")}
        >
          {t("nav.calendar")}
        </NavLink>
        <NavLink
          to="/account"
          className={({ isActive }) => (isActive ? "bottom-nav__link is-active" : "bottom-nav__link")}
        >
          {t("nav.account")}
        </NavLink>
      </nav>
    </>
  );
}
