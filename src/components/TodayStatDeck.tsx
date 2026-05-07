import { useMemo } from "react";
import { useI18n } from "../i18n/I18nProvider";
import { calculateCurrentLevelProgress } from "../lib/mvpProgression";
import type { User } from "../types";

const DISCIPLINE_MAX = 100;

function IconBolt({ className }: { className?: string }) {
  return (
    <svg className={className} width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M13 2L3 14h8l-1 8 10-12h-8l1-8z"
        fill="currentColor"
        opacity={0.92}
      />
    </svg>
  );
}

function IconStarLevel({ className }: { className?: string }) {
  return (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 2l2.4 7.3h7.6l-6 4.6 2.3 7.1-6.3-4.6-6.3 4.6 2.3-7.1-6-4.6h7.6L12 2z"
        fill="currentColor"
        opacity={0.85}
      />
    </svg>
  );
}

function IconCalendar({ className }: { className?: string }) {
  return (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="5" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="1.6" fill="none" />
      <path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function IconFlame({ className }: { className?: string }) {
  return (
    <svg className={className} width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 22c4.5 0 7-3 7-6.5 0-4-3-6-5-9-1.5 2.5-4 3.5-4 6.5 0 2 1.5 3.5 2 5-2-1-2-3-2-5 0-3 2.5-5 4-6.5-2 3-5 5-5 9C5 19 7.5 22 12 22z"
        fill="currentColor"
        opacity={0.9}
      />
    </svg>
  );
}

function EnergyBar({ value, label, hint }: { value: number | null; label: string; hint: string | null }) {
  const pct = value === null ? 0 : Math.max(0, Math.min(1, value / DISCIPLINE_MAX));
  const empty = value === null;
  return (
    <div className="today-energy">
      <div className="today-energy__head">
        <IconBolt className="today-energy__icon" />
        <span className="today-energy__label">{label}</span>
        <span className="today-energy__value" aria-live="polite">
          {empty ? "—" : value}
          <span className="today-energy__max">/{DISCIPLINE_MAX}</span>
        </span>
      </div>
      <div
        className={`today-energy__track${empty ? " today-energy__track--empty" : ""}`}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={DISCIPLINE_MAX}
        aria-valuenow={value ?? 0}
        aria-valuetext={empty ? hint ?? "" : `${value} / ${DISCIPLINE_MAX}`}
        aria-label={label}
      >
        <div className="today-energy__fill" style={{ width: `${pct * 100}%` }} />
        {empty ? <div className="today-energy__pulse" /> : null}
      </div>
      {hint ? (
        <p className="today-energy__hint subtle" style={{ marginTop: 8, marginBottom: 0 }}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function ExpBarBlock({ user }: { user: User }) {
  const { t } = useI18n();
  const bar = useMemo(() => calculateCurrentLevelProgress(user.avatar_exp), [user.avatar_exp]);
  const nextLv = bar.level >= 100 ? 100 : bar.level + 1;
  return (
    <div className="today-exp">
      <div className="today-exp__head">
        <IconStarLevel className="today-exp__icon" />
        <div className="today-exp__meta">
          <span className="today-exp__lv">{t("home.visualLevel", { n: bar.level })}</span>
          <span className="today-exp__nums" title={t("home.expBarTitle")}>
            {bar.currentXpInLevel}/{bar.xpNeededForNextLevel} {t("home.expUnit")}
          </span>
        </div>
      </div>
      <div
        className="today-exp__track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={bar.xpNeededForNextLevel}
        aria-valuenow={bar.currentXpInLevel}
        aria-label={t("home.expBarTitle")}
      >
        <div className="today-exp__fill" style={{ width: `${bar.progress01 * 100}%` }} />
      </div>
      <p className="today-exp__next subtle" style={{ marginTop: 6, marginBottom: 0 }}>
        {bar.level >= 100
          ? t("home.maxLevel")
          : t("home.expToNext", {
              n: Math.max(0, bar.xpNeededForNextLevel - bar.currentXpInLevel),
              lv: nextLv,
            })}
      </p>
    </div>
  );
}

function StreakBlock({ streak }: { streak: number }) {
  const { t } = useI18n();
  const tier = streak <= 0 ? 0 : streak < 3 ? 1 : streak < 7 ? 2 : streak < 14 ? 3 : streak < 30 ? 4 : 5;
  return (
    <div className="today-streak">
      <div className="today-streak__head">
        <IconFlame className={`today-streak__icon today-streak__icon--t${tier}`} />
        <span className="today-streak__label">{t("home.streak")}</span>
      </div>
      <div className={`today-streak__value streak-fire streak-fire--t${tier}`} aria-label={t("home.days", { n: streak })}>
        {t("home.days", { n: streak })}
      </div>
    </div>
  );
}

function LastCheckinBlock({ iso }: { iso: string | null }) {
  const { t, locale } = useI18n();
  const loc = locale === "zh" ? "zh-CN" : "en-US";
  const text = useMemo(() => {
    if (!iso) return "—";
    const [y, m, d] = iso.split("-").map(Number);
    if (!y || !m || !d) return iso;
    return new Date(y, m - 1, d).toLocaleDateString(loc, { month: "short", day: "numeric", year: "numeric" });
  }, [iso, loc]);

  return (
    <div className="today-last">
      <div className="today-last__head">
        <IconCalendar className="today-last__icon" />
        <span className="today-last__label">{t("home.lastCheckin")}</span>
      </div>
      <div className="today-last__pill">{text}</div>
    </div>
  );
}

type Props = {
  user: User;
  checkedInToday: boolean;
  scoreToday: number | null;
};

export function TodayStatDeck({ user, checkedInToday, scoreToday }: Props) {
  const { t } = useI18n();
  return (
    <section className="today-deck" aria-label={t("home.today")}>
      <EnergyBar
        value={scoreToday}
        label={t("home.disciplineScore")}
        hint={!checkedInToday ? t("home.checkinHint") : null}
      />

      <div className="today-deck__grid">
        <div className="today-deck__tile today-deck__tile--wide">
          <ExpBarBlock user={user} />
        </div>
        <div className="today-deck__tile">
          <StreakBlock streak={user.streak_count} />
        </div>
        <div className="today-deck__tile">
          <LastCheckinBlock iso={user.last_checkin_date} />
        </div>
      </div>
    </section>
  );
}
