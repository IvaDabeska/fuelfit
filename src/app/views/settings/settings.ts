import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { BackupPanel } from '../../components/backup-panel/backup-panel';
import { TrainingFields } from '../../components/training-fields/training-fields';
import { SettingsService } from '../../services/settings.service';

@Component({
  selector: 'app-settings',
  imports: [BackupPanel, ReactiveFormsModule, TrainingFields],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
})
export class SettingsView {
  private readonly service = inject(SettingsService);

  protected readonly saved = signal(false);
  protected readonly goal = signal(this.service.settings().goal);
  protected readonly equipment = signal(this.service.settings().equipment);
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
      this.service.save({
        ...this.form.getRawValue(),
        goal: this.goal(),
        equipment: this.equipment(),
      });
      this.saved.set(true);
    }
  }

  /** After an import, or the next save would put the old settings back. */
  protected reload(): void {
    const { goal, equipment, ...targets } = this.service.settings();
    this.form.reset(targets);
    this.goal.set(goal);
    this.equipment.set(equipment);
    this.saved.set(false);
  }

  protected showError(control: FormControl): boolean {
    return control.invalid && control.touched;
  }
}
