import { DECORATIONS } from '../config/farm';
import { HELPERS, type HelperId } from '../config/upgrades';
import type { FarmView } from '../services';
import { button, el } from './dom';
import { write } from './icons';
import type { SayWord } from './listenButton';
import { elephant, type Elephant } from './mascot';
import { move } from './motion';
import { thingArt } from './thingArt';
import type { WordInfo } from './pages/MenuPage';
import type { SoundSwitch } from './soundButton';
import { plantArt } from './plants';

const BED_PLACES = 7;
const BUBBLE_MS = 2800;
/** The thing makes its own sound first. */
const WORD_DELAY_MS = 500;

/** Thirsty plants first, because they need the player; then the grown ones. */
function bedPlants(words: readonly WordInfo[]): WordInfo[] {
  const rank = ({ plant }: WordInfo): number => Number(plant.thirsty) * 2 + Number(plant.stage === 'flower');
  return [...words].sort((a, b) => rank(b) - rank(a)).slice(0, BED_PLACES);
}

export interface FarmTalk {
  readonly sayWord: SayWord;
  /** What a thing is called in the taught language, if known. */
  nameOf(id: string): string | undefined;
  /** Those the player has. */
  readonly helpers: readonly HelperId[];
}

/** The farm as a place: what was bought, the elephant and the player's own plants. Everything answers a tap. */
export function farmScene(owner: Elephant & { readonly sound: SoundSwitch }, farm: FarmView, words: readonly WordInfo[], { sayWord, nameOf, helpers }: FarmTalk): HTMLElement {
  const { text } = owner;
  const scene = el('div', '', 'farm-scene');
  const bubble = el('p', '', 'scene-bubble');
  bubble.setAttribute('aria-live', 'polite');
  bubble.hidden = true;
  let timer = 0;
  const say = (message: string): void => {
    write(bubble, message);
    bubble.hidden = false;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      bubble.hidden = true;
    }, BUBBLE_MS);
  };
  const piece = (id: string, name: string, picture: HTMLElement, onTap: (picture: HTMLElement) => void): HTMLElement => {
    const node = button('', 'piece', () => onTap(picture));
    node.dataset.piece = id;
    node.setAttribute('aria-label', name);
    node.append(picture);
    return node;
  };

  /** Names a thing in the taught language, so that playing here teaches too. */
  const tell = (id: string, meaning: string): void => {
    const word = nameOf(id);
    say(word === undefined ? meaning : text.t('farm.plant', { word, answer: meaning }));
    if (word !== undefined && owner.sound.isOn()) window.setTimeout(() => sayWord(word), WORD_DELAY_MS);
  };

  if (!farm.owned.includes('house')) {
    const name = text.t('farm.shed');
    scene.append(piece('shed', name, thingArt('shed', '🏚️'), (picture) => {
      move(picture, 'bounce');
      owner.play('knock');
      tell('shed', name);
    }));
  }
  for (const { id, icon, move: moveId, sound } of DECORATIONS.filter((item) => farm.owned.includes(item.id))) {
    const name = text.t(`decoration.${id}`);
    scene.append(piece(id, name, thingArt(id, icon), (picture) => {
      move(picture, moveId);
      owner.play(sound);
      tell(id, name);
    }));
  }

  for (const id of helpers) {
    const { icon, move: moveId, sound } = HELPERS[id];
    const name = text.t(`helper.${id}`);
    const picture = thingArt(id, icon);
    scene.append(piece(id, name, picture, () => {
      move(picture, moveId);
      owner.play(sound);
      tell(id, name);
    }));
  }

  const pond = thingArt('pond', '');
  pond.classList.add('pond');
  const home = el('div', '', 'piece');
  home.dataset.piece = 'elephant';
  home.append(elephant(owner, say));
  const bed = el('div', '', 'farm-bed');
  const plants = bedPlants(words);
  bed.append(...plants.map(({ id, plant, prompt, answer, spoken }) => {
    const art = plantArt(id, plant);
    const node = button('', 'bed-place', () => {
      move(art, 'sway');
      say(text.t(plant.thirsty ? 'farm.plant.thirsty' : 'farm.plant', { word: prompt, answer }));
      sayWord(spoken);
    });
    node.setAttribute('aria-label', prompt);
    node.append(art);
    return node;
  }), ...Array.from({ length: BED_PLACES - plants.length }, () => el('span', '', 'bed-place empty')));
  scene.prepend(pond);
  scene.append(home, bed, bubble);
  return scene;
}
