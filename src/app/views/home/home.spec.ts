import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { todayIso } from '../../logic/dates';
import { EMPTY_DATA } from '../../models/app-data';
import { Workout } from '../../models/workout';
import { StorageService } from '../../services/storage.service';
import { Home } from './home';

const workout: Workout = {
  id: 'w',
  date: todayIso(),
  goal: 'muscle',
  finished: false,
  exercises: [],
};

describe('Home page', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  async function open(change: object = {}): Promise<HTMLElement> {
    TestBed.inject(StorageService).update(() => ({ ...EMPTY_DATA, ...change }));
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    return fixture.nativeElement;
  }

  it('shows a new visitor how to start', async () => {
    const page = await open();
    expect(page.querySelectorAll('ol li')).toHaveLength(3);
    expect(page.querySelectorAll('ol .done')).toHaveLength(0);
    expect(page.textContent).toContain('Suggest a workout');
  });

  it('offers to continue a workout in progress', async () => {
    const page = await open({ workouts: [workout] });
    const link = page.querySelector<HTMLAnchorElement>('a.primary');
    expect(link?.textContent).toContain('Continue workout');
    expect(link?.getAttribute('href')).toBe('/workout/w');
  });

  it("hides the guide when every step is done and shows today's food and workout", async () => {
    const page = await open({
      settings: { ...EMPTY_DATA.settings, kcalTarget: 2000 },
      workouts: [{ ...workout, finished: true }],
      entries: [
        {
          id: 'a',
          date: todayIso(),
          meal: 'lunch',
          name: 'Oats',
          grams: 50,
          per100g: { kcal: 370, protein: 13, carbs: 60, fat: 7 },
        },
      ],
    });
    expect(page.querySelector('ol')).toBeNull();
    expect(page.querySelector('app-macro-summary')?.textContent).toContain('185');
    expect(page.textContent).toContain("finished today's workout");
    expect(page.querySelector('.week .today')?.textContent).toContain('workout finished');
  });
});
