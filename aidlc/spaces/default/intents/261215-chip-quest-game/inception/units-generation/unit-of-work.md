# Units of Work: Chip Quest

The game is built as seven units. Each is a slice that can be built, tested and approved on its own, as your practices ask (`team-practices.md`). The units are built from the component catalogue (`components.md`) and its decisions (`decisions.md`), the requirements (`requirements.md`), the stories (`stories.md`), the mockups (`mockups.md`) and the interaction spec (`interaction-spec.md`), and from your answers in `units-generation-questions.md` ([Q1] to [Q4]) and the plan you approved. Every number is illustrative.

This document says what each unit is and owns. How the units depend on each other is in `unit-of-work-dependency.md`; which story each unit builds is in `unit-of-work-story-map.md`. The order they are built in is decided in the next planning stage, not here.

## Unit Table

| Unit ID | Directory | Kind | Size | One-line purpose |
|---|---|---|---|---|
| U1 | u1-thin-slice | ui | M | A playable thin slice: all six screens wired together, one round played to the result screen |
| U2 | u2-rules-engine | library | L | The full pure rules, scoring and tier logic, with tests |
| U3 | u3-balance-simulation | library | M | The balance check that plays the real rules thousands of times |
| U4 | u4-screen-content | ui | L | The real Pick, Battle and Result screens, with hints |
| U5 | u5-responsive-accessibility | ui | M | Phone layouts and the accessibility checklist |
| U6 | u6-end-of-game | ui | M | The Final screen, tiers, share control and the Halden card |
| U7 | u7-ship | packaging | M | Documents, real-device checks, publishing and sending the link |

Components named below are the four in `components.md`: GameData, RulesEngine, ScreenLayer and BalanceSimulation.

## Unit Definitions

### U1: u1-thin-slice (ui, M)

- **Description.** The smallest working slice of the whole game. It proves the pieces connect before the real features go in (team practices, Walking Skeleton [Q1]).
- **Boundaries.** Includes `index.html`, `style.css` (the colours, fonts and layout basics), `data.js` (the three chips, three jobs and settings), a minimal `game.js` (the screen-move rule, the budget gate and a basic scan) and `ui.js` (the six screens). Excludes the full rules, the simulation, real battle visuals, phone layouts and the end-of-game content.
- **Responsibilities.**
  - GameData: the three chips, three jobs and settings (FR1, FR2).
  - RulesEngine: the six-screen move rule with only the allowed moves (FR8) and enough scan logic to finish one round.
  - ScreenLayer: the Title screen (game name, hook line, Play, "No sign-up. Nothing saved."; FR9), the How-to-play screen (FR10, including Skip), plain shells of Pick, Battle, Result and Final that carry their navigation controls (Deploy, Scan, Next round, See your result, Play again), the "illustrative" note and the Halden footer (FR15, FR16), and the tracking stub that writes only to the console (FR19).
- **Deployment model.** Embedded: static files served by GitHub Pages from `main`.
- **Implementation notes and constraints.** Verified by loading `index.html` in a browser and playing one round through to the result screen (team practices). No framework or build step (NFR12). `game.js` stays free of page access.

### U2: u2-rules-engine (library, L)

- **Description.** The complete game rules as pure functions, replacing U1's minimal rules.
- **Boundaries.** `game.js` and the tests in `tests/`. Excludes anything that draws a screen.
- **Responsibilities.**
  - RulesEngine: scan order speed, accuracy, power, then check, with win decided first (FR4.1 to FR4.6); ignoring scans after a round ends (FR4.7); the random roll passed in (FR4.8); the budget gate (FR3); scoring 500 plus 50 per dollar saved in total only on a win (FR6); the tier choice from bands handed in (FR7); the choosing of the result hint, the "picks leaned toward" line and the share text (FR12, FR13, FR13.1); the run reset on Play again.
  - GameData: any settings the full rules need, and the check that no chip speed equals a threat speed.
  - Tests that cover turn order, win and lose checks, scoring and the budget gate, with a seeded random function, and at least 80% line coverage of `game.js` (NFR8; team practices).
- **Deployment model.** Embedded in the same static files.
- **Implementation notes and constraints.** Tests are written after each piece of code, game rules first (team practices, Testing Posture). The rules are handed their data and never load `data.js` (ADR-002). The way the same file loads in the browser and in Node is decided in Functional Design or Code Generation.

### U3: u3-balance-simulation (library, M)

- **Description.** The tool that checks the game is balanced and proposes tier bands.
- **Boundaries.** `sim/sim.js` and its output saved for `docs/balance.md`. Excludes any change to a rule or number.
- **Responsibilities.**
  - BalanceSimulation: at least 10,000 runs for each chip in each round through the real rules with a seeded generator (FR20); the win-rate table checked against the targets (FR20.1); the score spread for four player strategies (FR20.2); saving the table (FR20.3); proposing changed numbers when a target fails without applying them (FR20.4); proposing the four tier bands for your approval (FR20.5; ADR-008).
- **Deployment model.** Standalone: a local tool run with Node, not shipped to players.
- **Implementation notes and constraints.** Identical tables on two runs with the same seed. Any proposed change to `data.js` waits for your approval ("Don't change rules without asking", brief).

