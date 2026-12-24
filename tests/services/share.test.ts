import { describe, expect, it, vi } from 'vitest';
import { WebShareService } from '../../src/services/ShareService';

const URL = 'https://example.com/';
const failing = (name: string) => () => Promise.reject(Object.assign(new Error('no'), { name }));

describe('WebShareService', () => {
  it('opens the share sheet of the phone', async () => {
    const share = vi.fn(() => Promise.resolve());
    expect(await new WebShareService({ share }, URL).share('hi')).toBe('shared');
    expect(share).toHaveBeenCalledWith({ text: 'hi', url: URL });
  });

  it('copies the message where there is no share sheet or it fails', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    const clipboard = { writeText } as unknown as Clipboard;
    expect(await new WebShareService({ clipboard }, URL).share('hi')).toBe('copied');
    expect(await new WebShareService({ share: failing('NotAllowedError'), clipboard }, URL).share('hi')).toBe('copied');
    expect(writeText).toHaveBeenCalledWith(`hi\n${URL}`);
  });

  it('respects a player who closes the sheet, and never throws', async () => {
    expect(await new WebShareService({ share: failing('AbortError') }, URL).share('hi')).toBe('cancelled');
    expect(await new WebShareService({}, URL).share('hi')).toBe('failed');
  });
});
