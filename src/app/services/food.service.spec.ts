import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FoodProduct } from '../models/food';
import { FoodService, SEARCH_URL, searchErrorMessage } from './food.service';

describe('FoodService', () => {
  let service: FoodService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(FoodService);
    http = TestBed.inject(HttpTestingController);
  });

  it('returns cleaned products and drops unnamed ones', () => {
    let result: FoodProduct[] = [];
    service.search('oats').subscribe((products) => (result = products));
    http
      .expectOne((request) => request.url === SEARCH_URL)
      .flush({ products: [{ product_name: 'Oats' }, { product_name: '' }] });
    expect(result.map((product) => product.name)).toEqual(['Oats']);
  });

  it('answers a repeated search from the cache', () => {
    service.search('Oats').subscribe();
    http.expectOne((request) => request.url === SEARCH_URL).flush({ products: [] });
    service.search(' oats ').subscribe();
    http.expectNone((request) => request.url === SEARCH_URL);
  });

  it('explains rate limits and lost connections differently', () => {
    expect(searchErrorMessage(new HttpErrorResponse({ status: 429 }))).toContain('Wait a minute');
    expect(searchErrorMessage(new HttpErrorResponse({ status: 0 }))).toContain('connection');
  });
});
