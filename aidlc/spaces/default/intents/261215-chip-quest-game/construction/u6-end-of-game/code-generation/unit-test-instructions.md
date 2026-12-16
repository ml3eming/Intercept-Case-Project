# Unit Test Instructions: u6-end-of-game

## Framework and setup

Node's built-in test runner. No install, no `package.json`.

## How to run this unit's tests

From the repository root, exactly as written:

```
node --test --experimental-test-coverage --test-coverage-lines=80 tests/
```

Then `node sim/sim.js`. All 255 earlier tests must still pass.

## Expected coverage

The total stays at least 80% lines. `ui.js` is not in the report; drawing is checked by hand.

## Strategy

Standard: tests of the real tier limits, leaned sentences and job need words, plus two new text searches with sample bad lines. Test data of 8 existing tests is updated; no assertion is weakened.

## Manual checks (yours, with unit 7)

1. Finish a run: score matches the round list; tier and "you are here" match.
2. Share score in Chrome and Safari, paste it; block copying and check the text block.
3. See chips opens and closes; Play again starts a clean run.
4. Phone layout of the round list; keyboard only.
