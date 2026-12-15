# Unit Test Instructions: u2-rules-engine

## Framework and setup

Node's built-in test runner (`node:test` and `node:assert`). No install, no `package.json`, no extra files (NFR12.3, NFR12.4). Needs Node 20 or newer; the machine has Node v26.

## How to run this unit's tests

Run from the repository root, exactly as written:

```
node --test --experimental-test-coverage --test-coverage-lines=80 tests/
```

The unit's test files are `tests/scoring.test.js` (new), `tests/rules.test.js` and `tests/checks.test.js` (extended). Unit 1's `tests/data.test.js` and `tests/smoke.test.js` stay as they are.

## Expected coverage

- The project floor is 80% lines (NFR8.2). The thin slice reached 100% on `game.js`; this unit is expected to stay at or near it. Node applies the floor to the total of the files its report lists, so the report is read to confirm `game.js` alone is at least 80%.
- The floor is never lowered to make a run pass.

## Strategy

Standard: about 5 to 8 tests per component, covering the happy path and at least two error or edge cases each.

| File | Covers |
|---|---|
| `tests/scoring.test.js` | Round score and bonus (the worked examples 850, 600, 25,500, a loss, a lucky Pebble 75,500), hint lookup and fallbacks, number text, tier choice with made-up bands, the leaned-toward line, final summary and its refusal, share text, data check with a copy of the data holding each fault |
| `tests/rules.test.js` | Every branch of the unchanged rules (scan order, round end, budget gate, six moves, no retry, Play again), every missing argument throws, no refusal throws |
| `tests/checks.test.js` | Text-search checks for `game.js` (network, storage and page, code from text, logging, personal-data words), the exact loader lines, no newer syntax, no stray data-file numbers, `require` of `game.js` in Node |

## Mocking and test data

- The random function is always injected: a seeded function defined in the test file for repeatable runs, and fixed functions returning 0 (always hit) and 0.99 (always miss) for exact cases.
- Tier bands, hints and leaned-toward sentences do not exist in `data.js` yet, so tests use a copy of the data with made-up values, clearly labelled as test data.
- No network, no files other than the project's own, and no DOM.

## Manual check

Serve the folder, load `index.html`, and play one round through to the Final screen and Play again. The Final screen must still show the rounds won, and there must be no console error.
