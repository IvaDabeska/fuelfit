import { DecimalPipe } from '@angular/common';
import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { scaleNutrients } from '../../logic/nutrition';
import { FoodDetails, FoodEntry } from '../../models/food';
import { FoodForm } from '../food-form/food-form';

@Component({
  selector: 'app-entry-row',
  imports: [DecimalPipe, FoodForm],
  template: `
    @if (editing()) {
      <app-food-form
        [draft]="entry()"
        submitLabel="Save changes"
        (saved)="save($event)"
        (cancelled)="close()"
      />
    } @else {
      <div class="row">
        <div class="text">
          <p class="name">{{ entry().name }}</p>
          <p class="hint">
            {{ entry().grams | number: '1.0-1' }} g, {{ amount().protein | number: '1.0-0' }} g
            protein
          </p>
        </div>
        <p class="kcal">{{ amount().kcal | number: '1.0-0' }} kcal</p>
        <div class="buttons">
          <button #editButton type="button" class="quiet" (click)="editing.set(true)">
            Edit<span class="visually-hidden"> {{ entry().name }}</span>
          </button>
          <button type="button" class="quiet" (click)="removed.emit()">
            Delete<span class="visually-hidden"> {{ entry().name }}</span>
          </button>
        </div>
      </div>
    }
  `,
  styleUrl: './entry-row.css',
})
export class EntryRow {
  readonly entry = input.required<FoodEntry>();
  readonly edited = output<FoodDetails>();
  readonly removed = output<void>();

  protected readonly editing = signal(false);
  protected readonly amount = computed(() =>
    scaleNutrients(this.entry().per100g, this.entry().grams),
  );

  private readonly editButton = viewChild<ElementRef<HTMLButtonElement>>('editButton');
  private readonly injector = inject(Injector);

  protected save(food: FoodDetails): void {
    this.edited.emit(food);
    this.close();
  }

  protected close(): void {
    this.editing.set(false);
    afterNextRender(() => this.editButton()?.nativeElement.focus(), { injector: this.injector });
  }
}
