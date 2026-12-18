export type AnalyticsProps = Readonly<Record<string, string | number | boolean>>;

/** Product analytics. The MVP ships the no-op; a real provider is a new implementation. */
export interface AnalyticsService {
  track(event: string, props?: AnalyticsProps): void;
}

export class NoopAnalyticsService implements AnalyticsService {
  track(): void {}
}
