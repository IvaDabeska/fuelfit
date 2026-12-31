import { FoodEntry } from './food';
import { Equipment, Goal, Workout } from './workout';

export interface Settings {
  /** null until the user chooses a target; the app does not choose one for them. */
  kcalTarget: number | null;
  proteinTarget: number | null;
  goal: Goal;
  equipment: Equipment[];
}

/**
 * Everything FuelFit keeps in the browser. When the shape changes, raise the version and
 * teach parseAppData to upgrade the previous one.
 */
export interface AppData {
  version: 2;
  settings: Settings;
  entries: FoodEntry[];
  workouts: Workout[];
}

export const EMPTY_DATA: AppData = {
  version: 2,
  settings: { kcalTarget: null, proteinTarget: null, goal: 'muscle', equipment: [] },
  entries: [],
  workouts: [],
};
