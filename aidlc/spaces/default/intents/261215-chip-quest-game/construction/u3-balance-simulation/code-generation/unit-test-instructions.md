# Unit Test Instructions: u3-balance-simulation

## Framework and setup

Node's built-in test runner (`node:test` and `node:assert`). No install, no `package.json`, no extra files (NFR12.3). Needs Node 20 or newer; the machine has Node v26.

## How to run this unit's tests

Run from the repository root, exactly as written:

```
node --test --experimental-test-coverage --test-coverage-lines=80 tests/
```

The unit's test files are `tests/sim.test.js` (new) and `tests/checks.test.js` (extended). Earlier units' tests stay as they are.

## How to run the tool itself (by hand, once)

```
node sim/sim.js
node sim/sim.js --save
```

The first prints the report and exits with 0 (all targets met), 1 (a target failed) or 2 (a problem). The second also writes `docs/balance.md`. The printed text and the saved file must be identical, and running either again with the same seed must print the same text. The time taken and the exit code are written in the code summary.

## Expected coverage

- The project floor is 80% lines on the report total (the recorded command enforces this). `sim/sim.js` alone must also be at least 80%, read by hand from the report (NFR8.2); the last few lines that start the command line and the `defaultIo` real file calls are covered by the by-hand run, not by an automatic test.
- `game.js` stays at its current level (100% lines at unit 2). The floor is never lowered.

## Strategy

Standard: about 5 to 8 tests per component, covering the happy path and at least two error or edge cases each.

| File | Covers |
|---|---|
| `tests/sim.test.js` | Options, generator, round player, table, targets, strategies, spread, tier proposal, number proposals, report text, saver with a fake `io`, exit codes, same seed same text |
| `tests/checks.test.js` | The scanner views and the text-search fences for `sim/sim.js` with a sample bad line per pattern |

## Mocking and test data

- Counts are small (for example 200 runs) in automatic tests; the 10,000 minimum is checked on the command line only.
- Random functions are injected: the tool's own seeded generator, and fixed functions returning 0 (always hit) and 0.99 (always miss) for exact cases.
- Copies of the data with a changed number, labelled as test data, drive the failing-target and proposal cases; the real data object is compared before and after to prove it is unchanged.
- A fake `io` records folder and write calls; no automatic test writes a file.

## Manual check

Run the two commands above. Confirm: exit code and time recorded; the table has nine cells with Blazer X in Sensors shown as not allowed; the report holds no date, folder or machine detail; the saved file equals the printed text; `git status` shows `docs/balance.md` and `sim/` as the only new files and no change to `game.js` or `data.js`.
