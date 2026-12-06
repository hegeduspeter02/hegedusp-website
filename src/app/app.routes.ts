import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './auth/auth.guard';
import { Home } from './home/home';

export const routes: Routes = [
  {
    path: '',
    component: Home,
  },
  {
    path: 'login',
    canActivate: [
      guestGuard,
    ],
    loadComponent: () => import('./login/login').then((m) => m.Login),
  },
  {
    path: 'admin/dashboard',
    canActivate: [
      authGuard,
    ],
    loadComponent: () =>
      import('./admin/admin-dashboard').then((m) => m.AdminDashboard),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
