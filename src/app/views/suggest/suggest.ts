import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ExerciseItem } from '../../components/exercise-item/exercise-item';
import { StatusMessage } from '../../components/status-message/status-message';
import { TrainingFields } from '../../components/training-fields/training-fields';
import { buildWorkout } from '../../logic/build-workout';
import { daysBetween, parseIso, todayIso } from '../../logic/dates';
import { dayEnergy } from '../../logic/day-energy';
import { sumNutrients } from '../../logic/nutrition';
import {
  ExerciseDetails,
  Goal,
  WORKOUT_MINUTES,
  WorkoutMinutes,
  WorkoutPlan,
} from '../../models/workout';
import { DiaryService } from '../../services/diary.service';
import { ExerciseService } from '../../services/exercise.service';
import { SettingsService } from '../../services/settings.service';
import { WorkoutService } from '../../services/workout.service';

@Component({
  selector: 'app-suggest',
  imports: [DatePipe, ExerciseItem, RouterLink, StatusMessage, TrainingFields],
  templateUrl: './suggest.html',
  styleUrl: './suggest.css',
})
export class Suggest {
  protected readonly exercises = inject(ExerciseService);
  protected readonly workouts = inject(WorkoutService);
  private readonly settings = inject(SettingsService);
  private readonly diary = inject(DiaryService);
  private readonly router = inject(Router);

  protected readonly minuteOptions = WORKOUT_MINUTES;
  protected readonly parseIso = parseIso;

  protected readonly minutes = signal<WorkoutMinutes>(30);
  protected readonly goal = signal(this.settings.settings().goal);
  protected readonly equipment = signal(this.settings.settings().equipment);

  /** The goal is kept with the plan, because the form can change after the suggestion. */
  protected readonly suggestion = signal<{ plan: WorkoutPlan; goal: Goal } | null>(null);
  protected readonly detailsById = computed(() => {
    const state = this.exercises.state();
    const list = state.kind === 'ready' ? state.exercises : [];
    return new Map(list.map((exercise) => [exercise.id, exercise]));
  });

  /** Starts from the day number, so each day has its own first suggestion. */
  private seed = daysBetween('2026-01-01', todayIso());

  constructor() {
    this.exercises.load();
  }

  protected suggest(exercises: ExerciseDetails[]): void {
    const { kcalTarget } = this.settings.settings();
    const goal = this.goal();
    const equipment = this.equipment();
    this.settings.save({ ...this.settings.settings(), goal, equipment });

    const today = todayIso();
    const { kcal } = sumNutrients(this.diary.entriesFor(today));
    const plan = buildWorkout(
      exercises,
      {
        date: today,
        minutes: this.minutes(),
        equipment,
        goal,
        energy: dayEnergy(kcal, kcalTarget, new Date().getHours()),
        seed: this.seed,
      },
      this.workouts.history(),
    );
    this.suggestion.set({ plan, goal });
  }

  protected suggestAnother(exercises: ExerciseDetails[]): void {
    this.seed += 1;
    this.suggest(exercises);
  }

  protected start(plan: WorkoutPlan, goal: Goal): void {
    const id = this.workouts.start(plan, goal, todayIso());
    void this.router.navigate(['/workout', id]);
  }
}
