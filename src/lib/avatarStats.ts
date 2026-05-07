import type {
  EnergyStatus,
  NutritionStatus,
  SleepStatus,
  User,
  WorkoutStatus,
} from "../types";

const CAP = 999;

function clamp(n: number) {
  return Math.min(CAP, Math.max(0, n));
}

export function consistencyRankFromStreak(streak: number): string {
  if (streak >= 30) return "Elite";
  if (streak >= 14) return "Dedicated";
  if (streak >= 7) return "Consistent";
  if (streak >= 3) return "Building";
  return "Beginner";
}

export function avatarGrowthDeltas(
  workout: WorkoutStatus,
  nutrition: NutritionStatus,
  sleep: SleepStatus,
  energy: EnergyStatus,
): { strength: number; health: number; recovery: number } {
  const strengthMap: Record<WorkoutStatus, number> = {
    "Rest Day": 1,
    "Light Workout": 3,
    "Normal Workout": 5,
    "Hard Workout": 7,
  };
  const healthMap: Record<NutritionStatus, number> = {
    Clean: 6,
    Okay: 4,
    Messy: 2,
    Overeating: 0,
  };
  const sleepMap: Record<SleepStatus, number> = {
    Good: 5,
    Okay: 3,
    Bad: 1,
  };
  const energyMap: Record<EnergyStatus, number> = {
    High: 2,
    Normal: 1,
    Low: 0,
  };
  return {
    strength: strengthMap[workout],
    health: healthMap[nutrition],
    recovery: sleepMap[sleep] + energyMap[energy],
  };
}

export function applyAvatarGrowth(
  user: User,
  workout: WorkoutStatus,
  nutrition: NutritionStatus,
  sleep: SleepStatus,
  energy: EnergyStatus,
  newStreak: number,
): Pick<User, "avatar_strength" | "avatar_health" | "avatar_recovery" | "consistency_rank"> {
  const d = avatarGrowthDeltas(workout, nutrition, sleep, energy);
  return {
    avatar_strength: clamp(user.avatar_strength + d.strength),
    avatar_health: clamp(user.avatar_health + d.health),
    avatar_recovery: clamp(user.avatar_recovery + d.recovery),
    consistency_rank: consistencyRankFromStreak(newStreak),
  };
}
