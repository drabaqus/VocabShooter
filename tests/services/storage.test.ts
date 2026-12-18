import { describe, expect, it } from 'vitest';
import { LocalStorageService } from '../../src/services/LocalStorageService';
import { MemoryStorageService } from '../../src/services/MemoryStorageService';

class FakeStorage {
  data = new Map<string, string>();
  getItem(k: string) { return this.data.get(k) ?? null; }
  setItem(k: string, v: string) { this.data.set(k, v); }
  removeItem(k: string) { this.data.delete(k); }
}

describe('storage services', () => {
  it('memory storage round-trips', async () => {
    const s = new MemoryStorageService();
    await s.save('best', 42);
    expect(await s.load<number>('best')).toBe(42);
    await s.remove('best');
    expect(await s.load('best')).toBeNull();
  });

  it('local storage namespaces keys and survives corrupt data', async () => {
    const fake = new FakeStorage();
    const s = new LocalStorageService('ns', fake as unknown as Storage);
    await s.save('best', 7);
    expect(fake.data.get('ns:best')).toBe('7');
    fake.data.set('ns:bad', '{not json');
    expect(await s.load('bad')).toBeNull();
  });

  it('local storage without a backing store is a safe no-op', async () => {
    const s = new LocalStorageService('ns', null);
    await s.save('x', 1);
    expect(await s.load('x')).toBeNull();
  });
});
