import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { todayIso } from '../../logic/dates';
import { SEARCH_URL } from '../../services/food.service';

const oats = {
  product_name: 'Rolled oats',
  nutriments: {
    'energy-kcal_100g': 370,
    proteins_100g: 13,
    carbohydrates_100g: 60,
    fat_100g: 7,
  },
};

describe('Day page', () => {
  let harness: RouterTestingHarness;
  let http: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter(routes, withComponentInputBinding()),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create('/day/2026-12-24');
  });

  const page = () => harness.routeNativeElement!;

  async function click(label: string): Promise<void> {
    const button = [...page().querySelectorAll('button')].find((b) =>
      b.textContent?.trim().startsWith(label),
    );
    if (!button) throw new Error(`No button "${label}"`);
    button.click();
    await harness.fixture.whenStable();
  }

  function type(selector: string, value: string): void {
    const input = page().querySelector<HTMLInputElement>(selector)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }

  async function search(query: string) {
    type('#food-query', query);
    await click('Search');
    return http.expectOne((request) => request.url === SEARCH_URL);
  }

  it('shows loading, then an error, and recovers with retry', async () => {
    const first = await search('oats');
    expect(page().textContent).toContain('Searching for “oats”');

    first.flush('', { status: 503, statusText: 'Busy' });
    await harness.fixture.whenStable();
    expect(page().querySelector('[role=alert]')?.textContent).toContain('Wait a minute');

    await click('Try again');
    http.expectOne((request) => request.url === SEARCH_URL).flush({ products: [oats] });
    await harness.fixture.whenStable();
    expect(page().textContent).toContain('Rolled oats');
  });

  it('says so when no food matches', async () => {
    (await search('zzzz')).flush({ products: [] });
    await harness.fixture.whenStable();
    expect(page().textContent).toContain('No foods found for “zzzz”');
  });

  it('adds a searched food with scaled totals, deletes it and undoes that', async () => {
    (await search('oats')).flush({ products: [oats] });
    await harness.fixture.whenStable();
    await click('Rolled oats');
    type('[id$=-grams]', '50');
    await click('Add to diary');
    expect(page().querySelector('app-macro-summary')?.textContent).toContain('185');

    await click('Delete');
    expect(page().textContent).toContain('Nothing logged for this day yet');
    await click('Undo');
    expect(page().querySelector('app-entry-row')?.textContent).toContain('185 kcal');
  });

  it('asks for the missing values when a product is incomplete', async () => {
    (await search('bar')).flush({
      products: [{ product_name: 'Protein bar', nutriments: { proteins_100g: 30 } }],
    });
    await harness.fixture.whenStable();
    await click('Protein bar');
    expect(page().querySelector<HTMLInputElement>('[id$=-protein]')?.value).toBe('30');

    type('[id$=-grams]', '60');
    await click('Add to diary');
    expect(page().querySelector('app-entry-row')).toBeNull();
    expect(page().textContent).toContain('Enter 0 to 900.');
  });

  it('sends an impossible date to today', async () => {
    await harness.navigateByUrl('/day/2026-02-30');
    expect(page().querySelector<HTMLInputElement>('#go-to-day')?.value).toBe(todayIso());
  });
});
