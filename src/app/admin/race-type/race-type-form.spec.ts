import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { RaceTypeService } from '../../shared/race/race-type.service';
import { RaceTypeLabelService } from '../../shared/race/race-type-label.service';
import { ToastService } from '../../shared/toast.service';
import { Language } from '../../utils/enums';
import { RaceTypeForm } from './race-type-form';

describe('RaceTypeForm', () => {
  const create = vi.fn();
  const update = vi.fn();
  const toastSuccess = vi.fn();

  beforeEach(async () => {
    vi.clearAllMocks();
    create.mockResolvedValue(undefined);
    update.mockResolvedValue(undefined);
    await TestBed.configureTestingModule({
      imports: [
        RaceTypeForm,
        TranslocoTestingModule.forRoot({
          langs: {
            hu: {},
          },
          translocoConfig: {
            availableLangs: [
              'hu',
            ],
            defaultLang: 'hu',
          },
        }),
      ],
      providers: [
        {
          provide: ToastService,
          useValue: {
            success: toastSuccess,
            error: vi.fn(),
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
        {
          provide: RaceTypeLabelService,
          useValue: {
            labelFor: (id: string, lang: Language) => {
              if (id === 'run') {
                return lang === Language.English ? 'Running' : 'Futás';
              }
              return '';
            },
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
    expect(update).toHaveBeenCalledWith('run', {
      color: 'rose',
    });
    expect(create).not.toHaveBeenCalled();
    expect(toastSuccess).toHaveBeenCalledWith('admin.saved');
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
