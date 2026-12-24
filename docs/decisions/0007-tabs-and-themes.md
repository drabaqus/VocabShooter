# 0007 — Bottom tabs, and day and night themes

Date: 2026-12-24 · Status: accepted

## Context

The side menu hid seven pages, most of them two or three screens high, and players had to
scroll for the main button. The bright green artwork behind every screen was tiring.

## Decision

- Five bottom tabs replace the side menu. A tab holds one or more pages; several pages get a
  switch at the top. Tabs and pages are data in `src/ui/pages/index.ts`.
- A screen has one scrolling part, then its main buttons, then the tabs. Only lists may be
  longer than a phone screen.
- The phone's back button leads from any page to the home tab, then out of the app.
- Colours are named variables per theme: `src/ui/theme.css` for the DOM and
  `src/config/theme.ts` for the canvas. Detailed pictures stay inside the farm.
- `public/manifest.webmanifest` lets phones install the game like an app. There is no service
  worker, so it still needs a connection to start.

## Consequences

- The colours exist in two places, because reading CSS from the canvas would tie its textures
  to the page. Both files say so.
- Opening a tab after a round leaves the result screen for good.
- The home tab is ready to hold the step-by-step path.
