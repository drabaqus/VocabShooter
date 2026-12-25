import { expect, it } from 'vitest';
import { FIRING_CHOICES } from '../../src/config/game';
import { GUIDES } from '../../src/config/guides';
import locale from '../../content/locales/fa.json';
import { guidesOf } from '../../src/wiring/guides';

it('explains how to fire before every round, also before the level test', () => {
  expect(guidesOf({ type: 'placement' }, 'buttons')).toEqual(['buttons']);
  expect(guidesOf({ type: 'normal' }, 'tap')).toEqual(['tap', 'normal']);
});

it('every way to fire has a guide, and every line of a guide has its text', () => {
  for (const id of FIRING_CHOICES) expect(GUIDES[id]).toBeDefined();
  const texts: Record<string, string> = locale.strings;
  for (const [id, { titleKey, icons }] of Object.entries(GUIDES)) {
    expect(texts[titleKey]).toBeTruthy();
    icons.forEach((_, i) => expect(texts[`guide.${id}.${i + 1}`]).toBeTruthy());
  }
});
