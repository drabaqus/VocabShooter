# 0008 — Varied rounds

Date: 2026-12-25 · Status: accepted

## Context

Every question looked the same: a word, three meanings, shoot one. The owner found it dull.

## Decision

- The mode still chooses the word. How it is asked is a `QuestionKind` in
  `src/core/questions/`: meaning, reverse, listen or spelling. New words are always asked the
  plain way, and no way is used twice in a row when there is a choice.
- `PowerUp` changes the rules for one question. It is earned by right answers in a row and
  starts on its own, because the player's finger is busy aiming.
- The session also handles the golden question, swapping options and the boss. All of it
  comes from `ModeContext.variety`; without it, as in the level test, a round is plain.
- An escaped boss costs nothing, and none of this gives coins: those only come from learning.

## Consequences

- `PowerUp.durationMs`, an unused placeholder, is gone.
- Every kind of question counts the same for the memory of a word.
- Words with two spellings or a sound-alike must be listed in `src/config/variety.ts`, or a
  right answer could be called wrong. New packs need a look at this list.
