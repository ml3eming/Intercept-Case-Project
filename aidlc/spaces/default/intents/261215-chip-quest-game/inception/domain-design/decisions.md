# Architecture Decisions: Chip Quest

The decisions behind `components.md`. Each follows Context, Decision, Consequences and Alternatives Rejected, and states its security and compliance effect. They are built from the approved requirements (`requirements.md`), the approved user stories (`stories.md`), the approved team practices (`team-practices.md`) and your answers in `domain-design-questions.md` ([Q1] to [Q5]). All are Accepted on your approval of this stage. The game has no existing code (greenfield), so no decision here changes anything already built.

| ADR | Title | Status | Source |
|---|---|---|---|
| ADR-001 | Four building blocks | Accepted | Brief file list, practices, your answers |
| ADR-002 | The rules are handed the data | Accepted | [Q3] |
| ADR-003 | The screen-move rule lives in the rules | Accepted | [Q1] |
| ADR-004 | Choosing the wording lives in the rules, the words in the data | Accepted | [Q2] |
| ADR-005 | The screen layer has one routine per screen and one place for the run | Accepted | [Q4] |
| ADR-006 | Tracking stub and clipboard copy live in the screen layer | Accepted | [Q5] |
| ADR-007 | The run is owned by the rules but held by the screen layer | Accepted | Follows from ADR-002, ADR-003, ADR-005 |
| ADR-008 | The simulation plays the real rules | Accepted | FR20, practices |

## ADR-001: Four building blocks

- **Context.** One person builds the game against a deadline of today, and nothing in the brief may be cut. The brief and your practices already name the files (`data.js`, `game.js`, `ui.js`, `sim/sim.js`), say `game.js` stays pure, and say every tunable number lives in `data.js` (FR1.2, NFR8, NFR12). The decomposition has to give each part one reason to change and keep the rules testable without a page.
- **Decision.** The game has four building blocks: GameData, RulesEngine, ScreenLayer and BalanceSimulation. Static files (`index.html`, `style.css`) and the tests are not building blocks.
- **Consequences.** Positive: matches the brief's files so there is nothing new to explain; each block changes for one reason; the rules and simulation can run with no page. Negative: the ScreenLayer is the largest block and may need splitting during the build. Neutral: how the blocks are grouped into buildable units is decided in Units Generation. Security and compliance: no block stores, sends or collects anything, which satisfies the project rules (no personal information, no tracking calls other than the font request) and NFR7; the only outside request is for fonts, owned by the ScreenLayer.
- **Alternatives Rejected.** (1) Seven blocks, with separate FlowRules, TextRules and BrowserServices: more files than the brief lists and more wiring for a deadline of today, with little gain since each extra part is small. (2) One combined file: breaks the rule that `game.js` is pure and testable, and mixes rules with page code.

## ADR-002: The rules are handed the data

- **Context.** The rules must never reach into the page, and tests and the simulation need to run them with other numbers, such as a test chip or a number the simulation proposes (FR20.4, NFR8). Your answer was that the numbers come in as input [Q3].
- **Decision.** The RulesEngine receives the chips, jobs, bands, settings and wording each time it is called, and never loads GameData itself. GameData has no dependents among the rules.
- **Consequences.** Positive: tests and the simulation pass any data; the same rules serve the game, the tests and the tool; no hidden global. Negative: every call carries the data in, so call signatures are longer and the ScreenLayer must hand the data over each time. Neutral: how the files are loaded in the browser and in Node is a later technology decision. Security and compliance: nothing is read from outside; no network call and no storage is possible from the rules.
- **Alternatives Rejected.** (1) The rules load `data.js` directly: simpler to read, but ties the rules to one set of numbers and makes the tests and the simulation awkward. (2) A shared global settings object the rules read: still hidden coupling and harder to test with other numbers.

## ADR-003: The screen-move rule lives in the rules

- **Context.** FR8 allows only six moves between the six screens and refuses all others (US5.1, US6.4, AC6.4.3). Your practices test the rules but check page drawing by hand, so a rule kept in the page code would only be checked by hand. You chose to keep it in the rules [Q1].
- **Decision.** The RulesEngine takes the current screen and the requested screen and says allowed or refused. The current screen is part of the Run.
- **Consequences.** Positive: every allowed and refused move can be tested without a page; the ScreenLayer cannot draw a screen the rules have refused. Negative: the rules know the names of the six screens, which is page vocabulary in the pure rules. Neutral: the ScreenLayer must always ask before changing screen. Security and compliance: none beyond refusing out-of-order moves, which also stops a stray control from skipping a round.
- **Alternatives Rejected.** (1) Keep it in the ScreenLayer: checked only by hand, so a wrong move could slip through. (2) A separate flow component: a new file for a six-line table, which ADR-001 rejects.

## ADR-004: Choosing the wording lives in the rules, the words in the data

