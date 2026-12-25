import type { UiText } from '../core/text';
import type { FileOutcome } from '../services/FileService';
import { button, el } from './dom';

export interface BackupActions {
  save(): Promise<FileOutcome>;
  /** Shows what a file holds and offers to restore it. False when it is not a backup. */
  open(content: string): boolean;
}

function statusLine(): HTMLElement {
  const line = el('p', '', 'muted small');
  line.setAttribute('role', 'status');
  return line;
}

/** Lets the player pick a backup file. */
export function restoreButton(text: UiText, open: BackupActions['open'], status = statusLine()): HTMLElement[] {
  const input = document.createElement('input');
  input.type = 'file';
  input.hidden = true;
  input.addEventListener('change', () => {
    const file = input.files?.[0];
    if (file === undefined) return;
    void file.text().then(open, () => false).then((isBackup) => {
      if (!isBackup) status.textContent = text.t('backup.invalid');
      // The same file can be picked again.
      input.value = '';
    });
  });
  return [button(text.t('backup.open'), 'secondary', () => input.click()), input, status];
}

export function backupPanel(text: UiText, { save, open }: BackupActions): HTMLElement {
  const panel = el('section', '', 'panel');
  const status = statusLine();
  panel.append(
    el('h3', text.t('backup.title')),
    el('p', text.t('backup.about')),
    button(text.t('backup.save'), 'secondary', () => {
      void save().then((outcome) => {
        status.textContent = outcome === 'cancelled' ? '' : text.t(`backup.${outcome}`);
      });
    }),
    ...restoreButton(text, open, status),
  );
  return panel;
}
