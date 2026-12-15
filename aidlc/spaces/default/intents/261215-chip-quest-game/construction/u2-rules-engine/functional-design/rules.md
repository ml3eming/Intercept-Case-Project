# Rules: u2-rules-engine

The business rules of the full game, written without code. They are built from the unit definition (`unit-of-work.md`), the story map (`unit-of-work-story-map.md`), the stories (`stories.md`), the requirements (`requirements.md`), the component catalogue (`components.md`) and the contracts (`contract-summary.md`), with your answers in `functional-design-questions.md` ([Q1] to [Q4]). The data shapes are in `entities.md`. Every number is illustrative.

Rules BR1.1 to BR2.2 already work in unit 1's minimal rules; this unit keeps them, with the same call shapes (contract C1), and tests them fully. BR3.1 onward are new.

```yaml
rules:
  - id: BR1.1
    statement: Step 1 of a scan, speed. A threat faster than the chip costs the player one heart before the roll.
    category: calculation
    applies_to: Battle
    trigger: an accepted scan
    logic: "IF the job's threat speed is higher than the chip's speed THEN hearts fall by 1."
    violation: not applicable
    source: FR4.1
  - id: BR1.2
    statement: Step 2 of a scan, accuracy. One random number is drawn for every accepted scan; a hit adds a catch, a miss adds none, and the scan is spent either way.
    category: calculation
    applies_to: Battle
    trigger: an accepted scan, after the speed step
    logic: "Draw one number from 0 up to but not including 1. IF it is below the chip's accuracy divided by 100 THEN catches rise by 1."
    violation: A refused scan draws no number.
    source: FR4.2, FR4.8
  - id: BR1.3
    statement: Step 3 of a scan, power. The battery falls by the chip's power draw.
    category: calculation
    applies_to: Battle
    trigger: an accepted scan, after the accuracy step
    logic: "Battery falls by the chip's power."
    violation: not applicable
    source: FR4.3
  - id: BR1.4
    statement: Step 4 of a scan, the check. Win is decided first; then loss on hearts; then loss on battery.
    category: constraint
    applies_to: Battle
    trigger: an accepted scan, after the power step
    logic: "IF catches are at or above the job's target THEN the round is won. ELSE IF hearts are 0 or fewer THEN lost, reason loss-hearts. ELSE IF battery is below the chip's power THEN lost, reason loss-battery. Otherwise the round goes on."
    violation: not applicable
    source: FR4.4, FR4.6
  - id: BR1.5
    statement: Every round starts with the starting hearts from the data file (3) and the job's full battery.
    category: constraint
    applies_to: Battle
    trigger: Deploy
    logic: "A new Battle is made with hearts equal to settings.startingHearts, battery equal to the job's battery, 0 catches, 0 scans and outcome playing."
    violation: not applicable
    source: FR4.5
  - id: BR1.6
    statement: Once a round has ended, a scan changes nothing and draws no random number.
    category: constraint
    applies_to: Battle
    trigger: a scan after the outcome is won or lost
    logic: "IF the outcome is not playing THEN refuse with the reason 'The round is over' and return the Run unchanged."
    violation: A refusal, never an error.
    source: FR4.7
  - id: BR2.1
    statement: A chip that costs more than the job's budget per device cannot be picked.
    category: validation
    applies_to: Pick
    trigger: canPick, or Deploy
    logic: "IF the chip's cost is above the job's budget per device THEN refuse with 'Over budget: $N allowed', where N is the budget."
    violation: A refusal with the reason in words; Deploy is refused and the Run is unchanged.
    source: FR3.1
  - id: BR2.2
    statement: Only the six allowed screen moves are made; everything else is refused with the Run unchanged.
    category: constraint
    applies_to: Run
    trigger: any move request
    logic: "Allowed: Title to How to play; How to play to Pick; Pick to Battle (by Deploy only); Battle to Result (only when the round has ended); Result to Pick for rounds 1 and 2 or to Final after round 3 (by Next round only); Final to Title."
    violation: A refusal 'That move is not allowed', or the pointers 'Use Deploy' and 'Use Next round'.
    source: FR8
  - id: BR3.1
    statement: A won round scores the win points plus the bonus; a lost round scores 0.
    category: calculation
    applies_to: RoundResult
    trigger: roundResult for a finished round
    logic: "IF the outcome is won THEN score equals settings.winPoints plus the bonus, with winPoints 500. ELSE score is 0."
    violation: roundResult is refused while the round is still playing.
    source: FR6.1, FR6.3
  - id: BR3.2
    statement: The bonus is 50 points for every dollar saved in total, and only on a win. Dollars saved in total is the budget per device minus the chip's cost, times the number of devices.
    category: calculation
    applies_to: RoundResult
    trigger: roundResult for a finished round
    logic: "dollarsSaved = (job.budgetPerDevice minus chip.cost) times job.devices. IF the outcome is won THEN bonus = settings.pointsPerDollarSaved times dollarsSaved, ELSE bonus = 0. Example: Sensors won with Halden H2 saves (4 minus 3) times 500 = $500, so the bonus is 25,000 and the round scores 25,500."
    violation: not applicable
    source: FR6.2
  - id: BR3.3
    statement: There is no retry inside a run. A finished round's result is stored once, and no call goes back to an earlier round.
    category: constraint
    applies_to: Run
    trigger: nextRound, and any move back
    logic: "nextRound stores the round result and moves forward only. No call lowers roundNumber or removes a stored result; only Play again starts a new run."
    violation: A move back is refused under BR2.2.
    source: FR6.4
  - id: BR4.1
    statement: The tier is the band with the highest lowest score that is at or below the total score. With no bands in the data file there is no tier.
    category: policy
    applies_to: FinalSummary
    trigger: finalSummary
    logic: "Sort the bands by lowest score. Take the last band whose lowest score is not above the total; if no band qualifies, take the first band. IF the data file holds no bands (the list is missing or empty) THEN the tier is empty. A score of 0 therefore always gives the lowest band, and the data check (BR6.2) also requires the lowest band to start at 0."
    violation: not applicable
    source: FR7
  - id: BR5.1
    statement: Each finished round carries one hint line chosen from the job and chip pair.
    category: policy
    applies_to: RoundResult
    trigger: roundResult for a finished round
    logic: "Look for a hint whose key is the job number, a dash and the chip identifier. IF found THEN use its text. ELSE use the text with key hint-fallback. ELSE use empty text."
    violation: A missing hint never refuses the call.
    source: FR12
  - id: BR5.2
    statement: The line "your picks leaned toward" names the stat the three picks ranked best in overall, or 'balanced' when two or more stats tie for best [Q2].
    category: calculation
    applies_to: FinalSummary
    trigger: finalSummary
    logic: "For each stat (speed, accuracy, power, cost) and each pick, the pick (taken from the run's list of picks) scores 1 plus the number of the three chips that it beats on that stat; a higher speed or accuracy beats, a lower power draw or cost beats, and chips with equal values beat each other not at all, so they score the same. Add each stat's points over the picks. IF one stat has the highest total THEN leanedToward is that stat. IF two or more tie for highest THEN balanced. With no picks, none. The sentence is the data file's text for leaned-<stat>, or empty when it has none. Example: three Halden H2 picks give speed 6, accuracy 6, power 9, cost 6, so power."
    violation: not applicable
    source: FR13
  - id: BR5.3
    statement: The share text has two plain lines and nothing else.
    category: policy
    applies_to: FinalSummary
    trigger: finalSummary
    logic: "The two lines are joined by one newline character, with no newline at the end. Line 1: 'Chip Quest 🔋 ', the total with thousands separators, ' pts', and ' (tier name)' only when a tier exists. Line 2: one square per round in order (🟩 for a win, 🟥 for a loss), a space, then the three short round names 'Doorbell, Robot, Sensors', kept as a fixed list in the rules [Q3]. No other text, name or identifier is ever included."
    violation: not applicable
    source: FR13.1
  - id: BR5.4
    statement: Scores are written with thousands separators.
    category: policy
    applies_to: FinalSummary
    trigger: finalSummary
    logic: "A whole number is written with a comma between each group of three digits, for example 25,500, without relying on the browser's language setting."
    violation: not applicable
    source: FR13.1
  - id: BR6.1
    statement: Play again starts a completely new run: nothing from the earlier run carries over.
    category: constraint
    applies_to: Run
    trigger: moving from Final to Title
    logic: "The Run is replaced by a new run on the Title screen: round 1, no picks, no results, no battle. Hearts and battery are set again by BR1.5 at the next Deploy."
    violation: not applicable
    source: FR8
  - id: BR6.2
    statement: The data check lists problems and never throws [Q4].
    category: validation
    applies_to: Data file
    trigger: checkData, run by the tests and the simulation before they start
    logic: "Report a problem for each of: a missing or non-numeric field the rules need (each chip's speed, accuracy, power and cost; each job's battery, budgetPerDevice, devices, threatSpeed and catchesToWin; the settings winPoints, pointsPerDollarSaved, startingHearts and lowBatteryScans), and a whole chips, jobs or settings section that is absent; a chip speed equal to any job's threat speed; jobs not numbered 1 to 3 in order; when tier bands are present, bands that are out of order, that overlap, or whose lowest band does not start at 0. Absent tier bands are not a problem (they are added by unit 6). An empty list means the data is sound."
    violation: The list names each problem in words.
    source: NFR8
```

