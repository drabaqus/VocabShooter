/** The game as an app on the device. */
export interface AppService {
  /** Whether the game opens without a connection from now on. */
  isOfflineReady(): boolean;
  isInstalled(): boolean;
  /** Whether the browser lets us offer installing. */
  canInstall(): boolean;
  /** Opens the browser's own question. Must be called from a tap. */
  install(): Promise<void>;
  /** Tells the open page that something changed; only the last listener is kept. */
  onChange(listener: () => void): void;
}

/** Chrome's event; not part of the standard types. */
interface InstallPromptEvent extends Event {
  prompt(): Promise<unknown>;
}

export class WebAppService implements AppService {
  private isReady = false;
  private question: InstallPromptEvent | null = null;
  private listener: (() => void) | null = null;

  /** Create it early: the browser offers installing only once, soon after the page opens. */
  constructor(private readonly page: Window) {
    page.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      this.question = event as InstallPromptEvent;
      this.listener?.();
    });
    page.addEventListener('appinstalled', () => {
      this.question = null;
      this.listener?.();
    });
  }

  /** Lets the service worker save the game. A browser without one just plays online. */
  async start(workerUrl: string): Promise<void> {
    const { serviceWorker } = this.page.navigator;
    if (serviceWorker === undefined) return;
    try {
      await serviceWorker.register(workerUrl);
      await serviceWorker.ready;
      this.isReady = true;
      this.listener?.();
    } catch {
      // Private mode or a full device.
    }
  }

  isOfflineReady(): boolean {
    return this.isReady;
  }

  isInstalled(): boolean {
    return this.page.matchMedia('(display-mode: standalone)').matches;
  }

  canInstall(): boolean {
    return this.question !== null;
  }

  async install(): Promise<void> {
    const { question } = this;
    // The browser accepts each question only once.
    this.question = null;
    await question?.prompt();
    this.listener?.();
  }

  onChange(listener: () => void): void {
    this.listener = listener;
  }
}
