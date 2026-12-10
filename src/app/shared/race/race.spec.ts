import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { type RaceInput, raceSchema } from './race';

const validRace: RaceInput = {
  name: 'Race',
  startDate: new Date(),
  endDate: new Date(),
  location: 'Here',
  types: [
    'run',
  ],
  resultUrl: 'https://example.com',
};

const errorsFor = (changes: Partial<RaceInput>) => {
  const model = signal({
    ...validRace,
    ...changes,
  });
  const raceForm = TestBed.runInInjectionContext(() => form(model, raceSchema));
  return raceForm()
    .errorSummary()
    .map((error) => error.message);
};

describe('raceSchema', () => {
  it('accepts a race with a result url', () => {
    expect(errorsFor({})).toEqual([]);
  });

  it('requires non-blank basic fields', () => {
    expect(
      errorsFor({
        name: '   ',
      }),
    ).toEqual([
      'admin.errors.required',
    ]);
  });

  it.each([
    [
      [],
    ],
    [
      [
        '  ',
      ],
    ],
  ])('requires at least one type (%j)', (types) => {
    expect(
      errorsFor({
        types,
      }),
    ).toEqual([
      'admin.errors.required',
    ]);
  });

  it('rejects an end date before the start date', () => {
    expect(
      errorsFor({
        startDate: new Date(2026, 4, 10),
        endDate: new Date(2026, 4, 9),
      }),
    ).toEqual([
      'admin.errors.dateRange',
    ]);
  });

  it('allows a single-day race', () => {
    const day = new Date(2026, 4, 10);
    expect(
      errorsFor({
        startDate: day,
        endDate: day,
      }),
    ).toEqual([]);
  });

  it('allows an empty result url', () => {
    expect(
      errorsFor({
        resultUrl: '   ',
      }),
    ).toEqual([]);
  });

  it('rejects non http(s) result urls', () => {
    expect(
      errorsFor({
        resultUrl: 'javascript:alert(1)',
      }),
    ).toEqual([
      'admin.errors.url',
    ]);
  });
});
