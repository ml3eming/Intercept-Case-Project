# Unit Test Instructions: u1-thin-slice

## Framework and setup

Node's built-in test runner (`node:test` and `node:assert`). No install, no `package.json`, no extra files (NFR12.3, NFR12.4). Needs Node 20 or newer; the machine has Node v26.

## How to run this unit's tests

Run from the repository root, exactly as written:

```
node --test --experimental-test-coverage --test-coverage-lines=80 tests/
```

The unit's test files are `tests/data.test.js`, `tests/rules.test.js` and `tests/checks.test.js` (plus `tests/smoke.test.js`).

## Expected coverage

- The project floor is 80% lines. Node applies `--test-coverage-lines=80` to the total of the files its report lists, so the tests load only `game.js`, `data.js` and the `ui.js` stub, and the report is read to confirm `game.js` alone is at least 80%.
- Build and Test checks this floor again on the full suite. This floor is never lowered to make a run pass.

## Strategy

Standard: about 5 to 8 tests per component, covering the happy path and at least two error or edge cases each.

| File | Covers |
|---|---|
| `tests/data.test.js` | Data shapes, no chip speed equals a threat speed, jobs in order, a changed cost changes the budget gate |
| `tests/rules.test.js` | Move rule, budget gate, scan order, round end (win, loss on hearts, loss on battery, win first), refused scan, `nextRound` stores the result, `finalSummary`, missing arguments throw |
| `tests/checks.test.js` | Text-search test for forbidden code, tracking stub, size under 500 KB |

## Mocking and test data

- The random function is always injected: a seeded function for repeatable runs, and fixed functions returning 0 (always hit) and 0.99 (always miss) for exact cases.
- No network, no files other than the project's own, and no DOM; the screens are checked by the manual play-through.

## Manual check

Load `index.html`, press Play, Skip, choose a chip, Deploy, Scan until the round ends, then continue to Final and Play again. The Title screen must appear with no console error.
