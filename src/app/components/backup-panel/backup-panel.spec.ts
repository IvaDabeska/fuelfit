import { ComponentFixture, TestBed } from '@angular/core/testing';
import { toBackup } from '../../logic/backup';
import { EMPTY_DATA } from '../../models/app-data';
import { StorageService } from '../../services/storage.service';
import { BackupPanel } from './backup-panel';

describe('BackupPanel', () => {
  let fixture: ComponentFixture<BackupPanel>;
  let page: HTMLElement;

  beforeEach(async () => {
    localStorage.clear();
    fixture = TestBed.createComponent(BackupPanel);
    page = fixture.nativeElement;
    await fixture.whenStable();
  });

  async function importText(text: string): Promise<void> {
    const input = page.querySelector<HTMLInputElement>('input[type=file]')!;
    Object.defineProperty(input, 'files', {
      value: [{ name: 'backup.json', text: () => Promise.resolve(text) }],
      configurable: true,
    });
    input.dispatchEvent(new Event('change'));
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(page.querySelector('[role=alert]')).not.toBeNull();
    });
  }

  const target = () => TestBed.inject(StorageService).data().settings.kcalTarget;

  it('changes nothing until the user confirms', async () => {
    const settings = { ...EMPTY_DATA.settings, kcalTarget: 2500 };
    await importText(toBackup({ ...EMPTY_DATA, settings }));
    expect(page.textContent).toContain('backup.json contains food entries: 0');
    expect(target()).toBeNull();

    page.querySelector<HTMLButtonElement>('button.primary')!.click();
    await fixture.whenStable();
    expect(target()).toBe(2500);
    expect(page.textContent).toContain('has been imported');
  });

  it('refuses a damaged file and keeps the data', async () => {
    await importText('{"version":2}');
    expect(page.textContent).toContain('Your data has not changed');
    expect(page.querySelector('button.primary')).toBeNull();
  });
});
