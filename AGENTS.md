# AGENTS.md — Vocab Shooter

Guide for every AI agent and human working in this repo (Claude Code, Jules, Codex, ChatGPT).
Read this whole file before changing anything. If a change would break a rule here, stop and
propose the change to this file in the PR instead.

## 1. What we are building

A mobile-first web game: a three-lane shooter for learning vocabulary.
A prompt word appears; three answer options fall down three lanes; the player shoots the
correct lane. First target: learning **English** (CEFR levels A1–C2) from **any native
language**, starting with Persian.

The app will grow. Expected future additions (design for them now, build none of them yet):
more native and target languages, new game modes, power-ups, user accounts, a backend,
leaderboards, payments, Android/iOS store apps, analytics, sound/voice.

**Main rule: adding one of these later must mean adding new files or new data, not
rewriting existing code.**

## 2. Stack (do not change without an ADR, see §9)

- TypeScript (strict), Vite, Phaser 3 for rendering
- Vitest for tests
- Static hosting on GitHub Pages (deployed by GitHub Actions from `main`)
- Later, store apps via Capacitor wrapping the same web build (no rewrite)
- No server of our own. Optional accounts use Firebase Authentication and Firestore, loaded only for
  players who sign in (ADR 0013)

## 3. Architecture: four layers, one direction

```
src/
  core/       pure game logic: no Phaser, no DOM, no localStorage, no fetch
  content/    loading + validating word packs and locales
  services/   adapters to the outside world (storage, analytics, audio, later API/auth)
  ui/         Phaser scenes and DOM menus; the only place that draws
  config/     game settings (speeds, lane count, scores, timings)
  wiring/     helpers of main.ts that connect the layers; only main.ts imports them (ADR 0006)
  main.ts     wiring: builds services, loads content, starts ui
offline/      service worker and the build step that lists its files (ADR 0015)
content/
  packs/      word packs (JSON)
  locales/    UI text per language (JSON)
  things/     what things on the farm are called in each taught language (JSON)
docs/
  decisions/  ADRs
tests/
```

Dependencies only point inward: `ui → core`, `ui → services`, `content → core types`.
`core` imports nothing from the other layers. This keeps the game logic testable and
lets us swap Phaser, storage or hosting without touching it.

## 4. Extension points (how future features plug in)

