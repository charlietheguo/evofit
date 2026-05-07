import type {
  DailyCheckin,
  EnergyStatus,
  NutritionStatus,
  SleepStatus,
  User,
  WorkoutStatus,
} from "../types";
import type { Locale } from "../i18n/locale";
import { applyAvatarGrowth } from "./avatarStats";
import { isYesterday, todayLocal } from "./dates";
import { levelFromTotalExp } from "./levelCurve";
import {
  calculateDailyDisciplineScore,
  calculateXPEarned,
  generateDailyMotivationalMessage,
  updateUserLevel,
  updateUserXP,
} from "./mvpProgression";

export function disciplineScore(
  workout: WorkoutStatus,
  nutrition: NutritionStatus,
  sleep: SleepStatus,
  energy: EnergyStatus,
): number {
  return calculateDailyDisciplineScore({ workout, nutrition, sleep, energy });
}

export function expGained(
  workout: WorkoutStatus,
  nutrition: NutritionStatus,
  sleep: SleepStatus = "Okay",
  note: string = "",
): number {
  return calculateXPEarned({ workout, nutrition, sleep, reflectionText: note });
}

/** @deprecated Prefer `levelFromTotalExp` from `./levelCurve`; kept for call sites. */
export function levelFromExp(avatarExp: number): number {
  return levelFromTotalExp(avatarExp);
}

const MSG_A =
  "Great job today. Your training and nutrition were solid. Tomorrow, keep your protein high and continue with a moderate-intensity workout.";
const MSG_B =
  "Today was a lower-discipline day. Keep tomorrow simple: complete one clean meal, drink enough water, and do a short workout to rebuild momentum.";
const MSG_C =
  "Good job checking in. Focus on consistency tomorrow and aim for one small improvement.";
const MSG_A_ZH =
  "今天做得很好，训练与饮食都在线。明天继续保持高蛋白，并做中等强度训练。";
const MSG_B_ZH =
  "今天自律偏低。明天从简单开始：一顿干净饮食、喝够水、做一段短训练重拾节奏。";
const MSG_C_ZH = "打卡很棒。明天专注连续性，尝试一个小改进。";

export function coachSummary(
  workout: WorkoutStatus,
  nutrition: NutritionStatus,
  locale: Locale = "en",
): string {
  const strongWorkout =
    workout === "Normal Workout" || workout === "Hard Workout";
  const solidNutrition = nutrition === "Clean" || nutrition === "Okay";
  if (strongWorkout && solidNutrition) return locale === "zh" ? MSG_A_ZH : MSG_A;
  if (workout === "Rest Day" && (nutrition === "Messy" || nutrition === "Overeating"))
    return locale === "zh" ? MSG_B_ZH : MSG_B;
  return locale === "zh" ? MSG_C_ZH : MSG_C;
}

export function nextStreak(
  user: User,
  today: string = todayLocal(),
): number {
  const prev = user.last_checkin_date;
  if (!prev) return 1;
  if (prev === today) return user.streak_count;
  if (isYesterday(prev, today)) return user.streak_count + 1;
  // Gentle recovery design: missing days reduces momentum but does not hard reset.
  return Math.max(1, user.streak_count - 1);
}

export type SubmitInput = {
  user: User;
  workout: WorkoutStatus;
  nutrition: NutritionStatus;
  sleep: SleepStatus;
  energy: EnergyStatus;
  note: string;
  /** Affects free coach summary language stored on check-in */
  locale?: Locale;
};

export type SubmitOutput = {
  user: User;
  checkin: DailyCheckin;
};

export type SubmitError = { error: "duplicate_checkin" };

export function applyCheckIn(input: SubmitInput): SubmitOutput | SubmitError {
  const today = todayLocal();
  if (input.user.last_checkin_date === today) {
    return { error: "duplicate_checkin" };
  }

  const loc = input.locale ?? "en";
  const score = disciplineScore(
    input.workout,
    input.nutrition,
    input.sleep,
    input.energy,
  );
  const gained = expGained(input.workout, input.nutrition, input.sleep, input.note);
  const summary = coachSummary(input.workout, input.nutrition, loc);
  const withXp = updateUserXP(input.user, gained);
  const withLevel = updateUserLevel(withXp);
  const newLevel = withLevel.avatar_level;
  const streak = nextStreak(input.user, today);

  const checkin: DailyCheckin = {
    id: crypto.randomUUID(),
    userId: input.user.id,
    date: today,
    workout_status: input.workout,
    nutrition_status: input.nutrition,
    sleep_status: input.sleep,
    energy_status: input.energy,
    discipline_score: score,
    exp_gained: gained,
    ai_summary: generateDailyMotivationalMessage(newLevel, score, loc) || summary,
    note: input.note.trim(),
  };

  const growth = applyAvatarGrowth(
    input.user,
    input.workout,
    input.nutrition,
    input.sleep,
    input.energy,
    streak,
  );

  const user: User = {
    ...withLevel,
    latest_score: score,
    last_checkin_date: today,
    streak_count: streak,
    best_streak: Math.max(withLevel.best_streak ?? 0, streak),
    ...growth,
  };

  return { user, checkin };
}
