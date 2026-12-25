import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import locale from '../../content/locales/fa.json';
import { BOSSES } from '../../src/config/bosses';
import { LANDS, PATH_RULES, STEP_KINDS } from '../../src/config/path';
import { isGoalReached, placeOnPath } from '../../src/core/path';
import { bossRules, isStepPassed, pathView, stepAt } from '../../src/wiring/path';

describe('placeOnPath', () => {
  it('walks through the steps and lands, then starts another lap', () => {
    const at = (done: number) => placeOnPath(done, [2, 3]);
    expect(at(0)).toEqual({ landIndex: 0, land: 0, lap: 0, step: 0 });
    expect(at(1)).toMatchObject({ land: 0, step: 1 });
    expect(at(2)).toMatchObject({ landIndex: 1, land: 1, step: 0 });
    expect(at(4)).toMatchObject({ land: 1, step: 2 });
    expect(at(5)).toEqual({ landIndex: 2, land: 0, lap: 1, step: 0 });
  });

  it('survives damaged numbers', () => {
    expect(placeOnPath(-3, [2])).toMatchObject({ step: 0 });
    expect(placeOnPath(1.7, [2])).toMatchObject({ step: 1 });
    expect(placeOnPath(4, [])).toMatchObject({ step: 0 });
  });
});

describe('isGoalReached', () => {
  const result = { correct: 5, answered: 10, boss: null, plants: null };

  it('checks everything a step asks for', () => {
    expect(isGoalReached({ correctShare: 0.5 }, result)).toBe(true);
    expect(isGoalReached({ correctShare: 0.6 }, result)).toBe(false);
    expect(isGoalReached({ correct: 6 }, result)).toBe(false);
    expect(isGoalReached({ plants: 1 }, { ...result, plants: { saved: 0, total: 5 } })).toBe(false);
    expect(isGoalReached({ plants: 1 }, { ...result, plants: { saved: 1, total: 5 } })).toBe(true);
    expect(isGoalReached({ boss: true }, { ...result, boss: 'escaped' })).toBe(false);
    expect(isGoalReached({ boss: true }, { ...result, boss: 'defeated' })).toBe(true);
  });

  it('needs at least one answer', () => {
    expect(isGoalReached({ correctShare: 0.5 }, { ...result, correct: 0, answered: 0 })).toBe(false);
  });
});

describe('the lands', () => {
  const strings: Record<string, string> = locale.strings;

  it('end with their boss, the only one', () => {
    for (const { steps } of LANDS) expect(steps.indexOf('boss')).toBe(steps.length - 1);
    expect(stepAt(5)).toEqual({ kind: 'boss', boss: 'stone', lap: 0 });
    expect(stepAt(11)).toMatchObject({ kind: 'boss', boss: 'ghost' });
    expect(pathView(7)).toMatchObject({ landNumber: 2, landId: 'ghost', current: 1 });
  });

  it('have texts and pictures for everything', () => {
    const keys = [
      ...LANDS.map(({ id }) => `land.${id}`),
      ...Object.keys(STEP_KINDS).flatMap((id) => [`step.${id}`, `step.${id}.goal`]),
      ...[...Object.keys(BOSSES), 'forget'].flatMap((id) => [`boss.${id}`, `news.boss.${id}`]),
    ];
    expect(keys.filter((key) => !strings[key])).toEqual([]);
    expect(Object.keys(BOSSES).filter((id) => !existsSync(`src/ui/views/bosses/${id}.webp`))).toEqual([]);
  });

  it('have bosses that can be beaten and get stronger every lap', () => {
    const lap = LANDS.reduce((sum, { steps }) => sum + steps.length, 0);
    for (const { variety, words } of Object.values(BOSSES)) {
      const shield = 'bossShield' in variety ? variety.bossShield : 0;
      expect(words).toBeGreaterThanOrEqual(variety.bossHealth + shield + 3);
    }
    const first = bossRules(stepAt(5));
    const second = bossRules(stepAt(5 + lap));
    expect(second.variety.bossHealth).toBe((first.variety.bossHealth ?? 0) + PATH_RULES.healthPerLap);
    expect(second.wordsPerRound - first.wordsPerRound).toBe(PATH_RULES.healthPerLap);
    expect(bossRules(stepAt(5 + lap * 50)).variety.bossHealth).toBe((first.variety.bossHealth ?? 0) + PATH_RULES.maxExtraHealth);
  });

  it('pass a step by its own goal', () => {
    const round = { correct: 9, answered: 12, boss: 'escaped', plants: null } as const;
    expect(isStepPassed(stepAt(0), round)).toBe(true);
    expect(isStepPassed(stepAt(5), round)).toBe(false);
  });
});
