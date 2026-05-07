import { useCallback, useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { AppShellWithNav } from "../components/AppShellWithNav";
import { AvatarCompanion } from "../companion/AvatarCompanion";
import { companionMetricsFromUser } from "../companion/metrics";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../i18n/I18nProvider";
import {
  advanceSimDateAfter,
  applyOneSimulatedCheckin,
  applySimulatedCheckinBurst,
  initialSimCheckinDate,
} from "../lib/devCompanionSim";
import { isAdminUser } from "../lib/admin";
import { todayLocal } from "../lib/dates";
import type { User } from "../types";

function StatLine({ label, live, sim }: { label: string; live: string | number; sim: string | number }) {
  return (
    <div className="sim-test__stat">
      <span className="sim-test__stat-label">{label}</span>
      <span className="sim-test__stat-val">
        <span className="sim-test__stat-live">{live}</span>
        <span className="sim-test__stat-arrow" aria-hidden>
          →
        </span>
        <span className="sim-test__stat-sim">{sim}</span>
      </span>
    </div>
  );
}

export default function CompanionSimTest() {
  const { user } = useAuth();
  const { t } = useI18n();
  const [simUser, setSimUser] = useState<User | null>(null);
  const [nextDate, setNextDate] = useState<string | null>(null);

  const resetFromAuth = useCallback(() => {
    if (!user) return;
    const fork = { ...user };
    setSimUser(fork);
    setNextDate(initialSimCheckinDate(fork, todayLocal()));
  }, [user]);

  const clearSim = useCallback(() => {
    setSimUser(null);
    setNextDate(null);
  }, []);

  const stepOnce = useCallback(() => {
    if (!simUser || !nextDate) return;
    const u2 = applyOneSimulatedCheckin(simUser, nextDate);
    setSimUser(u2);
    setNextDate(advanceSimDateAfter(nextDate));
  }, [simUser, nextDate]);

  const stepBurst = useCallback(
    (days: number) => {
      if (!simUser || !nextDate) return;
      const { user: u2, nextDate: d2 } = applySimulatedCheckinBurst(simUser, nextDate, days);
      setSimUser(u2);
      setNextDate(d2);
    },
    [simUser, nextDate],
  );

  if (!user) return <Navigate to="/auth" replace />;
  if (!isAdminUser(user)) return <Navigate to="/home" replace />;

  const display = simUser ?? user;
  const metrics = useMemo(() => companionMetricsFromUser(display), [display]);

  return (
    <AppShellWithNav>
      <div className="header-row">
        <div>
          <h1>{t("companionSim.title")}</h1>
          <p className="subtle">{t("companionSim.subtitle")}</p>
        </div>
      </div>

      <div className="card sim-test">
        <p className="subtle" style={{ marginTop: 0 }}>
          {simUser && nextDate ? t("companionSim.nextLine", { date: nextDate }) : t("companionSim.hintReset")}
        </p>

        <div className="sim-test__arena">
          <AvatarCompanion companionId={display.companion_id} metrics={metrics} size="lg" />
        </div>

        <div className="sim-test__actions">
          <button type="button" className="btn btn-primary" onClick={resetFromAuth}>
            {t("companionSim.reset")}
          </button>
          <button type="button" className="btn btn-ghost" onClick={stepOnce} disabled={!simUser || !nextDate}>
            {t("companionSim.step")}
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => stepBurst(5)} disabled={!simUser || !nextDate}>
            {t("companionSim.burst5")}
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => stepBurst(15)} disabled={!simUser || !nextDate}>
            {t("companionSim.burst15")}
          </button>
          <button type="button" className="btn btn-ghost" onClick={clearSim} disabled={!simUser}>
            {t("companionSim.clear")}
          </button>
        </div>

        {simUser ? (
          <div className="sim-test__compare">
            <h3 className="sim-test__compare-title">{t("companionSim.compareTitle")}</h3>
            <StatLine label={t("home.streak")} live={user.streak_count} sim={display.streak_count} />
            <StatLine label={t("home.avatarLevel")} live={user.avatar_level} sim={display.avatar_level} />
            <StatLine label={t("home.avatarExp")} live={user.avatar_exp} sim={display.avatar_exp} />
            <StatLine label={t("home.strength")} live={user.avatar_strength} sim={display.avatar_strength} />
            <StatLine label={t("home.health")} live={user.avatar_health} sim={display.avatar_health} />
            <StatLine label={t("home.recovery")} live={user.avatar_recovery} sim={display.avatar_recovery} />
            <StatLine
              label={t("home.lastCheckin")}
              live={user.last_checkin_date ?? "—"}
              sim={display.last_checkin_date ?? "—"}
            />
          </div>
        ) : (
          <p className="subtle sim-test__nocompare">{t("companionSim.noForkYet")}</p>
        )}

        <p className="subtle" style={{ marginBottom: 0 }}>
          {t("companionSim.footer")}
        </p>
      </div>

      <Link to="/account" className="btn btn-ghost" style={{ marginTop: 12, textAlign: "center", textDecoration: "none" }}>
        {t("nav.account")}
      </Link>
    </AppShellWithNav>
  );
}
