import { DecimalPipe, TitleCasePipe } from '@angular/common';
import {
  Component,
  ElementRef,
  OnInit,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MAX_KCAL_PER_100G, isComplete, scaleNutrients } from '../../logic/nutrition';
import { FoodDetails, FoodDraft, MEALS, Meal } from '../../models/food';

const NUTRIENT_FIELDS = [
  { key: 'kcal', label: 'Energy (kcal)', max: MAX_KCAL_PER_100G },
  { key: 'protein', label: 'Protein (g)', max: 100 },
  { key: 'carbs', label: 'Carbs (g)', max: 100 },
  { key: 'fat', label: 'Fat (g)', max: 100 },
] as const;

let nextId = 0;

/** Used for a search result, a custom food and editing. They differ only in the draft. */
@Component({
  selector: 'app-food-form',
  imports: [ReactiveFormsModule, DecimalPipe, TitleCasePipe],
  templateUrl: './food-form.html',
  styleUrl: './food-form.css',
})
export class FoodForm implements OnInit {
  readonly draft = input.required<FoodDraft>();
  readonly submitLabel = input.required<string>();
  readonly saved = output<FoodDetails>();
  readonly cancelled = output<void>();

  protected readonly meals = MEALS;
  protected readonly nutrientFields = NUTRIENT_FIELDS;
  protected readonly id = `food-form-${nextId++}`;
  /** Hidden when the product already has every value, to keep logging quick. */
  protected readonly showNutrition = signal(false);

  protected readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required, notBlank] }),
    meal: new FormControl<Meal>('breakfast', { nonNullable: true }),
    grams: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(1),
      Validators.max(5000),
    ]),
    per100g: new FormGroup(
      {
        kcal: nutrientControl(MAX_KCAL_PER_100G),
        protein: nutrientControl(100),
        carbs: nutrientControl(100),
        fat: nutrientControl(100),
      },
      macrosFitIn100g,
    ),
  });

  private readonly changes = toSignal(this.form.valueChanges);
  protected readonly preview = computed(() => {
    this.changes();
    const food = this.read();
    return food ? scaleNutrients(food.per100g, food.grams) : null;
  });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    afterNextRender(() => {
      const field = this.draft().name ? 'grams' : 'name';
      this.focus(`#${this.id}-${field}`);
    });
  }

  ngOnInit(): void {
    const { name, meal, grams, per100g } = this.draft();
    this.form.patchValue({ name, meal, grams, per100g });
    this.showNutrition.set(!isComplete(per100g));
  }

  protected submit(): void {
    const food = this.read();
    if (food) {
      this.saved.emit(food);
      return;
    }
    this.form.markAllAsTouched();
    if (this.form.controls.per100g.invalid || this.form.controls.name.invalid) {
      this.showNutrition.set(true);
    }
    // Wait for the revealed fields, then move to the first one that needs attention.
    setTimeout(() => this.focus('input.ng-invalid'));
  }

  protected showError(control: AbstractControl): boolean {
    return control.invalid && control.touched;
  }

  /** The typed values, or null while the form is not valid. */
  private read(): FoodDetails | null {
    const { name, meal, grams, per100g } = this.form.getRawValue();
    const { kcal, protein, carbs, fat } = per100g;
    if (
      this.form.invalid ||
      grams === null ||
      kcal === null ||
      protein === null ||
      carbs === null ||
      fat === null
    ) {
      return null;
    }
    return { name: name.trim(), meal, grams, per100g: { kcal, protein, carbs, fat } };
  }

  private focus(selector: string): void {
    this.host.nativeElement.querySelector<HTMLElement>(selector)?.focus();
  }
}

function nutrientControl(max: number): FormControl<number | null> {
  return new FormControl<number | null>(null, [
    Validators.required,
    Validators.min(0),
    Validators.max(max),
  ]);
}

function notBlank(control: AbstractControl<string>): ValidationErrors | null {
  return control.value.trim() ? null : { required: true };
}

/** 100 g of food cannot hold more than 100 g of macros; 1 g is allowed for label rounding. */
function macrosFitIn100g(group: AbstractControl): ValidationErrors | null {
  const { protein, carbs, fat } = group.value;
  return (protein ?? 0) + (carbs ?? 0) + (fat ?? 0) > 101 ? { tooHeavy: true } : null;
}
