export type AnalyticsEvent =
  | "user_signed_up"
  | "daily_checkin_completed"
  | "xp_earned"
  | "level_up"
  | "companion_evolved"
  | "user_returned_next_day";

export type EventPayload = Record<string, string | number | boolean | null | undefined>;

export type StoredEvent = {
  name: AnalyticsEvent;
  payload: EventPayload;
  at: string;
};

const ANALYTICS_KEY = "evofit_analytics_events";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function readEvents(): StoredEvent[] {
  try {
    const raw = localStorage.getItem(ANALYTICS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as StoredEvent[];
  } catch {
    return [];
  }
}

function writeEvents(events: StoredEvent[]) {
  localStorage.setItem(ANALYTICS_KEY, JSON.stringify(events.slice(-500)));
}

export function clearAnalyticsEvents() {
  localStorage.removeItem(ANALYTICS_KEY);
}

export function trackEvent(name: AnalyticsEvent, payload: EventPayload = {}) {
  const evt: StoredEvent = { name, payload, at: new Date().toISOString() };
  const all = readEvents();
  all.push(evt);
  writeEvents(all);
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("event", name, payload);
  } else {
    // Useful during small beta without external analytics wiring.
    console.info("[analytics]", name, payload);
  }
}

export function trackReturnNextDay(userId: string, today: string, lastCheckinDate: string | null): boolean {
  if (!lastCheckinDate) return false;
  const key = `evofit_return_next_day_${userId}_${today}`;
  if (localStorage.getItem(key)) return false;
  localStorage.setItem(key, "1");
  trackEvent("user_returned_next_day", { user_id: userId, today, last_checkin_date: lastCheckinDate });
  return true;
}
