import { el } from './dom';
import { write } from './icons';
import { animate } from './motion';

const MOST_COINS = 12;
const FLIGHT_MS = 700;
const GAP_MS = 70;

/**
 * The player's coins, counting up while the new ones fly in. The label ends right even when nothing
 * can move. Wait until the screen is shown before calling `start`.
 */
export function coinWallet(label: (coins: number) => string, total: number, earned: number): { readonly node: HTMLElement; start(from: HTMLElement | null, onCoin: (index: number) => void): void } {
  const node = el('p', label(total), 'wallet');
  return {
    node,
    start(from, onCoin) {
      if (from === null || earned <= 0) return;
      const count = Math.min(MOST_COINS, earned);
      const start = from.getBoundingClientRect();
      const end = node.getBoundingClientRect();
      const screen = document.body;
      write(node, label(total - earned));
      for (let i = 0; i < count; i++) {
        const arrive = (): void => {
          coin.remove();
          if (!node.isConnected) return;
          write(node, label(total - earned + Math.round((earned * (i + 1)) / count)));
          onCoin(i);
          animate(node, [{ transform: 'none' }, { transform: 'scale(1.12)' }, { transform: 'none' }], { duration: 160 });
        };
        const coin = el('span', '🪙', 'flying-coin');
        coin.setAttribute('aria-hidden', 'true');
        coin.style.left = `${start.left + start.width / 2}px`;
        coin.style.top = `${start.top + start.height / 2}px`;
        screen.append(coin);
        const x = end.left + end.width / 2 - start.left - start.width / 2;
        const y = end.top + end.height / 2 - start.top - start.height / 2;
        const spread = ((i % 5) - 2) * 26;
        const flight = animate(coin, [
          { transform: 'translate(-50%, -50%) scale(.4)', opacity: 0 },
          { transform: `translate(calc(-50% + ${spread}px), calc(-50% + ${30 - Math.abs(spread) / 2}px)) scale(1.2)`, opacity: 1, offset: 0.3 },
          { transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(.7)`, opacity: 1 },
        ], { duration: FLIGHT_MS, delay: i * GAP_MS, easing: 'ease-in-out', fill: 'both' });
        if (flight === null) arrive();
        else flight.addEventListener('finish', arrive);
      }
    },
  };
}
