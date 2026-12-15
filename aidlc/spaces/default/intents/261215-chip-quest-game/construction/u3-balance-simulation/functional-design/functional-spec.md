# Functional Spec: u3-balance-simulation

How the balance simulation behaves. It is a local Node tool, `sim/sim.js`, that plays the real rules thousands of times with a seeded random function, prints and (on request) saves the win-rate table, checks it against the targets, shows the score spread for four strategies, and proposes tier bands and, when a target fails, number changes. It is built from the unit definition (`unit-of-work.md`), the story map (`unit-of-work-story-map.md`), the stories (`stories.md`, US6.1), the requirements (`requirements.md`), the component catalogue (`components.md`) and the contracts (`contract-summary.md`, C3 and C6), with your answers in `functional-design-questions.md` ([Q1] to [Q4]). The shapes are in `entities.md` and the rules in `rules.md`. Every number is illustrative.

The tool is not shipped to players and has no screen. It changes no rule and no number.

## What This Unit Builds

| Part | Component | In this unit |
|---|---|---|
| `sim/sim.js` | BalanceSimulation | The tool: run settings, the win-rate table and target check, the four strategies, the score spread, the tier proposal, the number proposals, the report text and the `--save` option |
| `tests/sim.test.js` | (verifies BalanceSimulation) | Tests of the pieces with small run counts and a seeded generator, including "same seed, same report" |
| `docs/balance.md` | (output) | Written only by `node sim/sim.js --save` |

Not in this unit: any change to `game.js` or `data.js`, the tier names, the final tier bands (unit 6 writes them after you approve), and the other documents (unit 7).

## How to Run It

```
node sim/sim.js [--seed N] [--runs N] [--save]
```

| Option | Meaning |
|---|---|
| `--seed N` | A whole number; default 1 |
| `--runs N` | Runs for each chip in each round, and for each strategy; default and minimum 10,000 |
| `--save` | Also write the report to `docs/balance.md` [Q4] |

Exit code 0: every target met. 1: at least one target failed. 2: broken data file, bad option or a round that never ends (BR2.3).

## Workflow

```
run:
  read options (BR6.3); make the generator from the seed (BR1.2)
  checkData on the real data; stop with the problems if any (BR1.1)
  table: for each round 1..3, for each chip
           refused by the budget gate  -> "not allowed" (BR1.5)
           else play runsPerCell fresh rounds through the rules (BR1.3, BR1.4); win rate
  check the nine cells against the targets (BR2.1, BR2.2)
  strategies: play runsPerStrategy full runs for each of the four (BR3.1 to BR3.3)
  spread: figures per strategy (BR3.4)
  tiers: pool the scores; propose four bands (BR4.1 to BR4.4)
  if a target failed: propose number changes, none applied (BR5.1, BR5.2)
  print the report (BR6.1); with --save write docs/balance.md (BR6.2); exit code (BR2.3)
```

## The Report

A plain Markdown text, in this order:

1. A title, the seed, the run counts, and the line "All chips and numbers are illustrative."
2. **Win-rate table**: one row per round and one column per chip, each cell showing the win rate, or "not allowed (Over budget: $4 allowed)". Each cell is marked met or not met against its target, and the overall result is stated in one line.
3. **Score spread**: one row per strategy with the figures of BR3.4 and the wins mix.
4. **Proposed tier bands**: four rows, tier number, placeholder name, lowest and highest score, share of runs and wins mix, then the one line about top-band runs with fewer than 3 wins (BR4.3), and any note from BR4.2. A sentence says nothing is applied until you approve it.
5. **Proposed number changes**: present only when a target failed (BR5.1). Each is "chip or job, number, from, to, what it fixes", marked as a proposal that is not applied.

## Worked Examples (used as tests)

| Case | Expected |
|---|---|
| Same seed, same settings, run twice | The two report texts are identical (FR20, C6) |
| A different seed | The report differs in its numbers but has the same shape |
| Sensors round, Blazer X | "not allowed" with the budget reason; 0 runs; target met |
| A copy of the data where a chip speed equals a threat speed | Stops with the problem named and exit code 2, before any round |
| `--runs 100` on the command line | Refused, exit code 2 |
| A copy of the data where Halden H2 is much less accurate | The Doorbell Halden H2 cell is not met, the exit code is 1, and number changes are proposed but the data copy is unchanged |
| Pooled scores with known values | The bands start at 0 and the 33rd, 66th and 90th percentiles by nearest rank, and cover every score with no gap |
| Two equal cut points | Moved to the next higher distinct score, with a note |
| Best match with a known small table | The chip with the highest win rate, ties to the lower cost |
| `--save` absent | No file is written |

## Errors and Edge Cases

| Condition | What happens |
|---|---|
| Data file fails its check | Problems printed; exit 2; nothing simulated |
| `--runs` below 10,000, not a whole number, or an unknown option | One plain sentence; exit 2 |
| A round passes 200 scans | Stops naming the round, chip and seed; exit 2 |
| Every chip allowed in a round has a 0% win rate | The table shows 0.0% for each; best match picks the lower-cost one |
| Fewer than four distinct pooled scores | Fewer bands are proposed and the report says so (BR4.2) |
| `docs/` missing when saving | The folder is created |
| The save fails | Named in words; exit 2 |

## Story Coverage

| Acceptance criteria | Where this spec covers them |
|---|---|
| AC6.1.1, AC6.1.2 | Handed to unit 6 (the Final screen shows the badge and round list). This unit supplies the proposed bands it will use |
| AC6.1.3 | Rule BR4.1 (the lowest band starts at 0, so zero wins gives the lowest tier) |
| AC6.1.4 | Handed to unit 2 (the leaned-toward line is a rule there) |

Requirement coverage for this unit's own scope: FR20 (BR1.1 to BR1.6, BR6.3), FR20.1 (BR2.1 to BR2.3), FR20.2 (BR3.1 to BR3.4), FR20.3 (BR6.1, BR6.2), FR20.4 (BR5.1, BR5.2), FR20.5 (BR4.1 to BR4.4).

## Assumptions & Open Questions

- Targets live in `sim/sim.js` (see `rules.md`, Assumptions).
- Number proposals try single changes only; a target that needs two numbers changed together is reported as failed with no proposal, and the report says so.
- If every target is met, the report says "No changes proposed" and the number-changes section is left out.
- The wins mix shows the lucky low-cost win problem but does not solve it; the top-tier definition remains your decision before unit 6.
