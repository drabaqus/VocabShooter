import { rulesForSpeed, type GameSpeed } from '../config/game';
import { GOAL_WORD_SHARE, PLACEMENT, type GoalId } from '../config/goals';
import type { WordLibrary } from '../content';
import { PRACTICE_GAMES, type PracticeGame, type ShootingGameId } from '../config/games';
import { VARIETY } from '../config/variety';
import { createPlacementMode, GameSession, hardestWords, type CefrLevel, type GameMode, type Rng } from '../core';
import type { ProgressService } from '../services';
import { bossRules, stepAt } from './path';

export type RoundKind =
  | { readonly type: 'normal' }
  /** Only words that are due, from everywhere. */
  | { readonly type: 'watering' }
  /** Words of one plot, up to the player's level. */
  | { readonly type: 'plot'; readonly plot: string }
  | { readonly type: 'game'; readonly id: ShootingGameId }
  | { readonly type: 'placement' }
  /** The step a player plays who has finished `done` steps of the path. */
  | { readonly type: 'step'; readonly done: number };

export interface RoundDeps {
  readonly library: WordLibrary;
  readonly progress: ProgressService;
  readonly mode: GameMode;
  readonly rng: Rng;
  readonly nativeLanguage: string;
  level(): CefrLevel;
  goal(): GoalId;
  speed(): GameSpeed;
  /** Whether words can be heard right now. */
  canListen(): boolean;
}

/** Chooses the words and rules of a round. */
export function createRound(kind: RoundKind, deps: RoundDeps): GameSession {
  const { library, progress, mode, rng, nativeLanguage } = deps;
  const rules = rulesForSpeed(deps.speed());
  const plain = { nativeLanguage, rng, learning: progress, rules };
  const common = { ...plain, variety: { ...VARIETY, canListen: () => deps.canListen() } };
  /** New and known words of the player's level and goal. */
  const levelWords = () => {
    const itemIds = new Set(library.goalWords(deps.level(), deps.goal()).map((item) => item.id));
    return { items: library.words(deps.level(), deps.goal()), focus: { itemIds, share: GOAL_WORD_SHARE } };
  };
  const knownWords = (game: PracticeGame) => {
    const items = library.allWords();
    return { items, askOnly: new Set(hardestWords(items.map((item) => item.id), progress, game.hardestWords ?? items.length)) };
  };
  switch (kind.type) {
    // The level test stays plain, so it only measures words.
    case 'placement': {
      const pools = library.levels.map((level) => library.baseWords(level));
      const wordsPerRound = pools.length * PLACEMENT.wordsPerLevel;
      return new GameSession(createPlacementMode(pools, PLACEMENT.wordsPerLevel), { ...plain, items: pools.flat(), rules: { ...rules, wordsPerRound } });
    }
    case 'watering': {
      const items = library.allWords();
      const thirsty = items.filter((item) => progress.plant(item.id)?.thirsty).length;
      const wordsPerRound = Math.min(rules.wordsPerRound, Math.max(1, thirsty));
      // The mode asks due words first; the other words only serve as wrong options.
      return new GameSession(mode, { ...common, items, rules: { ...rules, wordsPerRound } });
    }
    case 'game': {
      const game: PracticeGame = PRACTICE_GAMES[kind.id];
      return new GameSession(mode, { ...common, ...knownWords(game), rules: rulesForSpeed(deps.speed(), game.rules), variety: { ...common.variety, ...game.variety } });
    }
    case 'plot':
      return new GameSession(mode, { ...common, items: library.plotWords(kind.plot, deps.level()) });
    case 'step': {
      const step = stepAt(kind.done);
      // The only boss of a land waits at its end.
      if (step.kind === 'normal') return new GameSession(mode, { ...common, ...levelWords(), variety: { ...common.variety, minWordsForBoss: Infinity } });
      const game: PracticeGame = PRACTICE_GAMES[step.kind === 'boss' ? 'battle' : step.kind];
      const met = library.allWords().filter((item) => progress.record(item.id) !== undefined).length;
      const fight = step.kind === 'boss' ? bossRules(step) : null;
      return new GameSession(mode, {
        ...common,
        // The path is never blocked: without enough known words, new ones come too.
        ...(met >= game.minWords ? knownWords(game) : levelWords()),
        rules: rulesForSpeed(deps.speed(), { ...game.rules, ...(fight && { wordsPerRound: fight.wordsPerRound }) }),
        variety: { ...common.variety, ...game.variety, ...fight?.variety },
      });
    }
    case 'normal':
      return new GameSession(mode, { ...common, ...levelWords() });
  }
}
