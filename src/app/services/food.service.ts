import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, of, tap, timeout } from 'rxjs';
import { RawProduct, cleanProduct } from '../logic/clean-product';
import { FoodProduct } from '../models/food';

export const SEARCH_URL = 'https://world.openfoodfacts.org/cgi/search.pl';
const TIMEOUT_MS = 15_000;

interface SearchResponse {
  products?: RawProduct[];
}

/**
 * Searches Open Food Facts by name. Its documentation allows 10 searches a minute and
 * forbids search-as-you-type, so callers search on submit and repeated searches are cached.
 */
@Injectable({ providedIn: 'root' })
export class FoodService {
  private readonly http = inject(HttpClient);
  private readonly cache = new Map<string, FoodProduct[]>();

  search(query: string): Observable<FoodProduct[]> {
    const key = query.trim().toLowerCase();
    const cached = this.cache.get(key);
    if (cached) {
      return of(cached);
    }
    const params = {
      search_terms: key,
      search_simple: 1,
      action: 'process',
      json: 1,
      page_size: 20,
      sort_by: 'unique_scans_n',
      fields: 'code,product_name,brands,nutriments',
    };
    return this.http.get<SearchResponse>(SEARCH_URL, { params }).pipe(
      timeout(TIMEOUT_MS),
      map((response) =>
        (response.products ?? []).map(cleanProduct).filter((product) => product !== null),
      ),
      tap((products) => this.cache.set(key, products)),
    );
  }
}

export function searchErrorMessage(error: unknown): string {
  const status = error instanceof HttpErrorResponse ? error.status : undefined;
  if (status === 429 || status === 503) {
    return 'Open Food Facts is busy or has had too many searches. Wait a minute, then try again.';
  }
  if (status === 0) {
    return 'Could not reach Open Food Facts. Check your connection, then try again.';
  }
  return 'The food search did not work this time. Try again, or enter the food by hand.';
}
