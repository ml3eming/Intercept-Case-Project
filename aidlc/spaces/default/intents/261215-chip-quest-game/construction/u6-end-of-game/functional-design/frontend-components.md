# Frontend Components: u6-end-of-game

All are built in `ui.js` with the existing element, button and action-bar helpers, with text set as text only.

| Component | Holds | State | Behaviour |
|---|---|---|---|
| Score block | score text, tier badge | none | from the summary |
| Tier bar | four named parts, marker | none | list element; the current part says "you are here" |
| Share control | button, status line, text box | copied or fallback; timer | see the spec |
| Round list | one row per round | none | a table with column headers on wide screens; stacked, labelled rows under 700 wide |
| Halden card | heading line, See chips button, chip list | open or closed | toggles without redrawing the screen |
| Action bar | Play again | none | resets to Title |

## Layout

One column under 700 wide or 500 tall; at most 1100 pixels wide. Controls are at least 44 by 44. Existing colour tokens only, text contrast at least 4.5 to 1. The Halden card edge uses the muted grey.

## Data flow

`finalSummary(run, data)` is read once when the screen is drawn. Names, numbers and words come from the summary and `data.js`; no number from the data is written into `ui.js`.
