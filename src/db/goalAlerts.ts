import type { SQLiteDatabase } from 'expo-sqlite';

/**
 * Records that the "goal reached" alert was shown for `date`. Returns true only for the call that
 * actually inserted the row, so it doubles as an atomic "first time for this day?" check — the
 * alert shows at most once per date, even if the goal is crossed again after dropping back under.
 */
export async function claimGoalAlertForDate(db: SQLiteDatabase, date: string): Promise<boolean> {
  const result = await db.runAsync(
    'INSERT OR IGNORE INTO goal_alerts (date, created_at) VALUES ($date, $created_at)',
    { $date: date, $created_at: new Date().toISOString() }
  );
  return result.changes > 0;
}
