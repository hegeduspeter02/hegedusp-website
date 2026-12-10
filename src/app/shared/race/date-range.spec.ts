import { formatDateRange } from './date-range';

describe('formatDateRange', () => {
  it.each([
    [
      new Date(2026, 4, 10),
      new Date(2026, 4, 10),
      '2026-05-10',
    ],
    [
      new Date(2026, 4, 10),
      new Date(2026, 4, 11),
      '2026-05-10 - 11',
    ],
    [
      new Date(2026, 4, 30),
      new Date(2026, 5, 3),
      '2026-05-30 - 06-03',
    ],
    [
      new Date(2026, 11, 30),
      new Date(2027, 0, 2),
      '2026-12-30 - 2027-01-02',
    ],
  ])('formats %s - %s as %s', (start, end, expected) => {
    expect(formatDateRange(start, end)).toBe(expected);
  });
});
