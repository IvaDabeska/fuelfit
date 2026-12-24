import { Injectable, computed, inject } from '@angular/core';
import { Settings } from '../models/app-data';
import { StorageService } from './storage.service';

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly storage = inject(StorageService);

  readonly settings = computed(() => this.storage.data().settings);

  save(settings: Settings): void {
    this.storage.update((data) => ({ ...data, settings }));
  }
}
