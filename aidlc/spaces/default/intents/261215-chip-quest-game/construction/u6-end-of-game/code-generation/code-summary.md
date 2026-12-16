# Code Summary: u6-end-of-game

All chips and numbers are illustrative.

## What was built

| Step | Built |
|---|---|
| 1. Data | `data.js`: four tiers (from 0, 25,500, 26,350, 26,950), `needText` on each job, five leaned sentences, the Halden card line, `settings.copiedMillis` 2000 |
| 2. Data tests | New `tests/final.test.js` (7 tests). Test data updated in 7 tests of `tests/scoring.test.js`; the no-tiers expectation in `tests/sim.test.js` now expects the four bands |
| 3. Final screen | `ui.js`: heading, score and tier badge, tier bar with "you are here", round list, leaned line, Play again in the bottom bar |
| 4. Share and card | `ui.js`: copy on press, text block when copying fails, "Copied" timer, late results ignored, See chips |
| 5. Styles | `style.css`: tier bar (2 by 2 in the one-column layout), round list (table, or stacked labelled rows), card edge, focus outline and scroll margin |
| 6. Search tests | `tests/checks.test.js`: no clipboard reading, no link made, each with sample bad lines |

`game.js`, `index.html` and `sim/sim.js` were not changed by this unit.

## Results

- `node --test --experimental-test-coverage --test-coverage-lines=80 tests/`: 267 tests, 267 pass, 0 fail. Line coverage 99.52% for all files; `data.js` 100%, `game.js` 100%, `sim/sim.js` 99.19%.
- `node sim/sim.js`: the same report as before the change. All 9 targets met.
- Size of the five page files: 67,487 bytes (limit 500 KB).

## Not verified

No browser was opened. `ui.js` is not in the coverage report, so none of the Final screen's drawing or behaviour has been run: layout, focus order, scrolling, copying, the fallback text block and its selection, the "Copied" timer, See chips, contrast and control sizes are unchecked. Tests run the data, the rules and searches of the source text.

## Hand checks for unit 7

1. Load on a 10 megabit link: playable within 3 seconds (NFR3.1).
2. Chrome and Safari, on a laptop and an iPhone (NFR4.1).
3. Finish a run: the score matches the round list; the tier name and "you are here" match.
4. Press Share score in each browser and paste the text; block copying once and check the text block is shown, selected, and the run is kept (NFR11.1).
5. One column under 700 wide or 500 tall, at most 1100 wide; layout of the round list and tier bar on a phone (NFR5.1).
6. Keyboard only: focus starts on Share score, outline visible and never hidden by the bar (NFR6.1).
7. Controls at least 44 by 44 (NFR6.2); text contrast at least 4.5 to 1 (NFR6.3).
8. See chips opens and closes; Play again starts a clean run.

## Deviations and notes

- The clipboard guard is one `try` around `navigator.clipboard.writeText` rather than separate checks. A missing object, a missing function and an immediate throw all reach the fallback.
- A lucky Pebble B1 win in Sensors reaches Chip Architect without all three jobs done (the approved departure from FR7).
- The simulation report still calls its proposed tier names placeholders; `sim/sim.js` was out of scope.
- Tab order is Share score, text block when shown, See chips, Play again, as the functional spec sets it (it differs from the interaction spec).
- After the review two fixes were made: the second click of a double click or double tap on the Final screen's bottom bar is ignored, so it cannot start a new run and wipe the score; and opening See chips scrolls the list into view above the bar. Tests re-run: 267 of 267 pass. Neither fix has been tried in a browser.
