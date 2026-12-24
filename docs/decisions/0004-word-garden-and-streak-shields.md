# 0004 — Word garden and streak shields

Date: 2026-12-24 · Status: accepted

## Context

Players need a reason to come back that shows real learning, without lives, losing or rivals.
One missed day set a long streak back to zero, which makes people give up.

## Decision

- Every answered word is a plant: sprout, bud, flower. The stage comes from the word memory
  (ADR 0003) and is not stored, so it cannot drift from it. Only strong words flower.
- A word that is due for review looks thirsty. Plants never die.
- "Water" starts a round of the due words of all levels and goals, at most one normal round.
- A streak shield covers one missed day. Players start with one, earn one for every 5 days
  the goal is reached, and keep at most two. Shields are used by themselves.
- A protected day does not add to the streak. If more days were missed than shields can cover,
  the streak starts over and the shields are kept.
- Shields are an optional field of the saved daily progress; older saves get the first shield.

## Consequences

- Normal rounds still ask only words of the chosen level, so words of other levels are
  reviewed through the garden.
- The plants are emoji for now. `src/ui/plants.ts` is the one place to replace with artwork.
