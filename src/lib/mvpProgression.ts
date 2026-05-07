import type {
  DailyCheckin,
  EnergyStatus,
  NutritionStatus,
  SleepStatus,
  User,
  WorkoutStatus,
} from "../types";
import type { Locale } from "../i18n/locale";
import { evolutionStageFromLevel, nextEvolutionLevel } from "./evolution";

export const STAGE_NAMES = [
  "Baby Form",
  "Young Form",
  "Rookie Form",
  "Trained Form",
  "Strong Form",
  "Warrior Form",
  "Elite Form",
  "Hero Form",
  "Mythic Form",
  "Legendary Form",
] as const;

export function calculateXPForNextLevel(currentLevel: number): number {
  const lv = Math.max(1, Math.min(100, Math.floor(currentLevel)));
  return 120 + lv * 30;
}

function totalXpAtLevel(level: number): number {
  const lv = Math.max(1, Math.min(100, Math.floor(level)));
  let total = 0;
  for (let l = 1; l < lv; l += 1) total += calculateXPForNextLevel(l);
  return total;
}

export function calculateLevelFromXP(totalXP: number): number {
  const xp = Math.max(0, Math.floor(totalXP));
  let level = 1;
  let spent = 0;
  while (level < 100) {
    const need = calculateXPForNextLevel(level);
    if (spent + need > xp) break;
    spent += need;
    level += 1;
  }
  return level;
}

export function calculateCurrentLevelProgress(totalXP: number): {
  level: number;
  currentXpInLevel: number;
  xpNeededForNextLevel: number;
  progress01: number;
} {
  const level = calculateLevelFromXP(totalXP);
  const levelStart = totalXpAtLevel(level);
  const xpNeededForNextLevel = level >= 100 ? 0 : calculateXPForNextLevel(level);
  const currentXpInLevel = Math.max(0, Math.floor(totalXP) - levelStart);
  const progress01 =
    level >= 100 || xpNeededForNextLevel <= 0
      ? 1
      : Math.min(1, currentXpInLevel / xpNeededForNextLevel);
  return { level, currentXpInLevel, xpNeededForNextLevel, progress01 };
}

export function calculateCompanionStage(level: number): number {
  return evolutionStageFromLevel(level);
}

export function calculateNextEvolutionLevel(level: number): number | null {
  return nextEvolutionLevel(level);
}

export function calculateMinorVisualUpgrade(level: number): number {
  const lv = Math.max(1, Math.min(100, Math.floor(level)));
  if (lv >= 100) return 10;
  const mod = lv % 10;
  return mod === 0 ? 10 : mod;
}

export function calculateDailyDisciplineScore(input: {
  workout: WorkoutStatus;
  nutrition: NutritionStatus;
  sleep: SleepStatus;
  energy: EnergyStatus;
}): number {
  const workoutPts: Record<WorkoutStatus, number> = {
    "Hard Workout": 35,
    "Normal Workout": 35,
    "Light Workout": 20,
    "Rest Day": 10,
  };
  const nutritionPts: Record<NutritionStatus, number> = {
    Clean: 25,
    Okay: 14,
    Messy: 6,
    Overeating: 0,
  };
  const sleepPts: Record<SleepStatus, number> = { Good: 20, Okay: 10, Bad: 4 };
  const energyPts: Record<EnergyStatus, number> = { High: 20, Normal: 10, Low: 4 };
  return Math.max(
    0,
    Math.min(
      100,
      workoutPts[input.workout] +
        nutritionPts[input.nutrition] +
        sleepPts[input.sleep] +
        energyPts[input.energy],
    ),
  );
}

export function calculateXPEarned(input: {
  workout: WorkoutStatus;
  nutrition: NutritionStatus;
  sleep: SleepStatus;
  reflectionText?: string;
}): number {
  // MVP pacing tuned for slower level progression.
  let xp = 5; // daily check-in
  if (input.workout === "Hard Workout" || input.workout === "Normal Workout") xp += 14;
  else if (input.workout === "Light Workout") xp += 7;

  xp += 8; // meal check-in
  if (input.nutrition === "Clean") xp += 5;

  xp += 7; // sleep check-in
  if (input.sleep === "Good") xp += 4;

  if ((input.reflectionText ?? "").trim().length > 0) xp += 2;

  // all daily tasks done bonus for simplified MVP flow
  xp += 10;
  return xp;
}

export function updateUserXP(user: User, gainedXP: number): User {
  const nextXp = Math.max(0, (user.total_xp ?? user.avatar_exp) + Math.max(0, Math.floor(gainedXP)));
  return { ...user, total_xp: nextXp, avatar_exp: nextXp };
}

