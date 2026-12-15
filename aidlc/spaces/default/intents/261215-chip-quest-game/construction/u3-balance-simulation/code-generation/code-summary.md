# Code Summary: u3-balance-simulation

## What was built

| File | What it is |
|---|---|
| `sim/sim.js` | The balance simulation tool (new). One plain Node file with only four loads (`fs`, `path`, `../game.js`, `../data.js`): options reader, seeded generator, round player, win-rate table, the nine targets and their checker, four strategies, score spread, tier proposer, number-proposal search, report writer, `defaultIo`, `saveReport`, `run(argv, io)` and the command-line start (only when run directly) |
| `tests/sim.test.js` | 62 new tests of every piece with small run counts, fixed or seeded random functions and a fake `io` (new) |
| `tests/checks.test.js` | Extended with 26 new tests: the two-view scanner, the word bans, the four `require` targets, the write words, the one fixed path, no regular-expression literals, each with a sample bad line (including a wrong path literal) |
| `docs/balance.md` | The saved report, written once by `node sim/sim.js --save` (generated, not hand-written) |

`game.js`, `data.js`, `ui.js`, `index.html`, `style.css` and the person's own files are not changed. No game number was changed.

## Method

Test-after, step by step as planned: each piece of `sim/sim.js` was written, then its tests were written and run before the next piece. All files were written with the file tools; the only file a shell command created is `docs/balance.md`, through the tool's own `--save`.

## Test results

Recorded command: `node --test --experimental-test-coverage --test-coverage-lines=80 tests/`

- 214 tests, 214 pass, 0 fail (the 126 earlier tests all still pass; 88 are new).
- Coverage (lines): `game.js` 100.00%, `data.js` 100.00%, `sim/sim.js` 99.19% (read per file; floor 80%), all files 99.49%. Uncovered lines in `sim/sim.js` are 670-671 (the re-throw of an unexpected error in `run`) and 736-739 (the command-line start); the by-hand run below covers the command-line start. A re-thrown unexpected error would exit with code 1 and a stack trace, which looks like a failed target; this is accepted as a minor risk for a local tool. No floor was lowered.

## The real run (by hand)

| Command | Exit code | Time |
|---|---|---|
| `node sim/sim.js` | 0 (all nine targets met) | about 0.55 seconds |
| `node sim/sim.js --save` | 0 | about 0.55 seconds |

The saved `docs/balance.md` is byte-identical to the printed text (checked by comparing a second run's output with the file). The report holds no date, time, folder or machine detail. Seed 1, 10,000 runs per cell and per strategy. `git status` shows `sim/`, `docs/` and `tests/sim.test.js` as the only new files and no change to `game.js` or `data.js`.

### Win-rate table (seed 1, 10,000 runs per cell)

| Round | Pebble B1 | Halden H2 | Blazer X |
|---|---|---|---|
| 1 Doorbell camera | 0.0% (target about 0%, met) | 100.0% (at least 90%, met) | 0.0% (at most 0%, met) |
| 2 Warehouse robot | 0.0% (about 0%, met) | 0.0% (about 0%, met) | 100.0% (at least 90%, met) |
| 3 Shelf sensors | 16.9% (at most 25%, met) | 100.0% (at least 85%, met) | not allowed, Over budget: $4 allowed (met) |

All nine targets are met, so the exit code is 0 and no number changes are proposed (the report says "No changes proposed.").

### Score spread (seed 1, 10,000 runs per strategy)

| Strategy | Average | Lowest | 25th | Median | 75th | 90th | Highest | Wins mix 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|---|
| always fastest | 26077 | 600 | 26100 | 26100 | 26100 | 26100 | 26100 | 0.0 / 0.1 / 99.9 / 0.0 |
| always cheapest | 12586 | 0 | 0 | 0 | 0 | 75500 | 75500 | 83.3 / 16.7 / 0.0 / 0.0 |
| random | 19340 | 0 | 600 | 25500 | 26100 | 26950 | 76950 | 18.8 / 44.8 / 30.0 / 6.4 |
| best match | 26940 | 1450 | 26950 | 26950 | 26950 | 26950 | 26950 | 0.0 / 0.0 / 0.1 / 99.9 |

### Proposed tier bands (names are placeholders; nothing is written to the game)

| Tier | Lowest | Highest | Share of runs | Wins mix 0 / 1 / 2 / 3 |
|---|---|---|---|---|
| Tier 1 | 0 | 25499 | 31.3% | 81.7 / 14.9 / 3.4 / 0.0 |
| Tier 2 | 25500 | 26349 | 33.5% | 0.0 / 17.3 / 82.7 / 0.0 |
| Tier 3 | 26350 | 26949 | 2.8% | 0.0 / 0.0 / 100.0 / 0.0 |
| Tier 4 | 26950 | 76950 | 32.5% | 0.0 / 15.3 / 3.0 / 81.7 |

No cut points collided, so there are no notes. The report line: 18.3% of the 13,009 top-band runs had fewer than 3 wins. This is the lucky low-cost win the requirements flagged: a cheap Pebble B1 win in the Sensors round scores 75,500 or more, above three ordinary wins (26,950). So the top band is not "a perfect run" as proposed; the top-tier definition is for you to decide with unit 6. Tier 3 is also thin (2.8% of runs), and Tier 4 is wide (32.5% of runs) because many runs tie at score 26,950. These are findings for your review, not changes made.

### Number proposals

None needed: every target is met with the real numbers. The proposal search was exercised in the tests on labelled copies of the data (for example Blazer X with power 6 gets "Blazer X power from 6 to 7"), and the real data object is compared before and after to show it is unchanged.

## Choices made where the design left room

- A cell's target is checked against the one-decimal rate shown in the report (so what is printed and what is judged agree).
- A not-allowed cell meets only a "not allowed" target; for any other target kind it counts as not met.
- Ties in "always fastest" and "always cheapest" go to the earlier chip in the data file; best match ties go to the lower cost, then data order (as BR3.2).
- Percentiles use whole-number arithmetic (`floor((p x n + 99) / 100)`) so that `ceil(p/100 x n)` has no floating-point surprise.
- `run(argv, io, extra)` takes an optional third argument used only by the tests (a copy of the data, a lower run floor, a smaller trial count). The command line never passes it, so the 10,000 minimum holds there.
- Unexpected errors that are not simulation faults (a real bug) are not hidden: they are re-thrown. Bad options, a broken data file, a runaway round and a failed save each print one plain sentence and return exit code 2. A failed save prints the report and a sentence, without the raw error.
- Number-proposal trials that cannot be played (a round that never ends, or no chip allowed in a round) are skipped, not counted as a pass.

## Deviations from the plan

None in what was built. Step 8 took well under a second, so no long-run note is needed.

## Not verified

- The page itself (no page file was touched).
- The quick-trial then full-count confirmation in the number-proposal search was only run with small counts in the tests, since the real data needed no proposals.
- The check that the real command line works on another machine or Node version (run only on Node v26.12.0, here).
