import type { CoachDetail, EnergyStatus, NutritionStatus, SleepStatus, WorkoutStatus } from "../types";
import type { Locale } from "../i18n/locale";

export function buildCoachDetail(
  workout: WorkoutStatus,
  nutritionStatus: NutritionStatus,
  sleep: SleepStatus,
  energy: EnergyStatus,
  locale: Locale = "en",
): CoachDetail {
  const training = trainingLine(workout, energy, locale);
  const nutrition = nutritionFeedback(nutritionStatus, workout, locale);
  const recovery = recoveryLine(sleep, energy, workout, locale);
  const tomorrow_focus = tomorrowFocus(workout, nutritionStatus, sleep, locale);
  const action_step = actionStep(nutritionStatus, workout, locale);
  return { training, nutrition, recovery, tomorrow_focus, action_step };
}

function trainingLine(workout: WorkoutStatus, energy: EnergyStatus, locale: Locale): string {
  if (locale === "zh") {
    const zhEnergy =
      energy === "Low"
        ? " 精力偏低，明天若训练请以质量为先、控制量。"
        : energy === "High"
          ? " 精力充足，是进步的好窗口。"
          : "";
    if (workout === "Hard Workout") return `训练：今天完成了高强度训练，对力量与体能刺激很足。${zhEnergy}`;
    if (workout === "Normal Workout") return `训练：今天完成了正常强度训练，有助于周度连续性。${zhEnergy}`;
    if (workout === "Light Workout") return `训练：轻度训练也在积累动能，本周可在状态好时加一节更有挑战的训练。${zhEnergy}`;
    return `训练：今天是休息日，若身体需要恢复很合理；本周也请安排有计划的训练。${zhEnergy}`;
  }
  const energyHint =
    energy === "Low"
      ? " Energy was low, so favor quality over volume if you train tomorrow."
      : energy === "High"
        ? " Energy was high — a solid window to progress if you keep showing up."
        : "";
  if (workout === "Hard Workout")
    return `Training: You logged a hard workout today — great stimulus for strength and conditioning.${energyHint}`;
  if (workout === "Normal Workout")
    return `Training: You completed a normal workout today, which supports weekly consistency.${energyHint}`;
  if (workout === "Light Workout")
    return `Training: A light session still counts as momentum. Consider one harder block this week when you feel ready.${energyHint}`;
  return `Training: You took a rest day — useful if your body needed recovery; balance it with planned training this week.${energyHint}`;
}

function nutritionFeedback(nutrition: NutritionStatus, workout: WorkoutStatus, locale: Locale): string {
  if (locale === "zh") {
    const need =
      workout === "Hard Workout" || workout === "Normal Workout" ? " 今日训练量下，蛋白质与天然食物更重要。" : "";
    if (nutrition === "Clean") return `饮食：今天饮食很干净，有助于恢复与表现。${need}`;
    if (nutrition === "Okay") return `饮食：今天还可以，但明天可以提升餐食质量。${need}`;
    if (nutrition === "Messy") return `饮食：今天较乱，明天先锁定一餐：优质蛋白+蔬菜。${need}`;
    return `饮食：若出现暴食倾向，明天以规律三餐与充足水分为先，再考虑零食。${need}`;
  }
  const trainNeed =
    workout === "Hard Workout" || workout === "Normal Workout"
      ? " With today’s training load, protein and whole foods matter even more."
      : "";
  if (nutrition === "Clean")
    return `Nutrition: Your nutrition was clean today — strong foundation for recovery and performance.${trainNeed}`;
  if (nutrition === "Okay")
    return `Nutrition: Your nutrition was okay, but there is room to improve meal quality tomorrow.${trainNeed}`;
  if (nutrition === "Messy")
    return `Nutrition: Nutrition was messy today — aim for one anchor meal tomorrow (lean protein + vegetables).${trainNeed}`;
  return `Nutrition: Overeating can happen — tomorrow, focus on structured meals and hydration before snacks.${trainNeed}`;
}

function recoveryLine(sleep: SleepStatus, energy: EnergyStatus, workout: WorkoutStatus, locale: Locale): string {
  if (locale === "zh") {
    const low = energy === "Low" ? " 今日精力偏低，明天即使睡眠改善也请循序渐进。" : "";
    if (sleep === "Good") {
      const next =
        workout === "Rest Day" ? " 身体很可能已准备好进行中等强度训练。" : " 身体很可能已准备好再次进行中等强度训练。";
      return `恢复：睡眠不错，恢复空间较理想。${next}${low}`;
    }
    if (sleep === "Okay") return `恢复：睡眠一般，今晚请更早放松，并减少晚间咖啡因。${low}`;
    return `恢复：睡眠不足或质量差，明天训练宜保守，并优先保护入睡时间。${low}`;
  }
  const energyHint =
    energy === "Low" ? " Reported energy was low — keep tomorrow easier even if sleep improves." : "";
  if (sleep === "Good") {
    const next =
      workout === "Rest Day"
        ? " Your body is likely ready for a moderate session when you choose to train."
        : " Your body is likely ready for another moderate session soon.";
    return `Recovery: Your sleep was good, so recovery capacity looks favorable.${next}${energyHint}`;
  }
  if (sleep === "Okay")
    return `Recovery: Sleep was okay — prioritize an earlier wind-down tonight and limit late caffeine.${energyHint}`;
  return `Recovery: Sleep was short or poor — keep tomorrow’s training conservative and protect bedtime.${energyHint}`;
}

function tomorrowFocus(
  workout: WorkoutStatus,
  nutrition: NutritionStatus,
  sleep: SleepStatus,
  locale: Locale,
): string {
  if (locale === "zh") {
    if (sleep === "Bad") return "明天重点：先保睡眠——训练减量、饮食简单化。";
    if (nutrition === "Messy" || nutrition === "Overeating")
      return "明天重点：在最忙时段前完成一顿干净饮食，并稳定补水。";
    if (workout === "Rest Day") return "明天重点：加入有目的的活动或结构化训练以匹配目标。";
    return "明天重点：保持高蛋白，尽量避免深夜加餐。";
  }
  if (sleep === "Bad")
    return "Tomorrow’s focus: Protect sleep first — lighter training and simple meals.";
  if (nutrition === "Messy" || nutrition === "Overeating")
    return "Tomorrow’s focus: One clean meal before your busiest hours and steady hydration.";
  if (workout === "Rest Day")
    return "Tomorrow’s focus: Add purposeful movement or a structured workout to match your goal.";
  return "Tomorrow’s focus: Keep protein high and avoid late-night snacking.";
}

function actionStep(nutrition: NutritionStatus, workout: WorkoutStatus, locale: Locale): string {
  if (locale === "zh") {
    if (nutrition === "Messy" || nutrition === "Overeating") return "行动：在一天最忙之前准备好一顿干净餐。";
    if (workout === "Rest Day") return "行动：中午前安排 20 分钟快走或关节活动。";
    return "行动：今晚把下次训练时间写进日历。";
  }
  if (nutrition === "Messy" || nutrition === "Overeating")
    return "Action step: Prepare one clean meal before your busiest part of the day.";
  if (workout === "Rest Day")
    return "Action step: Block 20 minutes for brisk walking or mobility before noon.";
  return "Action step: Pre-log your next workout time in your calendar tonight.";
}
