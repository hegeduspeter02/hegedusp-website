import {
  EnvironmentInjector,
  Injectable,
  inject,
  runInInjectionContext,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  Auth,
  GoogleAuthProvider,
  getRedirectResult,
  signInWithRedirect,
  signOut,
  user,
} from '@angular/fire/auth';
import { environment } from '../../environments/environment';

export class UnauthorizedError extends Error {
  constructor() {
    super('unauthorized');
  }
}

export const isAllowedUid = (uid: string | null | undefined) =>
  uid === environment.allowedUid;

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly auth = inject(Auth);
  private readonly injector = inject(EnvironmentInjector);

  // undefined until Firebase restores the session, then User or null
  readonly user = toSignal(user(this.auth));

  signInWithGoogle(): Promise<void> {
    return runInInjectionContext(this.injector, () =>
      signInWithRedirect(this.auth, new GoogleAuthProvider()),
    );
  }

  async completeRedirectSignIn(): Promise<boolean> {
    const result = await runInInjectionContext(this.injector, () =>
      getRedirectResult(this.auth),
    );
    if (!result) {
      return false;
    }
    if (!isAllowedUid(result.user.uid)) {
      await this.signOut();
      throw new UnauthorizedError();
    }
    return true;
  }

  signOut(): Promise<void> {
    return runInInjectionContext(this.injector, () => signOut(this.auth));
  }
}
