# Code Generation Plan: u6-end-of-game

## Summary

- Builds: the Final screen (jobs done, score, tier name and tier bar, round-by-round list, "picks leaned toward" line), Share score with "Copied" and a copy-by-hand fallback, the Halden card with See chips, and the four tier names and limits you approved
- Touches: `ui.js`, `style.css`, `data.js`; `tests/checks.test.js` (two new searches), and test data only in `tests/scoring.test.js` and `tests/sim.test.js` (8 tests that expected no tiers); `game.js`, `index.html` and `sim/sim.js` are not changed
- Tests: about 8 new Node tests and the 255 existing tests kept green; the look of the screen and real copying are checked by you later (unit 7)

Built from `functional-spec.md`, `performance-design.md`, `security-design.md`, `logical-components.md`, `contract-summary.md`, `unit-of-work.md` and `requirements.md`. Method is test-after (team practices). Every number is illustrative.

## Steps

- [x] **Step 1: Data.** In `data.js` add the four tiers (from 0, 25,500, 26,350, 26,950), `needText` on each job, the five leaned sentences, the Halden card line and `settings.copiedMillis` 2000.
- [x] **Step 2: Data tests.** New tests: the real tiers pick the right name at each limit; every leaned result has a sentence; each job has a need word. Update the test data of the 8 existing tests without weakening any assertion.
- [x] **Step 3: Final screen.** In `ui.js` build heading, score, tier badge, tier bar ("you are here" in words), round list (job, chip, needed, dollars saved or "none", points), leaned line, and Play again in the bottom bar.
- [x] **Step 4: Share and Halden card.** Copy on press with every failure path showing a selected non-form text block; "Copied" timer cleared on a new press and on screen change; late results ignored; See chips shows and hides the three chips on the same screen.
- [x] **Step 5: Styles.** Tier bar, round list (table when wide, stacked rows under 700 wide or 500 tall), card with muted grey edge, focus outline on the text block, scroll margin so the bar never hides a focused control.
- [x] **Step 6: Tests.** Add searches for clipboard reading and for adding a link, each with a sample bad line. Run the recorded command (all pass, at least 80% lines) and `node sim/sim.js`.
- [x] **Step 7: Documentation.** Write `code-summary.md` (results, hand checks for unit 7, what is not verified), `source-manifest.json` and `traceability.json`.

## Assumptions

- Files are written with file tools only.
- I cannot open a browser: layout, copying and contrast on a real screen are not verified here.
- The tier depends on score only, as you chose, so a lucky run can be Chip Architect.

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
