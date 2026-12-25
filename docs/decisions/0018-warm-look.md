# 0018: Warm look, new font and one road on the home screen

## Context

The owner found the yellow of the paper look (ADR 0017) glaring, the night theme too dark, the font
plain, and the zigzag road on the home screen squeezed between three panels.

## Decision

- Day is warm pale pink, night is a light lilac dusk. Yellow is only used for small things. The
  landscapes are the same pictures in softer colours; at night they are still multiplied with `--light`.
- The tab strip is light in both themes, because its pictures are made for light paper.
- The font is Baloo Bhaijaan 2 (`@fontsource-variable/baloo-bhaijaan-2`, OFL), one variable file for
  Persian and one for Latin, instead of Vazirmatn. Its Persian zero is a dot that reads like a full
  stop, so `src/ui/fonts/zero.woff2` replaces that one character with the ring of Vazirmatn (OFL).
- The home screen shows one road, drawn by code from a few numbers: it winds from the start button up
  to the boss and gets narrower. What the panels said moved to the button, the elephant and a ring.
- Every thing with an id has one picture, `src/ui/paper/things/<id>.webp`. The older sheets are gone.

## Consequences

- A new decoration, helper, goal or badge needs one file and no code for its picture.
- The streak and its shields are no longer on the home screen; the ring opens the profile with them.
