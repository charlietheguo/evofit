import { compareIsoDate, formatLocalDate } from "./dates";

export type CalendarCell =
  | { kind: "pad" }
  | { kind: "day"; date: string; dayOfMonth: number };

/** Monday = 0 … Sunday = 6 for the first day of month (local). */
export function mondayIndexOfFirstDay(year: number, monthIndex: number): number {
  const dow = new Date(year, monthIndex, 1).getDay();
  return (dow + 6) % 7;
}

export function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

/** Fixed 6×7 grid (42 cells) for stable layout. */
export function buildMonthGrid(year: number, monthIndex: number): CalendarCell[] {
  const lead = mondayIndexOfFirstDay(year, monthIndex);
  const dim = daysInMonth(year, monthIndex);
  const cells: CalendarCell[] = [];
  for (let i = 0; i < lead; i++) cells.push({ kind: "pad" });
  for (let d = 1; d <= dim; d++) {
    const m = String(monthIndex + 1).padStart(2, "0");
    const day = String(d).padStart(2, "0");
    cells.push({ kind: "day", date: `${year}-${m}-${day}`, dayOfMonth: d });
  }
  while (cells.length < 42) cells.push({ kind: "pad" });
  return cells.slice(0, 42);
}

export function monthStartIso(year: number, monthIndex: number): string {
  const m = String(monthIndex + 1).padStart(2, "0");
  return `${year}-${m}-01`;
}

export function shiftMonth(year: number, monthIndex: number, delta: number): { y: number; m: number } {
  const d = new Date(year, monthIndex + delta, 1);
  return { y: d.getFullYear(), m: d.getMonth() };
}

/** Local calendar date for account creation (join day counts from this date). */
export function joinDateLocal(joinedAtIso: string): string {
  try {
    return formatLocalDate(new Date(joinedAtIso));
  } catch {
    return "1970-01-01";
  }
}

export function isDateInFuture(date: string, today: string): boolean {
  return compareIsoDate(date, today) > 0;
}

export function isBeforeJoinDate(date: string, joinDate: string): boolean {
  return compareIsoDate(date, joinDate) < 0;
}

/**
 * Map 0–100 discipline score to calendar color bands (product-defined tiers).
 * low 0–50 · mid 51–70 · high 71–90 · very-high 91–100
 */
export function calendarDisciplineScoreTier(
  score: number,
): "low" | "mid" | "high" | "very-high" {
  const s = Number.isFinite(score) ? Math.max(0, Math.min(100, Math.round(score))) : 0;
  if (s >= 91) return "very-high";
  if (s >= 71) return "high";
  if (s >= 51) return "mid";
  return "low";
}
