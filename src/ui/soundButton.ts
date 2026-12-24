import type { UiText } from '../core/text';
import { button } from './dom';

export interface SoundSwitch {
  isOn(): boolean;
  set(on: boolean): void;
}

export function soundButton(text: UiText, sound: SoundSwitch): HTMLButtonElement {
  const label = (): string => text.t(sound.isOn() ? 'sound.on' : 'sound.off');
  const node = button(label(), 'secondary', () => {
    sound.set(!sound.isOn());
    node.textContent = label();
  });
  return node;
}
