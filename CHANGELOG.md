# Changelog

All notable changes to this project are documented here.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## Unreleased

### Added

- `AGENTS.md` (project guide for all agents) and `CLAUDE.md` pointing to it.
- Project skeleton: Vite + TypeScript (strict) + Phaser 3, Vitest, ESLint with
  layer-boundary rules, folders as in AGENTS.md §3.
- Core: seeded RNG, distractor picking, `GameSession` (lanes, lives, score, streak,
  falling speed-up), `GameMode` registry with the `classic` mode, empty `PowerUp` registry.
- Content: pack schema migrations, pack and locale validation, auto-bundling of
  `content/packs/*.json` and `content/locales/*.json`.
- Services: `StorageService` (localStorage and in-memory), no-op `AnalyticsService`
  and `AudioService`.
- UI: portrait three-lane Phaser scene with touch and 1–3 key input, RTL-aware HUD,
  DOM start and game-over screens, best score saved locally, Vazirmatn font.
- Content: `en-a1-core` pack (53 words, Persian translations) and Persian locale.
- CI (lint, typecheck, test, build on every PR) and GitHub Pages deployment from `main`.
- ADR 0001: stack and architecture.
