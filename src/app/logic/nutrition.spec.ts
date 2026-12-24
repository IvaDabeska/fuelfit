import { Nutrients } from '../models/food';
import { energyShares, isComplete, scaleNutrients, sumNutrients } from './nutrition';

const yoghurt: Nutrients = { kcal: 60, protein: 10, carbs: 4, fat: 0.5 };
const oats: Nutrients = { kcal: 370, protein: 13, carbs: 60, fat: 7 };

describe('nutrition', () => {
  it('scales per-100 g values to the amount eaten', () => {
    expect(scaleNutrients(yoghurt, 250)).toEqual({ kcal: 150, protein: 25, carbs: 10, fat: 1.25 });
  });

  it('adds up scaled entries', () => {
    const total = sumNutrients([
      { per100g: yoghurt, grams: 200 },
      { per100g: oats, grams: 50 },
    ]);
    expect(total.kcal).toBeCloseTo(305);
    expect(total.protein).toBeCloseTo(26.5);
    expect(total.carbs).toBeCloseTo(38);
    expect(total.fat).toBeCloseTo(4.5);
  });

  it('returns zeros for an empty day', () => {
    expect(sumNutrients([])).toEqual({ kcal: 0, protein: 0, carbs: 0, fat: 0 });
  });

  it('keeps precision when many small amounts are added', () => {
    const bites = Array.from({ length: 10 }, () => ({ per100g: oats, grams: 1 }));
    expect(sumNutrients(bites).kcal).toBeCloseTo(37);
  });

  it('splits energy with 4, 4 and 9 kcal per gram', () => {
    const shares = energyShares({ kcal: 170, protein: 10, carbs: 10, fat: 10 });
    expect(shares?.protein).toBeCloseTo(23.53, 1);
    expect(shares?.fat).toBeCloseTo(52.94, 1);
    expect(energyShares({ kcal: 0, protein: 0, carbs: 0, fat: 0 })).toBeNull();
  });

  it('treats 0 as a known value and a missing key as unknown', () => {
    expect(isComplete({ kcal: 0, protein: 0, carbs: 0, fat: 0 })).toBe(true);
    expect(isComplete({ kcal: 60, protein: 10, carbs: 4 })).toBe(false);
  });
});
