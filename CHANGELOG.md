# Changelog

All notable changes to this project are documented here.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## Unreleased

### Fixed (two buttons)

- Tapping a little above or beside the fire button no longer moves the cannon. With two buttons the
  field takes no touches, and while one thumb steers the other one fires wherever it lands.
- The fire button works between two words as well; those shots hit nothing. Very quick taps are no
  longer lost, and the button stays down as long as the finger does.

### Changed (easier firing)

- With two buttons options fall a fifth slower, and new words break after three shots instead of four.
- Holding the fire button goes on firing calmly, so nobody has to tap all the time.
- Rapid fire can be bought in the workshop: a held button fires as fast as a quick thumb. Better
  cannons make it faster still (ADR 0020).

### Changed (two buttons)

- Two buttons below the field: one thumb steers the cannon, the other fires. Every tap is one shot, so
  tapping faster fires faster (ADR 0019). A short guide explains it before the first round.
- In the settings: tap an option with one hand, or hold as before; the side of the fire button; and
  vibration.
- Quick shots climb in pitch, and the phone gives a tiny pulse for each one.
- On tall phones the game uses the whole height.

### Changed (warm look)

- Warm pink by day and a light lilac dusk by night replace the bright blue, yellow and dark navy; a
  rounder font (ADR 0018).
- The home screen is one road that winds from the start button up to the boss. The step is named on
  the button, the words to review are said by the elephant, and today's goal is a small ring.
- The start and watering buttons are white paper on a pink rim, with a picture that calls.
- The elephant bends its trunk up and the water leaves the end of it.
- Paper pictures for everything on the farm, the helpers, goals, badges on medals, and power-ups.
- The word to look for lies on a ribbon.
- The tabs stay light at night, so their pictures are clear.

### Changed (paper look)

- The whole app looks like folded paper, by day and by night: new colours, buttons, tabs, icons and
  app icon (ADR 0017).
- The game: a sunflower cannon, butterflies that carry the answers, new bosses with a windmill whose
  sails turn, crows, a present that opens for a power-up, and a landscape behind it all.
- The home screen shows the land as a road through a meadow, with the boss at its end.
- The elephant is made of paper, wears a beret and still laughs and sprays water.

### Added (comfort)

- The line at the top of the home screen opens a sheet with language, goal, level and daily time.
- The land on the home screen opens a map of the lands, and the streak opens the profile.
- Swiping sideways moves between the pages of a tab.
- Every game explains itself in three or four lines before the first time, and again when paused.

### Changed (comfort)

- Games and levels are two pages of the practice tab.
- "My words" shows one group at a time, with the counts of all three on top.
- Stopping a game from the practice tab or the farm leads back there.
- The home screen fits small phones.

### Added (calm shooting)

- A dotted line and a frame show which option the next shot hits.
- A button in the game changes its speed at once: slow, normal or fast, for falling and shooting.
- Players can choose a fire button of its own in the settings; then one finger aims and another fires.

### Changed (calm shooting)

- Fewer and heavier shots: about two a second instead of six, and 4, 3 or 2 of them break an option
  instead of 10, 8 or 5.

### Changed (fresh words)

- Far fewer repeats: a word known twice stays away for days, every game brings new words of the
  current level and goal, and a word just known is not asked again while new ones are left.
- "I know it" beside the word puts it away for two months and brings another one.
- All shooting games are open from the start.
- The right answer is shown in blue when the player missed it; green is only for what they got right.
- Options tremble before they trade places.
- The present and its dots are beside the word instead of on top of the cannon.
- Things on the farm say their name in the taught language, and bought helpers live there.
- The watering button is always there and says when the plants are thirsty next.
- The pause screen explains the present, and the cannon's levels say what they are good for.

### Fixed (fresh words)

- A spoken word that comes too late is dropped instead of being said over the next question.
- The last pair of a card board counts towards the daily goal.
- Bullets no longer seem to fly into options that have grown.
- Starting another language by mistake has a way back.
- The code for signing in is fetched when the settings open, so signing in starts sooner.

### Added (living farm)

- The elephant blinks, breathes and moves its ears; when tapped it laughs and sprays water.
- Everything on the farm answers a tap with a movement and a sound. The player's own plants grow in a
  bed there and tell their word.
- After a round the new coins fly into the player's purse.

### Changed (living farm)

- The farm no longer starts as an empty field: a shed, a fence, the elephant and the bed are there from
  the first day. Its picture is no longer squeezed, and at night it is lit by the moon.
