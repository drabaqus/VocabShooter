/** Where the stack lives; window.history in the app, a fake in tests. */
export interface HistoryPort {
  push(depth: number): void;
  back(steps: number): void;
}

/**
 * Makes the phone's back button step through our screens instead of leaving the site.
 * Every handler owns one browser history entry and runs when that entry is left.
 * Entries should only be added while handling a tap: browsers skip entries added without one.
 */
export class BackStack {
  private handlers: Array<() => void> = [];

  constructor(private readonly port: HistoryPort) {}

  /** Sets what each step back does. Existing entries are reused, missing ones added. */
  assign(...handlers: Array<() => void>): void {
    const existing = this.handlers.length;
    this.handlers = handlers;
    for (let depth = existing + 1; depth <= handlers.length; depth++) this.port.push(depth);
  }

  push(handler: () => void): void {
    this.assign(...this.handlers, handler);
  }

  /** Steps back once; `instead` replaces what the current entry would have done. */
  back(instead?: () => void): void {
    if (this.handlers.length === 0) return;
    if (instead !== undefined) this.replaceTop(instead);
    this.port.back(1);
  }

  /** Leaves every screen at once, then runs the action. */
  unwind(then: () => void): void {
    if (this.handlers.length === 0) return then();
    this.handlers[0] = then;
    this.port.back(this.handlers.length);
  }

  /** Changes what leaving the current entry does, without moving. */
  replaceTop(handler: () => void): void {
    if (this.handlers.length > 0) this.handlers[this.handlers.length - 1] = handler;
  }

  /** The browser moved to the entry with this depth. Moving forward changes nothing. */
  onMoved(depth: number): void {
    const handler = this.handlers[depth];
    if (handler === undefined) return;
    this.handlers.length = depth;
    handler();
  }
}

export function createBrowserBackStack(): BackStack {
  const stack = new BackStack({
    push: (depth) => history.pushState({ depth }, ''),
    back: (steps) => history.go(-steps),
  });
  // After a reload the browser may still hold an old depth; this page starts at zero.
  history.replaceState({ depth: 0 }, '');
  window.addEventListener('popstate', (e) => {
    const depth = (e.state as { depth?: unknown } | null)?.depth;
    stack.onMoved(typeof depth === 'number' ? depth : 0);
  });
  return stack;
}
