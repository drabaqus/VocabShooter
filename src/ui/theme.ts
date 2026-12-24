import { CANVAS_THEMES, type ThemeChoice, type ThemeId } from '../config/theme';

/** Shows the day or night theme; 'auto' follows the phone, also when it changes later. */
export class ThemeSwitch {
  private readonly phoneIsDark = window.matchMedia('(prefers-color-scheme: dark)');
  private choice: ThemeChoice = 'auto';

  constructor() {
    this.phoneIsDark.addEventListener('change', () => this.apply());
    this.apply();
  }

  set(choice: ThemeChoice): void {
    this.choice = choice;
    this.apply();
  }

  current(): ThemeId {
    if (this.choice !== 'auto') return this.choice;
    return this.phoneIsDark.matches ? 'night' : 'day';
  }

  private apply(): void {
    const id = this.current();
    document.documentElement.dataset.theme = id;
    // Colours the phone's status bar like the app.
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', CANVAS_THEMES[id].background);
  }
}
