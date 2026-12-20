import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { translocoTesting } from '../../testing/transloco';
import { AuthService, UnauthorizedError } from '../auth/auth.service';
import { Login } from './login';

interface LoginInternals {
  signIn(): Promise<void>;
  loading(): boolean;
  error(): string | null;
}

describe('Login', () => {
  const signInWithGoogle = vi.fn();
  const completeRedirectSignIn = vi.fn();
  const navigate = vi.fn();

  const createLogin = async () => {
    const fixture = TestBed.createComponent(Login);
    await fixture.whenStable();
    return fixture.componentInstance as unknown as LoginInternals;
  };

  beforeEach(async () => {
    signInWithGoogle.mockReset();
    completeRedirectSignIn.mockReset();
    completeRedirectSignIn.mockResolvedValue(false);
    navigate.mockReset();
    await TestBed.configureTestingModule({
      imports: [
        Login,
        translocoTesting(),
      ],
      providers: [
        {
          provide: AuthService,
          useValue: {
            signInWithGoogle,
            completeRedirectSignIn,
            user: signal(null),
          },
        },
        provideRouter([]),
      ],
    }).compileComponents();
    vi.spyOn(TestBed.inject(Router), 'navigate').mockImplementation(navigate);
  });

  it('starts the Google redirect on sign-in', async () => {
    signInWithGoogle.mockResolvedValue(undefined);
    const login = await createLogin();
    await login.signIn();
    expect(signInWithGoogle).toHaveBeenCalled();
    expect(login.error()).toBeNull();
  });

  it('shows an error when the redirect cannot start', async () => {
    signInWithGoogle.mockRejectedValue(new Error('fail'));
    const login = await createLogin();
    await login.signIn();
    expect(login.error()).toBe('login.error');
    expect(login.loading()).toBe(false);
  });

  it('navigates to admin/dashboard after returning from a successful sign-in', async () => {
    completeRedirectSignIn.mockResolvedValue(true);
    const login = await createLogin();
    expect(navigate).toHaveBeenCalledWith([
      'admin/dashboard',
    ]);
    expect(login.loading()).toBe(false);
  });

  it('does nothing when there is no redirect result', async () => {
    const login = await createLogin();
    expect(navigate).not.toHaveBeenCalled();
    expect(login.error()).toBeNull();
    expect(login.loading()).toBe(false);
  });

  it('shows an error for a foreign account', async () => {
    completeRedirectSignIn.mockRejectedValue(new UnauthorizedError());
    const login = await createLogin();
    expect(navigate).not.toHaveBeenCalled();
    expect(login.error()).toBe('login.unauthorized');
    expect(login.loading()).toBe(false);
  });
});
