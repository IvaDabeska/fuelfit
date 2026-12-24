import {
  Component,
  Injector,
  afterNextRender,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FoodDetails, FoodDraft, FoodProduct, Meal } from '../../models/food';
import { FoodForm } from '../food-form/food-form';
import { FoodSearch } from '../food-search/food-search';

/** Two steps: find a food (or choose to type one in), then set the amount. */
@Component({
  selector: 'app-add-food',
  imports: [FoodForm, FoodSearch],
  template: `
    <h2>Add food</h2>
    <!-- Hidden instead of removed, so the results are still there after Cancel. -->
    <app-food-search [hidden]="draft() !== null" (picked)="pick($event)" />
    @if (draft(); as current) {
      <app-food-form
        [draft]="current"
        submitLabel="Add to diary"
        (saved)="save($event)"
        (cancelled)="close()"
      />
    } @else {
      <button type="button" class="quiet" (click)="enterByHand()">Enter a food by hand</button>
    }
  `,
  styles: `
    h2 {
      margin-bottom: 0.75rem;
    }
    .quiet {
      margin-top: 0.5rem;
    }
  `,
})
export class AddFood {
  readonly added = output<FoodDetails>();

  protected readonly draft = signal<FoodDraft | null>(null);
  private meal: Meal = mealForHour(new Date().getHours());
  private readonly search = viewChild.required(FoodSearch);
  private readonly injector = inject(Injector);

  protected pick(product: FoodProduct): void {
    this.draft.set({
      name: product.name,
      meal: this.meal,
      grams: null,
      per100g: product.per100g,
    });
  }

  protected enterByHand(): void {
    this.draft.set({ name: '', meal: this.meal, grams: null, per100g: {} });
  }

  protected save(food: FoodDetails): void {
    // People usually log a whole meal at once, so the next food starts in the same one.
    this.meal = food.meal;
    this.added.emit(food);
    this.close();
  }

  protected close(): void {
    this.draft.set(null);
    afterNextRender(() => this.search().focus(), { injector: this.injector });
  }
}

function mealForHour(hour: number): Meal {
  if (hour < 11) return 'breakfast';
  if (hour < 16) return 'lunch';
  if (hour < 22) return 'dinner';
  return 'snack';
}
