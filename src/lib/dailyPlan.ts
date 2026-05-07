import type { DailyCheckin } from "../types";
import type { Locale } from "../i18n/locale";

export type TodayAiPlan = {
  workout: string;
  nutrition: string;
  recovery: string;
  minimum_task: string;
};

export function buildTodayAiPlan(last: DailyCheckin | null, locale: Locale = "en"): TodayAiPlan {
  if (!last) {
    if (locale === "zh") {
      return {
        workout: "全身中等强度或 30 分钟轻松有氧——可在打卡后按身体感受调整。",
        nutrition: "每餐优先蛋白质，碳水以天然来源为主。",
        recovery: "全天小口补水，并尽量在午夜前开始放松入睡。",
        minimum_task: "若很忙：20 分钟活动 + 一顿干净餐也算赢。",
      };
    }
    return {
      workout: "Moderate full-body or 30 minutes easy cardio — match how you feel after you check in.",
      nutrition: "Aim for protein at each meal and mostly whole-food carbs.",
      recovery: "Drink water steadily through the day and start winding down before midnight.",
      minimum_task: "If busy, complete 20 minutes of movement and one clean meal.",
    };
  }

  const w = last.workout_status;
  const n = last.nutrition_status;
  const s = last.sleep_status;
  const e = last.energy_status;

  if (locale === "zh") {
    let workout = "上肢或下肢中等强度训练 35–45 分钟。";
    if (w === "Hard Workout") workout = "主动恢复或放松有氧，避免盲目连续两天高强度。";
    if (w === "Rest Day") workout = "中等强度上肢训练，或快走 30 分钟，帮助重新进入节奏。";
    if (w === "Light Workout") workout = "渐进中等强度：比上次多加一组或 10 分钟。";

    let nutrition = "训练日前后保持高蛋白，碳水适量控制。";
    if (n === "Clean") nutrition = "保持质量：多彩蔬菜 + 练后优质蛋白。";
    if (n === "Messy" || n === "Overeating") nutrition = "用简单餐盘重置：蛋白+蔬菜+一份主食。";

    let recovery = "喝够水，尽量午夜前入睡。";
    if (s === "Bad") recovery = "今晚优先更早入睡——中午后少咖啡因。";
    if (s === "Good" && e === "High") recovery = "睡眠与精力都不错，适合巩固习惯而非过度加量。";

    const minimum_task =
      e === "Low" ? "若动力低：20 分钟活动 + 一顿干净餐就足够。" : "若很忙：20 分钟活动 + 一顿干净餐。";

    return { workout, nutrition, recovery, minimum_task };
  }

  let workout = "Moderate-intensity session (upper or lower) for 35–45 minutes.";
  if (w === "Hard Workout") workout = "Active recovery or mobility, or an easy cardio flush — avoid stacking two hard days blindly.";
  if (w === "Rest Day") workout = "Moderate-intensity upper body session or a brisk 30-minute walk if you are easing back in.";
  if (w === "Light Workout") workout = "Progressive moderate session — add one harder set or 10 extra minutes vs last time.";

  let nutrition = "Keep protein high and choose controlled carbs around training.";
  if (n === "Clean") nutrition = "Maintain quality — add colorful vegetables and a post-workout protein source.";
  if (n === "Messy" || n === "Overeating")
    nutrition = "Reset with simple plates: protein + vegetables + one starch portion at each meal.";

  let recovery = "Drink enough water and sleep before midnight.";
  if (s === "Bad") recovery = "Prioritize an earlier bedtime tonight — keep caffeine before noon only.";
  if (s === "Good" && e === "High") recovery = "Sleep was solid and energy high — great day to lock in habits, not overreach.";

  const minimum_task =
    e === "Low"
      ? "If motivation is low: 20 minutes of movement + one clean meal is enough to win the day."
      : "If busy, complete 20 minutes of movement and one clean meal.";

  return { workout, nutrition, recovery, minimum_task };
}
