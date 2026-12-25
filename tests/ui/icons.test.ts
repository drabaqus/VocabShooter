import { existsSync, readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import { BOSSES } from '../../src/config/bosses';
import { BADGES, DECORATIONS } from '../../src/config/farm';
import { GOALS } from '../../src/config/goals';
import { ICONS } from '../../src/config/icons';
import { HELPERS } from '../../src/config/upgrades';
import { powerUps } from '../../src/core/powerups';

const UI = new URL('../../src/ui/', import.meta.url);

it('every icon has its picture and every picture is used', () => {
  const files = readdirSync(new URL('paper/icons/', UI)).map((file) => file.replace('.webp', ''));
  const names = new Set(Object.values(ICONS));
  expect([...names].filter((name) => !files.includes(name))).toEqual([]);
  // Made with the others, for buttons that come later.
  const planned = ['friends', 'settings'];
  expect(files.filter((file) => !names.has(file) && !planned.includes(file))).toEqual([]);
});

it('everything with a picture of its own has one, and no picture is left over', () => {
  // The shed and the pond belong to the farm from the start.
  const ids = [...DECORATIONS, ...GOALS, ...BADGES].map(({ id }) => id as string).concat(Object.keys(HELPERS), 'shed', 'pond');
  const files = readdirSync(new URL('paper/things/', UI)).map((file) => file.replace('.webp', ''));
  expect(new Set(ids).size).toBe(ids.length);
  expect(files.sort()).toEqual(ids.sort());
});

it('every power-up has an icon, which the game draws', () => {
  for (const { icon } of powerUps.values()) expect(ICONS[icon]).toBeDefined();
});

it('every boss has its picture', () => {
  for (const id of ['forget', ...Object.keys(BOSSES)]) expect(existsSync(new URL(`views/bosses/${id}.webp`, UI))).toBe(true);
});
