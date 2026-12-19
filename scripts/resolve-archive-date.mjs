import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export function resolveArchiveDate({ input = '', now = new Date(), archiveRoot, lookbackDays = 30, exists = existsSync }) {
  if (input) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input) || !Number.isFinite(Date.parse(`${input}T00:00:00Z`)) || new Date(`${input}T00:00:00Z`).toISOString().slice(0, 10) !== input) {
      throw new Error('Invalid archive_date; expected a valid YYYY-MM-DD.');
    }
    return input;
  }
  if (!archiveRoot) throw new Error('archiveRoot is required');
  // Represent the current JST calendar date as a UTC midnight for date arithmetic.
  const today = new Date(now.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const midnight = Date.parse(`${today}T00:00:00Z`);
  const dateBefore = days => new Date(midnight - days * 86400000).toISOString().slice(0, 10);
  for (let days = lookbackDays; days >= 1; days--) {
    const date = dateBefore(days);
    if (!exists(join(archiveRoot, ...date.split('-'), 'manifest.json'))) return date;
  }
  return dateBefore(1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(resolveArchiveDate({ input: process.env.INPUT_ARCHIVE_DATE, archiveRoot: process.argv[2] }));
}