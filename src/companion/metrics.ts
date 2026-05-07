import { evolutionVisualState } from "../lib/evolution";
import { MAX_LEVEL } from "../lib/levelCurve";
import type { User } from "../types";

/** Normalized 0–1 inputs for SVG morphing */
export type CompanionMetrics = {
  scale: number;
  bodyMix: number;
  auraOpacity: number;
  muscleBoost: number;
  showCrown: boolean;
  sparkleCount: number;
  level: number;
};

/** Used for companion picker thumbnails (fixed “young” look). */
export const COMPANION_PREVIEW_METRICS: CompanionMetrics = {
  scale: 0.92,
  bodyMix: 0.42,
  auraOpacity: 0.38,
  muscleBoost: 1.32,
  showCrown: false,
  sparkleCount: 3,
  level: 2,
};

/** Picker preview for Pro-only forms (slightly “higher tier” silhouette). */
export const COMPANION_PREVIEW_METRICS_PRO: CompanionMetrics = {
  scale: 1.02,
  bodyMix: 0.55,
  auraOpacity: 0.55,
  muscleBoost: 1.55,
  showCrown: true,
  sparkleCount: 6,
  level: 6,
};

export function companionMetricsFromStats(input: {
  avatar_strength: number;
  avatar_health: number;
  avatar_recovery: number;
  avatar_level: number;
}): CompanionMetrics {
  const s = input.avatar_strength;
  const h = input.avatar_health;
  const r = input.avatar_recovery;
  const lvl = Math.min(MAX_LEVEL, Math.max(1, Math.floor(input.avatar_level)));
  const power = Math.min(160, s + h + r + lvl * 2);
  /** Higher levels read “cooler”: larger silhouette, stronger aura & sparkles. */
  const cool = Math.min(1, Math.max(0, (lvl - 4) / 36));
  const evo = evolutionVisualState(lvl);
  const evoScale = 0.035 * (evo.stage - 1) + 0.07 * evo.minor01 + (evo.isLegendary ? 0.08 : 0);
  const scale =
    0.72 +
    (power / 160) * 0.48 +
    Math.min(lvl, 60) * 0.005 +
    cool * 0.14 +
    evoScale;
  const bodyMix = Math.min(1, h / 90 + cool * 0.12 + evo.minor01 * 0.08);
  const auraOpacity = Math.min(
    0.98,
    0.12 + Math.min(1, r / 110) * 0.62 + cool * 0.18 + evo.shine01 * 0.22,
  );
  const muscleBoost = Math.min(3.5, 1.1 + s / 55 + cool * 0.22 + evo.minor01 * 0.12);
  const showCrown = lvl >= 4 || evo.isLegendary;
  const sparkleCount = Math.min(
    12,
    Math.floor(r / 15) + Math.floor(lvl / 5) + Math.floor(cool * 4) + evo.badgeCount,
  );
  return { scale: Math.min(1.48, scale), bodyMix, auraOpacity, muscleBoost, showCrown, sparkleCount, level: lvl };
}

export function companionMetricsFromUser(u: User): CompanionMetrics {
  return companionMetricsFromStats({
    avatar_strength: u.avatar_strength,
    avatar_health: u.avatar_health,
    avatar_recovery: u.avatar_recovery,
    avatar_level: u.avatar_level,
  });
}

export function lerpColor(mix: number, from: string, to: string): string {
  const a = parseInt(from.slice(1, 3), 16);
  const b = parseInt(from.slice(3, 5), 16);
  const c = parseInt(from.slice(5, 7), 16);
  const A = parseInt(to.slice(1, 3), 16);
  const B = parseInt(to.slice(3, 5), 16);
  const C = parseInt(to.slice(5, 7), 16);
  const t = Math.max(0, Math.min(1, mix));
  const r = Math.round(a + (A - a) * t);
  const g = Math.round(b + (B - b) * t);
  const bl = Math.round(c + (C - c) * t);
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${bl.toString(16).padStart(2, "0")}`;
}
