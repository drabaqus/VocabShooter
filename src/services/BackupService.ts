import type { StorageService } from './StorageService';

/** One saved value: how what is on this device and what is in a backup become one. */
export interface BackupField {
  readonly key: string;
  /**
   * All may be missing or damaged. `base` is the last value both had in common.
   * Returns undefined when there is nothing worth saving.
   */
  merge(local: unknown, incoming: unknown, base?: unknown): unknown;
}

export type BackupData = Readonly<Record<string, unknown>>;

const VERSION = 1;
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Turns the player's progress into a text and back. Holds nothing that tells who the player is. */
export class BackupService {
  constructor(private readonly storage: StorageService, private readonly appId: string, private readonly fields: readonly BackupField[]) {}

  async create(): Promise<string> {
    const entries = await Promise.all(this.fields.map(async ({ key }) => [key, await this.storage.load<unknown>(key)] as const));
    return JSON.stringify({ app: this.appId, version: VERSION, data: Object.fromEntries(entries.filter(([, value]) => value !== null)) });
  }

  /** Null for anything that is not a backup of this game. */
  read(content: string): BackupData | null {
    try {
      const raw: unknown = JSON.parse(content);
      const isOurs = isObject(raw) && raw['app'] === this.appId && raw['version'] === VERSION;
      return isOurs && isObject(raw['data']) ? raw['data'] : null;
    } catch {
      return null;
    }
  }

  /** Joins a backup with what is saved here. The app must start again afterwards. */
  async restore(data: BackupData, base: BackupData = {}): Promise<void> {
    for (const { key, merge } of this.fields) {
      if (!Object.hasOwn(data, key)) continue;
      const merged = merge(await this.storage.load<unknown>(key), data[key], base[key]);
      if (merged !== undefined) await this.storage.save(key, merged);
    }
  }

  /** Takes the player's progress and choices off this device. */
  async clear(): Promise<void> {
    await Promise.all(this.fields.map(({ key }) => this.storage.remove(key)));
  }
}
