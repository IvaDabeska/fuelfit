import { Injectable, computed, inject } from '@angular/core';
import { CompletedWorkout, Exercise, Goal, Workout, WorkoutPlan } from '../models/workout';
import { StorageService } from './storage.service';

@Injectable({ providedIn: 'root' })
export class WorkoutService {
  private readonly storage = inject(StorageService);

  readonly all = computed(() => this.storage.data().workouts);
  readonly unfinished = computed(() => this.all().filter((workout) => !workout.finished));

  /** What the generator needs: which groups were really trained. Skipped exercises do not count. */
  readonly history = computed<CompletedWorkout[]>(() =>
    this.all()
      .filter((workout) => workout.finished)
      .map((workout) => ({
        date: workout.date,
        groups: workout.exercises
          .filter((item) => item.done.includes(true))
          .map((item) => item.exercise.group),
      })),
  );

  find(id: string): Workout | undefined {
    return this.all().find((workout) => workout.id === id);
  }

  /** Saves the plan as a new workout and returns its id. */
  start(plan: WorkoutPlan, goal: Goal, date: string): string {
    const id = crypto.randomUUID();
    const exercises = plan.exercises.map((item) => ({
      ...item,
      exercise: withoutDetails(item.exercise),
      done: Array<boolean>(item.sets).fill(false),
    }));
    this.change((workouts) => [...workouts, { id, date, goal, finished: false, exercises }]);
    return id;
  }

  setDone(id: string, exerciseIndex: number, done: boolean[]): void {
    this.changeOne(id, (workout) => ({
      ...workout,
      exercises: workout.exercises.map((item, index) =>
        index === exerciseIndex ? { ...item, done } : item,
      ),
    }));
  }

  finish(id: string): void {
    this.changeOne(id, (workout) => ({ ...workout, finished: true }));
  }

  remove(id: string): void {
    this.change((workouts) => workouts.filter((workout) => workout.id !== id));
  }

  private changeOne(id: string, change: (workout: Workout) => Workout): void {
    this.change((workouts) =>
      workouts.map((workout) => (workout.id === id ? change(workout) : workout)),
    );
  }

  private change(change: (workouts: Workout[]) => Workout[]): void {
    this.storage.update((data) => ({ ...data, workouts: change(data.workouts) }));
  }
}

/** Instructions stay in the exercise list, so saved workouts and exports stay small. */
function withoutDetails({ id, name, group, compound, equipment }: Exercise): Exercise {
  return { id, name, group, compound, equipment };
}
