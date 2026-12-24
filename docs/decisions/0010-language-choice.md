# 0010 — Choosing the taught language

Date: 2026-12-25 · Status: accepted

## Context

Spanish comes next to English. Until now the taught language was a fixed setting.

## Decision

- The languages on offer come from the packs: every language with a playable level for the
  player's native language. With only one, no choice is shown.
- Changing the language saves the choice and loads the page again. Word library, voice, texts and
  modes are all built for one language, so nothing can mix two of them.
- Kept per language: word memory and level. Shared: goal, daily plan, streak, coins, farm, badges
  and best scores. A player has one farm, whatever they learn.
- UI texts name the language with `{language}`, which `createUiText` fills everywhere.

## Consequences

- Farm numbers count the words of the current language, but the farm keeps the highest numbers it
  ever saw, so switching never takes a level or badge away.
- New words per day are counted per language, so learning two languages means two portions.
- Plots of goals without words in a language are hidden there.
- `twoSpellings` and `soundAlike` are not per language. An English entry that is also a Spanish
  word is only asked in fewer ways.
