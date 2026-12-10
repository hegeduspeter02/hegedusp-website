import { Pipe, type PipeTransform } from '@angular/core';

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Compact range: `2026-05-10`, `2026-05-10 - 11`, `2026-05-30 - 06-03`,
 * `2026-12-30 - 2027-01-02`.
 */
export function formatDateRange(start: Date, end: Date): string {
  const sy = start.getFullYear();
  const sm = pad(start.getMonth() + 1);
  const sd = pad(start.getDate());
  const full = `${sy}-${sm}-${sd}`;
  const ey = end.getFullYear();
  const em = pad(end.getMonth() + 1);
  const ed = pad(end.getDate());

  if (sy === ey && sm === em) {
    return sd === ed ? full : `${full} - ${ed}`;
  }
  return sy === ey ? `${full} - ${em}-${ed}` : `${full} - ${ey}-${em}-${ed}`;
}

@Pipe({
  name: 'dateRange',
})
export class DateRangePipe implements PipeTransform {
  transform(start: Date, end: Date): string {
    return formatDateRange(start, end);
  }
}
