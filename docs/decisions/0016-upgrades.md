# 0016 — Upgrades for the cannon and helpers

Date: 2026-12-25 · Status: accepted

## Context

Bosses get stronger with every lap, but the player did not, and coins only bought decorations.

## Decision

- Coins buy levels of the cannon and of helper animals. Coins still only come from learning.
- An upgrade makes games easier but never answers: the player must still know the word. The level
  test ignores upgrades.
- Every effect is a number in `VarietyRules` or `GameRules`. The core does not know what a dog is, and
  a new helper that uses an existing rule is only an entry in `src/config/upgrades.ts`.
- Bought levels are part of the farm, by id. Two devices keep the higher level of each.

## Consequences

- Prices and strengths can be tuned in one file, but levels that were sold should not get weaker.
- Selling coins for money would need a server that counts them; now they are counted on the device.
