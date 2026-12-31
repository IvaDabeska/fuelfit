import { TitleCasePipe } from '@angular/common';
import { Component, model } from '@angular/core';
import { EQUIPMENT, Equipment, GOALS, Goal } from '../../models/workout';

const GOAL_LABELS: Record<Goal, string> = {
  strength: 'Strength',
  muscle: 'Build muscle',
  endurance: 'Endurance',
};

/** Goal and equipment, used on the workout page and in Settings. */
@Component({
  selector: 'app-training-fields',
  imports: [TitleCasePipe],
  template: `
    <fieldset>
      <legend>Goal</legend>
      <div class="options">
        @for (option of goals; track option) {
          <label>
            <input
              type="radio"
              name="goal"
              [checked]="goal() === option"
              (change)="goal.set(option)"
            />
            {{ goalLabels[option] }}
          </label>
        }
      </div>
    </fieldset>
    <fieldset>
      <legend>Equipment you can use</legend>
      <p class="hint">Leave everything empty for bodyweight exercises only.</p>
      <div class="options">
        @for (item of allEquipment; track item) {
          <label>
            <input type="checkbox" [checked]="equipment().includes(item)" (change)="toggle(item)" />
            {{ item | titlecase }}
          </label>
        }
      </div>
    </fieldset>
  `,
  styleUrl: './training-fields.css',
})
export class TrainingFields {
  readonly goal = model.required<Goal>();
  readonly equipment = model.required<Equipment[]>();

  protected readonly goals = GOALS;
  protected readonly goalLabels = GOAL_LABELS;
  protected readonly allEquipment = EQUIPMENT;

  protected toggle(item: Equipment): void {
    this.equipment.update((chosen) =>
      chosen.includes(item) ? chosen.filter((other) => other !== item) : [...chosen, item],
    );
  }
}
