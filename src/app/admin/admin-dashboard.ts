import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { ButtonModule } from 'primeng/button';
import { AuthService } from '../auth/auth.service';
import { ToastService } from '../shared/toast.service';
import { RaceList } from './race/race-list';
import { RaceTypeList } from './race-type/race-type-list';

@Component({
  selector: 'app-admin-dashboard',
  imports: [
    TranslocoPipe,
    RouterLink,
    ButtonModule,
    RaceList,
    RaceTypeList,
  ],
  templateUrl: './admin-dashboard.html',
})
export class AdminDashboard {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly toast = inject(ToastService);

  protected async signOut() {
    if (await this.toast.run(() => this.authService.signOut())) {
      await this.router.navigate([
        '/',
      ]);
    }
  }
}
