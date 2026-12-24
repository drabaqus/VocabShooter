# Vocab Shooter

A mobile-first three-lane shooter for learning vocabulary. An English word appears;
three translations fall down three lanes; tap the lane with the right one.

First target: English A1 for Persian speakers. Read **[AGENTS.md](AGENTS.md)** before
contributing.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
```

Checks (all must pass before a PR, CI runs the same):

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

## Play

- The cannon fires on its own; it follows your finger smoothly (or 1–3 / hold ←→).
- Rest between two options and the bullets hit nothing: a safe spot to think.
- An option is chosen after 10 hits; it grows as it is hit, then turns green or red.
- Right answer: points, with a bonus for streaks. Wrong answer or a missed word: lose a life.
- Words you are about to forget come first; new words are limited per day.
- Daily goal: 20 correct answers. Reach it every day to keep the streak.
- Words fall a little faster after each question.

## Add content

- **New word pack:** drop a JSON file in `content/packs/` (format in AGENTS.md §5).
- **New UI language:** drop `content/locales/<lang>.json` (copy `fa.json`) and add that
  language to the packs' `translations`.

No code change is needed for either.

## Deploy

Every push to `main` is published to GitHub Pages by `.github/workflows/deploy.yml`.
One-time setup: repo **Settings → Pages → Source: GitHub Actions**.