| Future feature | How it is added |
|---|---|
| New native language | add `content/locales/<lang>.json` + translations in packs. No code change |
| New taught language | add a pack, its name as locale text `language.<code>`, `content/things/<code>.json` with the names of the farm's things, and its accents to `SPEECH_LOCALES` in `src/config/speech.ts`. The choice appears by itself (ADR 0010) |
| New CEFR level / topic | add a pack or entries. No code change |
| New game mode | add a file in `src/core/modes/` implementing `GameMode`, register it in `src/core/modes/index.ts` |
| Game in the practice tab | add an entry to `PRACTICE_GAMES` in `src/config/games.ts` + a best score key in `src/config/settings.ts` and `main.ts` + locale texts `game.<id>` and `game.<id>.about` (ADR 0009) |
| Card game in the practice tab | add an entry to `CARD_GAMES` in `src/config/games.ts`, its rules in `src/core/`, its screen in `src/ui/`, and register it in `cardGames` in `src/wiring/cards.ts` + best score key and locale texts as above (ADR 0011) |
| Power-up | implement `PowerUp` in `src/core/powerups/`, register it in `index.ts`, add its id to `powerUpIds` in `src/config/variety.ts` + a picture for its emoji in `src/config/icons.ts` + locale text `power.<id>` (ADR 0008) |
| Way to ask a word | implement `QuestionKind` in `src/core/questions/`, register it; the UI only reads the fields of `Question` (ADR 0008) |
| Golden word, swapping options, how often | edit `src/config/variety.ts` |
| Boss | add an entry to `BOSSES` in `src/config/bosses.ts`, its picture `src/ui/views/bosses/<id>.webp` + locale texts `boss.<id>` and `news.boss.<id>` (ADR 0014); one with a turning part goes in `TURNING_BOSSES` in `src/ui/views/bossPictures.ts` |
| Land of the path | add an entry at the end of `LANDS` in `src/config/path.ts` + locale text `land.<id>` |
| Kind of step | add an entry to `STEP_KINDS` in `src/config/path.ts`, its round in `src/wiring/rounds.ts` + locale texts `step.<id>` and `step.<id>.goal` |
| Word that sounds like or is spelled like two | add it to `soundAlike` or `twoSpellings` in `src/config/variety.ts` |
| Learning rules (review spacing, new words per day, daily goal) | edit `src/config/learning.ts`; the model is in `src/core/learning/` (ADR 0003) |
| Learning goal | add an entry in `src/config/goals.ts` + its picture `src/ui/paper/things/<id>.webp` + locale text; it also becomes a farm plot; its words are packs whose `topics` name the goal id. Packs that name no goal are base words for everyone |
| Garden plant look | edit `src/ui/plants.ts`, `src/ui/paper/plants.webp` and `.plant-art` in `src/ui/styles.css`; growth rules are in `src/core/learning/garden.ts` |
| Cannon level | edit `CANNON_LEVELS` in `src/config/upgrades.ts`; its looks are `CANNON_SKINS` in `src/config/theme.ts` (ADR 0016) |
| Rapid fire | `RAPID` in `src/config/upgrades.ts`; anything else that is bought is a new entry in `UPGRADES` in `src/wiring/upgrades.ts` (ADR 0020) |
| Helper animal | add an entry to `HELPERS` in `src/config/upgrades.ts` + its picture `src/ui/paper/things/<id>.webp` + locale texts `helper.<id>` and `helper.<id>.about` + its name in every `content/things/*.json`; a new kind of help is a new rule in `src/core/variety.ts` (ADR 0016) |
| Farm decoration | add an entry to `DECORATIONS` in `src/config/farm.ts` (it names how the thing moves and sounds when tapped; moves are in `src/ui/motion.ts`) + its picture `src/ui/paper/things/<id>.webp`, its place in `src/ui/farm.css` + locale text `decoration.<id>` + its name in every `content/things/*.json` |
| Badge | add an entry to `BADGES` in `src/config/farm.ts` + its picture `src/ui/paper/things/<id>.webp` (the medal is drawn around it) + locale text `badge.<id>`; a new kind of number goes in `src/core/farm/badges.ts` |
| Daily farm order | add an entry to `ORDER_KINDS` in `src/core/farm/orders.ts`, its size in `src/config/farm.ts` + locale text `orders.<id>` (ADR 0005) |
| Page or bottom tab | add a file in `src/ui/pages/` implementing `MenuPage`, register it in a tab in `src/ui/pages/index.ts` + locale text `tab.<id>` for a new tab (ADR 0007) |
| Colours, new theme | DOM colours are variables in `src/ui/theme.css`, canvas colours are in `src/config/theme.ts`; never write a colour elsewhere in new code |
| Mascot picture | replace the parts in `src/ui/paper/elephant/`; their places and movements are in `src/ui/mascot.css`; `trunk.webp` is a strip of twelve pictures from hanging to raised, and `NOZZLE` in `src/ui/mascot.ts` says where its end is, so water leaves it there; its words are locale texts `mascot.*` |
| Font | the variable font imported in `src/main.ts`, its name in `src/config/layout.ts` and `src/ui/styles.css` (ADR 0018) |
| Road on the home screen | its shape and the places of the steps are numbers at the top of `src/ui/pathMap.ts` (ADR 0018) |
| Icon | add its picture to `src/ui/paper/icons/` and its emoji to `src/config/icons.ts`; texts and settings keep the emoji (ADR 0017) |
| Picture in the game | add it to `src/ui/paper/parts/` and to `PARTS` in `src/ui/views/textures.ts`, its size to `src/config/layout.ts`; pictures hold no text |
| Sound effect | add an entry to `SOUNDS` in `src/config/sounds.ts`, play it by id through `AudioService` |
| Pronunciation (accent, speed) | edit `src/config/speech.ts`; recorded or paid voices are a new `SpeechService` |
| Speed on the button in the game | `SPEEDS` in `src/config/game.ts` + locale texts `settings.speed.<id>` and `news.speed.<id>` |
| Way to fire | add an entry to `FIRING` in `src/config/game.ts` + a guide of the same id in `GUIDES` + locale text `settings.firing.<id>`; when shots leave is in `src/core/trigger.ts`, fingers and keys are in `src/ui/GameControls.ts` (ADR 0019) |
| Guide shown before a game | `GUIDES` in `src/config/guides.ts` + locale texts `guide.<id>.<line>`; which round has which guide is in `src/wiring/guides.ts` |
| Panel over a screen | open it with `Sheet` in `src/ui/Sheet.ts`; the phone's back button closes it |
| Lane count, speed, scoring | edit `src/config/`, never hard-code numbers in logic |
| New saved value | add its key to `STORAGE_KEYS` and say in `src/wiring/backup.ts` how two devices are merged (ADR 0012) |
| Another server or database | implement `CloudBackend` in `src/services/cloud/` and load it in `src/wiring/account.ts`; `core` and `ui` unchanged (ADR 0013) |
| Analytics / ads / payments | new service behind an interface in `src/services/` |
| Contact address | `src/config/contact.ts`; the questions players get are locale text `feedback.letter` |
| Another way to sign in | add it to `AccountService` in `src/services/cloud/`; the game works signed out by default |
| Who may read or write online data | `firestore.rules`; changes only count after the owner publishes them in the Firebase console |
| What is saved for playing offline | `offline/plugin.ts`; new files of the build are included by themselves (ADR 0015) |
| Store app | Capacitor wrapper around `dist/`; no game code changes |

