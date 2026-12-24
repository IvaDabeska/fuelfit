import { Injectable, signal } from '@angular/core';
import { parseAppData } from '../logic/parse-app-data';
import { AppData, EMPTY_DATA } from '../models/app-data';

const KEY = 'fuelfit';
const UNREADABLE_KEY = 'fuelfit-unreadable';

/** The only place that touches localStorage. Other services read and change `data`. */
@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly currentProblem = signal<string | null>(null);
  private readonly currentData = signal<AppData>(this.load());

  readonly problem = this.currentProblem.asReadonly();
  readonly data = this.currentData.asReadonly();

  constructor() {
    // Another tab saved something: reload, or this tab would later overwrite it.
    window.addEventListener('storage', (event) => {
      if (event.key === KEY) {
        this.currentData.set(this.load());
      }
    });
  }

  update(change: (data: AppData) => AppData): void {
    const next = change(this.currentData());
    this.currentData.set(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
      this.currentProblem.set(null);
    } catch {
      this.currentProblem.set(
        'Your last change could not be saved in this browser. It will be lost when you close the page.',
      );
    }
  }

  private load(): AppData {
    let saved: string | null;
    try {
      saved = localStorage.getItem(KEY);
    } catch {
      this.currentProblem.set('This browser blocks storage, so FuelFit cannot save your diary.');
      return EMPTY_DATA;
    }
    if (saved === null) {
      return EMPTY_DATA;
    }
    const data = parseAppData(parseJson(saved));
    if (data) {
      return data;
    }
    // Keep a copy, because the next save replaces the original.
    try {
      localStorage.setItem(UNREADABLE_KEY, saved);
      this.currentProblem.set(
        'Your saved diary could not be read, so FuelFit started a new one. The old data is kept in this browser.',
      );
    } catch {
      this.currentProblem.set('Your saved diary could not be read, so FuelFit started a new one.');
    }
    return EMPTY_DATA;
  }
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
