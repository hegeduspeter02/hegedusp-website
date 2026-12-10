import { inject, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslocoService } from '@jsverse/transloco';
import { Select } from 'primeng/select';
import { translocoTesting } from '../../../testing/transloco';
import { RaceService } from '../../shared/race/race.service';
import { RaceTypeService } from '../../shared/race/race-type.service';
import { ToastService } from '../../shared/toast.service';
import { RaceForm } from './race-form';

describe('RaceForm', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        RaceForm,
        translocoTesting({
          en: {},
          hu: {},
        }),
      ],
      providers: [
        {
          provide: RaceService,
          useValue: {},
        },
        {
          provide: ToastService,
          useValue: {},
        },
        {
          provide: RaceTypeService,
          useFactory: () => {
            const transloco = inject(TranslocoService);
            return {
              types: signal([
                {
                  id: 'run',
                  color: 'rose',
                },
              ]),
              label: () =>
                transloco.activeLang() === 'hu' ? 'Futás' : 'Running',
            };
          },
        },
      ],
    }).compileComponents();
  });

  it('localizes type options without changing the selected type ID', async () => {
    const fixture = TestBed.createComponent(RaceForm);
    fixture.componentRef.setInput('race', {
      id: 'race',
      name: 'Race',
      startDate: new Date(2026, 0, 1),
      endDate: new Date(2026, 0, 2),
      location: 'Here',
      types: [
        'run',
      ],
      resultUrl: 'https://www.raceresult.hu/hu/event/show/1',
    });
    fixture.componentRef.setInput('visible', true);
    await fixture.whenStable();
    const select: Select = fixture.debugElement.query(
      By.directive(Select),
    ).componentInstance;

    expect(select.options()).toEqual([
      {
        value: 'run',
        label: 'Running',
      },
    ]);
    expect(select.modelValue()).toEqual([
      'run',
    ]);
    TestBed.inject(TranslocoService).setActiveLang('hu');
    await fixture.whenStable();
    expect(select.options()).toEqual([
      {
        value: 'run',
        label: 'Futás',
      },
    ]);
    expect(select.modelValue()).toEqual([
      'run',
    ]);
  });

  it('resets touched validation errors when reopening the dialog', async () => {
    const fixture = TestBed.createComponent(RaceForm);
    fixture.componentRef.setInput('visible', true);
    await fixture.whenStable();

    fixture.nativeElement.querySelector('button[type="submit"]')?.click();
    await fixture.whenStable();
    expect(
      fixture.nativeElement.querySelectorAll('p-message').length,
    ).toBeGreaterThan(0);

    fixture.componentRef.setInput('visible', false);
    await fixture.whenStable();
    fixture.componentRef.setInput('visible', true);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelectorAll('p-message').length).toBe(0);
  });
});
