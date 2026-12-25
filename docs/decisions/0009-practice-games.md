# 0009 — Games in the practice tab

Date: 2026-12-25 · Status: accepted

## Context

Rounds became varied (ADR 0008), and the owner wants more kinds of games next to the daily round.

## Decision

- A practice game is data in `src/config/games.ts`: which known words it asks, and what it
  changes in the rules and the twists. The session, scene and result screen are shared.
- New building blocks in core: a time limit, a boss for the whole round, and `askOnly`, which
  limits the words that are asked while all words still serve as wrong options.
- `plants` gives a round something to defend. Losing all of them does not end the round: the
  owner found lives stressful, so they only count for the result.
- These games never teach new words. That stays the job of the normal round.
- The clock only runs while options fall. A mistake costs its answer, not reading time.

## Consequences

- A game that needs another way of playing (cards, falling letters) is not such an entry; it
  needs its own mode or scene.
- Answers count for the word memory and the daily goal like any other.

Amended: shooting games are open from the start and also bring new words, see the amendment in ADR 0003.
