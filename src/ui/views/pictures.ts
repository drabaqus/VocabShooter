import grainUrl from '../paper/grain.webp';

const files = import.meta.glob<string>('../paper/parts/*.webp', { query: '?url', import: 'default', eager: true });
const iconFiles = import.meta.glob<string>('../paper/icons/*.webp', { query: '?url', import: 'default', eager: true });

const loading = new Map<string, Promise<HTMLImageElement>>();

/** A picture ready to be drawn; each is fetched once. */
export function loadPicture(url: string): Promise<HTMLImageElement> {
  const known = loading.get(url);
  if (known !== undefined) return known;
  const picture = new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = url;
  });
  loading.set(url, picture);
  // A failed one may be tried again, as after a lost connection.
  picture.catch(() => loading.delete(url));
  return picture;
}

/** One of the paper parts in src/ui/paper/parts. */
export const loadPart = (name: string): Promise<HTMLImageElement> => loadPicture(files[`../paper/parts/${name}.webp`] ?? '');
export const loadIcon = (name: string): Promise<HTMLImageElement> => loadPicture(iconFiles[`../paper/icons/${name}.webp`] ?? '');
export const loadGrain = (): Promise<HTMLImageElement> => loadPicture(grainUrl);
