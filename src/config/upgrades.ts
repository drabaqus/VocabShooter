import type { VarietyRules } from '../core/variety';
import type { MoveId } from './farm';
import type { SoundId } from './sounds';

/**
 * What coins can make stronger. It makes games easier, but never answers for the player.
 * Never rename an id: players own levels by id.
 */
export interface CannonLevel {
  /** Price of reaching it; the first one is free. */
  readonly price: number;
  /** Shots per second, compared with the first level. */
  readonly fireRate: number;
  /** Right answers per boss that cost it two hearts instead of one. */
  readonly strongHits: number;
}

export const CANNON_ID = 'cannon';

/** The look changes together with the number of strong hits, see CANNON_SKINS. */
export const CANNON_LEVELS: readonly CannonLevel[] = [
  { price: 0, fireRate: 1, strongHits: 0 },
  { price: 30, fireRate: 1.05, strongHits: 0 },
  { price: 60, fireRate: 1.1, strongHits: 0 },
  { price: 100, fireRate: 1.15, strongHits: 1 },
  { price: 160, fireRate: 1.2, strongHits: 1 },
  { price: 240, fireRate: 1.25, strongHits: 1 },
  { price: 340, fireRate: 1.3, strongHits: 2 },
  { price: 460, fireRate: 1.35, strongHits: 2 },
  { price: 600, fireRate: 1.4, strongHits: 2 },
  { price: 800, fireRate: 1.5, strongHits: 3 },
];

export const RAPID_ID = 'rapid';

/** Bought once: a held trigger fires as fast as a quick thumb. Cheap, because tapping gets tiring early. */
export const RAPID = { price: 25, fireRate: 2.2, leastIntervalMs: 115 } as const;

export interface Helper {
  readonly icon: string;
  /** How it answers a tap on the farm. */
  readonly move: MoveId;
  readonly sound: SoundId;
  /** The rule it changes; every level sets it to `amount`. */
  readonly rule: 'guards' | 'hints' | 'startCharge';
  readonly levels: ReadonlyArray<{ readonly price: number; readonly amount: number }>;
}

/** Animals that help in shooting games. Texts are `helper.<id>` and `helper.<id>.about`. */
export const HELPERS = {
  dog: { icon: '🐕', move: 'hop', sound: 'bark', rule: 'guards', levels: [{ price: 80, amount: 1 }, { price: 200, amount: 2 }, { price: 400, amount: 3 }] },
  owl: { icon: '🦉', move: 'flutter', sound: 'hoot', rule: 'hints', levels: [{ price: 120, amount: 1 }, { price: 260, amount: 2 }, { price: 500, amount: 3 }] },
  squirrel: { icon: '🐿️', move: 'hop', sound: 'pop', rule: 'startCharge', levels: [{ price: 150, amount: 1 }, { price: 350, amount: 2 }] },
} as const satisfies Record<string, Helper & { readonly rule: keyof VarietyRules }>;

export type HelperId = keyof typeof HELPERS;
export const HELPER_IDS = Object.keys(HELPERS) as HelperId[];
