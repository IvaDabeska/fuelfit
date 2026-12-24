import { FoodEntry } from './food';

export interface Settings {
  /** null until the user chooses a target; the app does not choose one for them. */
  kcalTarget: number | null;
  proteinTarget: number | null;
}

/** Everything FuelFit keeps in the browser. Raise the version when the shape changes. */
export interface AppData {
  version: 1;
  settings: Settings;
  entries: FoodEntry[];
}

export const EMPTY_DATA: AppData = {
  version: 1,
  settings: { kcalTarget: null, proteinTarget: null },
  entries: [],
};