- The night theme is set before the first paint.

### Added (feedback)

- Players can say what they think: on their profile and after freeing a land, a link opens an email
  with three short questions. The game itself sends nothing.

### Changed (feedback)

- The privacy page names the game's own email address instead of the public GitHub page.

### Added (workshop)

- A workshop in the farm tab, where coins make the cannon stronger in ten levels: it fires faster, hits
  bosses harder and changes its colour.
- Three helpers: the dog chases crows away, the owl removes a wrong option after a mistake, and the
  squirrel fills part of the gift meter at the start of a round.
- The coins on the home screen open the workshop and tell when an upgrade can be bought.

### Added (offline)

- After the first visit the game opens and plays without a connection. New versions still arrive by
  themselves. The settings tell whether it is ready and offer to install the game on the phone.

### Added (path and bosses)

- The home screen shows a path of lands with six steps each: normal rounds, farm defence and
  sprints, with a boss at the end. Each step has a small goal and gives coins. A step that was not
  reached is played again and costs nothing.
- Three bosses: the stone one has a shield that breaks after right answers in a row, the ghost makes
  the options fade, and the whirlwind keeps moving them.

### Changed (path and bosses)

- "Start" plays the next step of the path. The monster of forgetting still ends rounds started from a level, a plot or the garden.

### Added (account)

- Optional sign-in with Google keeps progress the same on every phone. It can be found in the
  settings and on the first screen, together with a privacy page, signing out and deleting the
  account. The game stays complete without an account.

### Added (backup file)

- The settings make a backup file of all progress. It can be opened on another phone, there or on
  the first screen, and is merged with the progress of that phone, so nothing is lost.

### Added (word building)

- "Build the word" in the practice tab: the meaning is shown, and the player taps the mixed letters
  in order. After two wrong tries the right letter is marked, so nobody gets stuck.

### Added (card pairs)

- "Card pairs" in the practice tab: join known words with their meanings, up to four boards of
  five. No cannon and no clock; tapping a word says it.

### Added (language choice)

- The player can choose which language to learn, on the first visit or in the settings. The choice
  appears once a second language has a playable level; until then nothing changes.
- Words and level are kept per language. Coins, farm, streak and goal are shared.

### Changed (word meanings)

- Clearer Persian meanings for elegant, mitigate, robust and viable, and one spelling style for
  stroke, species and primarily.

### Added (B2 vocabulary)

- Added 150 B2 English words with Persian meanings and 30 same-part-of-speech distractor groups.

### Fixed (missing word, listening)

- On some phones the English word at the top, or an English option, could stay invisible when
  Persian and English questions followed each other.
- A question asked by ear has a button "I can't listen": it shows the word at once, and no such
  question comes for half an hour. The settings can turn them off for good.

### Added (varied rounds)

- Known words are asked in four ways: meaning, the other way round, by ear, or with a missing
  letter. New words are still introduced the plain way.
- Three right answers in a row give a power-up for the next word: triple shot, slow fall, or
  one wrong option less.
- The last three words of a full round are fought against the monster of forgetting.
- One golden word per round is worth more points, and options sometimes trade places.

### Added (games in the practice tab)

- "60 seconds": as many known words as possible before the time runs out. The clock stops while
  an answer is shown, so there is time to read it.
- "Battle": a boss with eight hearts that is fought with the player's ten hardest words.
- "Defend the farm": crows carry the options towards five plants. A right answer drives them
  off; a mistake costs a plant, but never ends the round.
- Each game keeps its own best score, and opens once enough words are known.

### Changed (tabs, day and night)

- Five tabs at the bottom (home, practice, farm, words, me) replace the side menu. The main
  button of a screen always stays in view; the farm is split into farm, plots and shop.
- A calmer day theme (cream and teal) and a night theme (navy and amber). By default the app
  follows the phone; the settings can fix one. The play field uses the same colours.
- An elephant mascot greets the player and explains the game on the first visit.
- The result of a round can be sent to friends with the phone's share sheet.
- The game can be added to the phone's home screen and then opens without the browser bar.

### Fixed (repetition)

- After the level test, rounds repeated the same five words until the next day. Words of the
  test no longer use up the daily new words.
- No word is asked more than twice in a round, and a missed word returns after at least five
  others. When known words run out, the round continues with new ones.
- Reaching the daily goal opens another portion of new words for players who play on.

### Added (pronunciation)

- The English word is said aloud after every answer, with the voice of the phone. Tapping a
  word in "my words" or in the list of missed words says it again.
