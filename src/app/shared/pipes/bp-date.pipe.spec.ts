import { BpDatePipe } from './bp-date.pipe';

describe('BpDatePipe', () => {
  const pipe = new BpDatePipe();

  it('should format ISO date with timestamp to DD/MM/YYYY without timezone shift', () => {
    expect(pipe.transform('2023-02-01T00:00:00.000+00:00')).toBe('01/02/2023');
  });

  it('should format YYYY-MM-DD string to DD/MM/YYYY', () => {
    expect(pipe.transform('2024-12-31')).toBe('31/12/2024');
  });

  it('should return "-" for empty or null values', () => {
    expect(pipe.transform('')).toBe('-');
    expect(pipe.transform(null)).toBe('-');
  });

  it('should return original value if format is unrecognized', () => {
    expect(pipe.transform('invalid-date')).toBe('invalid-date');
  });
});