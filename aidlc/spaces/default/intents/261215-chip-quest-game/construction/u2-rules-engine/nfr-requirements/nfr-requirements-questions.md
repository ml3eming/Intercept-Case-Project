# NFR Requirements Questions: u2-rules-engine

Unit 2 is pure game rules with no screen, no network and no storage, so most quality targets are already settled by the requirements (pure rules, 80% line coverage, no outside calls, no personal data) and by unit 1's choices (plain scripts that Node can also load, Node's built-in test runner). These three questions cover what is not settled. They are built from the functional design (`functional-spec.md`, `rules.md`), the requirements (`requirements.md`) and the contracts (`contract-summary.md`). Every number is illustrative.

## Question 1: Where should the seeded random function used by the tests live?

The rules take a random function as an argument (contract C3). The tests need a seeded one so results repeat, and unit 3's simulation needs one too and must give identical tables for the same seed.

A. One small helper file, `sim/seeded-random.js`, made now. This unit's tests use it and unit 3 reuses it. The page never loads it.
B. The tests keep their own small copy for now, and unit 3 writes its own.
C. Not yet defined
X. Other (please specify)

[Answer]: B

## Question 2: Should `game.js` have a stricter coverage target than the 80% floor?

Your practices set at least 80% line coverage on `game.js`. The thin slice already reached 100% on it. The recorded check command enforces 80% on the total of the files the report lists.

A. Keep the 80% floor as the target. Coverage is reported for each file and read at each unit, with no new target.
B. Add a target of at least 95% line coverage on `game.js` alone, read from the report at each unit. The recorded command would need your approval to change if you want it enforced automatically.
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Question 3: Should the rules have a speed target?

Unit 3's simulation plays at least 10,000 runs for each chip in each round, through these rules. The rules do a few additions and comparisons per scan, so speed is very unlikely to be a problem, but nothing in the requirements says so.

A. Yes, a simple target checked once by hand: 10,000 full rounds finish in under 2 seconds on this machine, with the time recorded in the code summary. It is not an automatic test, because timing tests fail at random.
B. No target now. Unit 3 measures the whole simulation and raises it if it is slow.
C. Not yet defined
X. Other (please specify)

[Answer]: B

## Consolidated Summary Confirmation

Options: Looks correct / Request changes

[Answer]: Looks correct
