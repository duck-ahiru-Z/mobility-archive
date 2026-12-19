import { describe, expect, it } from 'vitest';
import { resolveArchiveDate } from '../scripts/resolve-archive-date.mjs';

describe('archive date selection', () => {
  const now = new Date('2026-12-02T15:10:00Z');
  const options = { now, archiveRoot: 'archive', lookbackDays: 3 };
  it('selects the oldest missing complete JST day after a delayed run', () => {
    expect(resolveArchiveDate({ ...options, exists: p => !p.replaceAll('\\', '/').endsWith('2026/12/01/manifest.json') })).toBe('2026-12-01');
  });
  it('selects yesterday when all previous days exist', () => {
    expect(resolveArchiveDate({ ...options, exists: () => true })).toBe('2026-12-02');
  });
  it('honors explicit dates and rejects invalid dates', () => {
    expect(resolveArchiveDate({ input: '2026-12-01' })).toBe('2026-12-01');
    expect(() => resolveArchiveDate({ input: '2026-02-30' })).toThrow();
  });
});