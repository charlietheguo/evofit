/** Calendar date in local timezone, YYYY-MM-DD */
export function formatLocalDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function todayLocal(): string {
  return formatLocalDate(new Date());
}

export function addDaysLocal(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  return formatLocalDate(dt);
}

export function isYesterday(isoDate: string, today: string): boolean {
  return addDaysLocal(today, -1) === isoDate;
}

/** Monday-start week containing `today` (YYYY-MM-DD, local). */
export function startOfWeekMonday(today: string): string {
  const [y, m, d] = today.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  const dow = dt.getDay();
  const delta = dow === 0 ? -6 : 1 - dow;
  dt.setDate(dt.getDate() + delta);
  return formatLocalDate(dt);
}

export function compareIsoDate(a: string, b: string): number {
  return a.localeCompare(b);
}
