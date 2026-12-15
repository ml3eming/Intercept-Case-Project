# Functional Spec: u2-rules-engine

How the full rules behave. The thin slice already has a minimal `game.js` with the call shapes of contract C1; this unit fills in the rest (scoring, tier choice, hint, "leaned toward" line, share text, data check), keeps what already works and tests all of it. It is built from the unit definition (`unit-of-work.md`), the story map (`unit-of-work-story-map.md`), the stories (`stories.md`), the requirements (`requirements.md`), the component catalogue (`components.md`) and the contracts (`contract-summary.md`), with your answers in `functional-design-questions.md` ([Q1] to [Q4]). The shapes are in `entities.md` and the rules in `rules.md`. Every number is illustrative.

This unit builds no screen. The screens (unit 4 and unit 6) read what these rules return.

## What This Unit Builds

| Part | Component | In this unit |
|---|---|---|
| `game.js` | RulesEngine | `roundResult` gains score, dollars saved, bonus, chip and hint; `finalSummary` gains total score, tier, leaned-toward, share text; new `checkData`; the scan, moves and budget gate stay as in unit 1 |
| `tests/` | (verifies RulesEngine) | Full tests for every rule, with a seeded random function; at least 80% line coverage of `game.js` |
| `data.js` | GameData | No new fields. Tier bands, hint lines and the leaned-toward sentences are added by units 4 and 6 |

Not in this unit: any screen, the hint and leaned-toward wording, the tier names and bands, the Share button and its fallback box, and the simulation.

## The Calls (contract C1, completed)

Each call takes the state and the data and returns `{ ok: true, state, report }` or `{ ok: false, state, reason }` with the state unchanged. A missing argument throws; nothing else does. The call names and shapes are unchanged from unit 1.

| Call | Change in this unit |
|---|---|
| `newRun`, `canMoveTo`, `moveTo`, `canPick`, `startBattle`, `scan` | Unchanged (BR1.1 to BR1.6, BR2.1, BR2.2, BR6.1). They are now covered by tests for every branch |
| `roundResult(run, data)` | Report gains `chipId`, `dollarsSaved`, `bonus`, `score` and `hint` (BR3.1, BR3.2, BR5.1). Still refused while the round is playing |
| `nextRound(run, data)` | Unchanged: the single place a round result is stored; moves forward only (BR3.3) |
| `finalSummary(run, data)` | Report becomes the FinalSummary: `jobsDone`, `totalScore`, `scoreText`, `tier`, `leanedToward`, `leanedLine`, `shareText`, `rounds` (BR4.1, BR5.2 to BR5.4). Refused with 'The run is not over' until every round has a stored result |
| `checkData(data)` | New. Returns a list of problem sentences; empty when the data is sound (BR6.2) |

`roundResult` and `finalSummary` return `report` objects only; they do not change the Run, as in unit 1.

## The Data the Rules Read

The rules are handed one data object and read these properties of it: `chips`, `jobs` and `settings` (required); `tiers`, `hints` and `text` (optional: a missing one is treated as an empty list, and is not an error). The names inside them are those of the data file in unit 1 (`chipId`, `jobNumber`, `budgetPerDevice` and so on), plus `tierNumber`, `name`, `lowestScore`, `highestScore` for a tier, and `hintKey`, `jobNumber`, `chipId`, `text` for a hint. The sentences used by this unit are found in `text` by `textKey`: `hint-fallback`, `leaned-speed`, `leaned-accuracy`, `leaned-power`, `leaned-cost` and `leaned-balanced`.

## Workflows

### One scan (unchanged from unit 1)

```
scan(run, data, random):
  refuse 'The round is over' unless the Battle is playing        // BR1.6
  1 speed:    threatSpeed > chip.speed -> hearts - 1             // BR1.1
  2 accuracy: random() < accuracy / 100 -> catches + 1           // BR1.2
  3 power:    battery - chip.power                               // BR1.3
  4 check:    win; else hearts <= 0; else battery < power        // BR1.4
```

### A round's result

```
roundResult(run, data):
  refuse 'The round is not over' while the Battle is playing
  dollarsSaved = (job.budgetPerDevice - chip.cost) * job.devices
  won:  bonus = pointsPerDollarSaved * dollarsSaved; score = winPoints + bonus
  lost: bonus = 0; score = 0
  hint  = the data's hint for "<jobNumber>-<chipId>", else 'hint-fallback' text, else ''
```

### The final summary

```
finalSummary(run, data):
  refuse 'The run is not over' unless every round has a stored result
  totalScore = sum of the stored scores; scoreText = with commas
  tier = the band with the highest lowestScore <= totalScore, or none
  leanedToward = highest rank total over the picks, or balanced on a tie
  shareText = the two plain lines
```

