/**
 * Key-value persistence. Async so a server-backed implementation can replace the
 * local one later without changing callers.
 */
export interface StorageService {
  load<T>(key: string): Promise<T | null>;
  save<T>(key: string, value: T): Promise<void>;
  remove(key: string): Promise<void>;
}
