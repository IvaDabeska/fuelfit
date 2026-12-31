import { dayEnergy } from './day-energy';

describe('dayEnergy', () => {
  it('is unknown without a target or without logged food', () => {
    expect(dayEnergy(1500, null, 18)).toBe('unknown');
    expect(dayEnergy(0, 2000, 18)).toBe('unknown');
  });

  it('uses 60% of the target as the limit in the evening', () => {
    expect(dayEnergy(1199, 2000, 21)).toBe('low');
    expect(dayEnergy(1200, 2000, 21)).toBe('enough');
    expect(dayEnergy(1199, 2000, 23)).toBe('low');
  });

  it('expects less food earlier in the day', () => {
    // At 14:00 half the target is expected, so the limit is 600 kcal.
    expect(dayEnergy(599, 2000, 14)).toBe('low');
    expect(dayEnergy(600, 2000, 14)).toBe('enough');
  });

  it('does not call a normal breakfast or an early snack low', () => {
    expect(dayEnergy(350, 2000, 9)).toBe('enough');
    expect(dayEnergy(90, 2000, 6)).toBe('enough');
  });
});
