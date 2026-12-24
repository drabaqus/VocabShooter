import { playableItems } from '../core/distractors';
import { CEFR_LEVELS, type CefrLevel, type LanguageCode, type WordItem, type WordPack } from '../core/types';

/** Finds words by level and goal. A pack belongs to a goal when its topics name that goal. */
export class WordLibrary {
  /** Levels with enough base words to fill every lane. */
  readonly levels: readonly CefrLevel[];

  constructor(
    private readonly packs: readonly WordPack[],
    private readonly native: LanguageCode,
    private readonly goalIds: readonly string[],
    private readonly baseGoalId: string,
    minWords: number,
  ) {
    this.levels = CEFR_LEVELS.filter((level) => this.baseWords(level).length >= minWords);
  }

  /** Words every player learns, whatever the goal. */
  baseWords(level: CefrLevel): readonly WordItem[] {
    return this.collect((pack) => pack.level === level && !pack.topics.some((topic) => this.goalIds.includes(topic)));
  }

  goalWords(level: CefrLevel, goalId: string): readonly WordItem[] {
    return this.collect((pack) => pack.level === level && pack.topics.includes(goalId));
  }

  words(level: CefrLevel, goalId: string): readonly WordItem[] {
    return [...this.baseWords(level), ...this.goalWords(level, goalId)];
  }

  /** Words that grow in the plot of a goal; base words grow in the base goal's plot. */
  plotWords(goalId: string, upTo?: CefrLevel): readonly WordItem[] {
    const levels = upTo === undefined ? this.levels : this.levels.slice(0, this.levels.indexOf(upTo) + 1);
    const isBase = goalId === this.baseGoalId;
    return levels.flatMap((level) => (isBase ? this.baseWords(level) : this.goalWords(level, goalId)));
  }

  hasGoalWords(goalId: string): boolean {
    return this.levels.some((level) => this.goalWords(level, goalId).length > 0);
  }

  /** Includes words of goals the player has left, so learned words never disappear. */
  allWords(): readonly WordItem[] {
    return this.collect(() => true);
  }

  private collect(matches: (pack: WordPack) => boolean): readonly WordItem[] {
    return playableItems(this.packs.filter(matches).flatMap((pack) => pack.items), this.native);
  }
}
