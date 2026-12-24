import { Injectable, inject } from '@angular/core';
import { FoodDetails, FoodEntry } from '../models/food';
import { StorageService } from './storage.service';

@Injectable({ providedIn: 'root' })
export class DiaryService {
  private readonly storage = inject(StorageService);

  entriesFor(date: string): FoodEntry[] {
    return this.storage.data().entries.filter((entry) => entry.date === date);
  }

  add(date: string, food: FoodDetails): void {
    this.changeEntries((entries) => [...entries, { ...food, id: crypto.randomUUID(), date }]);
  }

  edit(id: string, food: FoodDetails): void {
    this.changeEntries((entries) =>
      entries.map((entry) => (entry.id === id ? { ...entry, ...food } : entry)),
    );
  }

  remove(id: string): void {
    this.changeEntries((entries) => entries.filter((entry) => entry.id !== id));
  }

  /** Puts a removed entry back, for undo. */
  restore(entry: FoodEntry): void {
    this.changeEntries((entries) => [...entries, entry]);
  }

  private changeEntries(change: (entries: FoodEntry[]) => FoodEntry[]): void {
    this.storage.update((data) => ({ ...data, entries: change(data.entries) }));
  }
}
