/** Lets the phone tremble. An extra: many devices cannot, and the game goes on without it. */
export interface HapticsService {
  readonly isAvailable: boolean;
  pulse(ms: number): void;
}

export class WebHapticsService implements HapticsService {
  constructor(private readonly device: { vibrate?: (ms: number) => boolean }) {}

  get isAvailable(): boolean {
    return typeof this.device.vibrate === 'function';
  }

  pulse(ms: number): void {
    this.device.vibrate?.(ms);
  }
}
