import { evolutionStageFromLevel } from "./evolution";
import { isYesterday, todayLocal } from "./dates";
import { levelFromTotalExp } from "./levelCurve";
import type { User } from "../types";
import type { DailyActionLog, DailyActionType } from "../types";

export const ACTION_XP: Record<DailyActionType, number> = {
  workout_done: 22,
  meal_logged: 16,
  sleep_checked: 14,
  daily_checkin: 12,
  recovery_task: 18,
};

export function actionLabelKey(action: DailyActionType): string {
  return `discipline.action.${action}`;
}

export function isRecoveryNeeded(lastActivityDate: string | null, today: string = todayLocal()): boolean {
  if (!lastActivityDate) return false;
  if (lastActivityDate === today) return false;
  return !isYesterday(lastActivityDate, today);
}

export type ActionProgressResult =
  | { ok: false; error: "already_done" }
  | {
      ok: true;
      user: User;
      log: DailyActionLog;
      xp: number;
      leveledUp: boolean;
      majorEvolution: boolean;
    };

export function applyActionProgress(input: {
  user: User;
  action: DailyActionType;
  doneOn?: string;
}): ActionProgressResult {
  const doneOn = input.doneOn ?? todayLocal();
  const xp = ACTION_XP[input.action];
  const prevLevel = input.user.avatar_level;
  const prevStage = evolutionStageFromLevel(prevLevel);
  const nextExp = input.user.avatar_exp + xp;
  const nextLevel = levelFromTotalExp(nextExp);
  const nextStage = evolutionStageFromLevel(nextLevel);
  const leveledUp = nextLevel > prevLevel;
  const majorEvolution = nextStage > prevStage;

  const log: DailyActionLog = {
    id: crypto.randomUUID(),
    userId: input.user.id,
    date: doneOn,
    action: input.action,
    xp_gained: xp,
    level_after: nextLevel,
    evolution_stage_after: nextStage,
  };

  return {
    ok: true,
    user: {
      ...input.user,
      avatar_exp: nextExp,
      avatar_level: nextLevel,
    },
    log,
    xp,
    leveledUp,
    majorEvolution,
  };
}

export type WeeklyDisciplineSignals = {
  consistencyScore: number;
  disciplineDelta: number;
  totalHealthyActions: number;
  healthierThanLastWeek: boolean;
  encouragement: string;
};

export function buildWeeklyDisciplineSignals(input: {
  thisWeekActions: number;
  lastWeekActions: number;
  thisWeekScore: number;
  lastWeekScore: number;
}): WeeklyDisciplineSignals {
  const consistencyScore = Math.max(
    0,
    Math.min(100, Math.round((input.thisWeekActions / 28) * 100)),
  );
  const disciplineDelta = Math.round((input.thisWeekScore - input.lastWeekScore) * 10) / 10;
  const healthierThanLastWeek = input.thisWeekActions > input.lastWeekActions;
  const encouragement =
    input.thisWeekActions >= input.lastWeekActions
      ? "identity.moreConsistent"
      : "identity.comebackPath";

  return {
    consistencyScore,
    disciplineDelta,
    totalHealthyActions: input.thisWeekActions,
    healthierThanLastWeek,
    encouragement,
  };
}
