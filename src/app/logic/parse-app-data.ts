import { AppData, Settings } from '../models/app-data';
import { FoodEntry, MEALS, Nutrients } from '../models/food';
import { isIsoDate } from './dates';

/** Checks unknown JSON before the app trusts it. Returns null if any part is not valid. */
export function parseAppData(value: unknown): AppData | null {
  if (!isRecord(value) || value['version'] !== 1) {
    return null;
  }
  const { settings, entries } = value;
  if (!isSettings(settings) || !Array.isArray(entries) || !entries.every(isFoodEntry)) {
    return null;
  }
  return { version: 1, settings, entries };
}

function isSettings(value: unknown): value is Settings {
  return isRecord(value) && isTarget(value['kcalTarget']) && isTarget(value['proteinTarget']);
}

function isTarget(value: unknown): boolean {
  return value === null || (isAmount(value) && value > 0);
}

function isFoodEntry(value: unknown): value is FoodEntry {
  return (
    isRecord(value) &&
    typeof value['id'] === 'string' &&
    typeof value['name'] === 'string' &&
    typeof value['date'] === 'string' &&
    isIsoDate(value['date']) &&
    MEALS.some((meal) => meal === value['meal']) &&
    isAmount(value['grams']) &&
    value['grams'] > 0 &&
    isNutrients(value['per100g'])
  );
}

function isNutrients(value: unknown): value is Nutrients {
  return (
    isRecord(value) &&
    isAmount(value['kcal']) &&
    isAmount(value['protein']) &&
    isAmount(value['carbs']) &&
    isAmount(value['fat'])
  );
}

function isAmount(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
