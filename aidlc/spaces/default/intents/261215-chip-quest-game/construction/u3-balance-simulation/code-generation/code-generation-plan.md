# Code Generation Plan: u3-balance-simulation

## Summary

- Builds: the balance simulation tool `sim/sim.js`: it plays the real rules thousands of times with a seeded random function, prints the win-rate table checked against the nine targets, the score spread for four strategies, proposed tier bands and (only when a target fails) proposed number changes, and saves the report to `docs/balance.md` with `--save`
- Touches: new `sim/sim.js`, new `tests/sim.test.js`, extended `tests/checks.test.js`, and `docs/balance.md` (written once by the real run with `--save`); `game.js`, `data.js` and every screen file are not changed
- Tests: about 40 new Node tests (each piece with small run counts and a seeded generator, option checks, "same seed, same report", the text-search fences), plus the 126 from earlier units kept green

Built from `functional-spec.md`, `rules.md`, `entities.md`, `contract-summary.md`, `security-design.md`, `unit-of-work.md` and `requirements.md`. Method is test-after: each piece of code is written, then its tests are written and run before the next piece (team practices). Every number is illustrative.

## Steps

- [x] **Step 1: Options and generator.** In `sim/sim.js`: the options reader (`--seed`, `--runs`, `--save`; seed a plain-digit whole number 0 to 2,147,483,647, runs a plain-digit whole number 10,000 to 10,000,000, unknown options refused with one sentence naming only the option; BR6.3, NFR7.8) and the small seeded generator (numbers from 0 up to but not including 1; the same seed gives the same sequence; BR1.2, NFR8.3). The file exports its pieces for the tests and starts the command line only when run directly (NFR12.2). Tests in `tests/sim.test.js`: good and bad options, the same seed twice gives the same first 1,000 numbers, a different seed differs, all numbers in range.
- [x] **Step 2: Round player, table and targets.** The round player plays one round, or a whole run, through the rules' own calls only (`newRun`, `moveTo`, `startBattle`, `scan`, `roundResult`, `nextRound`, `finalSummary`), with earlier rounds played by the cheapest allowed chip and a 200-scan guard (BR1.3, BR1.4, BR1.6). The table builder asks the rules' budget gate `canPick` and marks a refused chip "not allowed" with its own words, simulating nothing (BR1.5). The nine targets (Blazer X in Doorbell exactly 0%, "about 0%" at most 5%, at least 90/90/85, at most 25, Blazer X in Sensors not allowed) and the target checker (BR2.1 to BR2.3). Tests with small counts (for example 200 runs): not-allowed cell, a fixed always-hit random function wins Doorbell with Halden H2, a fixed always-miss function loses, the guard stops a runaway round, a copy of the data with a weaker chip fails its target, rates have one decimal.
- [x] **Step 3: Strategies and score spread.** The four strategies among the allowed chips (fastest, cheapest, random using the run's generator, best match from the table with ties to the lower cost then data order) playing complete runs (BR3.1 to BR3.3), and the spread figures per strategy with the nearest-rank percentile at position ceil(p/100 x n), plus the wins mix (BR3.4). Tests: strategy choices on a known small table, percentiles on known score lists (including n of 1 and 2), wins mix adds to 100%.
- [x] **Step 4: Tier proposal.** Pool the four strategies' scores equally; tier 1 from 0, tiers 2, 3 and 4 at the 33rd, 66th and 90th percentiles; each band ends one point before the next; the top band ends at the highest pooled score; equal cut points moved to the next higher distinct score with a note (including a 33rd percentile of 0); the wins mix per band and the one line about top-band runs with fewer than 3 wins; placeholder names Tier 1 to Tier 4; nothing written to any game file (BR4.1 to BR4.4). Tests with made-up pooled scores: normal case, collapsed cut points, fewer than four distinct scores, no gap and no overlap between bands.
- [x] **Step 5: Number proposals.** When a target fails, try one-number changes on deep copies (chip speed, accuracy in steps of 5, power, cost; job battery in steps of 5, threat speed, catches to win; up to 3 steps each way; skipped if a number goes below 0, accuracy above 100, a chip speed equals a threat speed or the data check fails), each trial with a fresh generator from the same seed at 2,000 runs per cell, confirmed at the full count; list at most five, smallest first, with the stated tie-break order, none applied (BR5.1, BR5.2). Tests: a deliberately broken copy of the data gets a proposal that fixes it, the real data object is unchanged afterward (NFR7.4), the list is identical on two runs, none found is reported in words.
- [x] **Step 6: Report, saver and runner.** The report writer builds the text in the spec's order with no date, time, folder or machine detail and the sentence "All chips and numbers are illustrative." (BR6.1, NFR7.7, NFR7.9). `defaultIo` holds the only real file calls; `saveReport` builds `path.join(__dirname, '..', 'docs', 'balance.md')`, makes the `docs` folder and writes through the `io` it is given (BR6.2, NFR7.5, NFR12.8). `run(argv, io)` runs the data check first (BR1.1), makes the one generator, runs the stages in order and returns the exit code (0 all met, 1 a target failed, 2 a broken data file, bad option, runaway round or failed save; 2 wins over 1 over 0) with the text; nothing is printed while it runs (Q1 B). Tests with small counts and a fake `io`: same seed gives identical text, a different seed differs, `--save` gives one folder call and one write at the right path while no `--save` gives none, a failing write gives exit 2, exit codes for each case, the data-check failure stops before any round.
- [x] **Step 7: Text-search fences.** Extend `tests/checks.test.js` as `security-design.md` says: the two-view scanner (view A comments removed; view B comments and string contents removed, `${...}` code kept; no regular-expression literals by the previous-character rule), the word bans on network, code from text, machine and time detail and personal-data words, exactly four `require` targets, the write words only in `saveReport` and `defaultIo` (and none inside `saveReport`), the one fixed path expression with `__dirname` nowhere else, plus a sample bad line for each pattern including a wrong path literal. Covers NFR7.1 to NFR7.7.
- [x] **Step 8: Run, then run for real.** Run the recorded command and read the report: all tests pass, `game.js` still at least 80% and `sim/sim.js` read per file at least 80%. Then run the real tool by hand: `node sim/sim.js` once (note the time and exit code), then `node sim/sim.js --save` once and check the saved `docs/balance.md` is identical to the printed text. If a target fails, say so plainly with the proposals; do not change any game file. The floor is never lowered.
- [x] **Step 9: Documentation.** Write `code-summary.md` (what was built, the real run's result, the time, any failed target and its proposals, the proposed tier bands, anything not verified), `source-manifest.json` and `traceability.json`. The README and `DECISIONS.md` are unit 7's and are not touched.

## Assumptions

- Files are written with file tools only (no shell edits), as the project rules ask; the one exception is running the real tool, which writes `docs/balance.md` through its own `--save`.
- `docs/balance.md` is a generated file; unit 7 may add a short header or link to it but the table comes from the tool.
- If the real run finds a failed target, the code is still complete and correct; the failure and the proposals go to you at the unit check, and no number is changed without your approval.
- I cannot confirm the page itself still works after this unit; it touches no page file.

## Testing Contract

```json
{
  "version": 1,
  "methodology": "test-after",
  "source": "team",
  "ordering": "Write each piece of code first (the pure game rules in `game.js` first), then write and run that piece's tests before moving to the next piece.",
  "scope": "mvp",
  "test_strategy": "standard",
  "project_type": "greenfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop`, `classic` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
    },
    {
      "layer": "team",
      "text": "- **Methodology**: test-after\n- **Ordering**: Write each piece of code first (the pure game rules in `game.js` first), then write and run that piece's tests before moving to the next piece.\n- **Methodology evidence**: affirmed in Q3, \"After each piece of code: write the game rules, then their tests\".\n- Coverage: at least 80% line coverage on `game.js`, plus the balance simulation (`sim/sim.js`) run as a pass or fail check. This is the pass/fail gate. [Q4]\n- Rule tests cover turn order, win and lose checks, scoring and the budget gate, with a seeded random function injected so results are repeatable. [source: brief sections 6 and 8]\n- DOM rendering in `ui.js` is verified by manual playtest, not unit tests.\n- Manual checks on a real phone and a real laptop (Chrome and Safari) before ship. [source: brief section 9]"
    }
  ],
  "obligations": {
    "strategy": "standard",
    "strategy_volume": [
      "Five to eight tests per component.",
      "Unit tests plus integration tests for key boundaries.",
      "Add E2E, performance, or security tests when requirements demand them."
    ],
    "scope_floor": [
      "Meet an 80% line-coverage floor.",
      "Run the selected tests in CI before merge."
    ],
    "combination_rule": "Apply every selected-strategy obligation and every scope-floor obligation; neither replaces the other, and a targeted scope regression may add the narrowest necessary test type beyond the strategy default."
  },
  "plan_profile": {
    "methodology": "test-after",
    "runner_step": "Bootstrap the minimal test runner/configuration and record the exact unit-scoped command.",
    "runner_ready_before_first_test": true,
    "testable_layers": [
      "Data model / database behavior",
      "Repository / data access",
      "Business logic",
      "API / endpoint",
      "Frontend behavior"
    ],
    "steps": [
      "Project structure and production configuration skeleton.",
      "Bootstrap the minimal test runner/configuration and record the exact unit-scoped command.",
      "Data model / database behavior - implement.",
      "Data model / database behavior - write and run its tests after implementation.",
      "Repository / data access - implement.",
      "Repository / data access - write and run its tests after implementation.",
      "Business logic - implement.",
      "Business logic - write and run its tests after implementation.",
      "API / endpoint - implement.",
      "API / endpoint - write and run its tests after implementation.",
      "Frontend behavior - implement.",
      "Frontend behavior - write and run its tests after implementation.",
      "Environment/build configuration.",
      "Documentation and traceability."
    ]
  },
  "input_sha256": "sha256:0cf9284a2002339c9f859911e5a1b48228b539ef26cb014255133c9fb1d22431",
  "contract_sha256": "sha256:c6b7f749d5ff77afd368bea383a79322b376398fc535a369933e2e2bcead8a7e"
}
```
