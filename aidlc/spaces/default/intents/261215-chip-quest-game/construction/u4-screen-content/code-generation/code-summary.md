# Code Summary: u4-screen-content

**Status: built and green (251 of 251 tests pass; the recorded command exits 0).** Four tests from earlier units asserted that the real data has no hints, which stopped being true once the plan added the real hint lines. They were adjusted by the conductor after the build, in `tests/rules.test.js` (one test now expects the real round 1 Pebble hint line) and `tests/scoring.test.js` (the test data now drops the real fallback line before adding its own; the "no hint and no fallback" test uses a copy with hints and fallback removed). No assertion was weakened and no rule changed. The drawing is not verified (see the last section).

Every number and chip is illustrative.

## What was built, per step

| Step | Built |
|---|---|
| 1 Data | `data.js`: `data.hints` (the eight lines, each with `hintKey`, `jobNumber`, `chipId`, `text`), the `hint-fallback` text line, and settings `barScaleSpeed` 10, `barScalePower` 10, `barScaleCost` 10 and `logLines` 5. No existing entry changed. |
| 2 Score preview | `game.js`: one added function `previewScore(run, data)`, exported with the other rules. It asks the existing `roundResult` about the same round as if it had been won, so there is one scoring sum and no copy. It returns base points, dollars saved, bonus, total, and each as comma text; it refuses with "No chip has been deployed" before Deploy; it changes nothing. No existing function, number or behaviour changed. |
| 3 Helpers | `ui.js`: the element helper (`node`, textContent only), a bar builder (`bar`: label, number beside the bar, width set through the style property) and two display helpers (`commas`, `percent`). Only the radio input, its label and text nodes are built directly. |
| 4 Pick | Real Pick screen: heading "Round N of 3: job name", job card from the data file, three chip cards in a native radio group with four stat bars each ("Uses" and "Costs" in warning orange and written as words), tick plus "Selected", over-budget card greyed with the rules' own words, Deploy disabled with "Pick a chip first", chosen chip held by the screen and dropped whenever another screen opens, focus on the first selectable chip, refusals shown as text beside Deploy. |
| 5 Battle | Real Battle screen built once, one `update()` step changes only what moved (catch bar and words, hearts, battery bar and words, "Battery low", log, announcement line). Points panel set once from `previewScore`. Who-acts-first line from the two speeds. Space scans on this screen only; a held Space or held Enter counts once; after the round ends Scan is `aria-disabled`, keeps focus, and the Result screen opens after 1 second. The record, the timer and the Scan action are dropped on any screen change. |
| 6 Result | Headline, loss reason in the rules' words, Scans / Catches / Battery used, three comparison rows (battery, speed, budget) with bars plus the written sentence, the round 3 totals line ("500 devices: budget $2,000, spent $1,500, saved $500"), "Round score: 500 + 350 = 850 points" or "Round score: 0 points", the hint line the rules chose, "Next round" or "See your result", no retry control, focus on the next button. |
| 7 Styles | `style.css`: job card, chip cards, bars (only width and colour animate, over 0.2 seconds), hearts, battery bar, log, points panel, comparison rows; multi-column from 700 x 500 with wider gaps from 1024; one column with the log and points panel hidden under 700 wide or under 500 tall; the unit 1 focus outlines are kept; no inline style attributes. |
| 8 Fences | `tests/checks.test.js`: nine new text searches for `ui.js`, each with a sample bad line, plus two tests that try both element helpers (`createElement(` and `node(`), both quote styles, and the ordinary lines of `ui.js` that must not match. |
| 9 Run | See the results below. |
| 10 Docs | This file, `source-manifest.json`, `traceability.json`. |

## Test results

Recorded command, run from the repo root exactly as written:

`node --test --experimental-test-coverage --test-coverage-lines=80 tests/`

- tests 251, pass 251, fail 0 (the command exits 0) after the four test adjustments described under the open problem below. At first the developer's run showed 247 pass and 4 fail. The 37 new tests are 17 in `tests/preview.test.js` and 20 in `tests/checks.test.js`.
- The four tests that failed before the adjustment: `roundResult reports outcome, reason, scans, catches, battery used and score fields` (`tests/rules.test.js`), and `hint: a pair with no hint gives the fallback text (test data)`, `hint: no hint and no fallback gives empty text, with no error`, `hint: an entry whose text is not text is skipped for the fallback` (`tests/scoring.test.js`).
- Coverage as reported: `data.js` 100.00% lines, `game.js` 100.00% lines (99.02% branches; it was 100.00% lines and 99.00% branches before this unit, so it did not drop), `sim/sim.js` 99.19% lines, all files 99.51% lines (floor 80%). `ui.js` is not in the report (it is loaded without a page).
- `node sim/sim.js`: **exit code 0**, all nine targets met (the rules changed only by an added function).

## The earlier-test problem (resolved)

The text below is the developer's account of the problem. It was fixed as described in the status line: the conductor made the smallest fix, a test-data copy, in the two test files, which the plan had not listed because the problem was not foreseen.

