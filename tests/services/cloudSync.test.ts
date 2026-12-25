import { describe, expect, it, vi } from 'vitest';
import { NEW_FARM, type FarmState } from '../../src/core/farm';
import { MemoryStorageService } from '../../src/services';
import type { Account, AccountFailure, CloudBackend, CloudSave } from '../../src/services/cloud/CloudBackend';
import { PlayerAccount } from '../../src/wiring/account';
import { createBackup } from '../../src/wiring/backup';

const word = (lastSeen: number) => ({ firstSeen: 1, lastSeen, dueAt: 9, stabilityDays: 1, lapses: 0, correct: 1, lastCorrect: true });

/** Behaves like firestore.rules: only the next version is accepted. */
class FakeServer {
  readonly saves = new Map<string, CloudSave>();
  readonly users = new Set<string>();
  isOnline = true;
  writes = 0;

  backend(who: { next: Account | AccountFailure }): CloudBackend {
    let user: Account | null = null;
    const reach = (): void => {
      if (!this.isOnline) throw new Error('offline');
    };
    return {
      account: {
        current: () => Promise.resolve(user),
        signIn: async () => {
          if (typeof who.next === 'string') return who.next;
          user = who.next;
          this.users.add(user.id);
          return user;
        },
        signOut: async () => { user = null; },
        delete: async (removeData) => {
          if (typeof who.next === 'string') return who.next;
          await removeData();
          this.users.delete(who.next.id);
          user = null;
          return 'deleted';
        },
      },
      store: {
        load: async (id) => { reach(); return this.saves.get(id) ?? null; },
        save: async (id, save) => {
          reach();
          if (save.version !== (this.saves.get(id)?.version ?? 0) + 1) return 'conflict';
          this.saves.set(id, save);
          this.writes += 1;
          return 'saved';
        },
        remove: async (id) => { reach(); this.saves.delete(id); },
      },
    };
  }
}

async function phone(server: FakeServer, id = 'ali') {
  const storage = new MemoryStorageService();
  const who: { next: Account | AccountFailure } = { next: { id, email: `${id}@example.com` } };
  const onMerged = vi.fn(() => Promise.resolve());
  const account = new PlayerAccount(storage, createBackup(storage, ['en']), onMerged, () => Promise.resolve(server.backend(who)));
  await account.load();
  const words = async () => Object.keys((await storage.load<object>('words:en')) ?? {}).sort();
  const learn = async (...ids: string[]) => {
    const known = (await storage.load<object>('words:en')) ?? {};
    await storage.save('words:en', { ...known, ...Object.fromEntries(ids.map((key) => [key, word(5)])) });
  };
  const coins = async () => (await storage.load<FarmState>('farm'))?.coins;
  const setFarm = (part: Partial<FarmState>) => storage.save('farm', { ...NEW_FARM, ...part });
  /** Saving runs beside the game; resume() waits for it. */
  const sync = () => account.resume();
  return { storage, who, account, onMerged, words, learn, coins, setFarm, sync };
}

