import { FoodProduct, Nutrients } from '../models/food';
import { MAX_KCAL_PER_100G } from './nutrition';

const KJ_PER_KCAL = 4.184;

/** The parts of an Open Food Facts product we read. Nothing is guaranteed, hence unknown. */
export interface RawProduct {
  code?: unknown;
  product_name?: unknown;
  brands?: unknown;
  nutriments?: Record<string, unknown> | null;
}

/**
 * Turns an Open Food Facts product into our own type, or null when it has no usable name.
 * Only *_100g fields are read, never *_serving, so every value has the same basis.
 * A missing or impossible value is left out rather than set to 0, because 0 would look real.
 */
export function cleanProduct(raw: RawProduct): FoodProduct | null {
  const name = text(raw.product_name);
  if (!name) {
    return null;
  }
  const n = raw.nutriments ?? {};
  const per100g: Partial<Nutrients> = {};

  const kcal = readKcal(n);
  const protein = numberUpTo(n['proteins_100g'], 100);
  const carbs = numberUpTo(n['carbohydrates_100g'], 100);
  const fat = numberUpTo(n['fat_100g'], 100);
  if (kcal !== undefined) per100g.kcal = kcal;
  if (protein !== undefined) per100g.protein = protein;
  if (carbs !== undefined) per100g.carbs = carbs;
  if (fat !== undefined) per100g.fat = fat;

  return { code: text(raw.code), name, brand: text(raw.brands).split(',')[0].trim(), per100g };
}

/** Prefers kcal and falls back to kJ. The plain energy_100g field is always in kJ. */
function readKcal(n: Record<string, unknown>): number | undefined {
  const kcal = numberUpTo(n['energy-kcal_100g'], MAX_KCAL_PER_100G);
  if (kcal !== undefined) {
    return kcal;
  }
  const maxKj = MAX_KCAL_PER_100G * KJ_PER_KCAL;
  const kj = numberUpTo(n['energy-kj_100g'], maxKj) ?? numberUpTo(n['energy_100g'], maxKj);
  return kj === undefined ? undefined : Math.round(kj / KJ_PER_KCAL);
}

/** Accepts numbers and numeric strings between 0 and max. */
function numberUpTo(value: unknown, max: number): number | undefined {
  if (typeof value !== 'number' && (typeof value !== 'string' || value.trim() === '')) {
    return undefined;
  }
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 && number <= max ? number : undefined;
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}
