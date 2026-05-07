import { isProCompanion, isStarterCompanion } from "../companion/catalog";
import { sanitizeCompanionNickname } from "../companion/displayName";
import { clearAnalyticsEvents } from "./analytics";
import { clearFeedback } from "./feedbackStore";
import { removeFeedbackForUser } from "./feedbackStore";
import { isValidEmailAddress } from "./emailValidation";
import { levelFromTotalExp } from "./levelCurve";
import { removeAllTemplatesForUser } from "./templatesStore";
import type { CompanionId, DailyActionLog, DailyActionType, DailyCheckin, User } from "../types";
import { COMPANION_IDS } from "../types";
import { effectivePlan, isPro } from "./plan";

const USERS = "fitquest_users";
const SESSION = "fitquest_session";
const CHECKINS = "fitquest_checkins";
const ACTION_LOGS = "fitquest_action_logs";
/** Same key as `templatesStore` — cleared with account wipe. */
const USER_TEMPLATES = "fitquest_user_templates";
const DEV_PLAN_OVERRIDE = "fitquest_dev_plan_override";
const RETURN_NEXT_DAY_PREFIX = "evofit_return_next_day_";

function removeReturnNextDayKeysForUser(userId: string) {
  const prefix = `${RETURN_NEXT_DAY_PREFIX}${userId}_`;
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const key = localStorage.key(i);
    if (key?.startsWith(prefix)) localStorage.removeItem(key);
  }
}

export type Session = { userId: string };

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function normalizeUser(raw: User): User {
  const friend_ids = Array.isArray(raw.friend_ids)
    ? [...new Set(raw.friend_ids.filter(Boolean))]
    : [];
  const joined_at =
    typeof raw.joined_at === "string" && raw.joined_at.length > 0
      ? raw.joined_at
      : new Date().toISOString();
  const plan: User["plan"] = raw.plan === "pro" ? "pro" : "free";
  const subscription_status =
    typeof raw.subscription_status === "string" && raw.subscription_status.length > 0
      ? raw.subscription_status
      : "inactive";
  const email =
    typeof raw.email === "string" && raw.email.length > 0 ? raw.email.trim().toLowerCase() : null;
  const avatar_strength = typeof raw.avatar_strength === "number" ? raw.avatar_strength : 0;
  const avatar_health = typeof raw.avatar_health === "number" ? raw.avatar_health : 0;
  const avatar_recovery = typeof raw.avatar_recovery === "number" ? raw.avatar_recovery : 0;
  const consistency_rank =
    typeof raw.consistency_rank === "string" && raw.consistency_rank.length > 0
      ? raw.consistency_rank
      : "Beginner";
  const cid = raw.companion_id as CompanionId | undefined;
  let companion_id: CompanionId =
    cid && COMPANION_IDS.includes(cid) ? cid : "blob";
  const planForEff: User["plan"] = raw.plan === "pro" ? "pro" : "free";
  const pseudoForPlan = { plan: planForEff } as User;
  if (effectivePlan(pseudoForPlan) !== "pro" && isProCompanion(companion_id)) {
    companion_id = "blob";
  }

  const avatar_exp =
    typeof raw.avatar_exp === "number" && Number.isFinite(raw.avatar_exp)
      ? Math.max(0, Math.floor(raw.avatar_exp))
      : 0;
  const avatar_level = levelFromTotalExp(avatar_exp);
  const total_xp = typeof raw.total_xp === "number" ? Math.max(0, Math.floor(raw.total_xp)) : avatar_exp;
  const current_level =
    typeof raw.current_level === "number" ? Math.max(1, Math.floor(raw.current_level)) : avatar_level;
  const best_streak =
    typeof raw.best_streak === "number" ? Math.max(0, Math.floor(raw.best_streak)) : raw.streak_count;
  const created_at =
    typeof raw.created_at === "string" && raw.created_at.length > 0 ? raw.created_at : joined_at;
  const companion_nickname = sanitizeCompanionNickname((raw as User).companion_nickname);

  return {
    ...raw,
    friend_ids,
    joined_at,
    created_at,
    plan,
    subscription_status,
    email,
    avatar_exp,
    total_xp,
    current_level,
    avatar_level,
    best_streak,
    avatar_strength,
    avatar_health,
    avatar_recovery,
    consistency_rank,
    companion_id,
    companion_nickname,
  };
}

export function loadUsers(): Record<string, User> {
  const raw = readJson<Record<string, User>>(USERS, {});
  const out: Record<string, User> = {};
  let changed = false;
  for (const [id, u] of Object.entries(raw)) {
    const n = normalizeUser(u);
    out[id] = n;
    if (JSON.stringify(n) !== JSON.stringify(u)) changed = true;
  }
  if (changed) saveUsers(out);
  return out;
}

