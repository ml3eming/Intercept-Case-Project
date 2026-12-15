# Functional Design Questions: u2-rules-engine

Unit 2 turns the thin slice's minimal rules into the full rules: scoring, the choice of tier, the result hint, the "picks leaned toward" line, the share text and the data check. Most of it is already settled by the requirements (scan order, win first, 500 plus 50 per dollar saved only on a win, share text form, no retries). These four questions cover only what is not settled. They are built from the unit definition (`unit-of-work.md`), the story map (`unit-of-work-story-map.md`), the stories (`stories.md`), the requirements (`requirements.md`), the component catalogue (`components.md`) and the contracts (`contract-summary.md`). Every number is illustrative.

## Question 1: How should the rules choose a tier before you have approved the tier bands?

The tier bands come from the balance simulation (unit 3) and need your approval, and the tier names are yours to choose later. The rules only need to pick the band a score falls in.

A. The rules read the bands from the data file and pick by score. No bands or names ship in `data.js` yet. The tests use a clearly labelled made-up set of four bands, and `finalSummary` returns no tier until real bands are added in unit 6.
B. Put four placeholder bands and names in `data.js` now, marked "proposed, awaiting approval", so the game shows a tier straight away.
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Question 2: How should the "picks leaned toward" line be worked out?

The Final screen says which stat your three picks leaned toward. The brief gives no rule, so this is a design choice. For each stat, each pick scores 3, 2 or 1 by how its chip ranks among the three chips (for power use and cost, lower is better). The ranks are added over the three picks.

A. The stat with the highest total is the one leaned toward. A tie gives a "balanced" line instead of naming a stat. Example: three Halden H2 picks lean toward power use.
B. The most-picked chip decides: the line names that chip's strongest stat. Example: three Halden H2 picks lean toward "low power use".
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Question 3: Where do the short round names in the share text come from?

The share text's second line names the rounds as "Doorbell, Robot, Sensors", but the data file only holds the full job names ("Doorbell camera", "Warehouse robot", "Shelf sensors"). Taking the first word would give "Warehouse".

A. Add a `shortName` field to each job in `data.js` ("Doorbell", "Robot", "Sensors"). It is an additive change and keeps every name in the one data file.
B. Keep the short names as a fixed list inside the rules.
C. Not yet defined
X. Other (please specify)

[Answer]: B

## Question 4: How strict should the data check be?

`checkData` runs before the tests and the simulation so a bad number is caught early. The contract lists: every number present, no chip speed equal to any threat speed, three jobs in order, and tier bands that do not overlap.

A. Exactly the contract's list.
B. The contract's list plus a few cheap sanity checks: accuracy is a whole number from 0 to 100, every job has at least one affordable chip, and every hint refers to a real job and chip pair that is not over budget.
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

Options: Looks correct / Request changes

[Answer]: Looks correct
