import { Component, input } from '@angular/core';
import { ExerciseDetails, PlannedExercise } from '../../models/workout';

/** One planned exercise. The set tracker is placed inside it on the workout page. */
@Component({
  selector: 'app-exercise-item',
  template: `
    @let item = planned();
    <h3>{{ item.exercise.name }}</h3>
    <p>{{ item.sets }} sets of {{ item.reps }}, {{ item.restSeconds }} seconds rest</p>
    <p class="hint">
      Trains {{ item.exercise.group }}.
      {{
        item.exercise.equipment.length > 0
          ? 'Uses ' + item.exercise.equipment.join(', ')
          : 'No equipment'
      }}.
    </p>
    <ng-content />
    @if (details(); as info) {
      <details>
        <summary>
          How to do it<span class="visually-hidden">: {{ info.name }}</span>
        </summary>
        <p class="how-to">{{ info.howTo || 'wger has no instructions for this exercise.' }}</p>
        <p class="hint">
          By {{ info.author }} on <a href="https://wger.de">wger</a>.
          @if (info.licenseUrl) {
            License: <a [href]="info.licenseUrl">{{ info.license }}</a>
          }
        </p>
      </details>
    }
  `,
  styleUrl: './exercise-item.css',
})
export class ExerciseItem {
  readonly planned = input.required<PlannedExercise>();
  /** Missing when the exercise list is not loaded; the plan itself still works. */
  readonly details = input<ExerciseDetails>();
}
