# Rules: u3-balance-simulation

The business rules of the balance simulation, written without code. They are built from the unit definition (`unit-of-work.md`), the story map (`unit-of-work-story-map.md`), the stories (`stories.md`, US6.1), the requirements (`requirements.md`, FR20 to FR20.5), the component catalogue (`components.md`) and the contracts (`contract-summary.md`, C3 and C6), with your answers in `functional-design-questions.md` ([Q1] to [Q4]). The data shapes are in `entities.md`. Every number is illustrative.

```yaml
rules:
  - id: BR1.1
    statement: The simulation refuses to start on a broken data file.
    category: validation
    applies_to: SimSettings
    trigger: the start of every run
    logic: "Call the rules' data check on the real data file. IF it lists any problem THEN print each problem and stop with exit code 2, before any simulated round."
    violation: Nothing is simulated; the problems are named in words.
    source: FR20, C1
  - id: BR1.2
    statement: One seeded random function drives the whole run, and the browser's own random function is never used.
    category: constraint
    applies_to: SimSettings
    trigger: the start of every run
    logic: "Make one generator from the seed, giving numbers from 0 up to but not including 1. Every random number in the run, whether for a scan or for a random strategy, comes from it in a fixed order. The same seed, the same settings and the same data give the same report."
    violation: not applicable
    source: FR4.8, FR20, C3
  - id: BR1.3
    statement: Every simulated round is played through the real rules, one call at a time.
    category: constraint
    applies_to: WinRateCell
    trigger: any simulated round
    logic: "A run starts with the rules' new-run call and moves only by the rules' own calls (move, pick and deploy, scan, next round). The tool never writes to a Run, a Battle or the data file itself, and never re-implements a scan or a score."
    violation: not applicable
    source: FR20, ADR-002
  - id: BR1.4
    statement: A chip's win rate for a round is measured on fresh rounds, with earlier rounds played by a fixed chip.
    category: calculation
    applies_to: WinRateCell
    trigger: building the win-rate table
    logic: "For each round and each chip the budget gate allows: play runsPerCell separate runs. In each, rounds before the tested round are played with the cheapest allowed chip, the tested chip is picked in the tested round, and the tested round is played to its end. Count a win when the round's outcome is won. The win rate is wins divided by runs, as a percent with one decimal."
    violation: not applicable
    source: FR20
  - id: BR1.5
    statement: A chip the budget gate refuses is reported as not allowed and is never simulated.
    category: validation
    applies_to: WinRateCell
    trigger: building the win-rate table
    logic: "Ask the rules whether the chip can be picked for the round. IF refused THEN the cell is not allowed, with 0 runs, no rate, and the refusal's own words shown."
    violation: not applicable
    source: FR3.1, FR20.1
  - id: BR1.6
    statement: A round that never ends is a fault, not a result.
    category: constraint
    applies_to: WinRateCell
    trigger: any simulated round
    logic: "IF a round passes 200 scans without ending THEN stop with exit code 2 and say so. With the real numbers every round ends within the battery, so this never happens."
    violation: The run stops with the round, chip and seed named.
    source: FR4.4
  - id: BR2.1
    statement: The targets are the nine rows of FR20.1, held in the simulation tool.
    category: policy
    applies_to: Target
    trigger: checking the table
    logic: "Doorbell: Halden H2 at least 90%, Blazer X exactly 0% (battery; kind atMost with limit 0), Pebble B1 about 0% (hearts). Robot: Halden H2 about 0%, Blazer X at least 90%, Pebble B1 about 0%. Sensors: Halden H2 at least 85%, Blazer X not allowed (budget), Pebble B1 at most 25%. 'About 0%' means at most 5% [Q2]."
    violation: not applicable
    source: FR20.1
  - id: BR2.2
    statement: A cell meets its target by the target's kind.
    category: calculation
    applies_to: WinRateCell
    trigger: checking the table
    logic: "atLeast: win rate is not below the limit. atMost and aboutZero: win rate is not above the limit. notAllowed: the cell is not allowed (BR1.5)."
    violation: A cell that fails is marked and named in the report.
    source: FR20.1
  - id: BR2.3
    statement: The run passes only when all nine cells meet their targets, and the exit code says so.
    category: policy
    applies_to: BalanceReport
    trigger: the end of a run
    logic: "IF every cell is met THEN exit code 0. ELSE exit code 1, so the run can be used as a pass or fail check. Exit code 2 is for a broken data file, a bad option, a round that never ends or a failed save, and it wins over 1 and 0; 1 wins over 0."
    violation: not applicable
    source: FR20.1, team practices (Testing Posture)
  - id: BR3.1
    statement: Four strategies choose a chip in every round, only among the chips the budget gate allows [Q1].
    category: policy
    applies_to: Strategy
    trigger: playing full runs
    logic: "Always fastest: the allowed chip with the highest speed. Always cheapest: the allowed chip with the lowest cost. Random: each allowed chip equally likely, using the run's generator. Best match: BR3.2."
    violation: not applicable
    source: FR20.2
  - id: BR3.2
    statement: Best match is found from the win-rate table, not typed in [Q1].
    category: calculation
    applies_to: Strategy
    trigger: playing full runs
    logic: "In each round, best match picks the allowed chip with the highest win rate in that round's table. A tie goes to the chip with the lower cost, then the earlier chip in the data file."
    violation: not applicable
    source: FR20.2
  - id: BR3.3
    statement: Each strategy plays runsPerStrategy complete runs from Title to Final through the real rules.
    category: calculation
    applies_to: ScoreSpread
    trigger: building the score spread
    logic: "A run moves from a new run through all three rounds to the Final summary, with every round played to its end. The score of a run is the total score the rules' final summary returns."
    violation: not applicable
    source: FR20.2
  - id: BR3.4
    statement: The score spread is a fixed set of figures per strategy.
    category: calculation
    applies_to: ScoreSpread
    trigger: building the score spread
    logic: "Average (rounded to a whole number), lowest, 25th, median, 75th and 90th percentiles and highest, using the nearest-rank method on the scores sorted from lowest to highest (the p-th percentile of n scores is the score at position ceil(p/100 x n), counting from 1), plus the share of runs with 0, 1, 2 and 3 wins."
    violation: not applicable
    source: FR20.2
  - id: BR4.1
    statement: The tier bands are proposed from the scores of all four strategies pooled, equal weight [Q3].
    category: calculation
    applies_to: TierProposal
    trigger: the end of the score spread
    logic: "Pool the scores of the four strategies. Tier 1 starts at 0. Tier 2 starts at the 33rd percentile, tier 3 at the 66th and tier 4 at the 90th (nearest-rank). Each band ends one point before the next one starts; the top band ends at the highest pooled score."
    violation: not applicable
    source: FR20.5, ADR-008
  - id: BR4.2
    statement: If two cut points land on the same score, the bands are moved apart and the report says so.
    category: constraint
    applies_to: TierProposal
    trigger: the end of the score spread
    logic: "This includes a 33rd percentile of 0, which is not above tier 1's start of 0, so tier 2 starts at the next higher distinct score. IF a cut point is not above the one before it THEN use the next higher distinct pooled score instead and add a note naming the band. IF four distinct bands cannot be made THEN say so and list the bands that could be."
    violation: not applicable
    source: FR20.5
  - id: BR4.3
    statement: Each proposed band shows who is in it, so the overlap between wins and score is visible.
    category: policy
    applies_to: TierProposal
    trigger: the end of the score spread
    logic: "For each band report its share of the pooled runs and the share of its runs with 0, 1, 2 and 3 wins. Add one line stating the share of top-band runs with fewer than 3 wins, which is where a lucky low-cost win shows (requirements, Open Questions)."
    violation: not applicable
    source: FR20.5, FR7
  - id: BR4.4
    statement: Tier names are placeholders and nothing is written to the game data file.
    category: constraint
    applies_to: TierProposal
    trigger: the end of the score spread
    logic: "The bands are named Tier 1 to Tier 4 and marked 'names to be chosen'. The proposal is only in the report; unit 6 writes approved bands into the data file."
    violation: not applicable
    source: FR7, FR20.5, C6
  - id: BR5.1
    statement: When a target fails, the report proposes number changes and applies none.
    category: policy
    applies_to: NumberProposal
    trigger: a run with at least one failed target
    logic: "Try changes to one number at a time on a copy of the data: a chip's speed, accuracy (steps of 5), power or cost (steps of 1); a job's battery (steps of 5), threat speed or catches to win (steps of 1); up to 3 steps up or down. Skip any copy that fails the data check. Keep a change when it brings every failed target within its limit and breaks none that was met. List the smallest changes first, at most five. Size is the number of steps (1, 2 or 3); equal sizes are ordered by the data file's order (chips then jobs; within one, the number order speed, accuracy, power, cost for a chip and battery, threat speed, catches to win for a job), with the upward change before the downward one. A chip's speed step is 1. A change is skipped if it would leave a number below 0, an accuracy above 100, or a chip speed equal to a threat speed. Every trial starts a fresh generator from the same seed, so trials are comparable and the list is the same every time. There are at most 21 numbers, 6 changes each, so at most 126 trials."
    violation: not applicable
    source: FR20.4, brief ('Don't change rules without asking')
  - id: BR5.2
    statement: A proposal is tried quickly and then confirmed at the full run count.
    category: calculation
    applies_to: NumberProposal
    trigger: a run with at least one failed target
    logic: "Each trial uses 2,000 runs per cell. A trial that passes is re-run at runsPerCell before it is listed, and the listed result is the full-count one."
    violation: not applicable
    source: FR20.4
  - id: BR6.1
    statement: The report is the same text every time for the same seed.
    category: constraint
    applies_to: BalanceReport
    trigger: printing
    logic: "No date, time, user name, folder name or machine detail is printed. The seed and run counts are printed at the top. A line states that all chips and numbers are illustrative."
    violation: not applicable
    source: FR20.3, C6, project rules
  - id: BR6.2
    statement: The report is written to `docs/balance.md` only when asked [Q4].
    category: constraint
    applies_to: BalanceReport
    trigger: the end of a run with --save
    logic: "With --save, write the same text that is printed to `docs/balance.md`, replacing the file. Without it, write nothing. No other file is ever written."
    violation: A failure to write is named in words and the exit code is 2.
    source: FR20.3
  - id: BR6.3
    statement: Bad command-line options are refused before any simulation.
    category: validation
    applies_to: SimSettings
    trigger: the start of every run
    logic: "Allowed: --seed N, --runs N, --save. The 10,000 minimum is checked on the command line only; the tool's own functions accept any count so the tests can use small ones. IF --runs is below 10,000, or a value is not a whole number, or an option is unknown THEN print why and stop with exit code 2."
    violation: A plain sentence naming the option.
    source: FR20
  - id: BR6.4
    statement: The tool reaches nothing but its two source files and, with --save, one output file.
    category: constraint
    applies_to: SimSettings
    trigger: any run
    logic: "It reads the rules file and the data file, makes no network call, collects no personal information, and never changes the rules file or the data file."
    violation: not applicable
    source: FR20.4, project rules, NFR7
```

