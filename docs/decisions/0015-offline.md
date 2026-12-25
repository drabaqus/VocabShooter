# 0015 — Playing offline

Date: 2026-12-25 · Status: accepted

## Context

The game needs no server, yet it did not open without a connection.

## Decision

- A small service worker of our own in `offline/sw.js`. A library would add more code than it saves.
- A build step lists the finished files and gives each build its own version, so nobody has to keep
  a list. The sign-in library is only saved once it was used.
- The page comes from the network first, so updates arrive by themselves. After three seconds, or
  without a connection, the saved copy opens. Files with a hash in their name come from the copy.
- Old copies are deleted when a new version is ready. Progress is not part of the copy, so it stays.
- It only runs in builds, not with `npm run dev`.

## Consequences

- The first visit downloads about 2 MB once, as before.
- Pronunciation offline depends on the voices installed on the phone.
- A broken worker would reach players' phones; the next build replaces it, because the browser
  checks for a new one at every visit.
