import { useCallback, useEffect, useState } from 'react';

import {
  getExerciseLogsForDateRange,
  getAllWeightLogs,
  getFoodLogsForDateRange,
  getProfile,
  getWeightLogsForRange,
  useDatabase,
  type WeightLog,
} from '@/db';
import { getWeekDates } from '@/lib/date';

export type WeekSummary = {
  loading: boolean;
  weekDates: string[];
  /** Total calories logged per date — dates with no entries are simply absent. */
  dayTotals: Record<string, number>;
  /** Total calories burned per date — dates with no entries are simply absent. */
  exerciseDayTotals: Record<string, number>;
  calorieGoal: number | null;
  latestWeightKg: number | null;
  latestWeightDate: string | null;
  /** Every weight entry ever logged (not just this week's), oldest to newest. */
  weightHistory: WeightLog[];
  refresh: () => Promise<void>;
};

export function useWeekSummary(weekStart: Date): WeekSummary {
  const db = useDatabase();
  const [loading, setLoading] = useState(true);
  const [calorieGoal, setCalorieGoal] = useState<number | null>(null);
  const [dayTotals, setDayTotals] = useState<Record<string, number>>({});
  const [exerciseDayTotals, setExerciseDayTotals] = useState<Record<string, number>>({});
  const [latestWeightKg, setLatestWeightKg] = useState<number | null>(null);
  const [latestWeightDate, setLatestWeightDate] = useState<string | null>(null);
  const [weightHistory, setWeightHistory] = useState<WeightLog[]>([]);

  const weekDates = getWeekDates(weekStart);
  const startIso = weekDates[0];
  const endIso = weekDates[6];

  const load = useCallback(async () => {
    setLoading(true);
    const [profile, logs, exerciseLogs, weightLogs, allWeightLogs] = await Promise.all([
      getProfile(db),
      getFoodLogsForDateRange(db, startIso, endIso),
      getExerciseLogsForDateRange(db, startIso, endIso),
      getWeightLogsForRange(db, startIso, endIso),
      getAllWeightLogs(db),
    ]);

    const totals: Record<string, number> = {};
    for (const log of logs) {
      totals[log.date] = (totals[log.date] ?? 0) + log.calories;
    }
    const exerciseTotals: Record<string, number> = {};
    for (const log of exerciseLogs) {
      exerciseTotals[log.date] = (exerciseTotals[log.date] ?? 0) + log.calories_burned;
    }
    // getWeightLogsForRange returns oldest-to-newest — the last entry is this week's most recent.
    const latestWeightThisWeek = weightLogs.at(-1) ?? null;

    setDayTotals(totals);
    setExerciseDayTotals(exerciseTotals);
    setCalorieGoal(profile?.calorie_goal ?? null);
    setLatestWeightKg(latestWeightThisWeek?.weight ?? null);
    setLatestWeightDate(latestWeightThisWeek?.date ?? null);
    setWeightHistory(allWeightLogs);
    setLoading(false);
  }, [db, startIso, endIso]);

  useEffect(() => {
    load();
  }, [load]);

  return {
    loading,
    weekDates,
    dayTotals,
    exerciseDayTotals,
    calorieGoal,
    latestWeightKg,
    latestWeightDate,
    weightHistory,
    refresh: load,
  };
}
