export interface Account {
  readonly id: string;
  readonly email: string | null;
}

export type AccountFailure = 'cancelled' | 'blocked' | 'offline' | 'failed';

export interface AccountService {
  /** The player of an earlier visit, if still signed in. */
  current(): Promise<Account | null>;
  /** Opens a window, so it must be called from a tap. Never rejects. */
  signIn(): Promise<Account | AccountFailure>;
  signOut(): Promise<void>;
  /** Asks the player to sign in once more, then runs `removeData` and deletes the account. Never rejects. */
  delete(removeData: () => Promise<void>): Promise<'deleted' | AccountFailure>;
}

export interface CloudSave {
  readonly progress: string;
  /** Goes up by one with every save, so a device notices that another one saved in between. */
  readonly version: number;
}

/** One save per player. Rejects when the server cannot be reached. */
export interface CloudStore {
  load(accountId: string): Promise<CloudSave | null>;
  /** 'conflict' when `version` is not the next one. */
  save(accountId: string, save: CloudSave): Promise<'saved' | 'conflict'>;
  remove(accountId: string): Promise<void>;
}

export interface CloudBackend {
  readonly account: AccountService;
  readonly store: CloudStore;
}
