# Code Generation Plan: u1-thin-slice

## Summary

- Builds: the thin slice of Chip Quest: six screens wired to a first rules engine, one real scan, a data file, and tests
- Touches: `index.html`, `style.css`, `data.js`, `game.js`, `ui.js` at the repository root, and `tests/`
- Tests: about 30 Node tests (data, move rule, budget gate, scan, round end, text-search checks), plus one manual play-through

Built from `functional-spec.md`, `frontend-components.md`, `performance-design.md`, `security-design.md`, `logical-components.md`, `infrastructure-specification.md`, `contract-summary.md`, `unit-of-work.md` and `requirements.md`. Method is test-after: each piece of code is written, then its tests are written and run before the next piece (team practices). Every number is illustrative.

## Steps

- [x] **Step 1: Project skeleton and test runner.** Create `tests/` and confirm the recorded command `node --test --experimental-test-coverage --test-coverage-lines=80 tests/` runs (an empty-suite smoke file `tests/smoke.test.js` that loads Node's `node:test`). No `package.json` is added (NFR12.4). Covers NFR12.3.
- [x] **Step 2: `data.js`.** Three chips (`chipId`, `name`, `speed`, `accuracy` as whole percent, `power`, `cost`, `colour`), three jobs (`jobNumber`, `name`, `battery`, `budgetPerDevice`, `devices`, `threatName`, `threatSpeed`, `catchesToWin`), one `settings` object (`startingHearts`, `lowBatteryScans`, `winPoints`, `pointsPerDollarSaved`), and the `text[]` list (`loss-hearts`, `loss-battery`, `win-headline`, `loss-headline`, `page-failure`), all as in `functional-spec.md` (contract C2; FR1.2, NFR9.1). Includes the Node export guard.
- [x] **Step 3: Data tests.** `tests/data.test.js`: three chips and three jobs in order; no chip speed equals a threat speed; every colour is `#RRGGBB`; accuracy is a whole number 0 to 100; a changed chip cost in a copy of the data changes the budget gate (NFR9.1).
- [x] **Step 4: `game.js` rules.** `newRun`, `canMoveTo`, `moveTo`, `canPick`, `startBattle`, `scan` (fixed order speed, accuracy, power, check; win checked first), `roundResult`, `nextRound`, `finalSummary` (jobsDone only), with the shapes in `functional-spec.md` (Run, Battle). `moveTo` makes only the four plain moves and refuses pick to battle ("Use Deploy") and result to next ("Use Next round"). `scan` takes the random function as an argument and calls it once per accepted scan. `nextRound` appends the finished round to `Run.roundResults` (the Functional Design review's open Major: this call is the single place a round result is stored, and a test covers it). A missing argument throws; nothing else throws. Never reads `window`, `document` or `data.js` (NFR8.1). Includes the Node export guard and sets `ChipQuest.rules`. Covers FR4, AC6.4.3.
- [x] **Step 5: Rules tests.** `tests/rules.test.js` with a seeded random function: all six moves allowed and sample other pairs refused with the state unchanged; budget gate (Blazer X refused in round 3 with "Over budget: $4 allowed", all allowed in round 1); scan cases (Halden H2 vs Doorbell loses no heart and uses 2 battery, Pebble B1 loses a heart, a miss adds no catch); round end (win, loss on hearts, loss on battery, win on the same scan that empties hearts or battery, scan after the round ended refused with the random function not called); `nextRound` stores the result and goes to Pick or Final; `finalSummary` counts rounds won; missing arguments throw. Targets at least 80% line coverage on `game.js`.
- [x] **Step 6: `index.html` and `style.css`.** One page: `lang="en"`, viewport tag, title "Chip Quest", the content security tag from `security-design.md`, preconnect hints in the head, a loading paragraph ("Loading the game... If this stays on screen, reload the page.") and a `noscript` note ("This game needs JavaScript.") in the mount area, the footer ("Numbers and chips are illustrative." and "Presented by Halden Microsystems"), the three `defer` script tags in order `data.js`, `game.js`, `ui.js`, then the Google Fonts stylesheet link as the last element with `display=swap`. `style.css` has the fallback font list, colours with 4.5 to 1 text contrast, visible 3px focus outlines, 44px touch targets and one fluid layout. No inline script, `style=` or handler attributes (NFR7.4). Covers FR17, NFR3, NFR6.1, NFR7, NFR11.1, NFR12.5, AC1.1.3, AC7.3.1, AC7.3.2.
- [x] **Step 7: `ui.js` screens.** The App holds the one live Run; screen routines for Title, How to play, Pick (radio chip choices, disabled over-budget with reason, Deploy), Battle (Scan button, Space scans on this screen only, state text lines, 1-second pause with focus kept, then `moveTo(run, 'result')`), Result and Final shells; footer; focus placement and h1 per screen; refusals shown as text beside the control; tracking stub `track` (console only, never throws) called for `play`, `deploy`, `scan`, `round-end`, `next-round`, `play-again`; start check that `ChipQuest.data` and `ChipQuest.rules` exist, else (or on any throw) log to the console and show "Something went wrong. Reload the page." Text is written with `textContent` only. Covers AC1.1.1 to AC1.1.4, AC2.1.1 to AC2.1.4, AC6.3.1, AC6.3.3, AC7.3.3, AC7.3.4, NFR2.1, NFR11.2, NFR11.3.
- [x] **Step 8: Frontend checks in Node.** `tests/checks.test.js`: the text-search test from `security-design.md` (enumerated patterns per file, comments stripped, one sample-bad-line proof per pattern); the `track` stub test (console only, one line per call, never throws) by loading `ui.js` parts through a small export guard that does not run the page start; a size check that the five own files together are under 500 KB. The DOM itself is verified by the manual play-through, as the team practices say.
- [x] **Step 9: Run and fix.** Run the recorded command; confirm the 80% floor holds and read the report to confirm `game.js` alone is at least 80%. The floor is never lowered.
- [ ] **Step 10: Play-through and documentation.** Load the page (from a local server if the folder is blocked, per `security-design.md`), play one round to the Result screen and on to Final and Play again, and note the result. Write `code-summary.md`, `source-manifest.json` and `traceability.json`. The README is U7's and is not touched.

## Assumptions

- The `track` stub is exported for tests through a guarded `module.exports` in `ui.js` that runs nothing at load in Node; this is the developer's own call and adds no data element.
- Browser play-through uses the person's browser; I cannot confirm real-device checks (U7).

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