export function saveUsers(users: Record<string, User>) {
  writeJson(USERS, users);
}

export function loadSession(): Session | null {
  return readJson<Session | null>(SESSION, null);
}

export function saveSession(session: Session | null) {
  if (!session) localStorage.removeItem(SESSION);
  else writeJson(SESSION, session);
}

export function loadCheckins(): DailyCheckin[] {
  return readJson<DailyCheckin[]>(CHECKINS, []);
}

export function loadActionLogs(): DailyActionLog[] {
  return readJson<DailyActionLog[]>(ACTION_LOGS, []);
}

export function appendCheckin(c: DailyCheckin) {
  const list = loadCheckins();
  list.push(c);
  writeJson(CHECKINS, list);
}

export function appendActionLog(log: DailyActionLog) {
  const list = loadActionLogs();
  list.push(log);
  writeJson(ACTION_LOGS, list);
}

export function actionLogsForUser(userId: string): DailyActionLog[] {
  return loadActionLogs().filter((c) => c.userId === userId);
}

export function actionDoneOnDate(
  userId: string,
  date: string,
  action: DailyActionType,
): boolean {
  return loadActionLogs().some((l) => l.userId === userId && l.date === date && l.action === action);
}

export function latestActivityDateForUser(userId: string): string | null {
  const latestCheckin = checkinsForUser(userId).sort((a, b) => b.date.localeCompare(a.date))[0]?.date ?? null;
  const latestAction = actionLogsForUser(userId).sort((a, b) => b.date.localeCompare(a.date))[0]?.date ?? null;
  if (!latestCheckin) return latestAction;
  if (!latestAction) return latestCheckin;
  return latestCheckin >= latestAction ? latestCheckin : latestAction;
}

export function countCheckinsByUserId(userId: string): number {
  return loadCheckins().filter((c) => c.userId === userId).length;
}

export function checkinsForUser(userId: string): DailyCheckin[] {
  return loadCheckins().filter((c) => c.userId === userId);
}

export function latestCheckinForUser(userId: string, today: string): DailyCheckin | null {
  const list = checkinsForUser(userId);
  const todayRow = list.find((c) => c.date === today);
  if (todayRow) return todayRow;
  if (!list.length) return null;
  return [...list].sort((a, b) => b.date.localeCompare(a.date))[0];
}

export function checkinCountsForUsers(userIds: string[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const id of userIds) counts[id] = 0;
  for (const c of loadCheckins()) {
    if (counts[c.userId] !== undefined) counts[c.userId] += 1;
  }
  return counts;
}

export function upsertUser(user: User) {
  const users = loadUsers();
  const prev = users[user.id];
  let next = user;
  if (prev && !isPro(next) && next.companion_id !== prev.companion_id) {
    next = { ...next, companion_id: prev.companion_id };
  }
  users[next.id] = normalizeUser(next);
  saveUsers(users);
}

export function getUserById(id: string): User | null {
  const users = loadUsers();
  return users[id] ?? null;
}

export function findUserByDisplayName(name: string): User | null {
  const n = name.trim().toLowerCase();
  if (!n) return null;
  const users = loadUsers();
  for (const u of Object.values(users)) {
    if (u.display_name.trim().toLowerCase() === n) return u;
  }
  return null;
}

export function findUserByEmail(email: string): User | null {
  const n = email.trim().toLowerCase();
  if (!n) return null;
  const users = loadUsers();
  for (const u of Object.values(users)) {
    const ue = u.email?.trim().toLowerCase();
    if (ue && ue === n) return u;
  }
  return null;
}

export function createUser(
  display_name: string,
  email: string,
  starter_companion: CompanionId = "blob",
): User {
  const cid: CompanionId = isStarterCompanion(starter_companion) ? starter_companion : "blob";
  const em = email.trim().toLowerCase();
  if (!isValidEmailAddress(em)) {
    throw new Error("createUser: invalid email");
  }
  if (findUserByEmail(em)) {
    throw new Error("createUser: email taken");
  }
  const user: User = {
    id: crypto.randomUUID(),
    display_name: display_name.trim() || "Athlete",
    email: em,
    plan: "free",
    subscription_status: "inactive",
    created_at: new Date().toISOString(),
    total_xp: 0,
    current_level: 1,
    avatar_level: 1,
    avatar_exp: 0,
    best_streak: 0,
    streak_count: 0,
    latest_score: 0,
    last_checkin_date: null,
    avatar_strength: 0,
    avatar_health: 0,
    avatar_recovery: 0,
    consistency_rank: "Beginner",
    companion_id: cid,
    companion_nickname: null,
    friend_ids: [],
    joined_at: new Date().toISOString(),
  };
  upsertUser(user);
  return user;
}

