# Code Generation Plan: u2-rules-engine

## Summary

- Builds: the full rules of Chip Quest in `game.js`: round scores and bonus, the hint line, the tier, the "leaned toward" line, the share text with thousands separators, the final summary and the data check
- Touches: `game.js` (extended), `tests/rules.test.js` and `tests/checks.test.js` (extended), a new `tests/scoring.test.js`; `data.js` and the screens are not changed
- Tests: about 45 new Node tests (every worked example in the functional spec, each rule, each refusal, the text-search checks), plus the 69 from unit 1 kept green

Built from `functional-spec.md`, `rules.md`, `entities.md`, `contract-summary.md`, `security-design.md`, `unit-of-work.md` and `requirements.md`. Method is test-after: each piece of code is written, then its tests are written and run before the next piece (team practices). Every number is illustrative.

## Steps

- [x] **Step 1: Round result.** In `game.js`, extend `roundResult` so its report also holds `chipId`, `dollarsSaved`, `bonus`, `score` and `hint` (BR3.1, BR3.2, BR5.1): `dollarsSaved = (budgetPerDevice - cost) x devices`; a win scores `winPoints + pointsPerDollarSaved x dollarsSaved`, a loss scores 0 with bonus 0; the hint comes from the data's hint for `<jobNumber>-<chipId>`, else the `hint-fallback` text, else empty text, and a missing `hints` or `text` list counts as empty. Add a small helper for the hint lookup (the hint picker). Write `tests/scoring.test.js` first cases: the five worked examples (850, 600, 25,500, a loss scoring 0, a lucky Pebble win scoring 75,500), the hint lookup with made-up hints labelled as test data, the fallback and the empty cases, and the refusal while the round is playing. Covers AC5.2.1 to AC5.2.4, BR3.1, BR3.2, BR5.1.
- [x] **Step 2: Number text.** Add the thousands-separator helper (no browser language setting; whole numbers only, negative numbers not needed) and tests for 0, 999, 1,000, 25,500 and 75,500 (BR5.4). Covers AC6.2.1.
- [x] **Step 3: Tier and leaned-toward.** Add the tier picker (BR4.1: the band with the highest lowest score at or below the total, the first band when below all, empty when `tiers` is missing or empty) and the lean counter (BR5.2: rank points per stat over the run's picks, higher speed or accuracy beats, lower power or cost beats, equal values score the same, a tie for highest gives `balanced`, no picks gives `none`; the sentence is the `leaned-<stat>` text or empty). Tests with the labelled made-up bands 0, 500, 5,000 and 20,000 (scores 0, 499, 500, 19,999 and 20,000 give bands 1, 1, 2, 3 and 4), no bands, and three Halden H2 picks giving power, a tie giving balanced, no picks giving none. Covers AC6.1.3, AC6.1.4, BR4.1, BR5.2.
- [x] **Step 4: Final summary and share text.** Replace `finalSummary` with the full FinalSummary (`jobsDone`, `totalScore`, `scoreText`, `tier`, `leanedToward`, `leanedLine`, `shareText`, `rounds`), refused with 'The run is not over' until every round has a stored result. Build the share text exactly as BR5.3: two lines joined by one newline, no trailing newline, `Chip Quest 🔋 <score text> pts` plus ` (tier name)` only with a tier, then one 🟩 or 🟥 per round, a space and `Doorbell, Robot, Sensors` (the fixed list inside the rules). Tests: the 26,100 worked example (🟥🟩🟩), zero wins, a run with a tier and without, the refusal, and update unit 1's tests that call `finalSummary` on partial runs. Covers AC6.1.3, AC6.2.1, AC6.2.2, BR5.3.
- [x] **Step 5: Data check.** Add `checkData(data)` (BR6.2): returns a list of problem sentences and never throws for bad data; a missing `data` argument throws. It reports a missing or non-numeric field the rules need (chip speed, accuracy, power and cost; job battery, budgetPerDevice, devices, threatSpeed and catchesToWin; settings winPoints, pointsPerDollarSaved, startingHearts and lowBatteryScans), an absent chips, jobs or settings section, a chip speed equal to a job's threat speed, jobs not numbered 1 to 3 in order, and (only when bands are present) bands that are out of order, overlap, or whose lowest band does not start at 0. Absent bands are not a problem. Tests on the real data (no problems) and on a copy with each fault. Covers NFR8, BR6.2.
- [x] **Step 6: Fill the test gaps for the unchanged rules.** `tests/rules.test.js`: confirm every branch of BR1.1 to BR1.6, BR2.1, BR2.2, BR3.3 and BR6.1 has a test, including Play again giving a fresh run and no call that lowers `roundNumber` or removes a stored result; every call throws for each missing argument and no refusal throws (NFR7.4, NFR11.1). Add only what is missing; unit 1's tests stay.
- [x] **Step 7: Text-search checks.** Extend `tests/checks.test.js` as `security-design.md` says (your answer Q1 A): add `game.js` to its one list with the whole-word lists for network, storage and page, code from text, logging and personal-data words; strip comments, and remove the three loader lines at the end as exact whole-line matches, failing the test if any of the three is missing or changed; replace unit 1's separate `typeof window` special case; one sample-bad-line proof per pattern; a check that `game.js` holds none of `?.` or `??` (NFR4.2) and no data-file number outside 0 to 3 (NFR9.1); a test that `require('../game.js')` works in Node with no page (NFR8.1). Shape tests (summary fields, share text, refusals, missing arguments) stay in `tests/rules.test.js` and `tests/scoring.test.js`. Covers NFR4.2, NFR7.1 to NFR7.6, NFR8.1, NFR9.1.
- [ ] **Step 8: Run and fix.** Run the recorded command and read the report: all tests pass, `game.js` is at least 80% on lines (the thin slice was 100%). The floor is never lowered. Confirm in the play-through (the page loaded from a local server) that the screens still reach Final with the full summary and no console error.
- [x] **Step 9: Documentation.** Write `code-summary.md`, `source-manifest.json` and `traceability.json`. No screen, `data.js`, README or `package.json` is touched.

## Assumptions

- The seeded random function is defined inside the tests that need it (answer Q1 B of the quality targets); unit 3 writes its own.
- The thin slice's Final screen (`ui.js`) only shows `jobsDone`; it keeps working because `finalSummary` still returns it. The full summary is shown by unit 6.
- The hint, tier and leaned-toward texts do not exist in `data.js` yet (units 4, 6 and 3 add them), so in the page they come out empty; tests use labelled made-up values.
- Browser play-through uses your browser; I cannot confirm real-device checks (unit 7).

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
