export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'failed';

export interface ShareService {
  /** Must be called from a tap. Never rejects. */
  share(message: string): Promise<ShareOutcome>;
}

type ShareNavigator = Partial<Pick<Navigator, 'share' | 'clipboard'>>;

/** Opens the phone's own share sheet, or copies the message where there is none. */
export class WebShareService implements ShareService {
  constructor(private readonly device: ShareNavigator, private readonly url: string) {}

  async share(message: string): Promise<ShareOutcome> {
    if (this.device.share !== undefined) {
      try {
        await this.device.share({ text: message, url: this.url });
        return 'shared';
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return 'cancelled';
      }
    }
    try {
      if (this.device.clipboard === undefined) return 'failed';
      await this.device.clipboard.writeText(`${message}\n${this.url}`);
      return 'copied';
    } catch {
      return 'failed';
    }
  }
}