### Play again

Final to Title through `moveTo` returns a new run, so hearts, battery, picks and results all start fresh and no score carries over (BR6.1).

## Worked Examples (used as tests)

| Case | Expected |
|---|---|
| Doorbell won with Halden H2 | dollarsSaved 7, bonus 350, score 850 (AC5.2.1) |
| Robot won with Blazer X | dollarsSaved 2, bonus 100, score 600 (AC5.2.2) |
| Sensors won with Halden H2 | dollarsSaved 500, bonus 25,000, score 25,500 (AC5.2.3) |
| Any round lost | bonus 0, score 0, even with dollars saved (AC5.2.4) |
| Sensors won with Pebble B1 | dollarsSaved 1,500, score 75,500 (the "lucky Pebble" case in the requirements) |
| Zero wins | totalScore 0, scoreText "0", the lowest band when bands exist (AC6.1.3) |
| Three Halden H2 picks | leanedToward power (BR5.2) |
| Doorbell lost, Robot won, Sensors won, total 26,100 | line 1 "Chip Quest 🔋 26,100 pts"; line 2 "🟥🟩🟩 Doorbell, Robot, Sensors" (AC6.2.1, AC6.2.2) |
| Made-up bands 0, 500, 5,000, 20,000 | scores 0, 499, 500, 19,999 and 20,000 give bands 1, 1, 2, 3 and 4 |
| A copy of the data with a chip speed set equal to a threat speed | `checkData` names the problem |
| A call with a missing argument | throws; any refusal does not |

The made-up bands exist only in the tests and are labelled as test data [Q1]. A round with a hearts or battery loss shows the reason text key as in unit 1.

## Errors and Edge Cases

| Condition | What happens |
|---|---|
| `roundResult` before the round ends | Refused: 'The round is not over' |
| `finalSummary` before all three results are stored | Refused: 'The run is not over' |
| Data file holds no tier bands | `tier` empty; the share text's first line has no bracket; no error [Q1] |
| Data file holds no hint for a pair, and no fallback | `hint` is empty text; no error |
| Data file holds no leaned-toward sentence | `leanedLine` is empty; `leanedToward` still names the stat |
| Two stats tie for highest rank total | `leanedToward` is 'balanced' [Q2] |
| No picks recorded | `leanedToward` is 'none' |
| Score of 75,500 or any large total | Written with commas; no limit |
| `checkData` given broken data | Returns the problems; never throws; a missing `data` argument throws |

## Story Coverage

| Acceptance criteria | Where this spec covers them |
|---|---|
| AC3.3.1, AC3.3.2 | Rule BR2.1 (the gate in `canPick` and `startBattle`) |
| AC3.3.3, AC3.3.4 | Handed to unit 4 (the Deploy button states and the screen change) |
| AC4.1.1 to AC4.1.5 | Rules BR1.1, BR1.2, BR1.5, BR1.6 |
| AC4.3.1 to AC4.3.4 | Rule BR1.4 |
| AC5.2.1 to AC5.2.4 | Rules BR3.1, BR3.2 |
| AC5.2.5 | Rule BR3.3 |
| AC6.1.1, AC6.1.2 | Handed to unit 6 (the Final screen shows the summary and round list this unit returns) |
| AC6.1.3 | Rules BR3.1, BR4.1 (score 0 and the lowest band) |
| AC6.1.4 | Rule BR5.2 |
| AC6.2.1, AC6.2.2 | Rules BR5.3, BR5.4 |
| AC6.2.3 | Handed to unit 6 (the text box when the browser refuses the copy) |
| AC6.4.1, AC6.4.2 | Rules BR6.1, BR1.5 |
| AC6.4.3 | Rule BR2.2 |

## Assumptions & Open Questions

- The top tier is defined by the approved bands, not by the rules. A lucky Pebble B1 win in Sensors scores 75,500, so unit 3 and unit 6 must take that into account when you approve the bands (requirements, Open Questions).
- The wording of the hint lines and the leaned-toward sentences is written by units 4 and 6, as the unit definitions say. Until then those texts are empty and the screens have nothing to show.
- `finalSummary` now refuses until all three results are stored. Unit 1's screens only call it on the Final screen, after all three, so they are not affected; unit 1's tests are updated to match.
- Contract C1 says `newRun` gives "score 0", but the Run holds no score: the total is always added up from the stored round results, so `newRun` is unchanged. `canMoveTo` keeps unit 1's optional third argument (the data), which tells Pick from Final after Result; this is an additive change to C1's call shape.
- The short round names are fixed in the rules [Q3]. If a job were ever added, the name list changes with it.
