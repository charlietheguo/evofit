import type { User } from "../types";

function matchesAdminDisplayName(display_name: string): boolean {
  return display_name.trim().toLowerCase() === "admin";
}

/** Local MVP: treat display name `admin` (case-insensitive trim) as the sole admin identity. */
export function isAdminUser(user: User | null): boolean {
  if (!user) return false;
  return matchesAdminDisplayName(user.display_name);
}

/** Hidden from global ranking for everyone except when that viewer is the admin profile (same device). */
export function adminHiddenFromGlobalRanking(profile: User): boolean {
  return matchesAdminDisplayName(profile.display_name);
}
