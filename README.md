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

- Touch and hold to fire; the cannon follows your finger. Lift it to stop and think.
- Keyboard: hold Space to fire, aim with 1–3 or ←→.
- An option cracks as it is hit and breaks when it has taken enough; that is your answer. Until then you can switch.
- Learning makes the cannon stronger: a new or missed word takes 10 hits, a word you are learning 8, a strong word 5.
- After an answer you see the English word of the option you chose, so mistakes teach too.
- Right answer: points, with a bonus for streaks. A round is 10 words and mistakes never end it; missed words come back.
- Words you are about to forget come first; new words are limited per day.
- Daily goal: 20 correct answers. Reach it every day to keep the streak.
- ☰ or the phone's back button pauses the game.
- Your farm shows every word as a plant. Water the thirsty ones to review them, earn coins,
  fill daily orders, open new plots, collect badges and decorate the farm.
- ☰ opens your profile, word list, learning path (choose a level) and game speed.
- Words fall a little faster after each question.

## Add content

- **New word pack:** drop a JSON file in `content/packs/` (format in AGENTS.md §5). Name a goal
  such as `work` in `topics` to show it only to players with that goal.
- **New UI language:** drop `content/locales/<lang>.json` (copy `fa.json`) and add that
  language to the packs' `translations`.

No code change is needed for either.

## Deploy

Every push to `main` is published to GitHub Pages by `.github/workflows/deploy.yml`.
One-time setup: repo **Settings → Pages → Source: GitHub Actions**.
