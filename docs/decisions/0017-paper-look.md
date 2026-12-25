# 0017: The paper look

## Context

The owner chose one art direction for the whole app: a world of folded paper, with a sunflower cannon,
butterflies that carry the answers, a windmill boss and a blue elephant with a red beret. ChatGPT drew
most parts as separate pictures; the rest was drawn to match.

## Decision

- Pictures are WebP files of separate parts without any text, in `src/ui/paper/` and
  `src/ui/views/bosses/`. Movement is made by code from these parts; there are no videos.
- Settings and locale texts keep using emoji. `src/config/icons.ts` says which emoji has a paper
  picture; `src/ui/icons.ts` puts the picture in its place in every text of the menus.
- `src/ui/paper/grain.webp` is a seamless, see-through paper grain laid over the colours of
  `theme.css`, so every colour works for day and night.
- At night the pictures behind the screens are multiplied with the colour `--light`; there are no
  second versions.
- The canvas draws every picture once at the size it is shown. A round starts when they are loaded.

## Consequences

- The landscapes `field.webp` (game, farm, pages) and `meadow.webp` (home) are put together from cut-outs
  of the owner's chosen drawing and painted hills; the road and its steps are drawn over them by code.
- A new picture is a new file; a new icon also needs one line in `config/icons.ts`.
- An emoji without a picture still shows as an emoji.
- The build grows by about 0.8 MB of pictures, which are also saved for playing offline.
