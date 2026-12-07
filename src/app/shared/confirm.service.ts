import { Injectable, inject } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { ConfirmationService } from 'primeng/api';
import { ToastService } from './toast.service';

@Injectable({
  providedIn: 'root',
})
export class ConfirmService {
  private readonly confirmationService = inject(ConfirmationService);
  private readonly transloco = inject(TranslocoService);
  private readonly toastService = inject(ToastService);

  confirm(
    key: string,
    action: () => void | Promise<void>,
    params?: Record<string, unknown>,
  ): void {
    this.confirmationService.confirm({
      message: this.transloco.translate(key, params),
      icon: 'pi pi-exclamation-triangle',
      header: this.transloco.translate('confirm.header'),
      acceptButtonProps: {
        label: this.transloco.translate('confirm.accept'),
        severity: 'contrast',
      },
      rejectButtonProps: {
        label: this.transloco.translate('common.cancel'),
        severity: 'secondary',
        outlined: true,
      },
      accept: () =>
        this.toastService.run(action, {
          success: 'confirm.success',
          error: 'common.error',
        }),
    });
  }
}
