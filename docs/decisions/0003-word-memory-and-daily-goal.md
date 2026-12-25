# 0003 — Word memory (spaced repetition) and daily goal

Date: 2026-12-24 · Status: accepted

## Context

Random word choice repeats words the player knows and forgets the ones they do not.
Players also had no reason to come back tomorrow.

## Decision

- Each word has a small memory record. The chance of recall falls exponentially; a word is
  due when it reaches 90 %. Answering on time multiplies the interval by 2.5; a mistake
  cuts it to a fifth and brings the word back about a minute later.
- Repeating a word many times in one sitting gains almost nothing, so progress cannot be
  crammed.
- The `recall` mode (now the default) asks due words first, then up to 15 new words a day,
  then the words closest to being forgotten. `classic` stays registered.
- Amended: a word is asked at most twice per round, words of the level test do not count as
  new, and each daily goal reached opens another portion of new words.
- Amended (fresh words): players met the same words too often. On-time answers now multiply the
  interval by 4, so a word known twice stays away for days. Reviews and new words take turns up to
  the daily number of new words; after that new words go on once nothing waits for review. A word
  just known is only asked again when the level has no new word left. Every shooting game uses the
  words of the player's level and goal, not only known ones. "I know it" puts a word away for 60 days.
- The daily goal is 20 correct answers. Reaching it extends the streak.
- The model works on item ids and times only, so it is the same for every language.
- Records are stored per taught language through `StorageService`, on the device.

## Consequences

- We wrote a small model instead of adding a library such as FSRS. The numbers in
  `src/config/learning.ts` are starting guesses, to be tuned with real players.
- Item ids must stay stable and be unique across all packs of one taught language.
- Clearing browser data or changing phones loses progress until accounts exist.
