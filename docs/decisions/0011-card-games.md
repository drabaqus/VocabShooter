# 0011 — Card games

Date: 2026-12-25 · Status: accepted

## Context

All games so far shoot. The owner wants one that feels different: joining words with meanings.

## Decision

- Card games are HTML, not a Phaser scene: they are text and buttons, so right-to-left text,
  large fonts and screen readers work without extra code.
- The rules are pure code in `src/core/pairs.ts`; `src/ui/PairsScreen.ts` only draws its events.
- They stand in `CARD_GAMES`, next to the shooting games, and share the result screen, word
  memory, coins, daily goal and best scores.
- A word counts once per game: wrong at its first mistake, right when joined without one. The
  last pair of a board does not count for the word memory, because nothing else is left.
- Word building (`src/core/letters.ts`) accepts only the right next letter. One slip per word is
  forgiven; with more, the word counts as missed and comes back for review sooner.

## Consequences

- There is no pause screen. Leaving goes home, and answers given so far are kept.
