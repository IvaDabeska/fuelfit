import { AppData } from '../models/app-data';
import { readBackup, toBackup } from './backup';

const data: AppData = {
  version: 2,
  settings: { kcalTarget: 2200, proteinTarget: 120, goal: 'strength', equipment: ['dumbbell'] },
  entries: [
    {
      id: 'a',
      date: '2026-12-31',
      meal: 'lunch',
      name: 'Ајвар',
      grams: 40,
      per100g: { kcal: 90, protein: 1, carbs: 8, fat: 6 },
    },
  ],
  workouts: [],
};

describe('backup', () => {
  it('reads back exactly what was exported', () => {
    expect(readBackup(toBackup(data))).toEqual({ ok: true, data });
  });

  it.each([
    ['a photo or text file', 'hello', 'not a JSON file'],
    ['another JSON file', '{"name":"fuelfit"}', 'not exported from FuelFit'],
    ['a list', '[1, 2]', 'not exported from FuelFit'],
    ['a newer version', '{"version":3}', 'newer version'],
    ['a file with a missing part', '{"version":2,"entries":[]}', 'missing or not valid'],
  ])('explains why it refuses %s', (_, text, problem) => {
    const result = readBackup(text);
    expect(result.ok).toBe(false);
    expect(!result.ok && result.problem).toContain(problem);
  });
});
