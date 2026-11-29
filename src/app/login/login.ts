import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { AuthService, UnauthorizedError } from '../auth/auth.service';

@Component({
  selector: 'app-login',
  imports: [
    TranslocoPipe,
    ButtonModule,
    MessageModule,
  ],
  templateUrl: './login.html',
})
export class Login {
  private readonly router = inject(Router);
  protected readonly authService = inject(AuthService);

  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  protected async signIn() {
    this.loading.set(true);
    this.error.set(null);
    try {
      await this.authService.signInWithGoogle();
      await this.router.navigate([
        '/',
      ]);
    } catch (e) {
      const code = (
        e as {
          code?: string;
        }
      ).code;
      if (
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request'
      ) {
        return;
      }
      this.error.set(
        e instanceof UnauthorizedError ? 'login.unauthorized' : 'login.error',
      );
    } finally {
      this.loading.set(false);
    }
  }

  protected signOut() {
    return this.authService.signOut();
  }
}
