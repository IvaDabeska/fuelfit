import { TestBed } from '@angular/core/testing';
import { StorageService } from './storage.service';

describe('StorageService', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it('saves changes and reads them back', () => {
    TestBed.inject(StorageService).update((data) => ({
      ...data,
      settings: { ...data.settings, kcalTarget: 2300 },
    }));

    TestBed.resetTestingModule();
    const reopened = TestBed.inject(StorageService);
    expect(reopened.data().settings.kcalTarget).toBe(2300);
    expect(reopened.problem()).toBeNull();
  });

  it('keeps a diary saved by the first version of the app', () => {
    localStorage.setItem(
      'fuelfit',
      '{"version":1,"settings":{"kcalTarget":2000,"proteinTarget":null},"entries":[]}',
    );
    const storage = TestBed.inject(StorageService);
    expect(storage.problem()).toBeNull();
    expect(storage.data()).toMatchObject({ version: 2, settings: { kcalTarget: 2000 } });
  });

  it('starts empty but keeps a copy when the saved data is damaged', () => {
    localStorage.setItem('fuelfit', '{"version":1,"entr');
    const storage = TestBed.inject(StorageService);
    expect(storage.data().entries).toEqual([]);
    expect(storage.problem()).toContain('could not be read');
    expect(localStorage.getItem('fuelfit-unreadable')).toBe('{"version":1,"entr');
  });

  it('reports a failed save', () => {
    const storage = TestBed.inject(StorageService);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    storage.update((data) => data);
    expect(storage.problem()).toContain('could not be saved');
  });
});