export function logout() {
  saveSession(null);
}

/**
 * Deletes every local profile, session, check-ins, action logs, user templates,
 * dev plan override, queued analytics / feedback, and per-user return-day flags.
 * Does not remove UI locale (`fitquest_locale`).
 */
export function clearAllAccountAndProgressData() {
  localStorage.removeItem(USERS);
  localStorage.removeItem(SESSION);
  localStorage.removeItem(CHECKINS);
  localStorage.removeItem(ACTION_LOGS);
  localStorage.removeItem(USER_TEMPLATES);
  localStorage.removeItem(DEV_PLAN_OVERRIDE);
  clearAnalyticsEvents();
  clearFeedback();
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const key = localStorage.key(i);
    if (key && key.startsWith(RETURN_NEXT_DAY_PREFIX)) localStorage.removeItem(key);
  }
}

export type AddFriendErrorCode = "empty" | "session" | "not_found" | "self" | "duplicate";

export function addFriendByDisplayName(
  currentUserId: string,
  displayName: string,
): { ok: true; user: User } | { ok: false; code: AddFriendErrorCode } {
  const trimmed = displayName.trim();
  if (!trimmed) return { ok: false, code: "empty" };

  const users = loadUsers();
  const me = users[currentUserId];
  if (!me) return { ok: false, code: "session" };

  const friend = findUserByDisplayName(trimmed);
  if (!friend) return { ok: false, code: "not_found" };
  if (friend.id === currentUserId) return { ok: false, code: "self" };
  if (me.friend_ids.includes(friend.id)) {
    /** Legacy one-way link: repair the other profile so they see you too. */
    if (!friend.friend_ids.includes(me.id)) {
      upsertUser(
        normalizeUser({
          ...friend,
          friend_ids: [...friend.friend_ids, me.id],
        }),
      );
      return { ok: true, user: me };
    }
    return { ok: false, code: "duplicate" };
  }

  const updatedMe: User = normalizeUser({
    ...me,
    friend_ids: [...me.friend_ids, friend.id],
  });
  /** Mirror on the other profile so both users see each other (local-only; no server yet). */
  const updatedFriend: User = normalizeUser({
    ...friend,
    friend_ids: friend.friend_ids.includes(me.id) ? friend.friend_ids : [...friend.friend_ids, me.id],
  });
  upsertUser(updatedFriend);
  upsertUser(updatedMe);
  return { ok: true, user: updatedMe };
}

export function removeFriend(currentUserId: string, friendUserId: string): User | null {
  const users = loadUsers();
  const me = users[currentUserId];
  if (!me) return null;
  const other = users[friendUserId];
  if (other) {
    const updatedOther: User = normalizeUser({
      ...other,
      friend_ids: other.friend_ids.filter((id) => id !== currentUserId),
    });
    upsertUser(updatedOther);
  }
  const updated: User = normalizeUser({
    ...me,
    friend_ids: me.friend_ids.filter((id) => id !== friendUserId),
  });
  upsertUser(updated);
  return updated;
}

export function listUsersByIds(ids: string[]): User[] {
  const users = loadUsers();
  return ids.map((id) => users[id]).filter(Boolean) as User[];
}

/**
 * Removes one local profile and associated check-ins, action logs, templates,
 * feedback rows, friend links, and analytics “return next day” keys for that user.
 */
export function purgeLocalUserAccount(targetUserId: string): boolean {
  const users = { ...loadUsers() };
  if (!users[targetUserId]) return false;

  delete users[targetUserId];
  for (const id of Object.keys(users)) {
    const u = users[id];
    if (u.friend_ids.includes(targetUserId)) {
      users[id] = normalizeUser({
        ...u,
        friend_ids: u.friend_ids.filter((fid) => fid !== targetUserId),
      });
    }
  }
  saveUsers(users);

  writeJson(
    CHECKINS,
    loadCheckins().filter((c) => c.userId !== targetUserId),
  );
  writeJson(
    ACTION_LOGS,
    loadActionLogs().filter((l) => l.userId !== targetUserId),
  );

  removeAllTemplatesForUser(targetUserId);
  removeFeedbackForUser(targetUserId);
  removeReturnNextDayKeysForUser(targetUserId);

  return true;
}
