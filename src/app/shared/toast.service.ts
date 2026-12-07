import { Injectable, inject } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { MessageService } from 'primeng/api';

interface RunOptions {
  success?: string;
  error?: string | ((error: unknown) => string);
}

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  private readonly messageService = inject(MessageService);
  private readonly transloco = inject(TranslocoService);

  success(key: string) {
    this.show('success', key);
  }

  error(key: string) {
    this.show('error', key);
  }

  /** Runs the task, toasts its outcome and resolves to whether it succeeded. */
  async run(
    task: () => unknown,
    { success, error = 'common.error' }: RunOptions = {},
  ): Promise<boolean> {
    try {
      await task();
    } catch (e) {
      console.error(e);
      this.error(typeof error === 'function' ? error(e) : error);
      return false;
    }
    if (success) {
      this.success(success);
    }
    return true;
  }

  private show(severity: 'success' | 'error', key: string) {
    this.messageService.add({
      severity: severity,
      summary: this.transloco.translate(key),
    });
  }
}
