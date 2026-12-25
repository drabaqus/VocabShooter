import { FirebaseError, initializeApp, type FirebaseOptions } from 'firebase/app';
import {
  browserLocalPersistence, browserPopupRedirectResolver, connectAuthEmulator, deleteUser, GoogleAuthProvider,
  indexedDBLocalPersistence, initializeAuth, reauthenticateWithPopup, signInWithPopup, signOut, type User,
} from 'firebase/auth';
import { connectFirestoreEmulator, deleteDoc, doc, getDoc, getFirestore, serverTimestamp, setDoc } from 'firebase/firestore/lite';
import type { Account, AccountFailure, CloudBackend } from './CloudBackend';

/** This file pulls in the whole Firebase library; load it with import() only when it is needed. */

const PLAYERS = 'players';

const FAILURES: Readonly<Record<string, AccountFailure>> = {
  'auth/popup-closed-by-user': 'cancelled',
  'auth/cancelled-popup-request': 'cancelled',
  'auth/user-cancelled': 'cancelled',
  'auth/user-mismatch': 'cancelled',
  'auth/popup-blocked': 'blocked',
  'auth/network-request-failed': 'offline',
};
const codeOf = (error: unknown): string => (error instanceof FirebaseError ? error.code : '');
const failureOf = (error: unknown): AccountFailure => FAILURES[codeOf(error)] ?? 'failed';
const toAccount = ({ uid, email }: User): Account => ({ id: uid, email });

export interface Emulators {
  readonly host: string;
  readonly authPort: number;
  readonly storePort: number;
}

export function createFirebaseBackend(config: FirebaseOptions, emulators?: Emulators): CloudBackend {
  const app = initializeApp(config);
  // The popup code is only named where it is used, so a normal start does not load Google's scripts.
  const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
  const db = getFirestore(app);
  if (emulators !== undefined) {
    connectAuthEmulator(auth, `http://${emulators.host}:${emulators.authPort}`, { disableWarnings: true });
    connectFirestoreEmulator(db, emulators.host, emulators.storePort);
  }
  // Without extra scopes Google only tells us who the player is.
  const google = new GoogleAuthProvider();
  google.setCustomParameters({ prompt: 'select_account' });
  const saveOf = (id: string) => doc(db, PLAYERS, id);

  return {
    account: {
      current: async () => {
        await auth.authStateReady();
        return auth.currentUser && toAccount(auth.currentUser);
      },
      signIn: async () => {
        try {
          return toAccount((await signInWithPopup(auth, google, browserPopupRedirectResolver)).user);
        } catch (error) {
          return failureOf(error);
        }
      },
      signOut: () => signOut(auth),
      delete: async (removeData) => {
        const user = auth.currentUser;
        if (user === null) return 'failed';
        try {
          // Firebase only deletes right after signing in; asking first keeps data and account together.
          await reauthenticateWithPopup(user, google, browserPopupRedirectResolver);
          await removeData();
          await deleteUser(user);
          return 'deleted';
        } catch (error) {
          return failureOf(error);
        }
      },
    },
    store: {
      load: async (id) => {
        const data = (await getDoc(saveOf(id))).data();
        if (data === undefined) return null;
        return { progress: String(data['progress']), version: Number(data['version']) };
      },
      save: async (id, { progress, version }) => {
        try {
          await setDoc(saveOf(id), { progress, version, savedAt: serverTimestamp() });
          return 'saved';
        } catch (error) {
          // The rules refuse every version but the next one.
          if (codeOf(error) === 'permission-denied') return 'conflict';
          throw error;
        }
      },
      remove: (id) => deleteDoc(saveOf(id)),
    },
  };
}
