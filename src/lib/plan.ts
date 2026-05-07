import type { PlanId, User } from "../types";

const DEV_PLAN_KEY = "fitquest_dev_plan_override";

/**
 * Beta / pre-launch: treat every account as Pro for feature gates (trends, weekly report,
 * templates, companion rules). Dev override (`fitquest_dev_plan_override` in localStorage)
 * still wins so you can force `free` to test paywalls.
 *
 * For production after launch, set `VITE_UNLOCK_ALL_PRO=false` in the build environment
 * (e.g. Vercel), or flip the fallback below to `false`.
 */
export function allProFeaturesUnlocked(): boolean {
  const v = import.meta.env.VITE_UNLOCK_ALL_PRO;
  if (v === "false" || v === "0") return false;
  if (v === "true" || v === "1") return true;
  return true;
}

export function storedPlan(user: User): PlanId {
  return user.plan === "pro" ? "pro" : "free";
}

export function effectivePlan(user: User): PlanId {
  try {
    const o = localStorage.getItem(DEV_PLAN_KEY);
    if (o === "pro" || o === "free") return o;
  } catch {
    /* ignore */
  }
  if (allProFeaturesUnlocked()) return "pro";
  return storedPlan(user);
}

export function isPro(user: User): boolean {
  return effectivePlan(user) === "pro";
}

export function getDevPlanOverride(): PlanId | null {
  try {
    const o = localStorage.getItem(DEV_PLAN_KEY);
    if (o === "pro" || o === "free") return o;
  } catch {
    /* ignore */
  }
  return null;
}

export function setDevPlanOverride(plan: PlanId | null) {
  try {
    if (plan === null) localStorage.removeItem(DEV_PLAN_KEY);
    else localStorage.setItem(DEV_PLAN_KEY, plan);
  } catch {
    /* ignore */
  }
}
