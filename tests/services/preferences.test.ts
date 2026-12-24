import { describe, expect, it } from 'vitest';
import { MemoryStorageService } from '../../src/services/MemoryStorageService';
import { oneOf, PreferencesService } from '../../src/services/PreferencesService';

const DEFINITIONS = { speed: oneOf('s', ['slow', 'fast'], 'slow'), goal: oneOf<string | null>('g', ['work'], null) };

describe('PreferencesService', () => {
  it('starts with defaults and remembers choices', async () => {
    const storage = new MemoryStorageService();
    const first = new PreferencesService(storage, DEFINITIONS);
    await first.load();
    expect([first.get('speed'), first.get('goal')]).toEqual(['slow', null]);
    first.set('speed', 'fast');
    first.set('goal', 'work');
    const second = new PreferencesService(storage, DEFINITIONS);
    await second.load();
    expect([second.get('speed'), second.get('goal')]).toEqual(['fast', 'work']);
  });

  it('ignores damaged values', async () => {
    const storage = new MemoryStorageService();
    await storage.save('s', 42);
    const prefs = new PreferencesService(storage, DEFINITIONS);
    await prefs.load();
    expect(prefs.get('speed')).toBe('slow');
  });
});
