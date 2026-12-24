import type { Plant } from '../core/learning/garden';
import { el } from './dom';

/** Look of the plants. Replace this file (and .plant-art in styles.css) to give them artwork. */
const YOUNG = { sprout: '🌱', bud: '🌿' } as const;
const FLOWERS = ['🌸', '🌼', '🌻', '🌺', '🌷'] as const;

/** The same word always grows the same flower. */
function flowerOf(itemId: string): string {
  let sum = 0;
  for (const ch of itemId) sum += ch.codePointAt(0) ?? 0;
  return FLOWERS[sum % FLOWERS.length] ?? FLOWERS[0];
}

export function plantArt(itemId: string, { stage, thirsty }: Plant): HTMLElement {
  const art = el('span', stage === 'flower' ? flowerOf(itemId) : YOUNG[stage], `plant-art ${stage}`);
  if (thirsty) art.classList.add('thirsty');
  art.setAttribute('aria-hidden', 'true');
  return art;
}
