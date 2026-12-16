# Code Generation Plan: u4-screen-content

## Summary

- Builds: the real Pick, Battle and Result screens in `ui.js` (job card, chip cards with stat bars, Deploy, the Battle screen with catch bar, hearts, battery bar, log, points panel and Scan, the Result screen with the comparison, round score and hint), their look in `style.css`, the eight hint lines, the fallback line and four bar scales in `data.js`, and one new read-only rules function `previewScore(run, data)` in `game.js` for the points panel
- Touches: `ui.js` (rewritten screens), `style.css`, `data.js` (added entries only), `game.js` (one added function, no existing function or number changed), new `tests/preview.test.js`, extended `tests/checks.test.js`; `index.html`, the Title and How to play screens, the Final screen and the `sim/` tool are not changed
- Tests: about 12 new Node tests for `previewScore` (each chip and round, refusal with no chip, same total as the real round result, data unchanged, comma text), about 12 new text-search fence tests for `ui.js` (each with a sample bad line), and the 214 from earlier units kept green; the drawing itself is checked by your play-through, not by automatic tests (team practices)

Built from `functional-spec.md`, `frontend-components.md`, `performance-design.md`, `security-design.md`, `logical-components.md`, `contract-summary.md`, `unit-of-work.md` and `requirements.md`. Method is test-after: each piece of code is written, then its tests are written and run before the next piece (team practices). Every number is illustrative.

## Steps

- [x] **Step 1: Data additions.** In `data.js` add, without changing any existing entry: `data.hints` with the eight entries (`hintKey` `<jobNumber>-<chipId>` and `text`, wording exactly as in `functional-spec.md`, "The Hints"); the text key `hint-fallback` in `data.text`; and four bar scales in `settings` (speed 10, accuracy 100, power 10, cost 10) so `ui.js` writes no data number as a literal. Check that the existing data check in `game.js` still accepts the data, and extend it only if it rejects the new entries (say so in the code summary). Re-check each hint's figures by hand against the chip and job numbers and record the check in the code summary (Q4). Tests: the existing data-check tests stay green; add tests that every hint key matches a real job and chip, no hint text is empty, and `hintFor` returns each of the eight lines and the fallback for a missing pair.
- [x] **Step 2: The score preview.** In `game.js` add `previewScore(run, data)` and export it with the other rules. It answers for the chip deployed for the current round: base points, dollars saved in total, bonus, total and each as comma-written text (using the existing `withCommas`); it shares the scoring sum with the real round result so there is one scoring rule; it refuses with a plain reason when no chip has been deployed; it changes no state and no existing function changes (NFR7.9, NFR12.4). Tests in `tests/preview.test.js`: the figures for each chip and round (Halden H2 in round 3 reads 500, $500 saved, 25,000, 25,500), the same total as the real round result after a win, refusal before Deploy, the run and the data unchanged afterward, comma text for 1,000 and over.
- [x] **Step 3: Element and bar helpers.** In `ui.js` add the element helper (words only through `textContent`, never markup from a string) and the bar builder (label, number beside the bar, width and colour set through the element's style settings, scale from the data file's settings). The radio input with its label and plain text nodes are the only elements built directly (NFR7.4). Nothing here is visible until the screens use it; the file must still load with no page (the existing vm test).
- [x] **Step 4: Pick screen.** Replace the unit 1 shell: heading "Round N of 3: job name"; the job card from the data file; three chip cards as a radio group with four stat bars each ("Uses" and "Costs" in warning orange and written as words); the Selected word and tick; over-budget chips greyed with the rules' own words; Deploy disabled with "Pick a chip first" until an affordable chip is chosen; the screen keeps the chosen chip until Deploy and clears it when it leaves Pick; focus on the first selectable chip; a refusal is shown as text beside the control (AC3.1.1 to AC3.3.4, NFR11.1).
- [x] **Step 5: Battle screen.** Build once on arrival, keep the changing parts in one record, and add one update step that changes only what moved (catch bar and words, hearts, battery bar and words, "Battery low", log, refusal slot, announcement line, Scan state) [Q1 of NFR design]. Points panel from `previewScore`, set once. Who-acts-first line from the two speeds. Space scans on this screen only and a held key counts once; after the round ends Scan is `aria-disabled` and keeps focus, and after 1 second the Result screen opens. The record, the pause timer and the Scan action are dropped on any screen change (AC4.1.3 to AC4.4.3, NFR6.1, NFR11.4).
- [x] **Step 6: Result screen.** Headline "Round N: YOU WON" or "YOU LOST"; the loss reason in the rules' words; Scans, Catches and Battery used; the three comparison rows with bars and the written version; for round 3 the written totals line (display arithmetic with a fixed comma rule in the page); "Round score: 500 + 350 = 850 points" or "Round score: 0 points"; the rules' hint line; "Next round" or "See your result"; no retry control; focus on the next button (AC5.1.1 to AC5.2.5).
- [x] **Step 7: Styles.** In `style.css` add the look of the job card, chip cards, bars (0.2-second width and colour change, nothing else animated), hearts, battery bar, log, points panel, comparison rows; a multi-column layout from 1024 pixels wide with content centred (widest block 1100 pixels); the simple one-column fallback under 700 pixels wide or under 500 pixels tall with the log and points panel hidden; keep real focus outlines. No inline style attributes anywhere (NFR5.1, NFR5.2, NFR6.1 to NFR6.3, NFR7.5).
- [x] **Step 8: Text-search fences.** Extend `tests/checks.test.js` as `security-design.md` says: scripted text boxes, forms and selects, and any `.type` other than radio, through both `createElement(` and the `node(` helper with either quote; the words email, password, username, userId and cookie; `new Image`, creating script, link, frame, iframe, object, embed or img elements, and `.src` or `.href` assignments; `setAttribute(` with style in either quote. Each new pattern has a sample bad line that must match it and is tried against the real `ui.js` and must match nothing there. Keep the existing "no data number as a literal" check green.
- [x] **Step 9: Run.** Run the recorded command: all tests pass, `game.js` at or above its current coverage, total at least 80%. Add the size total of the five page files (under 500 KB) and run `node sim/sim.js` once to confirm all nine targets are still met (the rules changed only by an added function). The floor is never lowered.
- [x] **Step 10: Documentation.** Write `code-summary.md` (what was built, the checks and their results, the hint figure re-check, the recorded accessibility deferral NFR6.4 to unit 5, anything not verified, and the by-hand play-through still to do), `source-manifest.json` and `traceability.json`. The README and `DECISIONS.md` are unit 7's and are not touched.

## Assumptions

- Files are written with file tools only (no shell edits), as the project rules ask.
- The 44-pixel touch targets and the 4.5:1 contrast measurement are unit 5's by your choice (NFR6.4); this unit keeps real buttons, a native radio group and visible focus outlines, but does not promise the team Code Style numbers until unit 5 meets and re-measures them.
- I cannot open a browser. The drawing, the 0.3-second feel, the layout at both breakpoints, keyboard-only play and the browser console and network check (NFR7.5, NFR7.2) are checked by you in a play-through listed in the test instructions; the code summary will say so plainly and will not call the screens verified.
- The Title, How to play and Final screens and `index.html` are left as they are.
- If the data check in `game.js` needs a small extension to accept the new data entries, it is made and named in the code summary; no rule or number changes.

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
