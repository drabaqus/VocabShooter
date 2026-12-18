import type { StorageService } from './StorageService';

/** In-memory storage for tests and environments without localStorage. */
export class MemoryStorageService implements StorageService {
  private readonly data = new Map<string, string>();

  async load<T>(key: string): Promise<T | null> {
    const raw = this.data.get(key);
    return raw === undefined ? null : (JSON.parse(raw) as T);
  }

  async save<T>(key: string, value: T): Promise<void> {
    this.data.set(key, JSON.stringify(value));
  }

  async remove(key: string): Promise<void> {
    this.data.delete(key);
  }
}
