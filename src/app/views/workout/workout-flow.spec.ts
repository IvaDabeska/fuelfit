import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { todayIso } from '../../logic/dates';
import { EXERCISES_URL } from '../../services/exercise.service';
import { WorkoutService } from '../../services/workout.service';

const squat = {
  id: 1,
  muscles: [{ id: 10 }],
  equipment: [{ id: 7 }],
  translations: [{ language: 2, name: 'Squat' }],
};

describe('from suggestion to history', () => {
  let harness: RouterTestingHarness;
  let http: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    // jsdom has no canvas. The history page must work without the chart too.
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter(routes, withComponentInputBinding()),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create('/workout');
  });
  afterEach(() => vi.restoreAllMocks());

  const page = () => harness.routeNativeElement!;

  async function click(label: string): Promise<void> {
    const button = [...page().querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === label,
    );
    if (!button) throw new Error(`No button "${label}"`);
    button.click();
    await harness.fixture.whenStable();
  }

  async function startWorkout(): Promise<void> {
    http.expectOne(EXERCISES_URL).flush({ next: null, results: [squat] });
    await harness.fixture.whenStable();
    await click('Suggest a workout');
    await click('Start workout');
  }

  it('shows loading, then an error, and recovers with retry', async () => {
    expect(page().textContent).toContain('Loading exercises');
    http.expectOne(EXERCISES_URL).flush('', { status: 500, statusText: 'Error' });
    await harness.fixture.whenStable();
    expect(page().querySelector('[role=alert]')?.textContent).toContain('Could not load');
    await click('Try again');
    http.expectOne(EXERCISES_URL).flush({ next: null, results: [squat] });
    await harness.fixture.whenStable();
    await click('Suggest a workout');
    expect(page().textContent).toContain('Squat');
    expect(page().textContent).toContain('food did not change this workout');
  });

  it('saves ticks, needs at least one set, and counts the workout in history', async () => {
    await startWorkout();
    const workouts = TestBed.inject(WorkoutService);

    await click('Finish workout');
    expect(page().querySelector('[role=alert]')?.textContent).toContain('at least one set');
    expect(workouts.unfinished()).toHaveLength(1);

    page().querySelector<HTMLInputElement>('input[type=checkbox]')!.click();
    await harness.fixture.whenStable();
    expect(page().textContent).toContain('1 of 4 sets');
    expect(localStorage.getItem('fuelfit')).toContain('"done":[true,false,false,false]');

    await click('Finish workout');
    expect(TestBed.inject(Router).url).toBe(`/history/${todayIso()}`);
    expect(page().textContent).toContain('1 workout completed');
    expect(workouts.history()).toEqual([{ date: todayIso(), groups: ['legs'] }]);
  });

  it('does not count an exercise without ticks as trained', async () => {
    await startWorkout();
    const workouts = TestBed.inject(WorkoutService);
    workouts.finish(workouts.unfinished()[0].id);
    expect(workouts.history()[0].groups).toEqual([]);
  });

  it('asks before deleting', async () => {
    await startWorkout();
    const workouts = TestBed.inject(WorkoutService);
    await click('Delete workout');
    expect(workouts.all()).toHaveLength(1);
    await click('Yes, delete it');
    expect(workouts.all()).toHaveLength(0);
    expect(TestBed.inject(Router).url).toBe('/workout');
  });

  it('explains an unknown workout link and an empty week', async () => {
    await harness.navigateByUrl('/workout/nope');
    expect(page().textContent).toContain('Workout not found');
    await harness.navigateByUrl('/history/2020-01-01');
    expect(page().textContent).toContain('Nothing was logged this week');
  });
});
