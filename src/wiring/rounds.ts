import { rulesForSpeed, type GameSpeed } from '../config/game';
import { GOAL_WORD_SHARE, PLACEMENT, type GoalId } from '../config/goals';
import type { WordLibrary } from '../content';
import { PRACTICE_GAMES, type PracticeGame, type PracticeGameId } from '../config/games';
import { VARIETY } from '../config/variety';
import { createPlacementMode, GameSession, hardestWords, type CefrLevel, type GameMode, type Rng } from '../core';
import type { ProgressService } from '../services';

export type RoundKind =
  | { readonly type: 'normal' }
  /** Only words that are due, from everywhere. */
  | { readonly type: 'watering' }
  /** Words of one plot, up to the player's level. */
  | { readonly type: 'plot'; readonly plot: string }
  | { readonly type: 'game'; readonly id: PracticeGameId }
  | { readonly type: 'placement' };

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
      const items = library.allWords();
      const askOnly = new Set(hardestWords(items.map((item) => item.id), progress, game.hardestWords ?? items.length));
      return new GameSession(mode, { ...common, items, askOnly, rules: rulesForSpeed(deps.speed(), game.rules), variety: { ...common.variety, ...game.variety } });
    }
    case 'plot':
      return new GameSession(mode, { ...common, items: library.plotWords(kind.plot, deps.level()) });
    case 'normal': {
      const itemIds = new Set(library.goalWords(deps.level(), deps.goal()).map((item) => item.id));
      return new GameSession(mode, { ...common, items: library.words(deps.level(), deps.goal()), focus: { itemIds, share: GOAL_WORD_SHARE } });
    }
  }
}