## Rules Summary

| ID | Rule | Category | Source |
|---|---|---|---|
| BR1.1 | Speed step: threat faster than chip costs a heart | calculation | FR4.1 |
| BR1.2 | Accuracy step: one random number per accepted scan | calculation | FR4.2, FR4.8 |
| BR1.3 | Power step: battery falls by the chip's power | calculation | FR4.3 |
| BR1.4 | Check: win first, then hearts, then battery | constraint | FR4.4, FR4.6 |
| BR1.5 | Three hearts and full battery every round | constraint | FR4.5 |
| BR1.6 | A scan after the round ended changes nothing | constraint | FR4.7 |
| BR2.1 | Over-budget chip refused | validation | FR3.1 |
| BR2.2 | Only the six screen moves | constraint | FR8 |
| BR3.1 | Win scores 500 plus bonus; loss scores 0 | calculation | FR6.1, FR6.3 |
| BR3.2 | Bonus 50 per dollar saved in total, win only | calculation | FR6.2 |
| BR3.3 | No retry in a run | constraint | FR6.4 |
| BR4.1 | Tier from bands by score; none without bands | policy | FR7 |
| BR5.1 | Hint chosen by job and chip pair | policy | FR12 |
| BR5.2 | Leaned-toward line from rank totals | calculation | FR13 |
| BR5.3 | Two-line plain share text | policy | FR13.1 |
| BR5.4 | Thousands separators | policy | FR13.1 |
| BR6.1 | Play again resets the whole run | constraint | FR8 |
| BR6.2 | Data check lists problems | validation | NFR8 |

## Assumptions & Open Questions

- BR4.1 uses only the lowest score of each band, so a score between two bands falls into the lower band and the rules never have to refuse a score. The highest score of each band is used only by the data check (BR6.2).
- BR5.3 leaves the tier out of the first line while the data file holds no bands [Q1]. The line gains its ` (tier name)` as soon as unit 6 adds the approved bands, with no rule change.
- BR5.3 keeps the three short round names in the rules [Q3], as you chose. A different set of jobs would need that list changed with the data file; the requirement to keep every tunable number in the data file (FR1.2) covers numbers, and these are names.
- A lost round's `dollarsSaved` is still worked out (see `entities.md`) so unit 6 can show it if it chooses.
