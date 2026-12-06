import { Injectable, inject } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { MessageService } from 'primeng/api';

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

  private show(severity: 'success' | 'error', key: string) {
    this.messageService.add({
      severity: severity,
      summary: this.transloco.translate(key),
    });
  }
}
