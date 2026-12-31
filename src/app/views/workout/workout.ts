import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ExerciseItem } from '../../components/exercise-item/exercise-item';
import { SetTracker } from '../../components/set-tracker/set-tracker';
import { StatusMessage } from '../../components/status-message/status-message';
import { parseIso } from '../../logic/dates';
import { Workout } from '../../models/workout';
import { ExerciseService } from '../../services/exercise.service';
import { WorkoutService } from '../../services/workout.service';

@Component({
  selector: 'app-workout',
  imports: [DatePipe, ExerciseItem, RouterLink, SetTracker, StatusMessage],
  templateUrl: './workout.html',
  styleUrl: './workout.css',
})
export class WorkoutView {
  /** From the route, /workout/:id. */
  readonly id = input.required<string>();

  protected readonly workouts = inject(WorkoutService);
  private readonly exercises = inject(ExerciseService);
  private readonly router = inject(Router);

  protected readonly parseIso = parseIso;
  protected readonly workout = computed(() => this.workouts.find(this.id()));
  protected readonly progress = computed(() => {
    const sets = this.workout()?.exercises.flatMap((item) => item.done) ?? [];
    return { done: sets.filter(Boolean).length, total: sets.length };
  });
  protected readonly detailsById = computed(() => {
    const state = this.exercises.state();
    const list = state.kind === 'ready' ? state.exercises : [];
    return new Map(list.map((exercise) => [exercise.id, exercise]));
  });

  protected readonly needsSet = signal(false);
  protected readonly confirmingDelete = signal(false);

  constructor() {
    this.exercises.load();
  }

  protected finish(workout: Workout): void {
    if (this.progress().done === 0) {
      this.needsSet.set(true);
      return;
    }
    this.workouts.finish(workout.id);
    void this.router.navigate(['/history', workout.date]);
  }

  protected remove(workout: Workout): void {
    this.workouts.remove(workout.id);
    void this.router.navigate(workout.finished ? ['/history', workout.date] : ['/workout']);
  }
}
