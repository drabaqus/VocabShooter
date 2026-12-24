export interface SpeechService {
  /** Says the text now and drops whatever was being said. */
  say(text: string): void;
  stop(): void;
  /** False once it is known that the device has no voice for the taught language. */
  isAvailable(): boolean;
}
