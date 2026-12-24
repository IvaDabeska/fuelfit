import { addDays, isIsoDate, toIso } from './dates';

describe('dates', () => {
  it('uses the local day just after midnight', () => {
    expect(toIso(new Date(2026, 11, 24, 0, 5))).toBe('2026-12-24');
  });

  it('moves across month, year and clock-change boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29');
    expect(addDays('2026-10-25', 1)).toBe('2026-10-26');
    expect(addDays('2026-03-29', 1)).toBe('2026-03-30');
  });

  it('rejects text and days that do not exist', () => {
    expect(isIsoDate('2026-12-24')).toBe(true);
    expect(isIsoDate('2026-02-30')).toBe(false);
    expect(isIsoDate('24-12-2026')).toBe(false);
    expect(isIsoDate('banana')).toBe(false);
  });
});
