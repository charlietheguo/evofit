import type { EnergyStatus, NutritionStatus, SleepStatus, User, WorkoutStatus } from "../types";
import { applyAvatarGrowth } from "./avatarStats";
import { addDaysLocal, todayLocal } from "./dates";
import { disciplineScore, expGained, levelFromExp, nextStreak } from "./scoring";

/** Fixed “good day” choices so growth and score are stable for manual testing. */
const W: WorkoutStatus = "Normal Workout";
const N: NutritionStatus = "Clean";
const S: SleepStatus = "Good";
const E: EnergyStatus = "High";

/** First simulated calendar day after the user’s last real (or in-fork) check-in. */
export function initialSimCheckinDate(from: User, today = todayLocal()): string {
  if (!from.last_checkin_date) return today;
  return addDaysLocal(from.last_checkin_date, 1);
}

/** Apply one synthetic check-in on `checkinDate` (does not touch storage or check-in log). */
export function applyOneSimulatedCheckin(user: User, checkinDate: string): User {
  const streak = nextStreak(user, checkinDate);
  const gained = expGained(W, N);
  const newExp = user.avatar_exp + gained;
  const newLevel = levelFromExp(newExp);
  const growth = applyAvatarGrowth(user, W, N, S, E, streak);
  const score = disciplineScore(W, N, S, E);
  return {
    ...user,
    ...growth,
    avatar_exp: newExp,
    avatar_level: newLevel,
    streak_count: streak,
    last_checkin_date: checkinDate,
    latest_score: score,
  };
}

export function advanceSimDateAfter(checkinDate: string): string {
  return addDaysLocal(checkinDate, 1);
}

/** Apply `count` consecutive simulated check-ins starting on `startDate`. */
export function applySimulatedCheckinBurst(
  user: User,
  startDate: string,
  count: number,
): { user: User; nextDate: string } {
  let u = user;
  let d = startDate;
  const n = Math.max(0, Math.min(365, Math.floor(count)));
  for (let i = 0; i < n; i++) {
    u = applyOneSimulatedCheckin(u, d);
    d = advanceSimDateAfter(d);
  }
  return { user: u, nextDate: d };
}
