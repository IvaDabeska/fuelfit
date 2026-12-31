import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StatusMessage } from '../../components/status-message/status-message';
import { WeekChart } from '../../components/week-chart/week-chart';
import { addDays, parseIso } from '../../logic/dates';
import { summarizeWeek } from '../../logic/week';
import { StorageService } from '../../services/storage.service';

@Component({
  selector: 'app-history',
  imports: [DatePipe, DecimalPipe, RouterLink, StatusMessage, WeekChart],
  templateUrl: './history.html',
  styleUrl: './history.css',
})
export class History {
  /** From the route, /history/:date. Any day of the week shows that week. */
  readonly date = input.required<string>();

  private readonly data = inject(StorageService).data;

  protected readonly parseIso = parseIso;
  protected readonly targets = computed(() => this.data().settings);
  protected readonly days = computed(() =>
    summarizeWeek(this.date(), this.data().entries, this.data().workouts),
  );
  protected readonly dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  protected readonly kcal = computed(() => this.days().map((day) => day.kcal));
  protected readonly protein = computed(() => this.days().map((day) => day.protein));
  protected readonly workoutCount = computed(
    () => this.days().flatMap((day) => day.workouts).length,
  );
  protected readonly hasFood = computed(() => this.kcal().some((value) => value !== null));

  protected readonly previousWeek = computed(() => addDays(this.date(), -7));
  protected readonly nextWeek = computed(() => addDays(this.date(), 7));

  protected targetNote(target: number | null): string {
    return target === null ? '' : `, dashed line at your target of ${target.toLocaleString('en')}`;
  }
}
