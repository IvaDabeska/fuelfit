import { TestBed } from '@angular/core/testing';
import { SettingsService } from '../../services/settings.service';
import { SettingsView } from './settings';

describe('Settings page', () => {
  beforeEach(() => localStorage.clear());

  async function saveKcal(value: string): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(SettingsView);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    const input = page.querySelector<HTMLInputElement>('#kcal-target')!;
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    page.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await fixture.whenStable();
    return page;
  }

  it('saves a valid target and leaves the empty one unset', async () => {
    const page = await saveKcal('2200');
    expect(page.textContent).toContain('Settings saved');
    expect(TestBed.inject(SettingsService).settings()).toEqual({
      kcalTarget: 2200,
      proteinTarget: null,
      goal: 'muscle',
      equipment: [],
    });
  });

  it('refuses a target outside the allowed range', async () => {
    const page = await saveKcal('300');
    expect(page.textContent).toContain('from 1200 to 6000');
    expect(TestBed.inject(SettingsService).settings().kcalTarget).toBeNull();
  });
});
