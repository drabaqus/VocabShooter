import type { BackupData } from '../BackupService';
import type { StorageService } from '../StorageService';
import type { CloudSave, CloudStore } from './CloudBackend';

/** 'gone' means that the save was deleted from another device. */
export type SyncStatus = 'idle' | 'saving' | 'saved' | 'failed' | 'gone';

/** What this device remembers about its last contact with the server. */
export interface SyncRecord {
  readonly id: string;
  readonly isActive: boolean;
  /** Version of the save that is already part of the progress on this device; 0 for none. */
  readonly version: number;
  /** Values as they were then; tells what each device earned and spent since. */
  readonly base: BackupData;
}

export interface SyncedProgress {
  create(): Promise<string>;
  read(content: string): BackupData | null;
  restore(data: BackupData, base: BackupData): Promise<void>;
  clear(): Promise<void>;
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

function readRecord(saved: unknown): SyncRecord | null {
  if (!isObject(saved) || typeof saved['id'] !== 'string') return null;
  const { id, isActive, version, base } = saved;
  return { id, isActive: isActive === true, version: Number.isInteger(version) ? Number(version) : 0, base: isObject(base) ? base : {} };
}

/**
 * Keeps the progress on this device and one save on the server the same. The game always plays from
 * the device; the server is only told afterwards, so a bad connection never disturbs a round.
 */
export class CloudSync {
  private record: SyncRecord | null = null;
  private lastSaved: string | null = null;
  private queue: Promise<void> = Promise.resolve();
  private current: SyncStatus = 'idle';

  constructor(
    private readonly storage: StorageService,
    private readonly key: string,
    private readonly progress: SyncedProgress,
    private readonly openStore: () => Promise<CloudStore>,
    /** Values whose last common state is kept. */
    private readonly baseKeys: readonly string[],
    /** Progress on this device was changed by a save from another one. */
    private readonly onMerged: () => Promise<void>,
    private readonly onStatus: (status: SyncStatus) => void,
  ) {}

  async load(): Promise<void> {
    this.record = readRecord(await this.storage.load<unknown>(this.key));
  }

  status(): SyncStatus {
    return this.current;
  }

  isActive(): boolean {
    return this.record?.isActive ?? false;
  }

  /** Whose progress this device holds, also after signing out. */
  owner(): string | null {
    return this.record?.id ?? null;
  }

  /** Starts for a player who just signed in. `replace` drops what is here, once the save has arrived. */
  begin(id: string, replace = false): Promise<void> {
    return this.enqueue(async () => {
      const base = !replace && this.record?.id === id ? this.record.base : {};
      const start: SyncRecord = { id, isActive: true, version: 0, base };
      if (replace) {
        const save = await (await this.openStore()).load(id);
        await this.progress.clear();
        await this.remember(start);
        await this.merge(start, save);
      } else {
        await this.remember(start);
        await this.pull(start);
      }
      await this.push();
    });
  }

  /** Fetches what other devices saved, then saves what is new here. */
  sync(): Promise<void> {
    return this.enqueue(async () => {
      if (this.record?.isActive !== true) return;
      await this.pull(this.record);
      await this.push();
    });
  }

  /** Saves what is new here; costs nothing when nothing changed. */
  save(): Promise<void> {
    return this.enqueue(async () => {
      // Until the first contact of this visit, another device may have saved more.
      if (this.record?.isActive === true && this.lastSaved === null) await this.pull(this.record);
      await this.push();
    });
  }

  /** Waits for running work. The progress stays on the device. */
  async stop(): Promise<void> {
    await this.queue;
    if (this.record !== null) await this.remember({ ...this.record, isActive: false });
    this.show('idle');
  }

  async forget(): Promise<void> {
    await this.stop();
    this.record = null;
    await this.storage.remove(this.key);
  }

  private enqueue(work: () => Promise<void>): Promise<void> {
    this.queue = this.queue.then(work).catch(() => this.show('failed'));
    return this.queue;
  }

  private async pull(record: SyncRecord): Promise<void> {
    this.show('saving');
    await this.merge(record, await (await this.openStore()).load(record.id));
  }

  /** From here to the end nothing waits for the network, so no answer of the player can come in between. */
  private async merge(record: SyncRecord, save: CloudSave | null): Promise<void> {
    if (save === null) {
      // Saving again would bring back what the player deleted elsewhere.
      if (record.version > 0) await this.leave(record);
      return;
    }
    this.lastSaved = save.progress;
    if (save.version === record.version) return;
    const data = this.progress.read(save.progress);
    // Made by a newer version of the game; never overwrite it.
    if (data === null) throw new Error('Unreadable save');
    await this.progress.restore(data, record.base);
    await this.remember({ ...record, version: save.version, base: this.baseOf(data) });
    await this.onMerged();
  }

  private async push(): Promise<void> {
    if (await this.pushOnce() === 'saved' || this.record === null) return;
    await this.pull(this.record);
    if (await this.pushOnce() === 'conflict') throw new Error('Save refused');
  }

  private async pushOnce(): Promise<'saved' | 'conflict'> {
    const { record } = this;
    if (record?.isActive !== true) return 'saved';
    const content = await this.progress.create();
    if (content !== this.lastSaved) {
      this.show('saving');
      const version = record.version + 1;
      if (await (await this.openStore()).save(record.id, { progress: content, version }) === 'conflict') return 'conflict';
      this.lastSaved = content;
      await this.remember({ ...record, version, base: this.baseOf(this.progress.read(content) ?? {}) });
    }
    this.show('saved');
    return 'saved';
  }

  private async leave(record: SyncRecord): Promise<void> {
    await this.remember({ ...record, isActive: false });
    this.show('gone');
  }

  private baseOf(data: BackupData): BackupData {
    return Object.fromEntries(this.baseKeys.filter((key) => key in data).map((key) => [key, data[key]]));
  }

  private async remember(record: SyncRecord): Promise<void> {
    this.record = record;
    await this.storage.save(this.key, record);
  }

  private show(status: SyncStatus): void {
    this.current = status;
    this.onStatus(status);
  }
}
