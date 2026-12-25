import { el } from './dom';

export interface PickerOption<T> {
  readonly value: T;
  readonly label: string;
}

/** One choice of a few, all in view. `columns` is for options that would break into ragged rows. */
export function picker<T extends string | number>(name: string, title: string, options: ReadonlyArray<PickerOption<T>>, current: T, choose: (option: T) => void, columns?: 2 | 3): HTMLElement {
  const group = el('fieldset', '', columns === undefined ? 'choices' : `choices columns-${columns}`);
  group.append(el('legend', title));
  for (const { value, label: words } of options) {
    const label = el('label', words);
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = name;
    input.value = String(value);
    input.checked = value === current;
    input.addEventListener('change', () => choose(value));
    label.prepend(input);
    group.append(label);
  }
  return group;
}
