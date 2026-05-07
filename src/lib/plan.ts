import type { PlanId, User } from "../types";

const DEV_PLAN_KEY = "fitquest_dev_plan_override";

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
