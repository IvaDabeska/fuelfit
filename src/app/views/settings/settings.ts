import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { SettingsService } from '../../services/settings.service';

@Component({
  selector: 'app-settings',
  imports: [ReactiveFormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
})
export class SettingsView {
  private readonly service = inject(SettingsService);

  protected readonly saved = signal(false);
  protected readonly form = new FormGroup({
    kcalTarget: new FormControl(this.service.settings().kcalTarget, [
      Validators.min(1200),
      Validators.max(6000),
    ]),
    proteinTarget: new FormControl(this.service.settings().proteinTarget, [
      Validators.min(20),
      Validators.max(400),
    ]),
  });

  protected save(): void {
    this.saved.set(false);
    this.form.markAllAsTouched();
    if (this.form.valid) {
      this.service.save(this.form.getRawValue());
      this.saved.set(true);
    }
  }

  protected showError(control: FormControl): boolean {
    return control.invalid && control.touched;
  }
}
