import { describe, expect, it } from 'vitest';
import { BackStack } from '../../src/ui/BackStack';

function setup() {
  const log: string[] = [];
  let depth = 0;
  const stack: BackStack = new BackStack({
    push: (d) => void (depth = d),
    back: () => stack.onMoved(--depth),
  });
  return { stack, log, note: (name: string) => () => void log.push(name), depth: () => depth };
}

describe('BackStack', () => {
  it('steps back through game, pause and home', () => {
    const { stack, log, note, depth } = setup();
    stack.assign(note('home'), note('pause'));
    expect(depth()).toBe(2);
    stack.back();
    stack.back();
    stack.back();
    expect(log).toEqual(['pause', 'home']);
  });

  it('reuses existing entries instead of piling them up', () => {
    const { stack, note, depth } = setup();
    stack.push(note('side menu'));
    stack.assign(note('home'), note('pause'));
    stack.assign(note('home'), note('pause'));
    expect(depth()).toBe(2);
  });

  it('can replace what leaving the current entry does', () => {
    const { stack, log, note } = setup();
    stack.assign(note('home'), note('pause'));
    stack.back(note('round over'));
    expect(log).toEqual(['round over']);
  });

  it('ignores the forward button', () => {
    const { stack, log, note } = setup();
    stack.assign(note('home'));
    stack.onMoved(1);
    expect(log).toEqual([]);
  });
});
