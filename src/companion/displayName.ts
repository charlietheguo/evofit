import type { CompanionId, User } from "../types";

export const COMPANION_NICKNAME_MAX = 32;

export function sanitizeCompanionNickname(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const s = raw.trim().slice(0, COMPANION_NICKNAME_MAX);
  return s.length ? s : null;
}

/** User-facing name: custom nickname, else catalog default (caller supplies localized catalog label). */
export function companionDisplayName(
  user: Pick<User, "companion_id" | "companion_nickname">,
  catalogLabel: (id: CompanionId) => string,
): string {
  const nick = sanitizeCompanionNickname(user.companion_nickname);
  if (nick) return nick;
  return catalogLabel(user.companion_id);
}
