import type { DailyCheckin, WorkoutStatus } from "../types";
import type { Locale } from "../i18n/locale";
import { generateWeeklySummary } from "./mvpProgression";

export type WeeklyReport = {
  checkin_count: number;
  workout_count: number;
  meal_checkin_count: number;
  sleep_checkin_count: number;
  avg_discipline_score: number;
  total_xp_earned: number;
  level_gain: number;
  growth_summary: string;
  workout_consistency: string;
  nutrition_consistency: string;
  sleep_pattern: string;
  best_day: string;
  main_weakness: string;
  next_week_focus: string;
};

const strong: WorkoutStatus[] = ["Normal Workout", "Hard Workout"];

export function buildWeeklyReport(checkins: DailyCheckin[], locale: Locale = "en"): WeeklyReport {
  if (checkins.length === 0) {
    if (locale === "zh") {
      return {
        checkin_count: 0,
        workout_count: 0,
        meal_checkin_count: 0,
        sleep_checkin_count: 0,
        avg_discipline_score: 0,
        total_xp_earned: 0,
        level_gain: 0,
        growth_summary: "本周先完成一次打卡，伙伴就会开始成长。",
        workout_consistency: "暂无数据——本周至少打卡一次。",
        nutrition_consistency: "暂无数据。",
        sleep_pattern: "暂无数据。",
        best_day: "—",
        main_weakness: "打卡次数不足，无法分析。",
        next_week_focus: "下周至少完成 4 次打卡，可获得更完整报告。",
      };
    }
    return {
      checkin_count: 0,
      workout_count: 0,
      meal_checkin_count: 0,
      sleep_checkin_count: 0,
      avg_discipline_score: 0,
      total_xp_earned: 0,
      level_gain: 0,
      growth_summary: "Complete your first check-in this week to start visible growth.",
      workout_consistency: "No data yet — check in at least once this week.",
      nutrition_consistency: "No data yet.",
      sleep_pattern: "No data yet.",
      best_day: "—",
      main_weakness: "Not enough check-ins to analyze.",
      next_week_focus: "Complete at least 4 check-ins next week for a fuller report.",
    };
  }

  const sum = checkins.reduce((a, c) => a + c.discipline_score, 0);
  const avg = Math.round((sum / checkins.length) * 10) / 10;

  const trainDays = checkins.filter((c) => strong.includes(c.workout_status)).length;
  const totalXp = checkins.reduce((sum, c) => sum + c.exp_gained, 0);
  const mvp = generateWeeklySummary({
    thisWeek: checkins,
    lastWeek: [],
    locale,
  });

  let workout_consistency: string;
  let nutrition_consistency: string;
  let sleep_pattern: string;
  let main_weakness: string;
  let next_week_focus: string;

  if (locale === "zh") {
    workout_consistency =
      trainDays >= 4
        ? "很强——多数日子训练意图明确。"
        : trainDays >= 2
          ? "中等——下周可再加一节高质量训练。"
          : "偏低——下周至少安排三次有意识的训练块。";

    const cleanOk = checkins.filter((c) => c.nutrition_status === "Clean" || c.nutrition_status === "Okay").length;
    nutrition_consistency =
      cleanOk >= checkins.length * 0.7 ? "稳定——多数天饮食干净或尚可。" : "波动——有几天较乱拉低了整体。";

    const goodSleep = checkins.filter((c) => c.sleep_status === "Good").length;
    const badSleep = checkins.filter((c) => c.sleep_status === "Bad").length;
    sleep_pattern =
      goodSleep >= badSleep ? "偏恢复友好——好睡眠出现更频繁。" : "不稳——差睡眠出现较多，请优先固定睡前流程。";

    main_weakness = "饮食节奏的一致性。";
    if (badSleep >= goodSleep) main_weakness = "睡眠质量与睡前习惯。";
    if (trainDays < 2) main_weakness = "训练频率——建立可重复的周节奏。";

    next_week_focus = "堆叠两天干净饮食 + 三次计划训练。";
    if (badSleep >= goodSleep) next_week_focus = "保护睡眠：固定入睡时间 + 减少晚间屏幕。";
    if (trainDays < 2) next_week_focus = "像会议一样预约训练——从三次短训练开始。";
  } else {
    workout_consistency =
      trainDays >= 4
        ? "Strong — you trained with intent on most days."
        : trainDays >= 2
          ? "Moderate — room to add one more quality session next week."
          : "Low — schedule at least three intentional training blocks next week.";

    const cleanOk = checkins.filter((c) => c.nutrition_status === "Clean" || c.nutrition_status === "Okay").length;
    nutrition_consistency =
      cleanOk >= checkins.length * 0.7
        ? "Solid — most days were clean or okay."
        : "Mixed — a few messy days pulled the average down.";

    const goodSleep = checkins.filter((c) => c.sleep_status === "Good").length;
    const badSleep = checkins.filter((c) => c.sleep_status === "Bad").length;
    sleep_pattern =
      goodSleep >= badSleep
        ? "Recovery-friendly — good sleep appeared more often than poor sleep."
        : "Shaky — poor sleep showed up often; prioritize bedtime routine.";

    main_weakness = "Consistency on nutrition timing.";
    if (badSleep >= goodSleep) main_weakness = "Sleep quality and wind-down habits.";
    if (trainDays < 2) main_weakness = "Training frequency — build a repeatable weekly rhythm.";

    next_week_focus = "Stack two clean nutrition days and three planned workouts.";
    if (badSleep >= goodSleep) next_week_focus = "Protect sleep: fixed bedtime + no late screens.";
    if (trainDays < 2) next_week_focus = "Book workouts like meetings — start with three short sessions.";
  }

  const best = [...checkins].sort((a, b) => b.discipline_score - a.discipline_score)[0];
  const bestLabel = locale === "zh" ? "分" : "score";
  const best_day = best ? `${best.date} (${bestLabel} ${best.discipline_score})` : "—";

  return {
    checkin_count: checkins.length,
    workout_count: trainDays,
    meal_checkin_count: checkins.length,
    sleep_checkin_count: checkins.length,
    avg_discipline_score: avg,
    total_xp_earned: totalXp,
    level_gain: mvp.levelGain,
    growth_summary: mvp.summaryMessage,
    workout_consistency,
    nutrition_consistency,
    sleep_pattern,
    best_day,
    main_weakness,
    next_week_focus,
  };
}
