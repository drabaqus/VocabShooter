import { PARTIES, type PartyId } from '../config/party';
import type { UiText } from '../core/text';
import { el, whenStillShown } from './dom';
import { animate } from './motion';
import flowerPicture from './paper/flower.svg?raw';
import rosettePicture from './paper/rosette.svg?raw';

const COLOURS = ['blue', 'yellow', 'red', 'cream', 'green'];
const SHAPES = ['petal', 'triangle', 'strip', 'square'];
const FAN_MS = 650;
const LEAVE_MS = 220;

/** Part of the build, never content; inline, so that its parts can move and take the theme's colours. */
function picture(source: string, className: string): HTMLElement {
  const node = el('div', '', className);
  node.append(new DOMParser().parseFromString(source, 'image/svg+xml').documentElement);
  return node;
}

/** The rosette opens like a paper fan, then its heart and ribbons follow. */
function rosette(): { readonly node: HTMLElement; open(): void } {
  const node = picture(rosettePicture, 'party-rosette');
  return {
    node,
    open() {
      const pleats = [...node.querySelectorAll('.pleat')];
      pleats.forEach((pleat, i) => {
        animate(pleat, [{ transform: `rotate(${(-360 * i) / pleats.length}deg)` }, { transform: 'none' }], { duration: FAN_MS, easing: 'cubic-bezier(.3, 1.35, .6, 1)', fill: 'backwards' });
      });
      animate(node, [{ transform: 'scale(.2)' }, { transform: 'scale(1.08)', offset: 0.75 }, { transform: 'none' }], { duration: FAN_MS, easing: 'ease-out' });
      const heart = node.querySelector('.heart');
      if (heart !== null) animate(heart, [{ transform: 'scale(0) rotate(-120deg)' }, { transform: 'scale(1.15)', offset: 0.7 }, { transform: 'none' }], { duration: 450, delay: 380, easing: 'ease-out', fill: 'backwards' });
      for (const tail of node.querySelectorAll('.tail')) {
        animate(tail, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1.12)', offset: 0.7 }, { transform: 'none' }], { duration: 400, delay: 520, fill: 'backwards' });
      }
    },
  };
}

function growFlowers(stage: HTMLElement, count: number): void {
  for (let i = 0; i < count; i++) {
    const node = picture(flowerPicture, 'party-flower');
    const angle = (2 * Math.PI * (i + 0.25)) / count;
    node.style.left = `${50 + 48 * Math.cos(angle)}%`;
    node.style.top = `${43 + 46 * Math.sin(angle)}%`;
    stage.prepend(node);
    animate(node, [{ transform: 'translate(-50%, -50%) scale(0) rotate(-200deg)' }, { transform: 'translate(-50%, -50%) scale(1.15) rotate(10deg)', offset: 0.75 }, { transform: 'translate(-50%, -50%)' }],
      { duration: 600, delay: 550 + i * 90, easing: 'ease-out', fill: 'backwards' });
  }
}

/** Folded paper bursts from the middle and then sinks, turning over on its way. */
function throwPaper(party: HTMLElement, count: number): void {
  const { clientWidth: width, clientHeight: height } = party;
  for (let i = 0; i < count; i++) {
    const piece = el('span', '', `paper-piece ${COLOURS[i % COLOURS.length] ?? ''} ${SHAPES[i % SHAPES.length] ?? ''}`);
    const angle = Math.random() * 2 * Math.PI;
    const x = Math.cos(angle) * width * (0.2 + 0.35 * Math.random());
    const y = -height * (0.08 + 0.34 * Math.random());
    const turn = (): number => Math.round((Math.random() - 0.5) * 900);
    party.append(piece);
    const flight = animate(piece, [
      { transform: 'scale(.2)', easing: 'cubic-bezier(.1, .7, .4, 1)' },
      { transform: `translate(${x}px, ${y}px) rotate(${turn()}deg) rotateX(${turn()}deg)`, offset: 0.28, easing: 'ease-in' },
      { transform: `translate(${x * 1.25}px, ${height * 0.62}px) rotate(${turn()}deg) rotateX(${turn()}deg)` },
    ], { duration: 2200 + Math.random() * 1300, delay: 250 + Math.random() * 350, fill: 'both' });
    if (flight === null) piece.remove();
    else flight.addEventListener('finish', () => piece.remove());
  }
}

/** Covers the result for a moment. It goes away with the screen it lies on, by a tap or by itself. */
export function celebrate(screen: HTMLElement, text: UiText, id: PartyId, facts: string, then: () => void): void {
  const { ms, pieces, flowers } = PARTIES[id];
  const party = el('div', '', `party party-${id}`);
  // The result below says the same to a screen reader.
  party.setAttribute('aria-hidden', 'true');
  const stage = el('div', '', 'party-stage');
  const badge = rosette();
  const banner = el('div', '', 'party-banner');
  banner.append(el('strong', text.t(`party.${id}`)), el('span', facts));
  stage.append(badge.node, banner);
  party.append(stage);
  screen.append(party);
  badge.open();
  growFlowers(stage, flowers);
  throwPaper(party, pieces);
  animate(party, [{ opacity: 0 }, { opacity: 1 }], { duration: 150 });
  animate(banner, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1.06)', offset: 0.7 }, { transform: 'none' }], { duration: 420, delay: 480, easing: 'ease-out', fill: 'backwards' });

  let isLeaving = false;
  const leave = (): void => {
    if (isLeaving) return;
    isLeaving = true;
    const end = (): void => {
      const isShown = party.isConnected;
      party.remove();
      if (isShown) then();
    };
    const fade = animate(party, [{ opacity: 1 }, { opacity: 0 }], { duration: LEAVE_MS, fill: 'forwards' });
    if (fade === null) end();
    else fade.addEventListener('finish', end);
  };
  party.addEventListener('click', leave);
  whenStillShown(party, ms, leave);
}
