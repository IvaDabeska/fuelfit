import { AppData, EMPTY_DATA } from '../models/app-data';
import { isRecord, parseAppData } from './parse-app-data';

export type BackupResult = { ok: true; data: AppData } | { ok: false; problem: string };

export function toBackup(data: AppData): string {
  return JSON.stringify(data, null, 2);
}

/** Reads an exported file. It is accepted whole or not at all, never partly. */
export function readBackup(text: string): BackupResult {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return { ok: false, problem: 'This is not a JSON file. Choose a file exported from FuelFit.' };
  }
  const version = isRecord(value) ? value['version'] : undefined;
  if (typeof version !== 'number') {
    return { ok: false, problem: 'This file was not exported from FuelFit.' };
  }
  if (version > EMPTY_DATA.version) {
    return {
      ok: false,
      problem: 'This file comes from a newer version of FuelFit. Reload the page, then try again.',
    };
  }
  const data = parseAppData(value);
  return data
    ? { ok: true, data }
    : { ok: false, problem: 'Some data in this file is missing or not valid.' };
}
