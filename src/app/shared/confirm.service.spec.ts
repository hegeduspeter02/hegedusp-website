import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { Confirmation, ConfirmationService } from 'primeng/api';
import { ConfirmService } from './confirm.service';
import { ToastService } from './toast.service';

describe('ConfirmService', () => {
  let service: ConfirmService;
  let confirmSpy: ReturnType<typeof vi.spyOn>;
  let toastMock: {
    success: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    toastMock = {
      success: vi.fn(),
      error: vi.fn(),
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              confirm: {
                delete: 'Delete "{{name}}"?',
                simple: 'Are you sure?',
              },
            },
          },
          translocoConfig: {
            availableLangs: [
              'en',
            ],
            defaultLang: 'en',
          },
          preloadLangs: true,
        }),
      ],
      providers: [
        ConfirmationService,
        {
          provide: ToastService,
          useValue: toastMock,
        },
      ],
    });

    confirmSpy = vi.spyOn(TestBed.inject(ConfirmationService), 'confirm');
    service = TestBed.inject(ConfirmService);
  });

  it('translates the message and delegates to PrimeNG ConfirmationService', () => {
    service.confirm('confirm.delete', vi.fn(), {
      name: 'Race 1',
    });

    expect(confirmSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Delete "Race 1"?',
      }),
    );
  });

  it('shows success toast when action resolves', async () => {
    const action = vi.fn().mockResolvedValue(undefined);
    service.confirm('confirm.simple', action);

    const confirmation = confirmSpy.mock.calls[0][0] as Confirmation;
    confirmation.accept?.();

    await vi.waitFor(() => {
      expect(action).toHaveBeenCalled();
      expect(toastMock.success).toHaveBeenCalledWith('confirm.success');
    });
  });

  it('shows error toast when action rejects', async () => {
    service.confirm('confirm.simple', () => Promise.reject(new Error('boom')));

    const confirmation = confirmSpy.mock.calls[0][0] as Confirmation;
    confirmation.accept?.();

    await vi.waitFor(() => {
      expect(toastMock.error).toHaveBeenCalledWith('confirm.error');
    });
  });
});
