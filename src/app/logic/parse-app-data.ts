import { AppData, EMPTY_DATA, Settings } from '../models/app-data';
import { FoodEntry, MEALS, Nutrients } from '../models/food';
import {
  EQUIPMENT,
  Exercise,
  GOALS,
  MUSCLE_GROUPS,
  Workout,
  WorkoutExercise,
} from '../models/workout';
import { isIsoDate } from './dates';

/**
 * Checks unknown JSON before the app trusts it, from localStorage or from an imported file.
 * Older versions are upgraded first. Returns null if any part is not valid.
 */
export function parseAppData(value: unknown): AppData | null {
  if (!isRecord(value)) {
    return null;
  }
  const { version, settings, entries, workouts } = value['version'] === 1 ? upgrade(value) : value;
  if (
    version !== 2 ||
    !isSettings(settings) ||
    !isListOf(entries, isFoodEntry) ||
    !isListOf(workouts, isWorkout)
  ) {
    return null;
  }
  return { version, settings, entries, workouts };
}

/** Version 1 had no workouts and no training settings. */
function upgrade(old: Record<string, unknown>): Record<string, unknown> {
  const { goal, equipment } = EMPTY_DATA.settings;
  const settings = isRecord(old['settings'])
    ? { ...old['settings'], goal, equipment }
    : old['settings'];
  return { ...old, version: 2, settings, workouts: [] };
}

function isSettings(value: unknown): value is Settings {
  return (
    isRecord(value) &&
    isTarget(value['kcalTarget']) &&
    isTarget(value['proteinTarget']) &&
    isOneOf(GOALS, value['goal']) &&
    isEquipment(value['equipment'])
  );
}

function isTarget(value: unknown): boolean {
  return value === null || (isAmount(value) && value > 0);
}

function isFoodEntry(value: unknown): value is FoodEntry {
  return (
    isRecord(value) &&
    typeof value['id'] === 'string' &&
    typeof value['name'] === 'string' &&
    isDate(value['date']) &&
    isOneOf(MEALS, value['meal']) &&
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

function isWorkout(value: unknown): value is Workout {
  return (
    isRecord(value) &&
    typeof value['id'] === 'string' &&
    isDate(value['date']) &&
    isOneOf(GOALS, value['goal']) &&
    typeof value['finished'] === 'boolean' &&
    Array.isArray(value['exercises']) &&
    value['exercises'].every(isWorkoutExercise)
  );
}

function isWorkoutExercise(value: unknown): value is WorkoutExercise {
  return (
    isRecord(value) &&
    isExercise(value['exercise']) &&
    isAmount(value['sets']) &&
    isAmount(value['reps']) &&
    isAmount(value['restSeconds']) &&
    Array.isArray(value['done']) &&
    value['done'].length === value['sets'] &&
    value['done'].every((done) => typeof done === 'boolean')
  );
}

function isExercise(value: unknown): value is Exercise {
  return (
    isRecord(value) &&
    typeof value['id'] === 'string' &&
    typeof value['name'] === 'string' &&
    isOneOf(MUSCLE_GROUPS, value['group']) &&
    typeof value['compound'] === 'boolean' &&
    isEquipment(value['equipment'])
  );
}

function isEquipment(value: unknown): boolean {
  return Array.isArray(value) && value.every((item) => isOneOf(EQUIPMENT, item));
}

/** Ids must be unique, because editing and deleting find an item by its id. */
function isListOf<T extends { id: string }>(
  value: unknown,
  isItem: (item: unknown) => item is T,
): value is T[] {
  return (
    Array.isArray(value) &&
    value.every(isItem) &&
    new Set(value.map((item) => item.id)).size === value.length
  );
}

function isOneOf(options: readonly string[], value: unknown): boolean {
  return typeof value === 'string' && options.includes(value);
}

function isDate(value: unknown): boolean {
  return typeof value === 'string' && isIsoDate(value);
}

function isAmount(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
