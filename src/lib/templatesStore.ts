import type { MealTemplate, WorkoutTemplate } from "../types";

const KEY = "fitquest_user_templates";

type Store = {
  meals: MealTemplate[];
  workouts: WorkoutTemplate[];
};

function read(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { meals: [], workouts: [] };
    const p = JSON.parse(raw) as Store;
    return {
      meals: Array.isArray(p.meals) ? p.meals : [],
      workouts: Array.isArray(p.workouts) ? p.workouts : [],
    };
  } catch {
    return { meals: [], workouts: [] };
  }
}

function write(s: Store) {
  localStorage.setItem(KEY, JSON.stringify(s));
}

export const FREE_TEMPLATE_CAP = 3;

export function listMeals(userId: string): MealTemplate[] {
  return read().meals.filter((m) => m.userId === userId);
}

export function listWorkouts(userId: string): WorkoutTemplate[] {
  return read().workouts.filter((w) => w.userId === userId);
}

export function addMeal(userId: string, name: string, notes: string, isPro: boolean): { ok: true; item: MealTemplate } | { ok: false; code: "limit" } {
  const s = read();
  const mine = s.meals.filter((m) => m.userId === userId);
  if (!isPro && mine.length >= FREE_TEMPLATE_CAP) return { ok: false, code: "limit" };
  const item: MealTemplate = {
    id: crypto.randomUUID(),
    userId,
    name: name.trim() || "Meal",
    notes: notes.trim(),
  };
  s.meals.push(item);
  write(s);
  return { ok: true, item };
}

export function addWorkout(
  userId: string,
  name: string,
  notes: string,
  isPro: boolean,
): { ok: true; item: WorkoutTemplate } | { ok: false; code: "limit" } {
  const s = read();
  const mine = s.workouts.filter((w) => w.userId === userId);
  if (!isPro && mine.length >= FREE_TEMPLATE_CAP) return { ok: false, code: "limit" };
  const item: WorkoutTemplate = {
    id: crypto.randomUUID(),
    userId,
    name: name.trim() || "Workout",
    notes: notes.trim(),
  };
  s.workouts.push(item);
  write(s);
  return { ok: true, item };
}

export function deleteMeal(id: string, userId: string) {
  const s = read();
  s.meals = s.meals.filter((m) => !(m.id === id && m.userId === userId));
  write(s);
}

export function deleteWorkout(id: string, userId: string) {
  const s = read();
  s.workouts = s.workouts.filter((w) => !(w.id === id && w.userId === userId));
  write(s);
}

export function removeAllTemplatesForUser(userId: string) {
  const s = read();
  s.meals = s.meals.filter((m) => m.userId !== userId);
  s.workouts = s.workouts.filter((w) => w.userId !== userId);
  write(s);
}