export function updateUserLevel(user: User): User {
  const xp = user.total_xp ?? user.avatar_exp;
  const level = calculateLevelFromXP(xp);
  const bestStreak = Math.max(user.best_streak ?? 0, user.streak_count);
  return { ...user, avatar_level: level, current_level: level, best_streak: bestStreak };
}

export function updateCompanionStage(level: number): {
  stage: number;
  stageName: string;
  nextEvolutionLevel: number | null;
  minorUpgradeLevel: number;
} {
  const stage = calculateCompanionStage(level);
  return {
    stage,
    stageName: STAGE_NAMES[stage - 1] ?? STAGE_NAMES[0],
    nextEvolutionLevel: calculateNextEvolutionLevel(level),
    minorUpgradeLevel: calculateMinorVisualUpgrade(level),
  };
}

export function getNextEvolutionMilestone(level: number): number | null {
  return calculateNextEvolutionLevel(level);
}

export function generateDailyMotivationalMessage(
  level: number,
  score: number,
  locale: Locale = "en",
): string {
  if (locale === "zh") {
    if (level >= 100) {
      return "你已达到 Lv.100，你的自律已经成为身份的一部分。";
    }
    if (score >= 80) return "你今天的坚持，正在让伙伴明显变强。";
    if (score >= 60) return "今天完成得不错，明天再加一个小胜利。";
    return "小行动也有价值，伙伴在等你完成下一步。";
  }
  if (level >= 100) {
    return "You reached Level 100. Your discipline has become your identity.";
  }
  if (score >= 80) return "Your companion is getting stronger because you showed up today.";
  if (score >= 60) return "Solid work today. One more small win tomorrow keeps momentum alive.";
  return "Small actions count. Your companion is waiting for your next step.";
}

export function generateWeeklySummary(input: {
  thisWeek: DailyCheckin[];
  lastWeek: DailyCheckin[];
  locale?: Locale;
}): {
  completedDays: number;
  workoutCount: number;
  mealCheckInCount: number;
  sleepCheckInCount: number;
  averageDisciplineScore: number;
  totalXPEarned: number;
  levelGain: number;
  summaryMessage: string;
} {
  const completedDays = input.thisWeek.length;
  const workoutCount = input.thisWeek.filter((c) => c.workout_status !== "Rest Day").length;
  const mealCheckInCount = input.thisWeek.length;
  const sleepCheckInCount = input.thisWeek.length;
  const averageDisciplineScore =
    completedDays > 0
      ? Math.round(
          (input.thisWeek.reduce((sum, c) => sum + c.discipline_score, 0) / completedDays) * 10,
        ) / 10
      : 0;
  const totalXPEarned = input.thisWeek.reduce((sum, c) => sum + c.exp_gained, 0);
  const prevXp = input.lastWeek.reduce((sum, c) => sum + c.exp_gained, 0);
  const levelGain = Math.max(0, calculateLevelFromXP(prevXp + totalXPEarned) - calculateLevelFromXP(prevXp));
  const scorePrev =
    input.lastWeek.length > 0
      ? input.lastWeek.reduce((sum, c) => sum + c.discipline_score, 0) / input.lastWeek.length
      : 0;
  const deltaPct = scorePrev <= 0 ? 0 : Math.round(((averageDisciplineScore - scorePrev) / scorePrev) * 100);
  const summaryMessage =
    input.locale === "zh"
      ? `你本周完成了 ${completedDays} 天健康行动。自律分较上周提升 ${deltaPct}%。你正在变得更稳定。`
      : `You completed ${completedDays} days of healthy actions this week. Your discipline score improved by ${deltaPct}%. You are becoming more consistent.`;
  return {
    completedDays,
    workoutCount,
    mealCheckInCount,
    sleepCheckInCount,
    averageDisciplineScore,
    totalXPEarned,
    levelGain,
    summaryMessage,
  };
}

export function submitDailyCheckIn(input: {
  user: User;
  checkin: DailyCheckin;
  locale?: Locale;
}): { user: User; checkin: DailyCheckin; motivational: string } {
  const withXp = updateUserXP(input.user, input.checkin.exp_gained);
  const withLevel = updateUserLevel(withXp);
  return {
    user: withLevel,
    checkin: input.checkin,
    motivational: generateDailyMotivationalMessage(
      withLevel.avatar_level,
      input.checkin.discipline_score,
      input.locale ?? "en",
    ),
  };
}