## Rules Summary

| ID | Rule | Category | Source |
|---|---|---|---|
| BR1.1 | Refuse a broken data file | validation | FR20, C1 |
| BR1.2 | One seeded generator for the whole run | constraint | FR4.8, FR20, C3 |
| BR1.3 | Every round played through the real rules | constraint | FR20, ADR-002 |
| BR1.4 | Win rate measured on fresh rounds, earlier rounds by a fixed chip | calculation | FR20 |
| BR1.5 | A refused chip is reported as not allowed | validation | FR3.1, FR20.1 |
| BR1.6 | A round that never ends is a fault | constraint | FR4.4 |
| BR2.1 | The nine targets | policy | FR20.1 |
| BR2.2 | How a cell meets its target | calculation | FR20.1 |
| BR2.3 | Pass only when all nine are met; exit code | policy | FR20.1 |
| BR3.1 | The four strategies | policy | FR20.2 |
| BR3.2 | Best match from the table | calculation | FR20.2 |
| BR3.3 | Complete runs through the real rules | calculation | FR20.2 |
| BR3.4 | The score spread figures | calculation | FR20.2 |
| BR4.1 | Bands from the pooled percentiles | calculation | FR20.5, ADR-008 |
| BR4.2 | Equal cut points moved apart | constraint | FR20.5 |
| BR4.3 | Wins mix per band, lucky-win line | policy | FR20.5, FR7 |
| BR4.4 | Placeholder names; nothing written to data | constraint | FR7, C6 |
| BR5.1 | Proposed number changes, never applied | policy | FR20.4 |
| BR5.2 | Quick trial, then full confirmation | calculation | FR20.4 |
| BR6.1 | Same text for the same seed | constraint | FR20.3, C6 |
| BR6.2 | `docs/balance.md` only with --save | constraint | FR20.3 |
| BR6.3 | Bad options refused | validation | FR20 |
| BR6.4 | Reaches only its source files | constraint | FR20.4, NFR7 |

## Assumptions & Open Questions

- The targets are held in `sim/sim.js`, not in the game data file, because they belong to the check and this unit changes no game number. If you would rather have them in the data file, that is a change to unit 1's data and needs your approval.
- BR4.1 uses all four strategies equally, so the bands depend on how many ways to play badly there are. Your choice of the pooled spread [Q3] is kept; the wins mix in BR4.3 shows what it produces so you can accept or ask for a different method before unit 6.
- The top tier and "a perfect run": FR7 says the top tier is for a perfect run, but a lucky low-cost win in the Sensors round can score 75,500, more than three ordinary wins. The report shows how many top-band runs had fewer than 3 wins. Deciding the final top-tier definition is yours, with unit 6.
- BR1.4 plays earlier rounds with the cheapest allowed chip. A round's win rate does not depend on earlier rounds, so this does not change the table; it only gives a legal path through the real rules.
