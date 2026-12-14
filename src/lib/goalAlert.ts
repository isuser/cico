/** The inputs that decide where a day stands against its calorie budget. */
export type DayCalorieTotals = {
  calorieGoal: number | null;
  consumed: number;
  caloriesBurned: number;
};

/** Exercise adds to the day's budget — same formula as the CICO summary card's "Remaining". */
export function remainingCalories({ calorieGoal, consumed, caloriesBurned }: DayCalorieTotals): number {
  return (calorieGoal ?? 0) + caloriesBurned - consumed;
}

/**
 * A day has "reached" its goal once nothing is left of the budget (goal + exercise), i.e. the
 * summary card's Remaining is 0 or negative. Days without a goal never count as reached.
 */
export function isGoalReached(totals: DayCalorieTotals): boolean {
  return (totals.calorieGoal ?? 0) > 0 && remainingCalories(totals) <= 0;
}

/**
 * True only for the transition into "goal reached": the day had budget left before the change and
 * has none after it. Re-saving a day that was already over goal, or one that stays under, is not a
 * transition. Whether the user was already alerted for the day is checked separately (persisted in
 * SQLite — see claimGoalAlertForDate) so it holds across app restarts.
 */
export function crossedIntoGoalReached(before: DayCalorieTotals, after: DayCalorieTotals): boolean {
  return !isGoalReached(before) && isGoalReached(after);
}
