import { Component, input, output } from '@angular/core';

/** One look and one accessible role for every loading, empty and error state. */
@Component({
  selector: 'app-status-message',
  template: `
    <div [class]="kind()" [attr.role]="kind() === 'error' ? 'alert' : 'status'">
      <p>{{ message() }}</p>
      @if (kind() === 'error') {
        <button type="button" (click)="retry.emit()">Try again</button>
      }
    </div>
  `,
  styleUrl: './status-message.css',
})
export class StatusMessage {
  readonly kind = input.required<'loading' | 'empty' | 'error'>();
  readonly message = input.required<string>();
  readonly retry = output<void>();
}
