# Unit Test Instructions: u5-responsive-accessibility

## Framework and setup

Node's built-in test runner (`node:test` and `node:assert`). No install, no `package.json`. Node v26 on this machine.

## How to run this unit's tests

From the repository root, exactly as written:

```
node --test --experimental-test-coverage --test-coverage-lines=80 tests/
```

This unit extends `tests/checks.test.js` only. All 251 earlier tests must still pass.

## Expected coverage

The total stays at least 80% lines. `game.js` and `data.js` are not changed. `ui.js` is not in the report; the drawing is checked by hand (team practices).

## Strategy

Standard, but the only new testable behaviour is two text searches, each with a sample bad line.

## Manual checks (yours, with unit 7)

1. Each screen at laptop width, upright phone and sideways phone: one column where expected, the bar at the bottom, nothing hidden behind it, the footer note reachable.
2. Turn the phone during a battle: hearts, battery, catches and log stay.
3. Keyboard only, Title to the end: outline visible everywhere, Enter or Space selects a chip, one scan per press.
4. 200% zoom and a greyscale look.
5. Target sizes at least 44 pixels; contrast with the browser's tool for each pair in the code summary's table.
6. Chrome and Safari on a laptop, Safari on an iPhone; load within 3 seconds on a 10 megabit throttle.
7. Unit 4's screen play-through.
