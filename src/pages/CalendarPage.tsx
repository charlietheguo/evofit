import { useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { AppShellWithNav } from "../components/AppShellWithNav";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../i18n/I18nProvider";
import {
  buildMonthGrid,
  calendarDisciplineScoreTier,
  isBeforeJoinDate,
  isDateInFuture,
  joinDateLocal,
  shiftMonth,
} from "../lib/calendarMonth";
import { todayLocal } from "../lib/dates";
import { checkinsForUser, countCheckinsByUserId } from "../lib/storage";
import type { DailyCheckin } from "../types";

/** Monday → Sunday labels (matches grid). */
function mondayFirstWeekdayLabels(locale: string): string[] {
  const loc = locale === "zh" ? "zh-CN" : "en-US";
  const ref = new Date(2024, 0, 1);
  const out: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(ref);
    d.setDate(ref.getDate() + i);
    out.push(d.toLocaleString(loc, { weekday: "short" }));
  }
  return out;
}

export default function CalendarPage() {
  const { user } = useAuth();
  const { t, locale } = useI18n();
  const now = new Date();
  const [viewY, setViewY] = useState(now.getFullYear());
  const [viewM, setViewM] = useState(now.getMonth());

  if (!user) return <Navigate to="/" replace />;

  const today = todayLocal();
  const joinDate = joinDateLocal(user.joined_at);
  const checkinRefreshKey = countCheckinsByUserId(user.id);
  const checkinByDate = useMemo(() => {
    const m = new Map<string, DailyCheckin>();
    for (const c of checkinsForUser(user.id)) {
      m.set(c.date, c);
    }
    return m;
  }, [user.id, checkinRefreshKey, user.last_checkin_date]);

  const cells = useMemo(() => buildMonthGrid(viewY, viewM), [viewY, viewM]);
  const loc = locale === "zh" ? "zh-CN" : "en-US";
  const monthTitle = new Date(viewY, viewM, 1).toLocaleString(loc, { month: "long", year: "numeric" });

  const mondayWeekHeaders = mondayFirstWeekdayLabels(locale);

  function goPrev() {
    const { y, m } = shiftMonth(viewY, viewM, -1);
    setViewY(y);
    setViewM(m);
  }

  function goNext() {
    const { y, m } = shiftMonth(viewY, viewM, 1);
    setViewY(y);
    setViewM(m);
  }

  const nextIsFuture =
    viewY > now.getFullYear() || (viewY === now.getFullYear() && viewM >= now.getMonth());

  return (
    <AppShellWithNav>
      <div className="header-row">
        <div>
          <h1>{t("calendar.title")}</h1>
          <p className="subtle">{t("calendar.subtitle")}</p>
        </div>
      </div>

      <div className="card calendar-card">
        <div className="calendar-toolbar">
          <button type="button" className="btn btn-ghost calendar-toolbar__btn" onClick={goPrev}>
            {t("calendar.prevMonth")}
          </button>
          <div className="calendar-toolbar__title">{monthTitle}</div>
          <button
            type="button"
            className="btn btn-ghost calendar-toolbar__btn"
            onClick={goNext}
            disabled={nextIsFuture}
          >
            {t("calendar.nextMonth")}
          </button>
        </div>

        <div className="calendar-weekdays" aria-hidden>
          {mondayWeekHeaders.map((label) => (
            <div key={label} className="calendar-weekdays__cell">
              {label}
            </div>
          ))}
        </div>

        <div className="calendar-grid" role="grid" aria-label={t("calendar.gridAria")}>
          {cells.map((cell, i) => {
            if (cell.kind === "pad") {
              return <div key={`p-${i}`} className="calendar-cell calendar-cell--pad" />;
            }
            const { date, dayOfMonth } = cell;
            const future = isDateInFuture(date, today);
            const before = isBeforeJoinDate(date, joinDate);
            const row = checkinByDate.get(date);
            const checked = !future && !before && row !== undefined;
            const isToday = date === today;

            let stateClass = "calendar-cell--missed";
            if (before) stateClass = "calendar-cell--na";
            else if (future) stateClass = "calendar-cell--future";
            else if (checked) stateClass = "calendar-cell--checked";

            const label = before
              ? t("calendar.stateBefore")
              : future
                ? t("calendar.stateFuture")
                : checked
                  ? t("calendar.stateChecked")
                  : t("calendar.stateMissed");

            const scoreHint =
              checked && row ? ` · ${t("calendar.xpReward", { n: row.discipline_score })}` : "";
            const xpTier = checked && row ? calendarDisciplineScoreTier(row.discipline_score) : undefined;

            return (
              <div
                key={date}
                className={`calendar-cell ${stateClass}${isToday ? " calendar-cell--today" : ""}`}
                role="gridcell"
                data-xp-tier={xpTier}
                title={`${date} — ${label}${scoreHint}`}
                aria-label={
                  isToday
                    ? `${t("calendar.srToday")}, ${t("calendar.dayCode", { day: dayOfMonth })}, ${date}, ${label}${scoreHint}`
                    : undefined
                }
              >
                <span className="calendar-cell__day">{t("calendar.dayCode", { day: dayOfMonth })}</span>
                {checked && row ? (
                  <span
                    className={`calendar-cell__xp calendar-cell__xp--${calendarDisciplineScoreTier(
                      row.discipline_score,
                    )}`}
                  >
                    {t("calendar.xpReward", { n: row.discipline_score })}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>

        <ul className="calendar-legend">
          <li>
            <span className="calendar-legend__sw calendar-legend__sw--checked" aria-hidden />
            {t("calendar.legendChecked")}
          </li>
          <li>
            <span className="calendar-legend__sw calendar-legend__sw--missed" aria-hidden />
            {t("calendar.legendMissed")}
          </li>
          <li className="calendar-legend__item--future">
            <span className="calendar-legend__sw calendar-legend__sw--future" aria-hidden />
            {t("calendar.legendFuture")}
          </li>
        </ul>

        <p className="subtle" style={{ marginBottom: 0 }}>
          {t("calendar.todayLine", { date: today })}
        </p>
      </div>

      <Link to="/checkin" className="btn btn-primary" style={{ marginTop: 12, textAlign: "center", textDecoration: "none" }}>
        {t("calendar.linkCheckin")}
      </Link>
    </AppShellWithNav>
  );
}
