import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { AuthService, UnauthorizedError } from '../auth/auth.service';
import { Login } from './login';

interface LoginInternals {
  signIn(): Promise<void>;
  loading(): boolean;
  error(): string | null;
}

describe('Login', () => {
  const signInWithGoogle = vi.fn();
  const navigate = vi.fn();

  const createLogin = () =>
    TestBed.createComponent(Login)
      .componentInstance as unknown as LoginInternals;

  beforeEach(async () => {
    signInWithGoogle.mockReset();
    navigate.mockReset();
    await TestBed.configureTestingModule({
      imports: [
        Login,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {},
          },
          translocoConfig: {
            availableLangs: [
              'en',
            ],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        {
          provide: AuthService,
          useValue: {
            signInWithGoogle,
          },
        },
        {
          provide: Router,
          useValue: {
            navigate,
          },
        },
      ],
    }).compileComponents();
  });

  it('navigates to admin/dashboard after a successful sign-in', async () => {
    signInWithGoogle.mockResolvedValue(undefined);
    const login = createLogin();
    await login.signIn();
    expect(navigate).toHaveBeenCalledWith([
      'admin/dashboard',
    ]);
    expect(login.loading()).toBe(false);
  });

  it('stays on the page for a foreign account', async () => {
    signInWithGoogle.mockRejectedValue(new UnauthorizedError());
    const login = createLogin();
    await login.signIn();
    expect(navigate).not.toHaveBeenCalled();
    expect(login.error()).toBe('login.unauthorized');
    expect(login.loading()).toBe(false);
  });
});
