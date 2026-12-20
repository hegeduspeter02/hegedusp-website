import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { AuthService, UnauthorizedError } from '../auth/auth.service';

@Component({
  selector: 'app-login',
  imports: [
    TranslocoPipe,
    ButtonModule,
    RouterLink,
    MessageModule,
  ],
  templateUrl: './login.html',
})
export class Login {
  private readonly router = inject(Router);
  protected readonly authService = inject(AuthService);

  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  constructor() {
    void this.completeRedirectSignIn();
  }

  protected async signIn() {
    this.loading.set(true);
    this.error.set(null);
    try {
      await this.authService.signInWithGoogle();
    } catch {
      this.error.set('login.error');
      this.loading.set(false);
    }
  }

  private async completeRedirectSignIn() {
    this.loading.set(true);
    try {
      if (await this.authService.completeRedirectSignIn()) {
        await this.router.navigate([
          'admin/dashboard',
        ]);
      }
    } catch (e) {
      this.error.set(
        e instanceof UnauthorizedError ? 'login.unauthorized' : 'login.error',
      );
    } finally {
      this.loading.set(false);
    }
  }
}