The four failing tests were written in earlier units when the real data had no hints. They use the real `data` object and expect an empty hint (`hint: ''`, and "no hint and no fallback gives empty text"), or build their test data on top of the real `data.text`, where the real `hint-fallback` line now comes first. Adding the eight hints and the fallback line (the plan's step 1) makes them fail. The behaviour they protect (an empty hint with no data, the fallback for a missing pair) is unchanged and is still proved by the new tests in `tests/preview.test.js`.

Smallest fix, which I did not make because those two files are outside this unit's allowed list: in the four tests, build the data from a copy with `hints` removed and the `hint-fallback` text line removed (a TEST DATA copy), then assert the same things as today. No assertion would be weakened. If you approve it, it is a few lines in `tests/rules.test.js` and `tests/scoring.test.js`; after it the command should be green with 251 tests.

## Deviations from the plan

1. **No accuracy scale in `data.settings`.** The plan listed four bar scales (10, 100, 10, 10). The existing check "no number from the data file is written as a literal in game.js or ui.js" would then forbid the literal 100 in `game.js` (it appears in `chip.accuracy / 100` in `scan`), and I may not change that line. Accuracy is already a whole-number percentage, so its bar width is simply that percentage. Three scales were added (speed, power, cost, all 10).
2. **One extra setting, `logLines: 5`.** `ui.js` cannot write the literal 5 (it is a data number), so the "last five scans" length is a display setting in the data file. Added entry only; no rule reads it.
3. **Hint entries carry `jobNumber` and `chipId` as well as `hintKey` and `text`** (the shape in contract C2). The rules read only `hintKey` and `text`.
4. **`hintFor` is not exported by the rules**, so the "hintFor returns each line and the fallback" tests read the hint through `roundResult`, which is what the screens use.
5. **`style.css` also uses a `--chip` custom property** set from the chip's colour through the element's style property (no inline attribute) for the card border.

## Extension to the data check

None. `checkData` in `game.js` accepts the new data unchanged (it only checks the fields it lists), and `rules.checkData(data)` returns no problems (tested).

## Hint figure re-check (done by hand against `data.js` after the lines were written)

Rule used: a scan costs the chip's power; the round is lost when battery left is below one scan's power; a heart is lost each scan when the threat's speed is above the chip's; a round is lost at 0 hearts (3 hearts).

| Line | Numbers it relies on | Check |
|---|---|---|
| 1-pebble | Pebble speed 3, threat speed 4, 3 hearts | 3 < 4, so a heart a scan; out after 3 scans. Correct. |
| 1-halden | Halden speed 5 above 4; power 2; battery 30 | Acts first; 30 / 2 = 15 scans. Correct. |
| 1-blazer | Blazer power 7; battery 30 | 4 scans use 28, 2 left is below 7, so out after 4 scans. Correct. |
| 2-pebble | Threat 8, Pebble 3 | 8 > 3, heart lost every scan. Correct. |
| 2-halden | Threat 8, Halden 5 | 8 > 5, heart lost every scan. Correct. |
| 2-blazer | Blazer speed 9 above 8; power 7; battery 80 | Acts first; 80 / 7 = 11.4, so 11 scans. Correct. |
| 3-pebble | Accuracy 60; 10 catches to win; power 3; battery 40 | Misses 4 in 10; 10 / 0.6 = 16.7, about 17 scans; 40 / 3 = 13.3, so 13 scans. Correct. |
| 3-halden | Accuracy 80; power 2; battery 40; budget $4, cost $3, 500 devices | Catches 8 in 10; 40 / 2 = 20 scans; ($4 - $3) x 500 = $500 saved. Correct. |

Blazer X in round 3 is over budget and has no line (the budget gate stops it). There is no lucky-win line, as you chose. The wording is not tested automatically.

## Recorded accessibility deferral (NFR6.4)

Touch targets of at least 44 px and text and bar contrast of at least 4.5:1 are **not** promised by this unit. This is a departure from the team Code Style rule for the length of this unit only. Unit 5 must meet and re-measure both before the game ships, and unit 4 is not to be called accessible until it has. What is kept: real `<button>`s, a native radio group with labels, the unit 1 3-pixel focus outline, and meaning always written (labels beside every bar, "Battery low", "Over budget: $4 allowed", "Selected"). The 44-pixel button size inherited from unit 1 stays but is not re-measured here.

## Size

`index.html` 1,209 + `style.css` 7,502 + `data.js` 4,051 + `game.js` 16,525 + `ui.js` 23,285 = **52,572 bytes** (about 51 KB), well under 500 KB. The existing size test passes.

## What is verified, and what is not

Verified by automatic tests: `previewScore` (each chip and round the gate allows, round 3 Halden H2 = 500, $500 saved, 25,000, 25,500, same total as the real round result, refusal before Deploy, run and data unchanged, comma text), the hint data (keys, no empty text, fallback), the new text-search fences for `ui.js` (each proved by a sample bad line and found nowhere in the real file), the existing "no data number as a literal" check, and that `ui.js` still loads with no page and exposes `track` and `start`.

Also tried, not kept as a test: I drove `ui.js` through a small in-memory stand-in for the page (run inline with Node, no file kept) to play rounds 1 to 3: it drew all three screens without errors, Blazer X was disabled in round 3 with its reason, the log kept five lines newest first, a held Space counted once, and the round 3 totals line read "500 devices: budget $2,000, spent $1,500, saved $500". That is a smoke check of the script logic only, and no re-runnable evidence of it was kept: the held key, 1-second pause, "Battery low", log order and totals line are unverified until your by-hand play-through. After the review, the Speed row's "You had" bar on the Result screen was changed from the orange kind to the accent colour (orange stays for "Uses" and "Costs" and the battery and budget "brought" bars).

**Not verified (I cannot open a browser): the drawing itself.** Nothing about how it looks or feels has been seen: the bars, hearts, colours, the 0.2-second animation, the layout at 700 and 1024 pixels, the one-column fallback and the hidden log and points panel, focus outlines, keyboard-only play in a real browser, no console or policy errors from script-set styles, only the page's files and the fonts in the network list (NFR7.2, NFR7.5), and the throttled 3-second load (NFR3.1). These are your by-hand play-through (see `unit-test-instructions.md`).
