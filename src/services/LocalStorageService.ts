import type { StorageService } from './StorageService';

/**
 * Browser localStorage with a namespace. Storage can be full, disabled (private mode)
 * or hold corrupt data; all of that degrades to "nothing saved" rather than an error.
 */
export class LocalStorageService implements StorageService {
  constructor(
    private readonly namespace: string,
    private readonly store: Storage | null = globalThis.localStorage ?? null,
  ) {}

  private key(key: string): string {
    return `${this.namespace}:${key}`;
  }

  async load<T>(key: string): Promise<T | null> {
    try {
      const raw = this.store?.getItem(this.key(key)) ?? null;
      return raw === null ? null : (JSON.parse(raw) as T);
    } catch {
      return null;
    }
  }

  async save<T>(key: string, value: T): Promise<void> {
    try {
      this.store?.setItem(this.key(key), JSON.stringify(value));
    } catch {
      // Quota or privacy mode: progress is a nice-to-have, never block play.
    }
  }

  async remove(key: string): Promise<void> {
    try {
      this.store?.removeItem(this.key(key));
    } catch {
      // See save().
    }
  }
}