- The voice asks for an American accent first, then British, then any other English.
- Optional pack field `target.spoken` for words with two pronunciations ("to live", "the wind").
- Without an English voice the game stays silent. "Test pronunciation" in the settings says a
  word and explains what to do when nothing is heard.
- More reliable speech on Android: no silent first utterance, a stuck or paused engine is
  reset, and the English voice is chosen explicitly.

### Added (sound)

- Sound effects for shots, hits (rising until the option breaks), right and wrong answers,
  watering, buying, the end of a round and new badges. They are generated, without audio files.
- Sound can be switched off on the pause screen and in the settings; the choice is saved.

### Added (plots and badges)

- The farm has a plot for every learning goal, each with its own level and its own rounds.
  The base plot and the player's goal are open; coins open the others (ADR 0006).
- 18 badges, from the first sprout to 500 words. New ones appear in the round summary.
- Four more farm levels and decorations.
- Buying something no longer scrolls the page back to the top.

### Fixed (word packs)

- Clearer Persian translations for six words, and the spelling of T-shirt, full-time and
  part-time.

### Changed (garden artwork)

- Replaced garden emoji with clay sprouts, buds and five flower varieties, each with a gently wilted thirsty pose.

### Added (B1 word packs)

- B1 word packs with Persian translations: `en-b1-core` (150 everyday words, topics
  `["daily-life"]`) and `en-b1-work` (50 work words, topics `["work"]`).

### Added (base everyday word packs)

- More everyday words with Persian translations for everyone: `en-a1-base` (100 words) and
  `en-a2-base` (100 words), both with topics `["daily-life"]`.

### Added (goal word packs)

- Word packs with Persian translations for the goals "migration", "travel" and "study", for
  A1 and A2. Words that suit two goals are in shared packs that list both topics
  (`en-a1-migration-travel`, `en-a1-migration-study`, `en-a2-migration-travel`,
  `en-a2-migration-study`). Each goal now has 41–46 words per level.

### Added (garden and streak shields)

- "My garden" page: every word is a plant that grows with the word memory and looks thirsty
  when a review is due. "Water" starts a round of due words from all levels (ADR 0004).
- The round summary names words that flowered.
- Streak shields: one missed day no longer ends the streak. Players start with one and earn
  one every 5 days, at most two.

### Added (farm)

- The garden is now a farm (ADR 0005). Learning earns coins: new words, reviews on time and
  up to three daily orders. Coins buy decorations; flowers raise the farm level, which
  unlocks more of them. Nothing is lost by staying away.
- A test that word ids are unique across all packs of one taught language.

### Added (goals and work words)

- Three one-tap questions before the first game: goal, level and daily time. They can be
  changed in the settings. The daily time sets the daily goal and the new words per day.
- A short placement test for players who do not know their level.
- Work packs: `en-a1-work` (32 words) and `en-a2-work` (47 words). With the goal "work",
  about 60 % of new words come from them.

### Added (pause)

- The menu button now also works during a game: it pauses, with resume, end round and the
  side menu. The phone's back button pauses too, then goes to the start screen. Switching to
  another app pauses the game.

### Changed (softer garden)

- Softer, less bright colours. The dashed lane lines are gone again.

### Changed (Clay Garden)

- Cannon bands and shot trails mark the question-wide 10, 8 and 5 hit tiers without revealing an answer.

- Restyled the field, menus and round summary with original garden artwork. Golden shots,
  edge cracks and gently breaking tiles keep both words readable during feedback.

### Added (word power)

- The better a word is known, the fewer hits its question needs: 10 for new and missed words,
  8 while learning, 5 when strong. All three options need the same number, so it never gives
  the answer away. The word list shows the number for each group.

### Changed (calm rounds)

- No more lives. A round is 10 words, mistakes never end it, and missed words come back
  sooner. The best score starts over, because old scores came from endless games.
- Options crack as they are hit and break into pieces when chosen; the word stays readable.
- After an answer the English word of the chosen option is shown next to its meaning, with a
  longer pause after a mistake.
- One plain background instead of three striped lanes.

### Added (side menu and profile)

- Menu button (☰) in the top-left corner with four pages: profile, my words (mistakes,
  learning, strong, with right and wrong counts), learning path, and settings (game speed).
- The learning path replaces the level radio buttons. Tapping a level plays it.
- The start screen only shows the streak, the daily goal, the level and the play button.
- The phone's back button closes the menu instead of leaving the game.

### Changed (hold to fire)

