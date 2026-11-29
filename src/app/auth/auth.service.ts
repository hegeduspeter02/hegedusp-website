import { Injectable, inject } from '@angular/core';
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

  // undefined until Firebase restores the session, then User or null
  readonly user = toSignal(user(this.auth));

  async signInWithGoogle(): Promise<void> {
    const result = await signInWithPopup(this.auth, new GoogleAuthProvider());
    if (!isAllowedUid(result.user.uid)) {
      await signOut(this.auth);
      throw new UnauthorizedError();
    }
  }

  signOut(): Promise<void> {
    return signOut(this.auth);
  }
}
