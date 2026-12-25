import { describe, expect, it, vi } from 'vitest';
import { filesToSave } from '../../offline/plugin';
import { WebAppService } from '../../src/services/AppService';

function page(serviceWorker?: object) {
  const target = new EventTarget();
  return Object.assign(target, { navigator: { serviceWorker }, matchMedia: () => ({ matches: false }) }) as unknown as Window;
}

describe('WebAppService', () => {
  it('is ready offline once the worker runs', async () => {
    const register = vi.fn(() => Promise.resolve());
    const app = new WebAppService(page({ register, ready: Promise.resolve() }));
    const listener = vi.fn();
    app.onChange(listener);
    expect(app.isOfflineReady()).toBe(false);
    await app.start('./sw.js');
    expect([app.isOfflineReady(), register.mock.calls.length, listener.mock.calls.length]).toEqual([true, 1, 1]);
  });

  it('plays online where workers are missing or refused', async () => {
    const none = new WebAppService(page());
    await none.start('./sw.js');
    const refused = new WebAppService(page({ register: () => Promise.reject(new Error('no')) }));
    await refused.start('./sw.js');
    expect([none.isOfflineReady(), refused.isOfflineReady()]).toEqual([false, false]);
  });

  it('offers installing once, when the browser allows it', async () => {
    const window = page();
    const app = new WebAppService(window);
    expect(app.canInstall()).toBe(false);
    const prompt = vi.fn(() => Promise.resolve());
    window.dispatchEvent(Object.assign(new Event('beforeinstallprompt'), { prompt }));
    expect(app.canInstall()).toBe(true);
    await app.install();
    await app.install();
    expect([app.canInstall(), prompt.mock.calls.length]).toEqual([false, 1]);
  });
});

it('saves what every player needs, and nothing twice', () => {
  const files = ['sw.js', 'index.html', 'assets/index-1.js', 'assets/font.woff', 'assets/font.woff2', 'assets/firebaseBackend-1.js', 'assets/index-1.js.map'];
  expect(filesToSave(files)).toEqual(['assets/font.woff2', 'assets/index-1.js', 'index.html']);
});
