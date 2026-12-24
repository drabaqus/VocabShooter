import { expect, it } from 'vitest';
import { pickVoice } from '../../src/services/pickVoice';

const EN = ['en-US', 'en-GB'];
const pick = (...tags: string[]) => pickVoice(tags.map((lang) => ({ lang })), 'en', EN)?.lang ?? null;

it('prefers the first accent, however the device writes it', () => {
  expect(pick('fi-FI', 'en-GB', 'en-US')).toBe('en-US');
  expect(pick('fi_FI', 'en_GB', 'en_US')).toBe('en_US');
  expect(pick('fi-FI', 'en-GB')).toBe('en-GB');
});

it('takes any accent of the language, but never another language', () => {
  expect(pick('fi-FI', 'en_AU')).toBe('en_AU');
  expect(pick('fi-FI', 'fa-IR')).toBeNull();
  expect(pick()).toBeNull();
});

it('takes the voice the owner of the device chose', () => {
  const voices = [{ lang: 'en-US', id: 1 }, { lang: 'en-US', id: 2, default: true }];
  expect(pickVoice(voices, 'en', EN)?.id).toBe(2);
});