describe('PlayerAccount', () => {
  it('brings progress to a second phone and joins what is there', async () => {
    const server = new FakeServer();
    const a = await phone(server);
    const b = await phone(server);
    await a.learn('cat');
    await b.learn('dog');
    expect(await a.account.signIn()).toBe('signedIn');
    expect(await b.account.signIn()).toBe('signedIn');
    expect(await b.words()).toEqual(['cat', 'dog']);
    expect(b.onMerged).toHaveBeenCalledOnce();
    await a.sync();
    expect(await a.words()).toEqual(['cat', 'dog']);
    expect([a.account.status(), b.account.status()]).toEqual(['saved', 'saved']);
  });

  it('loses nothing when both phones save without knowing of each other', async () => {
    const server = new FakeServer();
    const [a, b] = [await phone(server), await phone(server)];
    await a.account.signIn();
    await b.account.signIn();
    await a.learn('cat');
    a.account.save();
    await b.learn('dog');
    b.account.save();
    await a.sync();
    await b.sync();
    await a.sync();
    expect(await a.words()).toEqual(['cat', 'dog']);
    expect(await b.words()).toEqual(['cat', 'dog']);
  });

  it('does not give spent coins back, and adds what each phone earned', async () => {
    const server = new FakeServer();
    const [a, b] = [await phone(server), await phone(server)];
    await a.setFarm({ coins: 100 });
    await a.account.signIn();
    await b.account.signIn();
    expect(await b.coins()).toBe(100);
    await a.setFarm({ coins: 40, owned: ['well'] });
    await a.sync();
    await b.sync();
    expect(await b.coins()).toBe(40);
    await a.setFarm({ coins: 50, owned: ['well'] });
    await b.setFarm({ coins: 45, owned: ['well'] });
    await a.sync();
    await b.sync();
    await a.sync();
    expect([await a.coins(), await b.coins()]).toEqual([55, 55]);
  });

  it('writes only when something changed', async () => {
    const server = new FakeServer();
    const a = await phone(server);
    await a.learn('cat');
    await a.account.signIn();
    a.account.save();
    await a.sync();
    expect(server.writes).toBe(1);
  });

  it('plays on without a connection and saves later', async () => {
    const server = new FakeServer();
    const a = await phone(server);
    await a.account.signIn();
    server.isOnline = false;
    await a.learn('cat');
    await a.sync();
    expect(a.account.status()).toBe('failed');
    expect(await a.words()).toEqual(['cat']);
    server.isOnline = true;
    await a.sync();
    expect(server.saves.get('ali')?.progress).toContain('cat');
  });

  it('never overwrites a save of a newer version of the game', async () => {
    const server = new FakeServer();
    const save = { progress: '{"app":"vocab-shooter","version":99,"data":{}}', version: 4 };
    server.saves.set('ali', save);
    const a = await phone(server);
    await a.learn('cat');
    await a.account.signIn();
    await a.sync();
    expect(a.account.status()).toBe('failed');
    expect(server.saves.get('ali')).toBe(save);
  });

  it('keeps two players on one phone apart', async () => {
    const server = new FakeServer();
    const a = await phone(server);
    await a.learn('cat');
    await a.account.signIn();
    await a.account.signOut();
    a.who.next = { id: 'sara', email: null };
    expect(await a.account.signIn()).toBe('otherPlayer');
    expect(await a.words()).toEqual(['cat']);
    expect(server.saves.has('sara')).toBe(false);
    server.isOnline = false;
    expect(await a.account.replacePlayer()).toBe(false);
    expect(await a.words()).toEqual(['cat']);
    server.isOnline = true;
    await a.account.signIn();
    expect(await a.account.replacePlayer()).toBe(true);
    expect(await a.words()).toEqual([]);
    expect(server.saves.get('sara')?.progress).not.toContain('cat');
    expect(server.saves.get('ali')?.progress).toContain('cat');
  });

  it('keeps progress on the phone after signing out, and stops saving', async () => {
    const server = new FakeServer();
    const a = await phone(server);
    await a.learn('cat');
    await a.account.signIn();
    await a.account.signOut();
    await a.learn('dog');
    a.account.save();
    await a.sync();
    expect(a.account.isSignedIn()).toBe(false);
    expect(await a.words()).toEqual(['cat', 'dog']);
    expect(server.saves.get('ali')?.progress).not.toContain('dog');
    expect(await a.account.signIn()).toBe('signedIn');
    expect(server.saves.get('ali')?.progress).toContain('dog');
  });

  it('deletes the save, and no other phone brings it back', async () => {
    const server = new FakeServer();
    const [a, b] = [await phone(server), await phone(server)];
    await a.learn('cat');
    await a.account.signIn();
    await b.account.signIn();
    a.who.next = 'cancelled';
    expect(await a.account.delete()).toBe('cancelled');
    expect([a.account.isSignedIn(), server.saves.size]).toEqual([true, 1]);
    a.who.next = { id: 'ali', email: null };
    expect(await a.account.delete()).toBe('deleted');
    expect([server.saves.size, server.users.size, a.account.isSignedIn()]).toEqual([0, 0, false]);
    await b.learn('dog');
    b.account.save();
    await b.sync();
    expect([server.saves.size, b.account.isSignedIn()]).toEqual([0, false]);
    expect(await a.words()).toEqual(['cat']);
    expect(await b.words()).toEqual(['cat', 'dog']);
  });

  it('reports a closed window without changing anything', async () => {
    const a = await phone(new FakeServer());
    a.who.next = 'cancelled';
    expect(await a.account.signIn()).toBe('cancelled');
    expect(a.account.isSignedIn()).toBe(false);
  });
});
