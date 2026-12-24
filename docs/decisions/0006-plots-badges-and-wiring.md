# 0006 — Plots, badges and the wiring folder

Date: 2026-12-24 · Status: accepted

## Context

A simulated player reached the last farm level and could buy everything in 2–3 weeks, and the
first four days had no reward to look forward to. `main.ts` had also grown past 250 lines.

## Decision

- Every learning goal is a plot (`GOALS` → `FARM_RULES.plotIds`). A word grows in the plot of
  every goal its pack names; packs without a goal grow in the base plot.
- The base plot and the plot of the player's goal are open. Others are bought with coins,
  each one dearer than the last.
  Buying never locks learning: changing the goal is free and brings the same words.
- A plot has its own level by the most flowers it ever had. Levels never drop and pay coins.
- A plot can be played by itself: its words up to the player's level, so that a plot without
  words of a high level still works.
- Badges are data: a stat and a target. Earned badges are kept forever and pay coins once.
  Existing players get the badges they already deserve.
- Farm levels go up to ten, with more decorations for the later ones.
- New fields of the saved farm are optional; older saves keep working.
- `src/wiring/` holds helpers of `main.ts` that connect services, content and config. It may
  import every layer; nothing but `main.ts` imports it.

## Consequences

- A new goal is a new plot, and a new badge is one config entry, both without new code.
- Customer orders that use harvested crops can build on plots later.