Registries (modes, power-ups) are plain maps of `id → implementation`. Nothing in `ui` may
`switch` on a mode id or power-up id.

## 5. Content model (most important for long-term stability)

Words are stored by **concept**, not by language pair, so any language can be prompt or
answer:

```json
{
  "schemaVersion": 1,
  "id": "en-a1-core",
  "targetLanguage": "en",
  "level": "A1",
  "topics": ["daily-life"],
  "items": [
    {
      "id": "apple",
      "target": { "text": "apple", "pos": "noun" },
      "translations": { "fa": "سیب", "fi": "omena", "ar": "تفاحة" },
      "distractorHints": ["fruit"]
    }
  ]
}
```

- Every pack has `schemaVersion`. When the format changes, bump it and write a migration in
  `src/content/migrations/`; never break old packs.
- Item ids are stable and unique across all packs of one target language: the player's word
  memory is stored by id. Never rename an id or reuse it for another word.
- Packs are validated at load time (schema check). Invalid entries are skipped and logged,
  never crash the game.
- Distractors are chosen by code from the same pack/level, not stored by hand.
- Optional `target.spoken` is what the voice says when the text alone could be read in two
  ways: `"to live"`, `"the wind"`, `"a permit"`. Add it to every such word.
- Optional fields (audio, image, example sentence) may be added later; code must treat
  unknown and missing optional fields safely.

## 6. UI text and languages

- No user-visible text in code. All strings come from `content/locales/<lang>.json` by key.
- Support RTL (fa, ar) from day one: direction comes from the locale file, layout must
  mirror correctly.
- Fonts must cover Persian/Arabic script.

## 7. Code rules

- TypeScript `strict`; no `any` without a comment explaining why.
- Interfaces for every service (`StorageService`, `AudioService`, `AnalyticsService`…);
  code depends on the interface, `main.ts` picks the implementation.
- Small files (aim < 200 lines), one responsibility each.
- No magic numbers or strings in logic: use `src/config/` or constants.
- Names in English. Comments explain *why*, not *what*.
- Deterministic core: randomness comes from an injected RNG so tests can seed it.
- Mobile first: touch controls, portrait layout, 60 fps target on mid-range phones,
  assets kept small.

- Personal data: store nothing online beyond what the privacy page (locale texts `privacy.*`) says.
  Whoever stores more changes that page, `firestore.rules` and the deletion in the same PR.

## 8. Tests and checks

- Every `core` and `content` module has unit tests. UI needs no unit tests in the MVP.
- Before opening a PR: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`
  must all pass. CI runs the same on every PR.

## 9. Workflow for multiple agents

- `main` is always deployable. Nobody pushes to `main` directly.
- One branch per task, named `<agent>/<short-task>`, e.g. `claude/lane-input`,
  `jules/pack-validator`.
- One task = one small PR with a short description: what, why, how to test.
- Do not refactor code outside your task. If you think it needs it, say so in the PR.
- Big decisions (new library, new folder, format change) get a short ADR in
  `docs/decisions/NNNN-title.md`: context, decision, consequences.
- Update `CHANGELOG.md` under "Unreleased" in every PR.
- Keep this file current: if you add an extension point or rule, document it here
  in the same PR.

### Tools and their entry files

This file is the single source of truth. Tool-specific files only point here; never put
rules in them, or the agents will drift apart.

| Tool | Reads | Branch prefix |
|---|---|---|
| Claude Code | `CLAUDE.md` → `@AGENTS.md` | `claude/` |
| OpenAI Codex | `AGENTS.md` (native) | `codex/` |
| Google Antigravity | `AGENTS.md` (native) + `.agents/rules/project.md` (pointer) | `antigravity/` |
| Jules | `AGENTS.md` (native) | `jules/` |
| Humans | `AGENTS.md`, `README.md` | `<name>/` |

### Working alongside other agents

- Setup for any agent or cloud sandbox: Node 22 (`.nvmrc`), then `npm ci`. No secrets or
  network access are needed to build or test.
- Start every task from the latest `main`. Before starting, look at open PRs; if one
  touches the same files, wait for it or pick another task.
- Never push to another agent's branch. To build on unmerged work, branch from it and
  say so in the PR.
- `CHANGELOG.md` conflicts are expected when PRs run in parallel: keep both entries.
- Do not reformat files you did not need to change; `.editorconfig` and `.gitattributes`
  (LF line endings) keep editors from creating noise diffs.

## 10. Out of scope for the MVP

Own backend, payments, ads, leaderboards, store builds. Leave the interfaces ready;
do not implement them.
