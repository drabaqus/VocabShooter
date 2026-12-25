import { EMULATORS, FIREBASE_CONFIG } from '../config/firebase';
import { STORAGE_KEYS } from '../config/settings';
import type { StorageService } from '../services';
import type { AccountFailure, CloudBackend } from '../services/cloud/CloudBackend';
import { CloudSync, type SyncedProgress, type SyncStatus } from '../services/cloud/CloudSync';

export type SignInOutcome = 'signedIn' | 'otherPlayer' | AccountFailure;

/** Firebase is large, so it is only fetched by players who have an account or want one. */
export function loadFirebase(): Promise<CloudBackend> {
  const emulators = import.meta.env.DEV && import.meta.env['VITE_EMULATORS'] === '1' ? EMULATORS : undefined;
  return import('../services/cloud/firebaseBackend').then(({ createFirebaseBackend }) => createFirebaseBackend(FIREBASE_CONFIG, emulators));
}

/** Only downloads the code from our own site; nothing is set up and Google is not contacted. */
export function fetchFirebaseCode(): void {
  void import('../services/cloud/firebaseBackend').catch(() => undefined);
}

/** Everything the app does with the player's account. The game is complete without one. */
export class PlayerAccount {
  private readonly sync: CloudSync;
  private opened: Promise<CloudBackend> | null = null;
  private pendingId: string | null = null;
  private address: string | null = null;
  private listener: (() => void) | null = null;

  constructor(storage: StorageService, progress: SyncedProgress, onMerged: () => Promise<void>, private readonly loadBackend: () => Promise<CloudBackend>) {
    this.sync = new CloudSync(storage, STORAGE_KEYS.account, progress, async () => (await this.backend()).store, [STORAGE_KEYS.farm], onMerged, (status) => {
      // Deleted on another device; this one must not stay signed in.
      if (status === 'gone') void this.backend().then(({ account }) => account.signOut()).catch(() => undefined);
      this.listener?.();
    });
  }

  load(): Promise<void> {
    return this.sync.load();
  }

  isSignedIn(): boolean {
    return this.sync.isActive();
  }

  email(): string | null {
    return this.address;
  }

  status(): SyncStatus {
    return this.sync.status();
  }

  /** Tells the open page that something changed; only the last listener is kept. */
  onChange(listener: () => void): void {
    this.listener = listener;
  }

  /** Brings in what other devices saved. Runs beside the game. */
  async resume(): Promise<void> {
    if (!this.isSignedIn()) return;
    try {
      const account = await (await this.backend()).account.current();
      // The session ended, for example because the player removed it at Google.
      if (account === null || account.id !== this.sync.owner()) return await this.sync.stop();
      this.address = account.email;
      this.listener?.();
      await this.sync.sync();
    } catch {
      // No connection; the next save tries again.
    }
  }

  save(): void {
    if (this.isSignedIn()) void this.sync.save();
  }

  /** Loads what signing in needs, since browsers only open its window right after a tap. */
  async prepare(): Promise<boolean> {
    return this.backend().then(() => true, () => false);
  }

  async signIn(): Promise<SignInOutcome> {
    const account = await (await this.backend()).account.signIn();
    if (typeof account === 'string') return account;
    const owner = this.sync.owner();
    if (owner !== null && owner !== account.id) {
      this.pendingId = account.id;
      return 'otherPlayer';
    }
    await this.sync.begin(account.id);
    return 'signedIn';
  }

  /** The player agreed that the progress of the earlier player leaves this device. */
  async replacePlayer(): Promise<boolean> {
    const id = this.pendingId;
    if (id === null) return false;
    this.pendingId = null;
    await this.sync.begin(id, true);
    if (this.sync.owner() === id) return true;
    await this.cancelSignIn();
    return false;
  }

  async cancelSignIn(): Promise<void> {
    this.pendingId = null;
    await (await this.backend()).account.signOut();
  }

  async signOut(): Promise<void> {
    await this.sync.save();
    await this.sync.stop();
    this.address = null;
    // Without a connection the library may be missing; the next start then ends the session.
    await this.backend().then(({ account }) => account.signOut()).catch(() => undefined);
  }

  /** Deletes the account and its save. What is on this device stays. */
  async delete(): Promise<'deleted' | AccountFailure> {
    const id = this.sync.owner();
    if (id === null) return 'failed';
    const { account, store } = await this.backend();
    const outcome = await account.delete(async () => {
      // Work that is still running would save again after the deletion.
      await this.sync.stop();
      await store.remove(id);
      await this.sync.forget();
    });
    if (outcome === 'deleted') this.address = null;
    return outcome;
  }

  private backend(): Promise<CloudBackend> {
    this.opened ??= this.loadBackend().catch((error: unknown) => {
      this.opened = null;
      throw error;
    });
    return this.opened;
  }
}
