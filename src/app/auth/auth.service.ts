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
  signInWithPopup,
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

  async signInWithGoogle(): Promise<void> {
    const result = await runInInjectionContext(this.injector, () =>
      signInWithPopup(this.auth, new GoogleAuthProvider()),
    );
    if (!isAllowedUid(result.user.uid)) {
      await this.signOut();
      throw new UnauthorizedError();
    }
  }

  signOut(): Promise<void> {
    return runInInjectionContext(this.injector, () => signOut(this.auth));
  }
}
