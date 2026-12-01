import { addOneYear, getTodayLocalDateString, toDateInputValue } from './date.utils';

describe('date.utils', () => {
  it('should format a local date as YYYY-MM-DD', () => {
    const sampleDate = new Date(2026, 11, 1); // 1 de diciembre de 2026
    expect(getTodayLocalDateString(sampleDate)).toBe('2026-12-01');
  });

  it('should normalize ISO timestamps into YYYY-MM-DD', () => {
    expect(toDateInputValue('2023-02-01T00:00:00.000+00:00')).toBe('2023-02-01');
    expect(toDateInputValue('invalid')).toBe('');
    expect(toDateInputValue(null)).toBe('');
  });

  it('should add exactly one calendar year and handle leap day Feb 29', () => {
    expect(addOneYear('2026-12-01')).toBe('2027-12-01');
    expect(addOneYear('2024-02-29')).toBe('2025-02-28');
    expect(addOneYear('bad-date')).toBe('');
  });
});