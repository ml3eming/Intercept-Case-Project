# Unit Test Instructions: u4-screen-content

## Framework and setup

Node's built-in test runner (`node:test` and `node:assert`). No install, no `package.json`, no extra files (NFR12.3). Needs Node 20 or newer; the machine has Node v26.

## How to run this unit's tests

Run from the repository root, exactly as written:

```
node --test --experimental-test-coverage --test-coverage-lines=80 tests/
```

The unit's test files are `tests/preview.test.js` (new) and `tests/checks.test.js` (extended). Earlier units' tests stay as they are, and all 214 must still pass. The simulation is also run once, as before:

```
node sim/sim.js
```

It must still exit with 0 (all nine targets met), because this unit adds one function to the rules and changes no existing rule or number.

## Expected coverage

- The project floor is 80% lines on the report total (the recorded command enforces this). `game.js` stays at its current level; the new `previewScore` is covered by its own tests. The floor is never lowered.
- `ui.js` is not in the coverage report (it is loaded by a test with no page); the drawing is checked by playing the game.

## Strategy

Standard: about 5 to 8 tests per component, covering the happy path and at least two error or edge cases each.

| File | Covers |
|---|---|
| `tests/preview.test.js` | `previewScore`: each chip and round, the same total as the real round result, refusal with no chip deployed, run and data unchanged, comma text; the hint data (keys match real jobs and chips, no empty text, fallback for a missing pair) |
| `tests/checks.test.js` | New text-search fences for `ui.js` with a sample bad line each, each tried against the real file and matching nothing there |

## Mocking and test data

- Random functions are injected where a round is played to its end: fixed functions returning 0 (always hit) and 0.99 (always miss).
- Copies of the data with a changed number, labelled as test data, drive the refusal and unchanged-data cases; the real data object is compared before and after.

## Manual play-through (yours; I cannot open a browser)

Open `index.html` in a browser (start a local server yourself if you wish) and check:

1. Round 1 (Doorbell camera) with each chip: Halden H2 wins; Pebble B1 loses on hearts after 3 scans; Blazer X loses on battery after 4 scans. The Result screen names the reason in words and the hint line matches.
2. Round 2 (Warehouse robot): Blazer X wins; Pebble B1 and Halden H2 lose on hearts.
3. Round 3 (Shelf sensors): Blazer X is greyed with "Over budget: $4 allowed" and cannot be chosen by mouse or keyboard; the Battle screen's points panel for Halden H2 reads "$500 saved x 50 = 25,000, total 25,500" style text; Halden H2 wins and the Result screen shows "Round score: 500 + 25,000 = 25,500 points" and the totals line "500 devices: budget $2,000, spent $1,500, saved $500".
4. Battle screen: the catch bar, hearts and battery bar change smoothly in under about 0.3 seconds; "Battery low" appears with an orange bar; the log (five lines, newest first) and the points panel show on a laptop-width window and are hidden when the window is narrower than 700 pixels or shorter than 500 pixels; the page does not jump when you resize.
5. Keyboard only: Tab to a chip, choose it, Deploy, scan with Space and with Enter on the button (one scan per press, a held Space counts once), reach the Result screen and the next round.
6. After the round ends, pressing Scan or Space does nothing for the 1-second pause.
7. Open the browser console and the network list during a round: no error about styles or policy, and only the page's own files and the fonts are requested.
8. Every number on screen reads as illustrative (the footer note is still there).
Larger touch targets, the 4.5:1 contrast measurement and the phone layout are unit 5's by your choice and are not checked here.

## Manual check of the files

`git status` shows changes to `ui.js`, `style.css`, `data.js`, `game.js`, `tests/checks.test.js`, the new `tests/preview.test.js` and the record folder only; `index.html` and `sim/` are unchanged.
