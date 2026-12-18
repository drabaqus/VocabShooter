# 0001 — Stack and architecture for the MVP

Date: 2026-12-18 · Status: accepted

## Context

Vocab Shooter must start small (one pack, one language, one mode) but grow into many
languages, modes, power-ups, accounts and store apps without rewrites (AGENTS.md §1).

## Decision

- **Stack** as in AGENTS.md §2: TypeScript (strict), Vite, Phaser 3, Vitest, GitHub Pages.
  Versions: TypeScript 6.0 (typescript-eslint does not support 7 yet), Phaser 3.90
  (Phaser 4 exists but AGENTS.md fixes Phaser 3), Vite 8, Vitest 5, ESLint 10.
- **Layers** as in AGENTS.md §3. ESLint enforces the core boundary: files in `src/core`
  may not import Phaser or other layers, and may not use `window`, `document`,
  `localStorage`, `fetch`, `Math.random` or `Date.now`.
- **Game loop in core.** `GameSession` owns all rules; time comes in through `tick(dtMs)`,
  input through `shoot(lane)`, and it returns events. The Phaser scene only draws state
  and reacts to events, so gameplay is fully unit-tested without a browser.
- **Content is bundled by glob.** `src/content/bundled.ts` uses `import.meta.glob` on
  `content/packs/*.json` and `content/locales/*.json`, so adding a pack or language is
  adding a file. Packs go through `migratePack` then `validatePack`; bad data is logged
  and skipped.
- **UI text interface in core.** `UiText` (`lang`, `dir`, `t()`) is a core type so `ui`
  depends on core only; `content` builds it from a locale. Numbers are formatted per
  locale (Persian digits for `fa`).
- **Text direction per word**, detected from the first strong character, so a word renders
  correctly whatever language it is in, without a language table.
- **DOM for menus, canvas for play.** Text-heavy screens are HTML (free RTL layout,
  accessibility); the lanes are Phaser.
- **Font:** Vazirmatn (OFL) via `@fontsource/vazirmatn`, self-hosted in the build, covers
  Persian, Arabic and Latin.

## Consequences

- Phaser is ~318 kB gzipped and is split into its own cached chunk.
- Phaser's RTL text adds small hidden canvases to the DOM; harmless.
- GitHub Pages must be set to "Source: GitHub Actions" once in repo settings.
- `StorageService` is async from the start so a server implementation can replace
  localStorage later without touching callers.
