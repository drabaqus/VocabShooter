import type { Plant } from '../../core/learning/garden';
import type { WordStatus } from '../../core/learning/memory';
import type { UiText } from '../../core/text';
import type { AccountActions } from '../accountPanel';
import type { Feedback } from '../feedbackPanel';
import type { BackupActions } from '../backupPanel';
import type { CefrLevel, LanguageCode } from '../../core/types';
import type { FireSide, FiringChoice, GameSpeed, VibrationChoice } from '../../config/game';
import type { PracticeGameId } from '../../config/games';
import type { ListeningChoice } from '../../config/speech';
import type { SoundId } from '../../config/sounds';
import type { ThemeChoice } from '../../config/theme';
import type { Decoration } from '../../config/farm';
import type { CannonLevel } from '../../config/upgrades';
import type { AppService } from '../../services/AppService';
import type { FarmView } from '../../services/FarmService';
import type { ProgressSummary } from '../../services/ProgressService';
import type { GameInfo } from '../gameCards';
import type { SayWord } from '../listenButton';
import type { SoundSwitch } from '../soundButton';
import type { VoiceTest } from '../voiceTest';

export interface LevelInfo {
  readonly level: CefrLevel;
  /** Null when no word pack exists for the level yet. */
  readonly progress: ProgressSummary | null;
}

export interface WordInfo {
  readonly id: string;
  readonly prompt: string;
  readonly answer: string;
  readonly spoken: string;
  readonly status: WordStatus;
  readonly plant: Plant;
  /** Plots of the farm this word grows in. */
  readonly plots: readonly string[];
  readonly correct: number;
  readonly wrong: number;
}

export interface WorkshopItem {
  readonly id: string;
  /** 0 when the player does not have it yet. */
  readonly level: number;
  readonly maxLevel: number;
  /** Of the next level; null at the highest one. */
  readonly price: number | null;
}

export interface WorkshopView {
  readonly coins: number;
  readonly cannon: WorkshopItem & { readonly skin: number; readonly now: CannonLevel | null; readonly next: CannonLevel | null };
  readonly rapid: WorkshopItem;
  readonly helpers: ReadonlyArray<WorkshopItem & { readonly icon: string; readonly amount: number | null; readonly nextAmount: number | null }>;
}

/** What pages may read and do; main.ts provides it, so pages know nothing about storage. */
export interface PageContext {
  readonly text: UiText;
  currentLevel(): CefrLevel;
  bestScore(): number;
  levels(): readonly LevelInfo[];
  /** Every word the player has answered, in all levels. */
  words(): readonly WordInfo[];
  speed(): GameSpeed;
  setSpeed(speed: GameSpeed): void;
  firing(): FiringChoice;
  setFiring(choice: FiringChoice): void;
  fireSide(): FireSide;
  setFireSide(side: FireSide): void;
  /** Null when this device cannot vibrate. */
  vibration(): VibrationChoice | null;
  setVibration(choice: VibrationChoice): void;
  theme(): ThemeChoice;
  setTheme(theme: ThemeChoice): void;
  listening(): ListeningChoice;
  setListening(choice: ListeningChoice): void;
  readonly sound: SoundSwitch;
  readonly say: SayWord;
  /** What a thing on the farm is called in the taught language. */
  thingName(id: string): string | undefined;
  /** Hours until the next word is due; at least 1. */
  hoursToWater(): number;
  play(sound: SoundId): void;
  readonly voice: VoiceTest;
  /** Languages the player can learn; a choice is only shown when there are several. */
  readonly languages: readonly LanguageCode[];
  readonly language: LanguageCode;
  setLanguage(code: LanguageCode): void;
  /** The goal and daily time, ready to show. */
  plan(): { readonly goal: string; readonly time: string };
  /** Opens the sheet with everything the player chose at the start. */
  changePlan(): void;
  readonly backup: BackupActions;
  readonly feedback: Feedback;
  readonly account: AccountActions;
  readonly app: AppService;
  /** Starts a round of the words that are due for review, from all levels. */
  waterGarden(): void;
  farm(): FarmView;
  /** False when the item cannot be bought. */
  buy(item: Decoration): boolean;
  workshop(): WorkshopView;
  /** Buys the next level; false when that is not possible. */
  buyUpgrade(id: string): boolean;
  /** False when the plot cannot be bought. */
  buyPlot(id: string): boolean;
  playPlot(id: string): void;
  /** Games with their own rules, for words already met. */
  games(): ReadonlyArray<GameInfo & { readonly id: PracticeGameId }>;
  playGame(id: PracticeGameId): void;
  openPage(id: string): void;
  playLevel(level: CefrLevel): void;
}

/** One page of a bottom tab. New pages are new files registered in ./index.ts. */
export interface MenuPage {
  readonly id: string;
  readonly titleKey: string;
  render(ctx: PageContext): readonly HTMLElement[];
  /** The page's main button; it stays in view while the page scrolls. */
  action?(ctx: PageContext): HTMLElement | null;
}
