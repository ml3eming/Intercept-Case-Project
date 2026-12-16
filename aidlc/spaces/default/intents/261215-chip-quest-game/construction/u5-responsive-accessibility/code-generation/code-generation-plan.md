# Code Generation Plan: u5-responsive-accessibility

## Summary

- Builds: a bottom action bar on every screen (Play; Skip and Start round 1; Deploy; Scan with its hint and refusal; Next round; Play again), compact stat bars on phones, 44-pixel targets, a visible focus outline that the bar never hides, a hidden h2 per chip card and missing section headings, Enter selecting a chip, and the chip card edge changed to the muted grey for contrast
- Touches: `ui.js` and `style.css`, plus two new text searches in `tests/checks.test.js`; `index.html`, `data.js`, `game.js` and `sim/` are not changed
- Tests: about 4 new Node tests (no resize listener and no colour value in `ui.js`, each with a sample bad line), and the 251 existing tests kept green; layout, sizes, contrast and phone play are checked by you later (unit 7), not by automatic tests

Built from `functional-spec.md`, `frontend-components.md`, `performance-design.md`, `security-design.md`, `logical-components.md`, `contract-summary.md`, `unit-of-work.md` and `requirements.md`. Method is test-after (team practices). Every number is illustrative.

## Steps

- [x] **Step 1: Action bar.** In `ui.js` add an `actionBar` helper (using the element helper) and put each screen's controls, hint, reason and refusal slot in it, added last in the screen. The live announcement line stays in the content. Start round 1 is the main button on How to play; tab order is unchanged except that the Title note now comes before Play. In `style.css` make `main` a column and the bar its sticky last child, with a solid page-colour background and a muted grey top edge; full-width main button under 700 wide only; 160 pixels of bottom scroll padding.
- [x] **Step 2: Focus and screen change.** On a new screen: draw, place focus with `preventScroll`, then scroll the window to the top. Attach the card scroll listener after that first focus, so only the player's own focus moves scroll a chip card into view. Guard both calls so `ui.js` still loads with no page.
- [x] **Step 3: Pick and Battle.** Each chip card gets an h2 with the chip name, hidden from sight, before its unchanged full-card label; Enter on a chip radio selects it and refreshes the screen; add the h2 headings Battle is missing. The bar builder writes a short label ("Spd", "Acc", "Use", "Cost") hidden from screen readers beside the full label.
- [x] **Step 4: Styles for phones and targets.** In `style.css`: under 700 wide or under 500 tall, chip stats in two lines of two with the short label shown and the full label visually hidden (not removed); every control at least 44 by 44 pixels and 8 apart, main button at least 48 in one column; chip card edge in the muted grey, including the disabled card's hover; 3-pixel focus outline with a 2-pixel gap kept; no resize handling and no inline style.
- [x] **Step 5: Contrast guide.** Work out the ratio for every pair in the functional spec's list from the colour values and record the table. Change a colour only if a pair fails, by the smallest step that passes, and list the change (your earlier choice).
- [x] **Step 6: Tests.** Add the two searches to `tests/checks.test.js` (a resize listener; a hex or rgb colour in `ui.js`), each with a sample bad line and matching nothing in the real file. Run the recorded command: all pass, total at least 80%. Add up the five page files (under 500 KB).
- [x] **Step 7: Documentation.** Write `code-summary.md` (what was built, results, the contrast table, the handover list of hand checks for unit 7, what is not verified), `source-manifest.json` and `traceability.json`.

## Assumptions

- Files are written with file tools only, as the project rules ask.
- I cannot open a browser. The layout, the bar, target sizes, contrast on a real screen, keyboard play, zoom and phone play are not verified by this unit; they are done by you with unit 7, as you chose.
- The unit 4 screens have not been played yet either; a problem found there is fixed then.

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
