import { Component, input, output } from '@angular/core';

/** One checkbox per set. It keeps no state: the ticks come in and changes go out. */
@Component({
  selector: 'app-set-tracker',
  template: `
    <fieldset [disabled]="readOnly()">
      <legend class="visually-hidden">Sets of {{ exerciseName() }}</legend>
      @for (isDone of done(); track $index) {
        <label [class.done]="isDone">
          <input type="checkbox" [checked]="isDone" (change)="toggle($index)" />
          Set {{ $index + 1 }}
        </label>
      }
    </fieldset>
  `,
  styleUrl: './set-tracker.css',
})
export class SetTracker {
  readonly exerciseName = input.required<string>();
  readonly done = input.required<boolean[]>();
  readonly readOnly = input(false);
  readonly doneChange = output<boolean[]>();

  protected toggle(changed: number): void {
    this.doneChange.emit(this.done().map((done, index) => (index === changed ? !done : done)));
  }
}
