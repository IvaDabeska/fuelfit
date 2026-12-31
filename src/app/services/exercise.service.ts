import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { EMPTY, expand, map, reduce, timeout } from 'rxjs';
import { cleanExercise } from '../logic/clean-exercise';
import { isRecord } from '../logic/parse-app-data';
import { ExerciseDetails } from '../models/workout';
import { StorageService } from './storage.service';

export const EXERCISES_URL =
  'https://wger.de/api/v2/exerciseinfo/?format=json&language__code=en&limit=200';
/** Change the number when ExerciseDetails or the cleaning rules change, so old copies are dropped. */
export const EXERCISES_CACHE = 'fuelfit-exercises-1';
const TIMEOUT_MS = 30_000;
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

interface ExercisePage {
  next: string | null;
  results: unknown[];
}

export type ExerciseState =
  { kind: 'loading' } | { kind: 'ready'; exercises: ExerciseDetails[] } | { kind: 'error' };

/**
 * Loads the wger exercise list. It is large (several pages with every translation), so the
 * cleaned list is kept in the browser for 30 days and later visits need no request.
 */
@Injectable({ providedIn: 'root' })
export class ExerciseService {
  private readonly http = inject(HttpClient);
  private readonly storage = inject(StorageService);
  private readonly currentState = signal<ExerciseState>({ kind: 'loading' });
  private requested = false;

  readonly state = this.currentState.asReadonly();

  /** Safe to call from every page that needs exercises; only the first call does anything. */
  load(): void {
    if (this.requested) {
      return;
    }
    this.requested = true;
    const cached = readCached(this.storage.readCache(EXERCISES_CACHE));
    if (cached && Date.now() - cached.savedAt < MAX_AGE_MS) {
      this.currentState.set({ kind: 'ready', exercises: cached.exercises });
      return;
    }
    this.fetch(cached?.exercises);
  }

  retry(): void {
    this.fetch();
  }

  /** An old copy is better than no workout, so it is used when wger cannot be reached. */
  private fetch(oldCopy?: ExerciseDetails[]): void {
    this.currentState.set({ kind: 'loading' });
    this.page(EXERCISES_URL)
      .pipe(
        expand((page) => (page.next ? this.page(page.next) : EMPTY)),
        reduce((all: unknown[], page) => [...all, ...page.results], []),
        map((raw) => raw.map(cleanExercise).filter((exercise) => exercise !== null)),
      )
      .subscribe({
        next: (exercises) => {
          this.currentState.set({ kind: 'ready', exercises });
          this.storage.writeCache(EXERCISES_CACHE, { savedAt: Date.now(), exercises });
        },
        error: () =>
          this.currentState.set(
            oldCopy ? { kind: 'ready', exercises: oldCopy } : { kind: 'error' },
          ),
      });
  }

  private page(url: string) {
    return this.http.get<ExercisePage>(url).pipe(timeout(TIMEOUT_MS));
  }
}

/** The app wrote this itself under a versioned key, so only the outer shape is checked. */
function readCached(value: unknown): { savedAt: number; exercises: ExerciseDetails[] } | null {
  if (
    !isRecord(value) ||
    typeof value['savedAt'] !== 'number' ||
    !Array.isArray(value['exercises'])
  ) {
    return null;
  }
  return { savedAt: value['savedAt'], exercises: value['exercises'] };
}
