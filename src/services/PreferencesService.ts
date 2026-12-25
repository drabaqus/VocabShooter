import type { StorageService } from './StorageService';

/** One saved choice: its storage key, how to recognise a valid value, and the default. */
export interface Preference<T> {
  readonly key: string;
  readonly fallback: T;
  isValid(value: unknown): value is T;
}

export function oneOf<T>(key: string, options: readonly T[], fallback: T): Preference<T> {
  return { key, fallback, isValid: (value): value is T => options.some((option) => option === value) };
}

/** Any of these, such as the hints already seen. */
export function someOf<T>(key: string, options: readonly T[]): Preference<readonly T[]> {
  return { key, fallback: [], isValid: (value): value is readonly T[] => Array.isArray(value) && value.every((one) => options.some((option) => option === one)) };
}

/** A best score; 0 until there is one. */
export function score(key: string): Preference<number> {
  return { key, fallback: 0, isValid: (value): value is number => Number.isFinite(value) };
}

type Definitions = Readonly<Record<string, Preference<unknown>>>;
type Values<D extends Definitions> = { -readonly [K in keyof D]: D[K]['fallback'] };

/** The player's choices, checked when loaded so damaged data falls back to the default. */
export class PreferencesService<D extends Definitions> {
  private readonly values: Values<D>;

  constructor(private readonly storage: StorageService, private readonly definitions: D) {
    this.values = Object.fromEntries(Object.entries(definitions).map(([name, p]) => [name, p.fallback])) as Values<D>;
  }

  async load(): Promise<void> {
    await Promise.all(Object.keys(this.definitions).map(async (name: keyof D) => {
      const definition = this.definitions[name];
      const saved = await this.storage.load<unknown>(definition?.key ?? '');
      if (definition?.isValid(saved)) this.values[name] = saved;
    }));
  }

  get<K extends keyof D>(name: K): Values<D>[K] {
    return this.values[name];
  }

  set<K extends keyof D>(name: K, value: Values<D>[K]): void {
    this.values[name] = value;
    const definition = this.definitions[name];
    if (definition !== undefined) void this.storage.save(definition.key, value);
  }
}
