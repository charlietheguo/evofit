import type { CompanionId } from "../types";
import { COMPANION_IDS } from "../types";

/** Free accounts choose one of these at signup only. */
export const STARTER_COMPANION_IDS = ["blob", "fox", "robot", "sprite", "bunny", "aurum"] as const;

/** Pro-only appearances (unlocked while Pro is effective). */
export const PRO_COMPANION_IDS = ["nova", "zephyr", "prism"] as const;

export type StarterCompanionId = (typeof STARTER_COMPANION_IDS)[number];

export function isValidCompanionId(id: string): id is CompanionId {
  return COMPANION_IDS.includes(id as CompanionId);
}

export function isStarterCompanion(id: CompanionId): boolean {
  return (STARTER_COMPANION_IDS as readonly string[]).includes(id);
}

export function isProCompanion(id: CompanionId): boolean {
  return (PRO_COMPANION_IDS as readonly string[]).includes(id);
}

/** Pro users may switch to any starter or pro companion; free users keep their signup choice. */
export function companionSelectableIds(): CompanionId[] {
  return [...STARTER_COMPANION_IDS, ...PRO_COMPANION_IDS];
}
