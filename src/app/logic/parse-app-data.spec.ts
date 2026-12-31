import { parseAppData } from './parse-app-data';

const entry = {
  id: 'a',
  date: '2026-12-24',
  meal: 'lunch',
  name: 'Oats',
  grams: 50,
  per100g: { kcal: 370, protein: 13, carbs: 60, fat: 7 },
};
const planned = {
  exercise: { id: '1', name: 'Squat', group: 'legs', compound: true, equipment: ['barbell'] },
  sets: 2,
  reps: 10,
  restSeconds: 90,
  done: [true, false],
};
const workout = {
  id: 'w',
  date: '2026-12-31',
  goal: 'muscle',
  finished: false,
  exercises: [planned],
};
const settings = { kcalTarget: 2200, proteinTarget: null, goal: 'strength', equipment: ['bench'] };
const valid = { version: 2, settings, entries: [entry], workouts: [workout] };

const withPlanned = (change: object) => ({
  ...valid,
  workouts: [{ ...workout, exercises: [{ ...planned, ...change }] }],
});

describe('parseAppData', () => {
  it('accepts valid data', () => {
    expect(parseAppData(valid)).toEqual(valid);
  });

  it('upgrades version 1 without losing the diary or the targets', () => {
    const old = {
      version: 1,
      settings: { kcalTarget: 2200, proteinTarget: 120 },
      entries: [entry],
    };
    expect(parseAppData(old)).toEqual({
      version: 2,
      settings: { kcalTarget: 2200, proteinTarget: 120, goal: 'muscle', equipment: [] },
      entries: [entry],
      workouts: [],
    });
  });

  it.each([
    ['not an object', 'hello'],
    ['an unknown version', { ...valid, version: 99 }],
    ['a damaged version 1', { version: 1, settings: null, entries: [] }],
    ['missing entries', { version: 2, settings, workouts: [] }],
    ['a target stored as text', { ...valid, settings: { ...settings, kcalTarget: '2200' } }],
    ['unknown equipment', { ...valid, settings: { ...settings, equipment: ['rocket'] } }],
    ['an impossible date', { ...valid, entries: [{ ...entry, date: '2026-02-30' }] }],
    ['an unknown meal', { ...valid, entries: [{ ...entry, meal: 'brunch' }] }],
    ['zero grams', { ...valid, entries: [{ ...entry, grams: 0 }] }],
    ['a missing nutrient', { ...valid, entries: [{ ...entry, per100g: { kcal: 1 } }] }],
    ['two entries with one id', { ...valid, entries: [entry, entry] }],
    ['more ticks than sets', withPlanned({ done: [true, true, true] })],
    ['an unknown muscle group', withPlanned({ exercise: { ...planned.exercise, group: 'tail' } })],
  ])('rejects %s', (_, value) => {
    expect(parseAppData(value)).toBeNull();
  });
});
