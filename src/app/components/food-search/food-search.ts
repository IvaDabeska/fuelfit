import { DecimalPipe } from '@angular/common';
import { Component, ElementRef, inject, output, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Subject, catchError, map, of, startWith, switchMap } from 'rxjs';
import { isComplete } from '../../logic/nutrition';
import { FoodProduct } from '../../models/food';
import { FoodService, searchErrorMessage } from '../../services/food.service';
import { StatusMessage } from '../status-message/status-message';

type SearchState =
  | { kind: 'idle' }
  | { kind: 'loading'; query: string }
  | { kind: 'results'; query: string; products: FoodProduct[] }
  | { kind: 'error'; query: string; message: string };

const IDLE: SearchState = { kind: 'idle' };

@Component({
  selector: 'app-food-search',
  imports: [ReactiveFormsModule, DecimalPipe, StatusMessage],
  templateUrl: './food-search.html',
  styleUrl: './food-search.css',
})
export class FoodSearch {
  readonly picked = output<FoodProduct>();

  protected readonly query = new FormControl('', { nonNullable: true });
  protected readonly isComplete = isComplete;

  private readonly foods = inject(FoodService);
  private readonly searches = new Subject<string>();
  private readonly box = viewChild.required<ElementRef<HTMLInputElement>>('box');

  // switchMap cancels the previous request, so a slow old answer cannot replace a newer one.
  protected readonly state = toSignal(
    this.searches.pipe(
      switchMap((query) =>
        this.foods.search(query).pipe(
          map((products): SearchState => ({ kind: 'results', query, products })),
          catchError((error: unknown) =>
            of<SearchState>({ kind: 'error', query, message: searchErrorMessage(error) }),
          ),
          startWith<SearchState>({ kind: 'loading', query }),
        ),
      ),
    ),
    { initialValue: IDLE },
  );

  protected submit(): void {
    const query = this.query.value.trim();
    if (query) {
      this.search(query);
    }
  }

  protected search(query: string): void {
    this.searches.next(query);
  }

  focus(): void {
    this.box().nativeElement.focus();
  }
}