- The cannon fires only while the player touches the screen (or holds Space). Options that
  reach the bottom without an answer still cost a life.

### Added (word memory and daily goal)

- The game remembers each word and asks it again when it is about to be forgotten (spaced
  repetition); new words are limited per day. New default mode `recall` (ADR 0003).
- Progress panel on the start and game-over screens: daily goal, streak, strong and learning
  words, words due for review.
- The game-over screen lists the words that were missed, with their translation.

### Changed (smooth aiming)

- The cannon glides anywhere across the field and follows the finger instead of jumping
  between three lanes. Bullets fly from where it really is; bullets aimed at the gap
  between two options hit nothing, so the gap is a safe place to think.
- More time to choose: slower fall, longer pause before the first shot, slower fire rate.
- Faster drawing: option boxes, bullets and cannon are pre-drawn textures instead of
  vector shapes, and the HUD is only reformatted when a number changes.

### Added (level selection)

- Choose a CEFR level before playing. The game remembers the selection and lets players
  replay or change levels after game over (#5).

### Added (A2 pack)

- `en-a2-core` word pack: 67 A2 words with Persian translations, in 17 hint groups of
  3+ words each.

### Added (multi-agent setup)

- AGENTS.md §9: which file each tool reads (Claude Code, Codex, Antigravity, Jules),
  branch prefixes, and rules for agents working in parallel.
- `.agents/rules/project.md`: pointer to AGENTS.md for Google Antigravity.
- `.gitattributes` (LF line endings) and `.editorconfig` to avoid noise diffs across tools.
- ADR 0002: one rules file for all agents.

### Changed

- Shooting is now automatic: the player only aims (tap, drag, 1–3 or arrow keys) and the
  cannon fires a stream of bullets on its own. An option is chosen after it takes
  `hitsToSelect` (10) hits; it grows and its outline brightens with each hit, then turns
  green (right) or red (wrong). A short pause at the start of each question lets the
  player aim before the first shot. All numbers are in `src/config/`.

### Added

- `AGENTS.md` (project guide for all agents) and `CLAUDE.md` pointing to it.
- Project skeleton: Vite + TypeScript (strict) + Phaser 3, Vitest, ESLint with
  layer-boundary rules, folders as in AGENTS.md §3.
- Core: seeded RNG, distractor picking, `GameSession` (lanes, lives, score, streak,
  falling speed-up), `GameMode` registry with the `classic` mode, empty `PowerUp` registry.
- Content: pack schema migrations, pack and locale validation, auto-bundling of
  `content/packs/*.json` and `content/locales/*.json`.
- Services: `StorageService` (localStorage and in-memory), no-op `AnalyticsService`
  and `AudioService`.
- UI: portrait three-lane Phaser scene with touch and 1–3 key input, RTL-aware HUD,
  DOM start and game-over screens, best score saved locally, Vazirmatn font.
- Content: `en-a1-core` pack (53 words, Persian translations) and Persian locale.
- CI (lint, typecheck, test, build on every PR) and GitHub Pages deployment from `main`.
- ADR 0001: stack and architecture.

### Added (B1 goal word packs)

- B1 word packs with Persian translations for the goals "migration", "travel" and "study",
  50 words per goal, with shared packs for words that suit two goals
  (`en-b1-migration-travel`, `en-b1-migration-study`).

### Changed (Clay Garden farm artwork)

- Added a meadow scene, illustrated decorations, plot thumbnails, badge medals and a
  gentle new-badge reveal that respects reduced motion.

### Added (C1 vocabulary)

- Added the first C1 pack with 150 English words, Persian meanings and 30 groups of five words each.

### Added (C2 vocabulary)

- Added the first C2 pack with 150 English words, short Persian meanings and 30 groups of five words each.

### Added (Spanish A1 vocabulary)

- Added Spanish as a learning option with 150 beginner words, Persian and English meanings,
  and spoken definite articles for every noun.

### Added (Spanish A2 vocabulary)

- Added 150 Spanish A2 words with Persian and English meanings and spoken articles for all 75 nouns.

### Added (Spanish B1 vocabulary)

- Added 150 Spanish B1 words with Persian and English meanings and spoken articles for all 65 nouns.

### Added (English B1 and B2 vocabulary)

- Added 150 everyday English words with Persian meanings at each of B1 and B2, doubling both base pools to 300 words.

### Added (English B2 vocabulary by goal)

- Added 50 B2 words with Persian meanings for each goal of work, travel, migration and study.
