import { inject } from '@angular/core';
import { Auth, authState } from '@angular/fire/auth';
import { type CanActivateFn, Router } from '@angular/router';
import { map, take } from 'rxjs';
import { isAllowedUid } from './auth.service';

const adminOnly = (
  isAdminRequired: boolean,
  redirectTo: string,
): CanActivateFn => {
  return () => {
    const router = inject(Router);
    return authState(inject(Auth)).pipe(
      take(1),
      map((user) =>
        isAllowedUid(user?.uid) === isAdminRequired
          ? true
          : router.createUrlTree([
              redirectTo,
            ]),
      ),
    );
  };
};

export const authGuard = adminOnly(true, '/login');
export const guestGuard = adminOnly(false, '/admin/dashboard');
