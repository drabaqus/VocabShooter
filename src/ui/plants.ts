import type { Plant } from '../core/learning/garden';
import { el } from './dom';

// Columns of the shared sheet. Preserve the original flower order for saved words.
const YOUNG = { sprout: 0, bud: 1 } as const;
const FLOWERS = [2, 3, 4, 5, 6] as const; // blossom, daisy, sunflower, hibiscus, tulip

/** The same word always grows the same flower. */
function flowerOf(itemId: string): number {
  let sum = 0;
  for (const ch of itemId) sum += ch.codePointAt(0) ?? 0;
  return FLOWERS[sum % FLOWERS.length] ?? FLOWERS[0];
}

export function plantArt(itemId: string, { stage, thirsty }: Plant): HTMLElement {
  const column = stage === 'flower' ? flowerOf(itemId) : YOUNG[stage];
  const art = el('span', '', `plant-art ${stage}`);
  art.style.setProperty('--plant-column', String(column));
  if (thirsty) art.classList.add('thirsty');
  art.setAttribute('aria-hidden', 'true');
  return art;
}
