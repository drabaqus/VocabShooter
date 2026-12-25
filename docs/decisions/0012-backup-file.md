# 0012 — Backup file and merging

Date: 2026-12-25 · Status: accepted

## Context

Progress lives in one browser. Changing phones loses it. Accounts come later and will not reach
everyone, for example where Google's services are blocked.

## Decision

- The settings make one text file with all saved values. A code to copy would be tens of
  thousands of characters for an active player, too long for a chat message.
- The file holds progress and settings only: no name, no address, no device id.
- Opening a file merges, it never replaces. The rules are in `src/core/merge.ts`: per word the
  latest answer wins, scores and coins take the higher number, bought things are joined.
- Settings of the device win; the backup only fills what was not chosen yet.
- Values from a file go through the same readers as saved data, so a damaged file does no harm.

## Consequences

- Saving to an account can use the same merge rules.
- Coins spent on one device can come back from the other. That is fine without rivals or payments.
- Whoever changes the file can cheat, but only themselves.
