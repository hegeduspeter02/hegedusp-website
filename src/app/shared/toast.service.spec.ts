import { TestBed } from '@angular/core/testing';
import { MessageService } from 'primeng/api';
import { translocoTesting } from '../../testing/transloco';
import { ToastService } from './toast.service';

describe('ToastService.run', () => {
  const add = vi.fn();
  let service: ToastService;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    TestBed.configureTestingModule({
      imports: [
        translocoTesting(),
      ],
      providers: [
        {
          provide: MessageService,
          useValue: {
            add,
          },
        },
      ],
    });
    service = TestBed.inject(ToastService);
  });

  it('toasts success and resolves true when the task succeeds', async () => {
    await expect(
      service.run(vi.fn(), {
        success: 'ok',
      }),
    ).resolves.toBe(true);
    expect(add).toHaveBeenCalledWith(
      expect.objectContaining({
        severity: 'success',
        summary: 'ok',
      }),
    );
  });

  it('toasts the default error key and resolves false when the task fails', async () => {
    await expect(
      service.run(() => Promise.reject(new Error('boom')), {
        success: 'ok',
      }),
    ).resolves.toBe(false);
    expect(add).toHaveBeenCalledOnce();
    expect(add).toHaveBeenCalledWith(
      expect.objectContaining({
        severity: 'error',
        summary: 'common.error',
      }),
    );
  });

  it('maps the failure to a custom error key', async () => {
    await service.run(() => Promise.reject(new Error('boom')), {
      error: (e) => (e instanceof Error ? e.message : 'other'),
    });
    expect(add).toHaveBeenCalledWith(
      expect.objectContaining({
        summary: 'boom',
      }),
    );
  });
});
