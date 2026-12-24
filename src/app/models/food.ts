export interface Nutrients {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
}

export const MEALS = ['breakfast', 'lunch', 'dinner', 'snack'] as const;
export type Meal = (typeof MEALS)[number];

/** A search result. Volunteers enter the data, so any nutrient can be missing. */
export interface FoodProduct {
  code: string;
  name: string;
  brand: string;
  per100g: Partial<Nutrients>;
}

/** What the food form starts from: a product, an existing entry or nothing. */
export interface FoodDraft {
  name: string;
  meal: Meal;
  grams: number | null;
  per100g: Partial<Nutrients>;
}

/** What the food form returns once everything is filled in. */
export interface FoodDetails {
  name: string;
  meal: Meal;
  grams: number;
  per100g: Nutrients;
}

export interface FoodEntry extends FoodDetails {
  id: string;
  /** Local calendar day, YYYY-MM-DD. */
  date: string;
}
