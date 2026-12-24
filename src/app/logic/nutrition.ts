import { Nutrients } from '../models/food';

const NUTRIENT_KEYS = ['kcal', 'protein', 'carbs', 'fat'] as const;

/** Pure fat has about 900 kcal per 100 g, so a higher value is a data-entry mistake. */
export const MAX_KCAL_PER_100G = 900;

export function isComplete(values: Partial<Nutrients>): values is Nutrients {
  return NUTRIENT_KEYS.every((key) => values[key] !== undefined);
}

/** Not rounded: rounding happens only on screen, so small errors do not add up in the totals. */
export function scaleNutrients(per100g: Nutrients, grams: number): Nutrients {
  const factor = grams / 100;
  return {
    kcal: per100g.kcal * factor,
    protein: per100g.protein * factor,
    carbs: per100g.carbs * factor,
    fat: per100g.fat * factor,
  };
}

export function sumNutrients(items: { per100g: Nutrients; grams: number }[]): Nutrients {
  const total: Nutrients = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
  for (const item of items) {
    const scaled = scaleNutrients(item.per100g, item.grams);
    for (const key of NUTRIENT_KEYS) {
      total[key] += scaled[key];
    }
  }
  return total;
}

/** Percentage of energy from each macro, using 4 kcal/g for protein and carbs and 9 for fat. */
export function energyShares(n: Nutrients): { protein: number; carbs: number; fat: number } | null {
  const protein = n.protein * 4;
  const carbs = n.carbs * 4;
  const fat = n.fat * 9;
  const total = protein + carbs + fat;
  if (total === 0) {
    return null;
  }
  return {
    protein: (protein / total) * 100,
    carbs: (carbs / total) * 100,
    fat: (fat / total) * 100,
  };
}
