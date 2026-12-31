import { Equipment, ExerciseDetails, MuscleGroup } from '../models/workout';
import { isRecord } from './parse-app-data';

const ENGLISH = 2;
const CARDIO = 15;
const BODYWEIGHT = 7;
const GYM_MAT = 4;

/** wger equipment ids. Ids that are not here, such as the Swiss ball, cannot be chosen in FuelFit. */
const EQUIPMENT_BY_ID = new Map<unknown, Equipment>([
  [1, 'barbell'],
  [2, 'barbell'], // SZ-bar
  [3, 'dumbbell'],
  [6, 'pull-up bar'],
  [8, 'bench'],
  [9, 'bench'], // Incline bench
  [10, 'kettlebell'],
  [11, 'resistance band'],
  [12, 'cable machine'],
]);

const GROUP_BY_MUSCLE_ID = new Map<unknown, MuscleGroup>([
  [1, 'arms'], // Biceps
  [2, 'shoulders'],
  [3, 'chest'], // Serratus anterior
  [4, 'chest'],
  [5, 'arms'], // Triceps
  [6, 'core'],
  [7, 'legs'], // Calves
  [8, 'legs'], // Glutes
  [9, 'back'], // Trapezius
  [10, 'legs'], // Quads
  [11, 'legs'], // Hamstrings
  [12, 'back'], // Lats
  [13, 'arms'], // Brachialis
  [14, 'core'], // Obliques
  [15, 'legs'], // Soleus
  [16, 'back'], // Lower back
]);

const GROUP_BY_CATEGORY_ID = new Map<unknown, MuscleGroup>([
  [8, 'arms'],
  [9, 'legs'],
  [10, 'core'],
  [11, 'chest'],
  [12, 'back'],
  [13, 'shoulders'],
  [14, 'legs'], // Calves
]);

/** Held or timed exercises. The generator plans reps, and "10 reps of plank" makes no sense. */
const NOT_COUNTED_IN_REPS = /\b(plank|hold|hang|stretch|stretching|isometric|wall sit|yoga)\b/i;

/** Turns one wger exercise into our own type, or null when the generator cannot use it. */
export function cleanExercise(raw: unknown): ExerciseDetails | null {
  if (!isRecord(raw)) {
    return null;
  }
  const english = records(raw['translations']).find((item) => item['language'] === ENGLISH);
  const name = text(english?.['name']);
  const equipment = readEquipment(ids(raw['equipment']));
  const category = isRecord(raw['category']) ? raw['category']['id'] : undefined;
  const mainMuscles = ids(raw['muscles']);
  // The muscles come first: wger lists the kettlebell swing under "Abs", but it trains the legs.
  const group = GROUP_BY_MUSCLE_ID.get(mainMuscles[0]) ?? GROUP_BY_CATEGORY_ID.get(category);

  if (!name || !equipment || !group || category === CARDIO || NOT_COUNTED_IN_REPS.test(name)) {
    return null;
  }

  const muscles = new Set([...mainMuscles, ...ids(raw['muscles_secondary'])]);
  const groups = new Set([...muscles].map((id) => GROUP_BY_MUSCLE_ID.get(id)));
  const license = isRecord(raw['license']) ? raw['license'] : {};
  return {
    id: String(raw['id']),
    name,
    group,
    compound: muscles.size >= 3 || groups.size >= 2,
    equipment,
    howTo: text(english?.['description_source']).replaceAll('**', ''),
    author: text(raw['license_author']) || 'wger.de contributors',
    license: text(license['short_name']),
    licenseUrl: text(license['url']),
  };
}

/**
 * An empty list does not mean bodyweight: wger has gym machines with no equipment filled in.
 * Only exercises explicitly marked as bodyweight, or that need just a mat, count as such.
 */
function readEquipment(equipmentIds: unknown[]): Equipment[] | null {
  if (equipmentIds.length === 0) {
    return null;
  }
  const equipment = new Set<Equipment>();
  for (const id of equipmentIds) {
    if (id === BODYWEIGHT || id === GYM_MAT) {
      continue;
    }
    const item = EQUIPMENT_BY_ID.get(id);
    if (!item) {
      return null;
    }
    equipment.add(item);
  }
  return [...equipment];
}

function records(value: unknown): Record<string, unknown>[] {
  return Array.isArray(value) ? value.filter(isRecord) : [];
}

function ids(value: unknown): unknown[] {
  return records(value).map((item) => item['id']);
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}
