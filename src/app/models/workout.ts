export const MUSCLE_GROUPS = ['chest', 'back', 'shoulders', 'arms', 'legs', 'core'] as const;
export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];

export const EQUIPMENT = [
  'barbell',
  'dumbbell',
  'kettlebell',
  'bench',
  'pull-up bar',
  'resistance band',
  'cable machine',
] as const;
export type Equipment = (typeof EQUIPMENT)[number];

export const GOALS = ['strength', 'muscle', 'endurance'] as const;
export type Goal = (typeof GOALS)[number];

export const WORKOUT_MINUTES = [20, 30, 45, 60] as const;
export type WorkoutMinutes = (typeof WORKOUT_MINUTES)[number];

/** How the food logged so far compares with the target. Unknown never changes a workout. */
export type DayEnergy = 'low' | 'enough' | 'unknown';

export interface Exercise {
  id: string;
  name: string;
  group: MuscleGroup;
  /** Works several muscles at once, like a squat, instead of one, like a biceps curl. */
  compound: boolean;
  /** Everything needed at the same time. Empty means bodyweight only. */
  equipment: Equipment[];
}

/** An exercise as loaded from wger, with what the user needs to do it and whom to credit. */
export interface ExerciseDetails extends Exercise {
  howTo: string;
  author: string;
  license: string;
  licenseUrl: string;
}

export interface WorkoutRequest {
  /** Day of the workout, YYYY-MM-DD. */
  date: string;
  minutes: WorkoutMinutes;
  equipment: Equipment[];
  goal: Goal;
  energy: DayEnergy;
  /** The same seed gives the same workout. Another seed can choose differently between equals. */
  seed: number;
}

export interface CompletedWorkout {
  date: string;
  groups: MuscleGroup[];
}

export interface PlannedExercise {
  exercise: Exercise;
  sets: number;
  reps: number;
  restSeconds: number;
}

export interface WorkoutPlan {
  exercises: PlannedExercise[];
  /** Estimated length, rounded up. */
  minutes: number;
  /** The rules that shaped this workout, in words for the user. */
  reasons: string[];
}

export interface WorkoutExercise extends PlannedExercise {
  /** One value per set. */
  done: boolean[];
}

/** A workout the user started. It is saved after every tick, so a refresh loses nothing. */
export interface Workout {
  id: string;
  date: string;
  goal: Goal;
  finished: boolean;
  exercises: WorkoutExercise[];
}