### U4: u4-screen-content (ui, L)

- **Description.** The real Pick, Battle and Result screens, replacing the shells, using the finished rules.
- **Boundaries.** `ui.js` and `style.css` for these three screens, plus the hint wording in `data.js`. Excludes the Final screen and the phone and accessibility pass.
- **Responsibilities.**
  - ScreenLayer, Pick screen: the job card with its bonus rule, three chip cards with four stat bars each (power and cost labelled "uses" and "costs" in warning orange), over-budget chips shown with the reason in words, and the Deploy button that says "Pick a chip first" until one is chosen (FR3, FR11; US3.1 to US3.3).
  - ScreenLayer, Battle screen: the threat and catch progress, who acts first, hearts as text and symbols, the battery bar with "Battery low", the log and the live points panel on laptop screens, the Scan button showing its battery cost, Space to scan only on this screen, and the short feedback of under 0.3 seconds (FR5, FR14).
  - ScreenLayer, Result screen: the headline with a named reason for a loss, scans, catches, battery used, the needed-against-brought comparison with a written version, the round score, one hint line and the Next round or See your result button (FR12).
  - GameData: the eight hints plus the fallback lines.
  - The one-column layout rules for these three screens and the focus placement the interaction spec lists.
- **Deployment model.** Embedded in the same static files.
- **Implementation notes and constraints.** DOM drawing is checked by manual playtest, not unit tests (team practices). The hint figures must match the simulation once U3 exists; any mismatch is raised, not silently changed.

### U5: u5-responsive-accessibility (ui, M)

- **Description.** Makes every screen work on a phone in both orientations and meet the accessibility checklist.
- **Boundaries.** `style.css` and the small `ui.js` changes it needs. Excludes new features.
- **Responsibilities.**
  - ScreenLayer: one column below about 700 pixels wide or under about 500 pixels tall, the log and points panel hidden there, a fixed bottom action bar, compact stat bars on the Pick screen, and the battle state kept when a phone is turned (FR8, NFR5, NFR11; US7.1).
  - Every item in `accessibility-checklist.md` (real buttons, visible focus, targets of at least 44 pixels, contrast of at least 4.5 to 1, never colour alone, no more than 3 flashes a second, headings and language; NFR6; US7.2), including the contrast pairs the design-system mapping lists.
- **Deployment model.** Embedded in the same static files.
- **Implementation notes and constraints.** Checked in both phone orientations and by keyboard only. Contrast values are re-measured, because the mapping's figures are approximate.

### U6: u6-end-of-game (ui, M)

- **Description.** The Final screen and everything that happens after the third round.
- **Boundaries.** `ui.js`, `style.css`, and the tier names and bands in `data.js`. Excludes changes to the rules.
- **Responsibilities.**
  - ScreenLayer: "X of 3 jobs done", the score with thousands separators, the tier badge and tier bar, the round-by-round list that adds up to the total, the "picks leaned toward" line, the Share score control with its "Copied" and text-box fallback states, Play again, and the Halden card with its See chips control (FR13, FR13.1, FR13.2, FR16; US6.1 to US6.4).
  - GameData: the tier names and the approved band limits.
- **Deployment model.** Embedded in the same static files.
- **Implementation notes and constraints.** Needs the tier bands that U3 proposes and you approve. The share text is plain text only and nothing leaves the page except by the player copying it. A lucky Pebble B1 win in the Sensors round can score 75,500, so the top tier must be defined with that in mind (requirements, Open Questions).

### U7: u7-ship (packaging, M)

- **Description.** Everything needed to hand the game over.
- **Boundaries.** Documents, final checks, publishing and sending the link. No new features.
- **Responsibilities.**
  - `README.md` (how to run, test, simulate, deploy and reskin; the events a real launch would record; NFR9), `DECISIONS.md` seeded with the decisions made so far, `docs/balance.md` from the simulation, and `docs/playtests.md` (FR22).
  - Manual checks on a real phone and a real laptop in Chrome and Safari (NFR4), the file-size and load-time check (NFR3) and the network check that the only outside request is for fonts (NFR7).
  - The three-person playtest, with and without the How-to-play screen (NFR10).
  - Playing the live link once, and sending it to Ben Chan before the deadline (FR23).
- **Deployment model.** Published to GitHub Pages from `main`; the unit's live link is the delivery.
- **Implementation notes and constraints.** Rollback is reverting the change on `main` (team practices, Deployment).

## Unit Kinds and Design Artifacts

| Kind | Units | Meaning here |
|---|---|---|
| ui | U1, U4, U5, U6 | A frontend surface the player sees |
| library | U2, U3 | Reusable code with no screen of its own (the rules, the tool) |
| packaging | U7 | Documents and distribution, with no new game logic |

## Assumptions & Open Questions

- U1 holds the whole of `data.js` for chips, jobs and settings, because they are small and every later unit needs them. Hint wording is added in U4 and tier names and bands in U6.
- The tier bands depend on U3's results and your approval, so U6 cannot finish until then (requirements, Q1).
- The unit sizes are rough guesses for one person; Delivery Planning checks them against the deadline of today.
- The exact clock time of the deadline is still not recorded (requirements, Open Questions).
