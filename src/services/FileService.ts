export type FileOutcome = 'shared' | 'saved' | 'cancelled' | 'failed';

export interface FileService {
  /** Hands a text file to the player. Must be called from a tap. Never rejects. */
  save(name: string, content: string): Promise<FileOutcome>;
}

type FileNavigator = Partial<Pick<Navigator, 'share' | 'canShare'>>;

/** Opens the phone's share sheet, so the file can go to a chat or cloud drive; downloads it elsewhere. */
export class WebFileService implements FileService {
  constructor(private readonly device: FileNavigator, private readonly download: (file: File) => void) {}

  async save(name: string, content: string): Promise<FileOutcome> {
    const file = new File([content], name, { type: 'text/plain' });
    if (this.device.share !== undefined && this.device.canShare?.({ files: [file] })) {
      try {
        await this.device.share({ files: [file] });
        return 'shared';
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return 'cancelled';
      }
    }
    try {
      this.download(file);
      return 'saved';
    } catch {
      return 'failed';
    }
  }
}

/** Long enough for slow phones to start reading the file. */
const RELEASE_MS = 60_000;

export function downloadInBrowser(file: File): void {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), RELEASE_MS);
}
