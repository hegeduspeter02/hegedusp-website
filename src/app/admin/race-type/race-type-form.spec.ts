import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MessageService } from 'primeng/api';
import { translocoTesting } from '../../../testing/transloco';
import { RaceTypeService } from '../../shared/race/race-type.service';
import { RaceTypeForm } from './race-type-form';

describe('RaceTypeForm', () => {
  const create = vi.fn();
  const update = vi.fn();
  const toastAdd = vi.fn();

  beforeEach(async () => {
    vi.clearAllMocks();
    create.mockResolvedValue(undefined);
    update.mockResolvedValue(undefined);
    await TestBed.configureTestingModule({
      imports: [
        RaceTypeForm,
        translocoTesting({
          hu: {},
        }),
      ],
      providers: [
        {
          provide: MessageService,
          useValue: {
            add: toastAdd,
          },
        },
        {
          provide: RaceTypeService,
          useValue: {
            types: signal([]),
            create,
            update,
          },
        },
      ],
    }).compileComponents();
  });

  it('keeps English and Hungarian labels editable on create', async () => {
    const fixture = TestBed.createComponent(RaceTypeForm);
    fixture.componentRef.setInput('visible', true);
    await fixture.whenStable();
    const enInput: HTMLInputElement | null =
      fixture.nativeElement.querySelector('#en');
    const huInput: HTMLInputElement | null =
      fixture.nativeElement.querySelector('#hu');
    expect(enInput?.disabled).toBe(false);
    expect(huInput?.disabled).toBe(false);
  });

  it('disables English and Hungarian labels on edit and updates only color', async () => {
    const fixture = TestBed.createComponent(RaceTypeForm);
    fixture.componentRef.setInput('type', {
      id: 'run',
      color: 'rose',
      label: {
        en: 'Running',
        hu: 'Futás',
      },
    });
    fixture.componentRef.setInput('visible', true);
    await fixture.whenStable();
    const enInput: HTMLInputElement | null =
      fixture.nativeElement.querySelector('#en');
    const huInput: HTMLInputElement | null =
      fixture.nativeElement.querySelector('#hu');
    expect(enInput?.value).toBe('Running');
    expect(huInput?.value).toBe('Futás');
    expect(enInput?.disabled).toBe(true);
    expect(huInput?.disabled).toBe(true);

    fixture.nativeElement.querySelector('button[type="submit"]')?.click();
    await fixture.whenStable();
    expect(update).toHaveBeenCalledWith('run', 'rose');
    expect(create).not.toHaveBeenCalled();
    expect(toastAdd).toHaveBeenCalledWith(
      expect.objectContaining({
        severity: 'success',
      }),
    );
  });

  it('resets touched validation errors when reopening the dialog', async () => {
    const fixture = TestBed.createComponent(RaceTypeForm);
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
