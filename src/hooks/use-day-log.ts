import { useCallback, useEffect, useState } from 'react';

import {
  getExerciseLogsForDate,
  getFoodLogsForDate,
  getProfile,
  sumCaloriesBurned,
  useDatabase,
  type ExerciseLog,
  type FoodLog,
} from '@/db';
import type { DayCalorieTotals } from '@/lib/goalAlert';

export type DayLog = {
  loading: boolean;
  logs: FoodLog[];
  exerciseLogs: ExerciseLog[];
  calorieGoal: number | null;
  weightKg: number | null;
  /** Reloads the day and resolves with its fresh totals, so callers can react to the change. */
  refresh: () => Promise<DayCalorieTotals>;
};

export function useDayLog(date: string): DayLog {
  const db = useDatabase();
  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState<FoodLog[]>([]);
  const [exerciseLogs, setExerciseLogs] = useState<ExerciseLog[]>([]);
  const [calorieGoal, setCalorieGoal] = useState<number | null>(null);
  const [weightKg, setWeightKg] = useState<number | null>(null);

  const load = useCallback(async (): Promise<DayCalorieTotals> => {
    setLoading(true);
    const [profile, dayLogs, dayExerciseLogs] = await Promise.all([
      getProfile(db),
      getFoodLogsForDate(db, date),
      getExerciseLogsForDate(db, date),
    ]);
    setCalorieGoal(profile?.calorie_goal ?? null);
    setWeightKg(profile?.weight ?? null);
    setLogs(dayLogs);
    setExerciseLogs(dayExerciseLogs);
    setLoading(false);
    return {
      calorieGoal: profile?.calorie_goal ?? null,
      consumed: dayLogs.reduce((sum, log) => sum + log.calories, 0),
      caloriesBurned: sumCaloriesBurned(dayExerciseLogs),
    };
  }, [db, date]);

  useEffect(() => {
    load();
  }, [load]);

  return { loading, logs, exerciseLogs, calorieGoal, weightKg, refresh: load };
}
