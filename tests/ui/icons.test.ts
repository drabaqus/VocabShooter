import { existsSync, readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import { BOSSES } from '../../src/config/bosses';
import { DECORATIONS } from '../../src/config/farm';
import { ICONS } from '../../src/config/icons';
import { HELPERS } from '../../src/config/upgrades';

const UI = new URL('../../src/ui/', import.meta.url);

it('every icon has its picture and every picture is used', () => {
  const files = readdirSync(new URL('paper/icons/', UI)).map((file) => file.replace('.webp', ''));
  const names = new Set(Object.values(ICONS));
  expect([...names].filter((name) => !files.includes(name))).toEqual([]);
  // Made with the others, for buttons that come later.
  const planned = ['friends', 'settings'];
  expect(files.filter((file) => !names.has(file) && !planned.includes(file))).toEqual([]);
});

it('every boss has its picture', () => {
  for (const id of ['forget', ...Object.keys(BOSSES)]) expect(existsSync(new URL(`views/bosses/${id}.webp`, UI))).toBe(true);
});

it('every farm picture belongs to a thing of the farm', () => {
  const ids = [...DECORATIONS.map(({ id }) => id), ...Object.keys(HELPERS)];
  expect(readdirSync(new URL('paper/farm/', UI)).filter((file) => !ids.includes(file.replace('.webp', '')))).toEqual([]);
});
