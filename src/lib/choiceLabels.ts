import type { EnergyStatus, NutritionStatus, SleepStatus, WorkoutStatus } from "../types";
import type { Locale } from "../i18n/locale";
import { translate } from "../i18n/dictionary";

const workoutKeys: Record<WorkoutStatus, string> = {
  "Rest Day": "choice.restDay",
  "Light Workout": "choice.lightWorkout",
  "Normal Workout": "choice.normalWorkout",
  "Hard Workout": "choice.hardWorkout",
};

const nutritionKeys: Record<NutritionStatus, string> = {
  Clean: "choice.clean",
  Okay: "choice.okay",
  Messy: "choice.messy",
  Overeating: "choice.overeating",
};

const sleepKeys: Record<SleepStatus, string> = {
  Good: "choice.sleepGood",
  Okay: "choice.sleepOkay",
  Bad: "choice.sleepBad",
};

const energyKeys: Record<EnergyStatus, string> = {
  High: "choice.energyHigh",
  Normal: "choice.energyNormal",
  Low: "choice.energyLow",
};

export function labelWorkout(locale: Locale, w: WorkoutStatus): string {
  return translate(locale, workoutKeys[w]);
}

export function labelNutrition(locale: Locale, n: NutritionStatus): string {
  return translate(locale, nutritionKeys[n]);
}

export function labelSleep(locale: Locale, s: SleepStatus): string {
  return translate(locale, sleepKeys[s]);
}

export function labelEnergy(locale: Locale, e: EnergyStatus): string {
  return translate(locale, energyKeys[e]);
}
