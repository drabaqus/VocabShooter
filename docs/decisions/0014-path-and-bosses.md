# 0014 — Path of steps and different bosses

Date: 2026-12-25 · Status: accepted

## Context

Every round felt the same and led nowhere. The owner wants the shooting game to stay the centre.

## Decision

- "Start" plays the next step of an endless path. Lands have six steps and a boss at the end; after
  the last land they repeat with stronger bosses, up to a limit.
- Steps only use shooting games. Card games stay in the practice tab.
- The path decides the kind of round, never the words: those still come from the level, the goal and
  the review schedule. When a player knows too few words for a game, new ones are mixed in, so the
  path never blocks.
- Each step has one easy goal. Missing it costs nothing.
- A boss is data: a set of `VarietyRules` plus a picture and texts. Two rules are new, a shield and
  fading options, and any round can use them.
- Only the number of finished steps is saved, per taught language. Two devices keep the higher one.

## Consequences

- Lands and steps may only be added at the end, or players would jump to another place.
- With new lands at the end, players in a later lap move to another land. That is acceptable.
