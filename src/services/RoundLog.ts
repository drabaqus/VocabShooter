import type { FarmService } from './FarmService';
import type { ProgressService } from './ProgressService';

/** Records answers and remembers what happened in the current round, for its summary. */
export class RoundLog {
  readonly missed = new Set<string>();
  readonly bloomed = new Set<string>();
  readonly badges: string[] = [];
  coins = 0;

  constructor(private readonly progress: ProgressService, private readonly farm: FarmService) {}

  start(): void {
    this.missed.clear();
    this.bloomed.clear();
    this.badges.length = 0;
    this.coins = 0;
    // Today's orders must be set before the first answer changes what is possible.
    this.farm.view();
  }

  record(itemId: string, correct: boolean, isTest = false): void {
    const plant = this.progress.plant(itemId);
    const status = this.progress.status(itemId);
    void this.progress.recordAnswer(itemId, correct, isTest);
    const stage = this.progress.plant(itemId)?.stage ?? 'sprout';
    if (!correct) this.missed.add(itemId);
    if (stage === 'flower' && plant?.stage !== 'flower') this.bloomed.add(itemId);
    const earned = this.farm.recordAnswer({
      correct,
      isNew: plant === undefined,
      wasThirsty: plant?.thirsty ?? false,
      wasMistake: status === 'mistake',
      stage,
    });
    this.coins += earned.coins;
    this.badges.push(...earned.badges);
  }
}
