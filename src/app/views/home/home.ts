import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MacroSummary } from '../../components/macro-summary/macro-summary';
import { parseIso, todayIso } from '../../logic/dates';
import { sumNutrients } from '../../logic/nutrition';
import { summarizeWeek } from '../../logic/week';
import { StorageService } from '../../services/storage.service';
import { WorkoutService } from '../../services/workout.service';

/** The front page: how to start for a new visitor, and today at a glance for everyone. */
@Component({
  selector: 'app-home',
  imports: [DatePipe, MacroSummary, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  private readonly data = inject(StorageService).data;
  private readonly workouts = inject(WorkoutService);

  protected readonly today = todayIso();
  protected readonly parseIso = parseIso;
  protected readonly settings = computed(() => this.data().settings);

  protected readonly steps = computed(() => [
    {
      text: 'Set your daily target',
      link: '/settings',
      done: this.settings().kcalTarget !== null,
    },
    { text: 'Log what you eat', link: '/day', done: this.data().entries.length > 0 },
    {
      text: 'Get a workout and finish it',
      link: '/workout',
      done: this.workouts.all().some((workout) => workout.finished),
    },
  ]);
  /** The guide disappears by itself once every step is done. */
  protected readonly showGuide = computed(() => this.steps().some((step) => !step.done));

  protected readonly week = computed(() =>
    summarizeWeek(this.today, this.data().entries, this.workouts.all()),
  );
  private readonly todaysEntries = computed(() =>
    this.data().entries.filter((entry) => entry.date === this.today),
  );
  protected readonly totals = computed(() => sumNutrients(this.todaysEntries()));
  protected readonly unfinished = computed(() => this.workouts.unfinished().at(-1));
  protected readonly finishedToday = computed(() =>
    this.workouts.all().find((workout) => workout.finished && workout.date === this.today),
  );
}