- **Context.** The result hint, the "picks leaned toward" line and the share text are chosen from the run's data (FR12, FR13, FR13.1; US5.1, US6.1, US6.2). The wording is still being settled and must be easy to change. The share text format has a precise rule (one square per round, red for a loss and green for a win).
- **Decision.** The RulesEngine chooses which hint, which leaned-toward line and what share text apply. The words themselves live in GameData with the other tunable content.
- **Consequences.** Positive: the choosing and the share format are tested; the wording changes by editing one file; reskinning needs no rule change. Negative: a change to a sentence's shape (not just its words) touches two blocks. Neutral: the fallback hint lines in the mockups are held in GameData too. Security and compliance: the share text is plain text only and contains no personal information; this is the whole of what leaves the page, and only when the player presses Share score.
- **Alternatives Rejected.** (1) Choosing and words both in the ScreenLayer: untested, and mixes content with drawing. (2) Words inside the rules: breaks the rule that every tunable thing lives in `data.js` (FR1.2).

## ADR-005: The screen layer has one routine per screen and one place for the run

- **Context.** The interaction spec lists focus on each screen change, Space only on the battle screen, and a battle that survives a phone being turned (FR14, NFR5, NFR11, US4.4, US7.1). The pieces (button, chip card, stat bar and the rest) repeat across screens. You chose one drawing routine per screen built from shared pieces [Q4].
- **Decision.** The ScreenLayer has one routine for each of the six screens, assembled from shared small pieces, and a single place that keeps the current run and passes every action to the rules.
- **Consequences.** Positive: one source of truth for the run; each screen sets its own focus exactly as the spec lists; a turned phone changes only the layout, not the run. Negative: the six routines can drift apart in small ways, so the shared pieces must stay shared. Neutral: no framework or build step (NFR12), so the pieces are plain functions. Security and compliance: the pieces build the page from the game's own data, so no player-entered text is ever written into the page and no script injection path exists.
- **Alternatives Rejected.** (1) Redraw the whole page from the run state after every action: simple, but loses focus and scroll position on each action and works against the focus rules in the spec. (2) A page framework: ruled out by NFR12 and your practices.

## ADR-006: Tracking stub and clipboard copy live in the screen layer

- **Context.** `track(event, details)` must only write to the browser console (FR19, US7.3), and Share score uses the clipboard with a text-box fallback when it is refused (FR13.2, US6.2). Both touch the browser, so neither can be in the pure rules. You chose small functions inside the ScreenLayer [Q5].
- **Decision.** Both are small named functions inside the ScreenLayer. No new file is added to the brief's list.
- **Consequences.** Positive: the file list stays as in the brief; the tracking stub sits next to the actions it records. Negative: the ScreenLayer is a little larger, and a later real tracking tool would be a change to that block. Neutral: the README lists the events a real launch would record. Security and compliance: this is where the "no tracking" rule is enforced. The stub must send nothing, and the clipboard copy is triggered only by the player pressing Share score, so nothing is read from or written to the clipboard otherwise.
- **Alternatives Rejected.** (1) A separate `services.js`: a new file for two small functions, which ADR-001 rejects. (2) Putting them in the rules: not possible, since the rules cannot touch the browser.

## ADR-007: The run is owned by the rules but held by the screen layer

- **Context.** Each piece of information must have exactly one owner. The run (screen, round, picks, results, score) is defined by the rules, and tested there, but the page needs one live copy to show. Putting state inside the rules would break "state in, state out" (practices, Code Style).
- **Decision.** The RulesEngine owns the shape of the Run, the Battle, the RoundResult and the FinalSummary. The ScreenLayer holds the one live copy and replaces it with what the rules return; it never changes it in place.
- **Consequences.** Positive: the rules stay pure and repeatable with a seeded generator (FR4.8); the page has a single source of truth. Negative: the ScreenLayer must remember to replace, not edit, the run. Neutral: Functional Design fixes the exact fields. Security and compliance: nothing is persisted, so a reload returns to the Title screen (requirements, Assumptions), and no run data can leak between plays.
- **Alternatives Rejected.** (1) The rules keep the run inside themselves: makes the rules stateful and the tests and simulation harder to repeat. (2) The ScreenLayer owns the run's shape: puts the rule vocabulary in the page code and leaves it untested.

## ADR-008: The simulation plays the real rules

- **Context.** The balance check must show the same win rates the player would see (FR20, FR20.1). A copy of the rules written for the tool could disagree with the game without anyone noticing.
- **Decision.** The BalanceSimulation calls the RulesEngine with a seeded generator and the GameData numbers, and never has its own copy of a rule. It proposes changes and tier bands but applies none (FR20.4, FR20.5).
- **Consequences.** Positive: a rule change or number change shows up in the table at once; two runs with the same seed give identical tables. Negative: the simulation breaks if the rules' call shape changes, so the two must be kept in step. Neutral: the table is saved to `docs/balance.md`. Security and compliance: runs locally in Node, with no network call and no personal data.
- **Alternatives Rejected.** (1) A simplified copy of the rules for speed: risks disagreeing with the game. (2) Working out win rates on paper from the formulas: cannot cover the random rolls or the four strategies.

## Assumptions & Open Questions

- ADR-002 leaves open how the same `game.js` and `data.js` load in both the browser and Node without a build step. This is a technology choice for a later stage, and the choice must keep `game.js` free of page access.
- Whether the ScreenLayer needs splitting along the screens is decided during the build (ADR-001, ADR-005).
- No decision here depends on the tier names, the tier band limits or the hint wording, which stay open (requirements, Open Questions).
