import type { TrendPoint } from "./trends";

export type TrendSeriesId = "discipline" | "workout" | "nutrition" | "sleep" | "streak";

/**
 * Pick a short motivational insight from recent trend points (values are 0–100 scale).
 */
export function trendInsightKey(
  id: TrendSeriesId,
  points: TrendPoint[],
): { key: string; vars?: Record<string, string | number> } {
  if (points.length < 2) {
    return { key: "trends.insight.needMore" };
  }
  const vals = points.map((p) => p.value);
  const last = vals[vals.length - 1]!;
  const prev = vals[vals.length - 2]!;
  const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
  const vsAvg = last - mean;
  const step = last - prev;

  if (id === "streak") {
    if (step <= -6) return { key: "trends.insight.streak.reset" };
    if (step >= 4) return { key: "trends.insight.streak.building" };
    if (vsAvg >= 5) return { key: "trends.insight.streak.aboveAvg" };
    if (vsAvg <= -5) return { key: "trends.insight.streak.belowAvg" };
    return { key: "trends.insight.streak.steady" };
  }

  if (vsAvg >= 5 || (step >= 3 && last >= mean + 2)) {
    return { key: `trends.insight.${id}.up` };
  }
  if (vsAvg <= -5 || (step <= -3 && last <= mean - 2)) {
    return { key: `trends.insight.${id}.down` };
  }
  return { key: `trends.insight.${id}.steady` };
}
