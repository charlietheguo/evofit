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

/** Last N check-ins oldest → newest for simple “charts” */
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
    streak_progress.push({ date: c.date, value: runningStreak });
  }

  return {
    discipline_scores: sorted.map((c) => ({ date: c.date, value: c.discipline_score })),
    workout_score_proxy: sorted.map((c) => ({ date: c.date, value: workoutPoints(c.workout_status) })),
    nutrition_score_proxy: sorted.map((c) => ({ date: c.date, value: nutritionPoints(c.nutrition_status) })),
    sleep_score_proxy: sorted.map((c) => ({ date: c.date, value: sleepPoints(c.sleep_status) })),
    streak_progress,
  };
}
