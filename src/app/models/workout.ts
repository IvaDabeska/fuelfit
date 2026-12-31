export type MuscleGroup = 'chest' | 'back' | 'shoulders' | 'arms' | 'legs' | 'core';
export type Equipment =
  'barbell' | 'dumbbell' | 'kettlebell' | 'bench' | 'pull-up bar' | 'resistance band';
export type Goal = 'strength' | 'muscle' | 'endurance';
export type WorkoutMinutes = 20 | 30 | 45 | 60;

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
