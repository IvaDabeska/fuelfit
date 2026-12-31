import { DayEnergy } from '../models/workout';

const FIRST_MEAL_HOUR = 7;
const LAST_MEAL_HOUR = 21;
const LOW_SHARE = 0.6;

/**
 * Compares the food so far with what the target suggests by this hour, not with the whole
 * target. Otherwise every morning would count as low. The expected amount grows evenly
 * from 7:00 to 21:00.
 */
export function dayEnergy(kcalEaten: number, kcalTarget: number | null, hour: number): DayEnergy {
  // An empty diary usually means nothing was logged, not that nothing was eaten.
  if (kcalTarget === null || kcalEaten === 0) {
    return 'unknown';
  }
  const dayShare = (hour - FIRST_MEAL_HOUR) / (LAST_MEAL_HOUR - FIRST_MEAL_HOUR);
  const expected = kcalTarget * Math.min(1, Math.max(0, dayShare));
  return kcalEaten < expected * LOW_SHARE ? 'low' : 'enough';
}
