/**
 * Level 1–100: cumulative XP thresholds. Each step uses a gently rising gap
 * so higher levels need more XP (tunable for live ops).
 */

export const MAX_LEVEL = 100;

/** `LEVEL_XP_THRESHOLDS[L]` = minimum total lifetime XP to be level `L` (1 ≤ L ≤ 100). */
function buildLevelXpThresholds(): number[] {
  const t: number[] = [];
  t[0] = 0;
  t[1] = 0;
  let cum = 0;
  for (let lvl = 1; lvl < MAX_LEVEL; lvl++) {
    const gap = 22 + Math.floor(lvl * 1.1) + Math.floor((lvl * lvl) / 220);
    cum += gap;
    t[lvl + 1] = cum;
  }
  return t;
}

export const LEVEL_XP_THRESHOLDS = buildLevelXpThresholds();

export function minExpForLevel(level: number): number {
  const L = Math.max(1, Math.min(MAX_LEVEL, Math.floor(level)));
  return LEVEL_XP_THRESHOLDS[L] ?? 0;
}

/** Total lifetime EXP → level 1…100 (capped). */
export function levelFromTotalExp(totalExp: number): number {
  const exp = Math.max(0, Math.floor(totalExp));
  let level = 1;
  while (level < MAX_LEVEL && LEVEL_XP_THRESHOLDS[level + 1] <= exp) {
    level += 1;
  }
  return level;
}

export type ExpBarState = {
  level: number;
  expTotal: number;
  expAtLevelStart: number;
  expNextLevel: number;
  expInLevel: number;
  expToNext: number;
  pctInLevel: number;
};

export function expBarState(totalExp: number): ExpBarState {
  const expTotal = Math.max(0, Math.floor(totalExp));
  const level = levelFromTotalExp(expTotal);
  const expAtLevelStart = minExpForLevel(level);

  if (level >= MAX_LEVEL) {
    return {
      level: MAX_LEVEL,
      expTotal,
      expAtLevelStart,
      expNextLevel: expAtLevelStart,
      expInLevel: expTotal - expAtLevelStart,
      expToNext: 0,
      pctInLevel: 1,
    };
  }

  const expNextLevel = minExpForLevel(level + 1);
  const span = Math.max(1, expNextLevel - expAtLevelStart);
  const expInLevel = expTotal - expAtLevelStart;
  const expToNext = Math.max(0, expNextLevel - expTotal);
  const pctInLevel = Math.min(1, expInLevel / span);

  return {
    level,
    expTotal,
    expAtLevelStart,
    expNextLevel,
    expInLevel,
    expToNext,
    pctInLevel,
  };
}

/** Total XP required to reach level 100 (same as threshold at 100). */
export function totalXpForMaxLevel(): number {
  return minExpForLevel(MAX_LEVEL);
}
