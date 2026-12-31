import { Component, inject, output, signal } from '@angular/core';
import { readBackup, toBackup } from '../../logic/backup';
import { todayIso } from '../../logic/dates';
import { AppData } from '../../models/app-data';
import { StorageService } from '../../services/storage.service';
import { StatusMessage } from '../status-message/status-message';

type ImportState =
  | { kind: 'idle' }
  | { kind: 'reading' }
  | { kind: 'refused'; problem: string }
  | { kind: 'confirm'; fileName: string; data: AppData }
  | { kind: 'imported' };

@Component({
  selector: 'app-backup-panel',
  imports: [StatusMessage],
  templateUrl: './backup-panel.html',
  styleUrl: './backup-panel.css',
})
export class BackupPanel {
  readonly imported = output<void>();

  protected readonly state = signal<ImportState>({ kind: 'idle' });
  protected readonly storage = inject(StorageService);

  protected exportFile(): void {
    const file = new Blob([toBackup(this.storage.data())], { type: 'application/json' });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = `fuelfit-${todayIso()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  protected async choose(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    this.state.set({ kind: 'reading' });
    try {
      const result = readBackup(await file.text());
      this.state.set(
        result.ok
          ? { kind: 'confirm', fileName: file.name, data: result.data }
          : { kind: 'refused', problem: result.problem },
      );
    } catch {
      this.state.set({ kind: 'refused', problem: 'The browser could not read this file.' });
    }
    // Otherwise choosing the same file again, after fixing it, would not fire a change event.
    input.value = '';
  }

  protected replace(data: AppData): void {
    this.storage.update(() => data);
    this.state.set({ kind: 'imported' });
    this.imported.emit();
  }
}
