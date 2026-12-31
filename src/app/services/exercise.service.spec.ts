import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { EXERCISES_CACHE, EXERCISES_URL, ExerciseService } from './exercise.service';

const squat = {
  id: 1,
  muscles: [{ id: 10 }],
  equipment: [{ id: 7 }],
  translations: [{ language: 2, name: 'Squat' }],
};
const DAY = 24 * 60 * 60 * 1000;

describe('ExerciseService', () => {
  let http: HttpTestingController;

  beforeEach(() => localStorage.clear());

  function create(): ExerciseService {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    return TestBed.inject(ExerciseService);
  }

  function names(service: ExerciseService): string[] {
    const state = service.state();
    return state.kind === 'ready' ? state.exercises.map((exercise) => exercise.name) : [];
  }

  it('follows every page, then uses the saved copy on the next visit', () => {
    const service = create();
    service.load();
    http.expectOne(EXERCISES_URL).flush({ next: 'https://wger.de/page2', results: [squat] });
    expect(service.state().kind).toBe('loading');
    const lunge = { ...squat, id: 2, translations: [{ language: 2, name: 'Lunge' }] };
    http.expectOne('https://wger.de/page2').flush({ next: null, results: [lunge] });
    expect(names(service)).toEqual(['Squat', 'Lunge']);

    const nextVisit = create();
    nextVisit.load();
    http.expectNone(EXERCISES_URL);
    expect(names(nextVisit)).toEqual(['Squat', 'Lunge']);
  });

  it('reports an error and can try again', () => {
    const service = create();
    service.load();
    http.expectOne(EXERCISES_URL).flush('', { status: 500, statusText: 'Error' });
    expect(service.state().kind).toBe('error');
    service.retry();
    http.expectOne(EXERCISES_URL).flush({ next: null, results: [squat] });
    expect(names(service)).toEqual(['Squat']);
  });

  it('refreshes a copy older than 30 days, but keeps it when wger is down', () => {
    localStorage.setItem(
      EXERCISES_CACHE,
      JSON.stringify({ savedAt: Date.now() - 31 * DAY, exercises: [{ name: 'Old squat' }] }),
    );
    const service = create();
    service.load();
    http.expectOne(EXERCISES_URL).error(new ProgressEvent('error'));
    expect(names(service)).toEqual(['Old squat']);
  });
});
