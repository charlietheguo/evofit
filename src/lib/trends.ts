import type { DailyCheckin } from "../types";

export type TrendPoint = { date: string; value: number };

export type TrendsBundle = {
  discipline_scores: TrendPoint[];
  workout_score_proxy: TrendPoint[];
  nutrition_score_proxy: TrendPoint[];
  sleep_score_proxy: TrendPoint[];
  streak_progress: TrendPoint[];
};

function workoutPoints(w: DailyCheckin["workout_status"]): number {
  const m: Record<DailyCheckin["workout_status"], number> = {
    "Rest Day": 1,
    "Light Workout": 2,
    "Normal Workout": 3,
    "Hard Workout": 4,
  };
  return m[w];
}

function nutritionPoints(n: DailyCheckin["nutrition_status"]): number {
  const m: Record<DailyCheckin["nutrition_status"], number> = {
    Clean: 4,
    Okay: 3,
    Messy: 2,
    Overeating: 1,
  };
  return m[n];
}

function sleepPoints(s: DailyCheckin["sleep_status"]): number {
  const m: Record<DailyCheckin["sleep_status"], number> = {
    Good: 3,
    Okay: 2,
    Bad: 1,
  };
  return m[s];
}

function clamp100(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

/** Map ordinal workout load to 0–100 for charts. */
function workoutTo100(w: DailyCheckin["workout_status"]): number {
  const raw = workoutPoints(w);
  return clamp100((raw / 4) * 100);
}

/** Map nutrition ordinal to 0–100. */
function nutritionTo100(n: DailyCheckin["nutrition_status"]): number {
  const raw = nutritionPoints(n);
  return clamp100((raw / 4) * 100);
}

/** Map sleep ordinal to 0–100. */
function sleepTo100(s: DailyCheckin["sleep_status"]): number {
  const raw = sleepPoints(s);
  return clamp100((raw / 3) * 100);
}

/** Streak as habit momentum % toward a 30-day reference (capped at 100). */
function streakTo100(days: number): number {
  return clamp100((days / 30) * 100);
}

/** Last N check-ins, oldest first; all series use 0–100 values for the Y axis. */
export function buildTrends(checkins: DailyCheckin[], maxPoints = 14): TrendsBundle {
  const sorted = [...checkins].sort((a, b) => a.date.localeCompare(b.date)).slice(-maxPoints);

  let runningStreak = 0;
  let prevDate: string | null = null;
  const streak_progress: TrendPoint[] = [];

  for (const c of sorted) {
    if (prevDate === null) runningStreak = 1;
    else {
      const [py, pm, pd] = prevDate.split("-").map(Number);
      const next = new Date(py, pm - 1, pd);
      next.setDate(next.getDate() + 1);
      const y = next.getFullYear();
      const mo = String(next.getMonth() + 1).padStart(2, "0");
      const da = String(next.getDate()).padStart(2, "0");
      const expected = `${y}-${mo}-${da}`;
      runningStreak = c.date === expected ? runningStreak + 1 : 1;
    }
    prevDate = c.date;
    streak_progress.push({ date: c.date, value: streakTo100(runningStreak) });
  }

  return {
    discipline_scores: sorted.map((c) => ({ date: c.date, value: clamp100(c.discipline_score) })),
    workout_score_proxy: sorted.map((c) => ({ date: c.date, value: workoutTo100(c.workout_status) })),
    nutrition_score_proxy: sorted.map((c) => ({ date: c.date, value: nutritionTo100(c.nutrition_status) })),
    sleep_score_proxy: sorted.map((c) => ({ date: c.date, value: sleepTo100(c.sleep_status) })),
    streak_progress,
  };
}
