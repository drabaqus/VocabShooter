# 0020: Firing grows in steps

## Context

With two buttons (ADR 0019) the owner found that steering and tapping at once asked too much, and
that options fell too fast for it. Cannon levels, which make shots faster, meant little to someone who taps.

## Decision

- A tap is one shot, and a finger that stays goes on firing calmly. Tapping stays the faster way at first.
- Rapid fire is bought once, early and cheaply. It speeds up the held trigger, in every way to fire, and
  the cannon levels multiply it. `leastIntervalMs` keeps fast games within reason.
- A finger is always needed: a cannon that fires alone would hit wrong options on its way.
- `FIRING` has a factor for the fall time, so two thumbs get more time than one finger.
- No word breaks with a single shot, since a stray one would then answer.

## Consequences

- Words that are being learned and words that are known well now both take two shots.
- Turbo is planned as the next step to buy: a button of its own, charged by hits.
