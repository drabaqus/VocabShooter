# 0019: Two buttons, one shot for every tap

## Context

The cannon fired on its own while a finger was down. The owner tried four ways to aim and fire in a
small test: tapping an option, one fire button, two buttons, and a barrel that turns. Two buttons, one
thumb steering and the other tapping, was clearly the most fun. One button was dull, and the turning
barrel drew the eyes away from the words.

## Decision

- `FIRING` in `src/config/game.ts` lists the ways to fire: `buttons` (the default), `tap` for one hand,
  and `hold`, the old one. Two properties say how each works, so nothing switches on an id.
- Every tap is one shot. `src/core/trigger.ts` keeps at most two taps waiting, limits how close shots
  can be (`tapIntervalMs`), waits until the cannon is in place, and keeps the start of a question quiet.
- The old saved values `auto` and `button` are not read any more, so everyone starts with two buttons.
- The canvas becomes as tall as the phone allows, up to the room the buttons need. Only on short
  screens is the field drawn smaller.
- `src/ui/GameControls.ts` holds everything about fingers and keys; `GameScene` only draws and reacts.
- A better cannon shortens the least time between tapped shots, as it does for the held trigger.

## Consequences

- How fast a player breaks an option depends on their hand. The number of hits still depends on how
  well they know the word.
- Better cannons help tapping players less than those who hold. Turbo, the next step, can balance this.
- Vibration needs a browser that has it; the setting is hidden elsewhere.

## Changed after playing

- With two buttons a finger on the field does nothing. At first it aimed, so a thumb that missed the
  fire button by a little pulled the cannon to its side.
- While one finger steers, any other one on the lower part of the screen fires.
- Shots also leave while a result is shown and hit nothing. Before, more than half of all taps in a
  round did nothing, which felt like a broken button.
