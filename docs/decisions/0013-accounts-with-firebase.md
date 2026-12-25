# 0013 — Optional accounts with Firebase

Date: 2026-12-25 · Status: accepted

## Context

Players lose progress with their phone. The backup file (ADR 0012) helps, but needs care. The owner
wants sign-in with Google, very secure data, little data and no costs.

## Decision

- Firebase Authentication (Google only) and Firestore, on the free plan without a payment card.
  When a free limit is reached, saving stops and the game goes on.
- The library is loaded with `import()` only for players who sign in or are signed in. We use
  Firestore Lite, which is enough for reading and writing one document. No Google Analytics.
- One document per player, `players/<account id>`: the text of a backup, a version number and the
  time. No name or email in it; those stay in the sign-in service.
- The game plays from the device. After each round, and when the page is hidden, changes are saved.
  At the start, saves from other devices are merged with the rules of ADR 0012.
- `firestore.rules` accept only the next version number. When another phone saved in between, the
  save is refused, merged and tried again, so no phone overwrites another.
- Coins are joined from what each device earned and spent since both last met, so spent coins do
  not come back.
- Signing in with another account on the same phone replaces its progress, after asking.
- Deleting asks for a fresh sign-in, then removes the document and the account. Another phone that
  was signed in notices and does not save again.
- Signing in needs an age of 13, the limit in Finland.

## Consequences

- Firestore data is in Finland, but the sign-in service runs in the United States. The privacy
  page says so.
- Rules are published by hand in the Firebase console by the owner.
- A document holds 900,000 characters, enough for about 6,000 words. Beyond that, saving fails and
  progress stays on the device; splitting by language is the next step.
- The values in `src/config/firebase.ts` are public by design. GitHub may still warn about the key.
- To try it by hand: `npx firebase-tools@15 emulators:start --only auth,firestore` and
  `VITE_EMULATORS=1 npm run dev`.
