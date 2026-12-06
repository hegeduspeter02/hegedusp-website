import { inject } from '@angular/core';
import { Auth, authState } from '@angular/fire/auth';
import { type CanActivateFn, Router } from '@angular/router';
import { map, take } from 'rxjs';
import { isAllowedUid } from './auth.service';

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  return authState(inject(Auth)).pipe(
    take(1),
    map((user) =>
      isAllowedUid(user?.uid)
        ? true
        : router.createUrlTree([
            '/login',
          ]),
    ),
  );
};

export const guestGuard: CanActivateFn = () => {
  const router = inject(Router);
  return authState(inject(Auth)).pipe(
    take(1),
    map((user) =>
      isAllowedUid(user?.uid)
        ? router.createUrlTree([
            '/admin/dashboard',
          ])
        : true,
    ),
  );
};
