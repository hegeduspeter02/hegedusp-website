import { TestBed } from '@angular/core/testing';
import * as angularFireAuth from '@angular/fire/auth';
import { Auth, type User } from '@angular/fire/auth';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { firstValueFrom, type Observable, of } from 'rxjs';
import { environment } from '../../environments/environment';
import { authGuard, guestGuard } from './auth.guard';

vi.mock('@angular/fire/auth', () => ({
  Auth: class {},
  authState: vi.fn(),
}));

describe('auth guards', () => {
  const createUrlTree = vi.fn((commands: string[]) => ({
    commands,
  }));
  const route = {} as ActivatedRouteSnapshot;
  const state = {} as RouterStateSnapshot;

  const runGuard = (
    guard: typeof authGuard | typeof guestGuard,
    user: Partial<User> | null,
  ) => {
    vi.mocked(angularFireAuth.authState).mockReturnValue(
      of(user as User | null),
    );
    return firstValueFrom(
      TestBed.runInInjectionContext(() => guard(route, state)) as Observable<
        boolean | UrlTree
      >,
    );
  };

  beforeEach(() => {
    createUrlTree.mockClear();
    TestBed.configureTestingModule({
      providers: [
        {
          provide: Auth,
          useValue: {},
        },
        {
          provide: Router,
          useValue: {
            createUrlTree,
          },
        },
      ],
    });
  });

  describe('authGuard', () => {
    it('allows an authorized user', async () => {
      const result = await runGuard(authGuard, {
        uid: environment.allowedUid,
      });
      expect(result).toBe(true);
    });

    it('redirects unauthenticated or unauthorized users to /login', async () => {
      await expect(runGuard(authGuard, null)).resolves.toEqual({
        commands: [
          '/login',
        ],
      });
      await expect(
        runGuard(authGuard, {
          uid: 'someone-else',
        }),
      ).resolves.toEqual({
        commands: [
          '/login',
        ],
      });
    });
  });

  describe('guestGuard', () => {
    it('redirects an authorized user to /admin/dashboard', async () => {
      const result = await runGuard(guestGuard, {
        uid: environment.allowedUid,
      });
      expect(result).toEqual({
        commands: [
          '/admin/dashboard',
        ],
      });
    });

    it('allows unauthenticated or unauthorized users on /login', async () => {
      await expect(runGuard(guestGuard, null)).resolves.toBe(true);
      await expect(
        runGuard(guestGuard, {
          uid: 'someone-else',
        }),
      ).resolves.toBe(true);
    });
  });
});
