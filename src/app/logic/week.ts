import { FoodEntry } from '../models/food';
import { Workout } from '../models/workout';
import { addDays, parseIso } from './dates';
import { sumNutrients } from './nutrition';

export interface DaySummary {
  date: string;
  /** null when nothing was logged, because 0 would look like a day without eating. */
  kcal: number | null;
  protein: number | null;
  workouts: Workout[];
}

/** Monday to Sunday of the week that contains the given day. */
export function weekOf(date: string): string[] {
  const daysSinceMonday = (parseIso(date).getDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, index) => addDays(date, index - daysSinceMonday));
}

/** Only finished workouts count. */
export function summarizeWeek(
  date: string,
  entries: FoodEntry[],
  workouts: Workout[],
): DaySummary[] {
  return weekOf(date).map((day) => {
    const eaten = entries.filter((entry) => entry.date === day);
    const totals = eaten.length > 0 ? sumNutrients(eaten) : null;
    return {
      date: day,
      kcal: totals?.kcal ?? null,
      protein: totals?.protein ?? null,
      workouts: workouts.filter((workout) => workout.finished && workout.date === day),
    };
  });
}
