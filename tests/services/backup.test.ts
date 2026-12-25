import { describe, expect, it, vi } from 'vitest';
import { MemoryStorageService } from '../../src/services';
import { WebFileService } from '../../src/services/FileService';
import { createBackup } from '../../src/wiring/backup';

const word = (lastSeen: number) => ({ firstSeen: 1, lastSeen, dueAt: 9, stabilityDays: 1, lapses: 0, correct: 1, lastCorrect: true });

async function phone(values: Record<string, unknown>) {
  const storage = new MemoryStorageService();
  for (const [key, value] of Object.entries(values)) await storage.save(key, value);
  return { storage, backup: createBackup(storage, ['en', 'es']) };
}

describe('backup', () => {
  it('brings everything to a new phone', async () => {
    const values = { 'words:en': { cat: word(5) }, 'words:es': { sol: word(6) }, lastLevel: 'B1', bestRoundScore: 90, bestLetters: 40, goal: 'work', sound: false };
    const old = await phone(values);
    const fresh = await phone({});
    const data = fresh.backup.read(await old.backup.create());
    expect(data && fresh.backup.countWords(data)).toBe(2);
    await fresh.backup.restore(data ?? {});
    for (const [key, value] of Object.entries(values)) expect(await fresh.storage.load(key)).toEqual(value);
  });

  it('merges with a phone that was played on', async () => {
    const old = await phone({ 'words:en': { cat: word(5) }, lastLevel: 'B1', bestRoundScore: 90, theme: 'night' });
    const used = await phone({ 'words:en': { dog: word(7) }, lastLevel: 'A1', bestRoundScore: 120, theme: 'day' });
    await used.backup.restore(used.backup.read(await old.backup.create()) ?? {});
    expect(Object.keys((await used.storage.load<object>('words:en')) ?? {}).sort()).toEqual(['cat', 'dog']);
    expect([await used.storage.load('lastLevel'), await used.storage.load('bestRoundScore'), await used.storage.load('theme')]).toEqual(['B1', 120, 'day']);
  });

  it('counts a guide as seen when either phone has shown it', async () => {
    const old = await phone({ guides: ['normal', 'boss'] });
    const used = await phone({ guides: ['pairs', 'gone'] });
    await used.backup.restore(used.backup.read(await old.backup.create()) ?? {});
    expect(await used.storage.load('guides')).toEqual(['normal', 'boss', 'pairs']);
  });

  it('refuses other files', async () => {
    const { backup } = await phone({});
    for (const content of ['', 'hello', '[]', 'null', '{"app":"other","version":1,"data":{}}', '{"app":"vocab-shooter","version":2,"data":{}}', '{"app":"vocab-shooter","version":1}']) {
      expect(backup.read(content)).toBeNull();
    }
  });

  it('drops damaged and unknown values', async () => {
    const { backup, storage } = await phone({ 'words:en': { cat: word(5) }, lastLevel: 'A2', bestRoundScore: 10 });
    await backup.restore({ 'words:en': { dog: 'x', sun: { lastSeen: null } }, 'words:es': 7, lastLevel: 'Z9', 'lastLevel:es': 'Z9', bestRoundScore: 'many', farm: 3, daily: [], extra: 1 });
    expect(await storage.load('words:en')).toEqual({ cat: word(5) });
    expect([await storage.load('lastLevel'), await storage.load('lastLevel:es'), await storage.load('bestRoundScore'), await storage.load('extra')]).toEqual(['A2', null, 10, null]);
  });
});

describe('WebFileService', () => {
  const canShare = () => true;
  const failing = (name: string) => () => Promise.reject(Object.assign(new Error('no'), { name }));

  it('shares the file where the phone can', async () => {
    const share = vi.fn<(data?: ShareData) => Promise<void>>(() => Promise.resolve());
    const download = vi.fn();
    expect(await new WebFileService({ share, canShare }, download).save('a.txt', 'hi')).toBe('shared');
    expect(share.mock.calls[0]?.[0]?.files?.[0]?.name).toBe('a.txt');
    expect(download).not.toHaveBeenCalled();
  });

  it('downloads it otherwise, unless the player closed the sheet', async () => {
    const download = vi.fn();
    expect(await new WebFileService({}, download).save('a.txt', 'hi')).toBe('saved');
    expect(await new WebFileService({ share: failing('NotAllowedError'), canShare }, download).save('a.txt', 'hi')).toBe('saved');
    expect(await new WebFileService({ share: failing('AbortError'), canShare }, download).save('a.txt', 'hi')).toBe('cancelled');
    expect(download).toHaveBeenCalledTimes(2);
    expect(await new WebFileService({}, () => { throw new Error('no'); }).save('a.txt', 'hi')).toBe('failed');
  });
});
