export type WorkoutStatus =
  | "Rest Day"
  | "Light Workout"
  | "Normal Workout"
  | "Hard Workout";

export type NutritionStatus = "Clean" | "Okay" | "Messy" | "Overeating";

export type SleepStatus = "Good" | "Okay" | "Bad";

export type EnergyStatus = "High" | "Normal" | "Low";

export type PlanId = "free" | "pro";

/** Visual companion / pet — 5 starters at signup; 4 extra Pro-only forms. */
export type CompanionId =
  | "blob"
  | "fox"
  | "robot"
  | "sprite"
  | "bunny"
  | "aurum"
  | "nova"
  | "zephyr"
  | "prism";

export const COMPANION_IDS: CompanionId[] = [
  "blob",
  "fox",
  "robot",
  "sprite",
  "bunny",
  "aurum",
  "nova",
  "zephyr",
  "prism",
];

export type User = {
  id: string;
  display_name: string;
  email: string | null;
  created_at?: string;
  plan: PlanId;
  subscription_status: string;
  total_xp?: number;
  current_level?: number;
  avatar_level: number;
  avatar_exp: number;
  best_streak?: number;
  streak_count: number;
  latest_score: number;
  last_checkin_date: string | null;
  avatar_strength: number;
  avatar_health: number;
  avatar_recovery: number;
  consistency_rank: string;
  companion_id: CompanionId;
  /** Optional custom name for the training companion (falls back to catalog name). */
  companion_nickname: string | null;
  friend_ids: string[];
  joined_at: string;
};

export type DailyCheckin = {
  id: string;
  userId: string;
  date: string;
  workout_status: WorkoutStatus;
  nutrition_status: NutritionStatus;
  sleep_status: SleepStatus;
  energy_status: EnergyStatus;
  discipline_score: number;
  exp_gained: number;
  ai_summary: string;
  note: string;
};

export type CoachDetail = {
  training: string;
  nutrition: string;
  recovery: string;
  tomorrow_focus: string;
  action_step: string;
};

export type CompanionGrowth = {
  dStrength: number;
  dHealth: number;
  dRecovery: number;
  levelUp: boolean;
};

export type CheckInResultState = {
  discipline_score: number;
  exp_gained: number;
  avatar_level: number;
  avatar_exp: number;
  streak_count: number;
  avatar_strength: number;
  avatar_health: number;
  avatar_recovery: number;
  companion_id: CompanionId;
  companion_nickname?: string | null;
  growth?: CompanionGrowth;
  ai_summary: string;
  coach_detail?: CoachDetail;
};

export type DailyActionType =
  | "workout_done"
  | "meal_logged"
  | "sleep_checked"
  | "daily_checkin"
  | "recovery_task";

export type DailyActionLog = {
  id: string;
  userId: string;
  date: string;
  action: DailyActionType;
  xp_gained: number;
  level_after: number;
  evolution_stage_after: number;
};

export type MealTemplate = {
  id: string;
  userId: string;
  name: string;
  notes: string;
};

export type WorkoutTemplate = {
  id: string;
  userId: string;
  name: string;
  notes: string;
};
