import { FoodEntry } from '../models/food';
import { Workout } from '../models/workout';
import { summarizeWeek, weekOf } from './week';

describe('week', () => {
  it('runs from Monday to Sunday, across a year end', () => {
    const week = weekOf('2026-12-31');
    expect(week[0]).toBe('2026-12-28');
    expect(week[6]).toBe('2027-01-03');
    expect(weekOf('2026-12-28')).toEqual(week);
    expect(weekOf('2027-01-03')).toEqual(week);
  });

  it('adds up each day and keeps days without food empty', () => {
    const entry: FoodEntry = {
      id: 'a',
      date: '2026-12-29',
      meal: 'lunch',
      name: 'Oats',
      grams: 50,
      per100g: { kcal: 370, protein: 13, carbs: 60, fat: 7 },
    };
    const days = summarizeWeek('2026-12-31', [entry, { ...entry, id: 'b' }], []);
    expect(days[1]).toMatchObject({ kcal: 370, protein: 13 });
    expect(days[2]).toMatchObject({ kcal: null, protein: null });
  });

  it('counts finished workouts only', () => {
    const workout: Workout = {
      id: 'w',
      date: '2026-12-31',
      goal: 'muscle',
      finished: true,
      exercises: [],
    };
    const days = summarizeWeek('2026-12-31', [], [workout, { ...workout, finished: false }]);
    expect(days[3].workouts).toEqual([workout]);
  });
});
