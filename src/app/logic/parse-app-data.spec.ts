import { parseAppData } from './parse-app-data';

const entry = {
  id: 'a',
  date: '2026-12-24',
  meal: 'lunch',
  name: 'Oats',
  grams: 50,
  per100g: { kcal: 370, protein: 13, carbs: 60, fat: 7 },
};
const valid = {
  version: 1,
  settings: { kcalTarget: 2200, proteinTarget: null },
  entries: [entry],
};

describe('parseAppData', () => {
  it('accepts valid data', () => {
    expect(parseAppData(valid)).toEqual(valid);
  });

  it.each([
    ['not an object', 'hello'],
    ['an unknown version', { ...valid, version: 99 }],
    ['missing entries', { version: 1, settings: valid.settings }],
    [
      'a target stored as text',
      { ...valid, settings: { kcalTarget: '2200', proteinTarget: null } },
    ],
    ['an impossible date', { ...valid, entries: [{ ...entry, date: '2026-02-30' }] }],
    ['an unknown meal', { ...valid, entries: [{ ...entry, meal: 'brunch' }] }],
    ['zero grams', { ...valid, entries: [{ ...entry, grams: 0 }] }],
    ['a missing nutrient', { ...valid, entries: [{ ...entry, per100g: { kcal: 1 } }] }],
  ])('rejects %s', (_, value) => {
    expect(parseAppData(value)).toBeNull();
  });
});
