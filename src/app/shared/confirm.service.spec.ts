import { TestBed } from '@angular/core/testing';
import { Confirmation, ConfirmationService } from 'primeng/api';
import { translocoTesting } from '../../testing/transloco';
import { ConfirmService } from './confirm.service';
import { ToastService } from './toast.service';

describe('ConfirmService', () => {
  let service: ConfirmService;
  let confirmSpy: ReturnType<typeof vi.spyOn>;
  let toastMock: {
    run: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    toastMock = {
      run: vi.fn(),
    };

    TestBed.configureTestingModule({
      imports: [
        translocoTesting({
          en: {
            confirm: {
              delete: 'Delete "{{name}}"?',
              simple: 'Are you sure?',
            },
          },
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

  it('runs the accepted action through the toast service', () => {
    const action = vi.fn();
    service.confirm('confirm.simple', action);

    const confirmation = confirmSpy.mock.calls[0][0] as Confirmation;
    confirmation.accept?.();

    expect(toastMock.run).toHaveBeenCalledWith(action, {
      success: 'confirm.success',
      error: 'common.error',
    });
  });
});
