import { DatePipe, DecimalPipe, TitleCasePipe } from '@angular/common';
import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AddFood } from '../../components/add-food/add-food';
import { EntryRow } from '../../components/entry-row/entry-row';
import { MacroSummary } from '../../components/macro-summary/macro-summary';
import { StatusMessage } from '../../components/status-message/status-message';
import { addDays, isIsoDate, parseIso, todayIso } from '../../logic/dates';
import { sumNutrients } from '../../logic/nutrition';
import { FoodDetails, FoodEntry, MEALS } from '../../models/food';
import { DiaryService } from '../../services/diary.service';
import { SettingsService } from '../../services/settings.service';

@Component({
  selector: 'app-day',
  imports: [
    AddFood,
    DatePipe,
    DecimalPipe,
    EntryRow,
    MacroSummary,
    RouterLink,
    StatusMessage,
    TitleCasePipe,
  ],
  templateUrl: './day.html',
  styleUrl: './day.css',
})
export class Day {
  /** From the route, /day/:date. The route guard has already checked it. */
  readonly date = input.required<string>();

  protected readonly diary = inject(DiaryService);
  protected readonly settings = inject(SettingsService).settings;
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly heading = viewChild.required<ElementRef<HTMLElement>>('heading');
  private readonly undoButton = viewChild<ElementRef<HTMLElement>>('undoButton');

  protected readonly calendarDate = computed(() => parseIso(this.date()));
  protected readonly isToday = computed(() => this.date() === todayIso());
  protected readonly previousDay = computed(() => addDays(this.date(), -1));
  protected readonly nextDay = computed(() => addDays(this.date(), 1));

  protected readonly entries = computed(() => this.diary.entriesFor(this.date()));
  protected readonly totals = computed(() => sumNutrients(this.entries()));
  protected readonly meals = computed(() =>
    MEALS.map((meal) => {
      const entries = this.entries().filter((entry) => entry.meal === meal);
      return { meal, entries, kcal: sumNutrients(entries).kcal };
    }).filter((group) => group.entries.length > 0),
  );

  private readonly lastRemoved = signal<FoodEntry | null>(null);
  /** Undo is offered only on the day the entry was removed from. */
  protected readonly undoable = computed(() => {
    const entry = this.lastRemoved();
    return entry?.date === this.date() ? entry : null;
  });

  protected add(food: FoodDetails): void {
    this.diary.add(this.date(), food);
  }

  protected remove(entry: FoodEntry): void {
    this.diary.remove(entry.id);
    this.lastRemoved.set(entry);
    // The focused Delete button is gone, so keyboard users would otherwise lose their place.
    afterNextRender(() => this.undoButton()?.nativeElement.focus(), { injector: this.injector });
  }

  protected undo(entry: FoodEntry): void {
    this.diary.restore(entry);
    this.lastRemoved.set(null);
    this.heading().nativeElement.focus();
  }

  protected goTo(date: string): void {
    if (isIsoDate(date)) {
      void this.router.navigate(['/day', date]);
    }
  }
}
