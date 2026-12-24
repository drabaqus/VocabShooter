import { BASE_GOAL, GOAL_IDS, type GoalId } from '../config/goals';
import type { WordLibrary } from '../content';
import type { CefrLevel } from '../core';
import type { ProgressService } from '../services';
import type { FarmWords } from '../services/FarmService';

/** Answers the farm's questions from the word library and the player's word memory. */
export function createFarmWords(
  library: WordLibrary,
  progress: ProgressService,
  level: () => CefrLevel,
  goal: () => GoalId,
): FarmWords {
  const allIds = library.allWords().map((item) => item.id);
  const plotIds = GOAL_IDS.map((id) => [id, library.plotWords(id).map((item) => item.id)] as const);
  const count = (ids: readonly string[], matches: (id: string) => boolean): number => ids.filter(matches).length;
  const isFlower = (id: string): boolean => progress.plant(id)?.stage === 'flower';
  const isMistake = (id: string): boolean => progress.status(id) === 'mistake';

  return {
    today: () => progress.today(),
    facts: () => ({
      words: count(allIds, (id) => progress.record(id) !== undefined),
      flowers: count(allIds, isFlower),
      streak: progress.summary([]).streak,
      plotFlowers: Object.fromEntries(plotIds.map(([plot, ids]) => [plot, count(ids, isFlower)])),
      freePlots: [BASE_GOAL, goal()],
    }),
    chances: () => ({
      thirsty: count(allIds, (id) => (progress.plant(id)?.thirsty ?? false) && !isMistake(id)),
      mistakes: count(allIds, isMistake),
      newWords: Math.min(
        library.words(level(), goal()).filter((item) => progress.record(item.id) === undefined).length,
        progress.newWordsLeft(),
      ),
    }),
  };
}
