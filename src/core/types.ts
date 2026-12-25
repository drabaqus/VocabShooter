import type { WordStatus } from './learning/memory';

/** Language codes are BCP 47 tags such as "en", "fa", "fi". */
export type LanguageCode = string;

export const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
export type CefrLevel = (typeof CEFR_LEVELS)[number];

export interface TargetWord {
  readonly text: string;
  readonly pos?: string;
  /** What to say aloud when the text alone could be read in two ways, e.g. "to live". */
  readonly spoken?: string;
}

/**
 * One concept. Stored by concept (not by language pair) so any language can be
 * prompt or answer. Unknown optional fields are ignored by the loader.
 */
export interface WordItem {
  readonly id: string;
  readonly target: TargetWord;
  readonly translations: Readonly<Record<LanguageCode, string>>;
  readonly distractorHints?: readonly string[];
}

export interface WordPack {
  readonly schemaVersion: number;
  readonly id: string;
  readonly targetLanguage: LanguageCode;
  readonly level: CefrLevel;
  readonly topics: readonly string[];
  readonly items: readonly WordItem[];
}

/** One prompt with its lane options; exactly one option is correct. */
export interface Question {
  readonly itemId: string;
  /** Id of the way it is asked, see core/questions. */
  readonly kind: string;
  readonly prompt: string;
  /** A second, smaller line under the prompt. */
  readonly caption?: string;
  /** Replaces the prompt once answered, when the prompt hid the word. */
  readonly solution?: string;
  /** Said aloud when the question starts. */
  readonly isSpoken?: boolean;
  readonly options: readonly string[];
  /** The prompt-side word of each option, so a wrong choice can teach what it really was; may be empty. */
  readonly optionPrompts: readonly string[];
  readonly correctLane: number;
  /**
   * Hits any option needs before it is the player's answer. The same for every option:
   * a difference would give the right one away.
   */
  readonly hitsNeeded: number;
}

/** How fast a round runs, compared with its rules; the player may change it at any time. */
export interface Pace {
  /** 2 = options take twice as long to fall. */
  readonly fallTime: number;
  /** 2 = twice as long between two shots. */
  readonly shotTime: number;
}

/** Tunable numbers; values live in src/config, core only reads them. */
export interface GameRules {
  readonly laneCount: number;
  /** A round is a fixed number of words; mistakes never end it early. */
  readonly wordsPerRound: number;
  /** Ends the round after options have been falling this long; pauses to read an answer do not count. */
  readonly timeLimitMs?: number;
  /** Time for an option to fall from top to bottom on the first question. */
  readonly baseFallMs: number;
  /** Fastest allowed fall time, however long the run. */
  readonly minFallMs: number;
  /** How much faster each following question falls. */
  readonly fallSpeedupMs: number;
  readonly pointsPerCorrect: number;
  /** Extra points per consecutive correct answer, added on top. */
  readonly streakBonus: number;
  /** Pause after a right answer so the player can see the result. */
  readonly feedbackMs: number;
  /** Longer pause after a wrong or missed one: there is something new to read. */
  readonly mistakeFeedbackMs: number;
  /** Caps one tick so a long frame (tab switch) cannot skip a whole question. */
  readonly maxTickMs: number;
  /** Do not repeat a word within this many questions (when the pool allows). */
  readonly noRepeatWindow: number;
  /** A missed word returns within its round, but no word is asked more often than this. */
  readonly maxAsksPerWord: number;
  /** Share of new words while others wait for review (0..1), up to the daily number of new words. */
  readonly newWordShare: number;
  /** Time between shots while the trigger is held. */
  readonly fireIntervalMs: number;
  /** Bullets per shot, next to each other. */
  readonly bulletsPerShot: number;
  /** Distance between them in lane units. */
  readonly bulletSpread: number;
  /** Quiet moment at the start of each question so the player can aim before options take hits. */
  readonly firstShotDelayMs: number;
  /** Pause between pressing the trigger and the first shot, so the cannon reaches the finger first. */
  readonly triggerDelayMs: number;
  /** Least time between two shots that are tapped one by one. */
  readonly tapIntervalMs: number;
  /** Taps that are kept while the last shot is not over yet, so a fast hand loses none. */
  readonly waitingTaps: number;
  /** Quiet start of a question: taps this soon were mostly meant for the one before. */
  readonly firstTapDelayMs: number;
  /** Hits needed by how well the asked word is known: learning a word makes the cannon stronger. */
  readonly hitsToSelect: Readonly<Record<WordStatus | 'new', number>>;
  /**
   * Field units: 0 is where options start falling, 1 is where they are missed.
   * The cannon sits below 1; bullets travel upward at bulletSpeed units per second.
   */
  readonly cannonPosition: number;
  readonly bulletSpeed: number;
  /** Half the option's height in field units, so bullets hit its bottom edge. */
  readonly targetHalfHeight: number;
  /** Half the option's width in lane units; bullets fired at the gap beside it hit nothing. */
  readonly targetHalfWidth: number;
  /** Where bullets that hit nothing leave the field (above the start of the fall). */
  readonly bulletExitY: number;
  /** Top speed of the cannon in lanes per second; it glides to where the player points. */
  readonly cannonSpeed: number;
}
