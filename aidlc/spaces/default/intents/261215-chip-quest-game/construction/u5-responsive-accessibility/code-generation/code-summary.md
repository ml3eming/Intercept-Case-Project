# Code Summary: u5-responsive-accessibility

Every number and chip is illustrative. Nothing here was opened in a browser: layout, sizes, focus, contrast on a real screen and phone play are not verified.

## What Was Built

| Step | What was done | Files |
|---|---|---|
| 1 Action bar | `actionBar` helper; every screen adds it last with its controls, hint, reason and refusal slot. `main` is a column and the bar is its sticky last child with a page-colour background and grey top edge. Main button full width under 700 wide only. 160 pixels of bottom scroll padding. On Title the note now comes before Play | `ui.js`, `style.css` |
| 2 Focus and screen change | `focusOn` places focus with `preventScroll`; `render` then scrolls to the top. The card scroll listener is attached after the first focus. Both scroll calls are guarded. The two Battle focus calls (on arrival and at round end) use `focusOn` too | `ui.js` |
| 3 Pick and Battle | A hidden h2 per chip card before its unchanged label; Enter on a chip radio selects it (a held key is ignored); short labels "Spd", "Acc", "Use", "Cost" hidden from screen readers. Battle already had the h2 headings for the threat and your chip, so none was added | `ui.js` |
| 4 Phones and targets | Under 700 wide or under 500 tall: stats in two lines of two, short label shown, full label hidden from sight only; main button at least 48 tall. Chip card edge (and its disabled hover) is the muted grey. The existing 44-pixel minimum, 12-pixel gaps and 3-pixel focus outline are kept | `style.css` |
| 5 Contrast guide | Table below | none |
| 6 Tests | Two searches: resize listener, hex or rgb colour in `ui.js`, each with a sample bad line | `tests/checks.test.js` |

## Test Results

Command: `node --test --experimental-test-coverage --test-coverage-lines=80 tests/`

- Before the change: 251 tests, 251 passed.
- After: 255 tests, 255 passed, 0 failed.
- Line coverage: all files 99.51%; `game.js` 100%, `data.js` 100%, `sim.js` 99.19%. `ui.js` is not in the report.

## Contrast Guide

Calculated from the colour values with the standard relative-luminance formula. It is a guide only; the recorded measurement is yours.

| Pair | Ratio | Needed |
|---|---|---|
| Text on page background | 16.44 | 4.5 |
| Text on panel | 14.44 | 4.5 |
| Muted text on page background | 7.14 | 4.5 |
| Muted text on panel (including disabled button words) | 6.27 | 4.5 |
| Accent words on panel ("Selected") | 12.41 | 4.5 |
| Warning words on panel ("Battery low") | 6.78 | 4.5 |
| Warning words on page background (refusals) | 7.72 | 4.5 |
| Dark words on the accent button | 14.12 | 4.5 |
| Same, hover (brightness 1.08) | 15.44 | 4.5 |
| Same, pressed (brightness 0.9) | 11.54 | 4.5 |
| Heart symbols on panel | 5.35 | 3 |
| Pebble block on panel / page | 5.84 / 6.65 | 3 |
| Halden block on panel / page | 8.52 / 9.70 | 3 |
| Blazer block on panel / page | 5.64 / 6.42 | 3 |
| Accent bar fill on track | 9.72 | 3 |
| Orange bar fill on track | 5.31 | 3 |
| Grey (disabled card) bar fill on track | 4.91 | 3 |
| Chip card and secondary button edge (muted) on panel / page | 6.27 / 7.14 | 3 |
| Focus outline (text colour) on panel / page | 14.44 / 16.44 | 3 |

**Colour change:** one. The unselected and disabled chip card edge moved from the line colour (1.28 on panel) to the muted grey. The line colour is unchanged and still draws panel edges and bar tracks. No pair in the list fails after this change.

## Size

| File | Bytes |
|---|---|
| `index.html` | 1,209 |
| `style.css` | 9,479 |
| `data.js` | 4,051 |
| `game.js` | 16,525 |
| `ui.js` | 25,204 |
| Total | 56,468 (under 500 KB) |

## Handover List for Unit 7 (hand checks, before the link is sent)

- Load within 3 seconds on a 10 megabit throttle (NFR3.1).
- Latest two major versions of Chrome and Safari on a laptop, Safari on an iPhone (NFR4.1).
- Layouts at each size, and a phone turned mid-battle (NFR5.1 to 5.4, NFR11.1).
- Keyboard-only play, 200% zoom and greyscale; the outline never hidden behind the bar (NFR6.1, 6.4, 6.5, 6.6).
- Target sizes (NFR6.2).
- Contrast, pair by pair from the table above (NFR6.3).
- The footer note visible and never covered (NFR7.6).
- Unit 4's screen play-through.

Also worth watching in the same pass:

- On an upright phone, whether the bar with the hint and a two-line refusal fits within the 160 pixels of clearance kept below a focused chip card.

After the review two fixes were made: the 160-pixel clearance moved from the page's scroll padding (which could make the page jump when tabbing to a bar button) to a scroll margin on the chip cards and their radios, which departs from the design's single page-level padding; and every button now ignores a held key, so a held Enter cannot also press a button on the next screen. The tests were re-run: 255 of 255 pass.

## Not Verified

Layout at any size, the sticky bar, scroll and focus behaviour, Enter and Space on the chip cards, what a screen reader reads, target sizes, contrast on a real screen, zoom, browsers, iPhone play and load time.
