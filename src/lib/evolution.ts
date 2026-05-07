import { MAX_LEVEL } from "./levelCurve";

/** Major evolution stages (body tier). Stage 1 = levels 1–9, … stage 10 = 90–100. */
export const EVOLUTION_STAGE_COUNT = 10;

export function evolutionStageFromLevel(level: number): number {
  const lv = Math.max(1, Math.min(MAX_LEVEL, Math.floor(level)));
  if (lv <= 9) return 1;
  return Math.min(EVOLUTION_STAGE_COUNT, Math.floor((lv - 10) / 10) + 2);
}

export function stageStartLevel(evolutionStage: number): number {
  const s = Math.max(1, Math.min(EVOLUTION_STAGE_COUNT, evolutionStage));
  if (s <= 1) return 1;
  return 10 + (s - 2) * 10;
}

export function stageEndLevel(evolutionStage: number): number {
  const s = Math.max(1, Math.min(EVOLUTION_STAGE_COUNT, evolutionStage));
  if (s === 1) return 9;
  if (s === EVOLUTION_STAGE_COUNT) return MAX_LEVEL;
  return stageStartLevel(s + 1) - 1;
}

/** 0–1 progress within the current evolution stage (level-based). */
export function minorProgress01(level: number): number {
  const lv = Math.max(1, Math.min(MAX_LEVEL, Math.floor(level)));
  const st = evolutionStageFromLevel(lv);
  const lo = stageStartLevel(st);
  const hi = stageEndLevel(st);
  const denom = Math.max(1, hi - lo);
  return Math.min(1, (lv - lo) / denom);
}

/** Next major evolution level (new body tier), or null if already at cap. */
export function nextEvolutionLevel(level: number): number | null {
  const lv = Math.max(1, Math.min(MAX_LEVEL, Math.floor(level)));
  if (lv >= MAX_LEVEL) return null;
  if (lv >= 90) return MAX_LEVEL;
  const st = evolutionStageFromLevel(lv);
  return stageStartLevel(st + 1);
}

/** 0–1 progress from start of current stage toward next evolution breakpoint. */
export function majorEvolutionProgress01(level: number): number {
  const next = nextEvolutionLevel(level);
  if (!next) return 1;
  const lv = Math.max(1, Math.min(MAX_LEVEL, Math.floor(level)));
  const st = evolutionStageFromLevel(lv);
  const lo = stageStartLevel(st);
  const span = Math.max(1, next - lo);
  return Math.min(1, (lv - lo) / span);
}

export type EvolutionVisualState = {
  stage: number;
  minor01: number;
  isLegendary: boolean;
  /** CSS animation duration scale (lower = snappier). */
  motionSpeed: number;
  /** 0–1 combined “shine” for glow / aura. */
  shine01: number;
  /** Suggested badge dots 0–6. */
  badgeCount: number;
};

export function evolutionVisualState(level: number): EvolutionVisualState {
  const lv = Math.max(1, Math.min(MAX_LEVEL, Math.floor(level)));
  const stage = evolutionStageFromLevel(lv);
  const minor01 = minorProgress01(lv);
  const isLegendary = lv >= MAX_LEVEL;
  const shine01 = Math.min(
    1,
    (stage - 1) / (EVOLUTION_STAGE_COUNT - 1) * 0.55 + minor01 * 0.45 + (isLegendary ? 0.35 : 0),
  );
  const motionSpeed = Math.max(0.55, 1.15 - minor01 * 0.35 - (stage - 1) * 0.04);
  const badgeCount = Math.min(
    6,
    Math.floor(minor01 * 4) + Math.floor((stage - 1) / 2) + (isLegendary ? 2 : 0),
  );
  return { stage, minor01, isLegendary, motionSpeed, shine01, badgeCount };
}

/** i18n key for short motivation line. */
export function evolutionMotivationKey(level: number): string {
  const lv = Math.max(1, Math.min(MAX_LEVEL, Math.floor(level)));
  if (lv >= 100) return "evolution.motivate.lv100";
  if (lv >= 90) return "evolution.motivate.lv90";
  if (lv >= 70) return "evolution.motivate.lv70";
  if (lv >= 50) return "evolution.motivate.lv50";
  if (lv >= 30) return "evolution.motivate.lv30";
  if (lv >= 10) return "evolution.motivate.lv10";
  return "evolution.motivate.lv1";
}
