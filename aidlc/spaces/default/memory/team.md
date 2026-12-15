# Team-Level Rules

> This team's affirmed practices and corrections. Loaded after `org.md` as
> strict-additive guidance.
> Populated by the practices-discovery affirmation gate. Edit at the gate,
> not directly.

## Way of Working

- **Integration branch**: main
- We work on a short-lived branch per step, and merge it into `main` when the step is approved. We keep no long-lived release branches. [Q1]
- Each unit of work from the brief (rules engine, simulation, screens, responsive pass, end-of-game, ship) ends with passing tests, a short summary, and human approval before the next unit starts. [source: brief section 8]

## Walking Skeleton

- Yes: we build a thin end-to-end slice first, then add features. The slice is the six-screen state machine wired to a minimal rules engine, so the pieces are proven to connect before the real features go in. [Q2]
- The slice is verified by loading `index.html` in a browser and playing one round through to the result screen.

## Testing Posture

- **Methodology**: test-after
- **Ordering**: Write each piece of code first (the pure game rules in `game.js` first), then write and run that piece's tests before moving to the next piece.
- **Methodology evidence**: affirmed in Q3, "After each piece of code: write the game rules, then their tests".
- Coverage: at least 80% line coverage on `game.js`, plus the balance simulation (`sim/sim.js`) run as a pass or fail check. This is the pass/fail gate. [Q4]
- Rule tests cover turn order, win and lose checks, scoring and the budget gate, with a seeded random function injected so results are repeatable. [source: brief sections 6 and 8]
- DOM rendering in `ui.js` is verified by manual playtest, not unit tests.
- Manual checks on a real phone and a real laptop (Chrome and Safari) before ship. [source: brief section 9]

## Guard Policy

<!-- Affirmed by the team. Mode: strict, relaxed, or off. Strict here holds for every intent, whatever one person asks in chat; relaxed or off here applies to every intent whose policy came from its scope, unless project.md or the person sets another; changing this line changes it. A section under the retired Change Control heading, written by an earlier release, is still read. -->

## Deployment

- We publish to GitHub Pages from `main` only. There is one environment, the live Pages site; no staging tier. [Q5]
- After each publish, we play the live link once as the smoke test. [Q5]
- Rollback is reverting the change on `main` and letting Pages redeploy. [Q5]
- No CI: tests and the simulation run locally with Node. [Q5]

## Code Style

- Plain HTML, CSS and JavaScript, with no framework and no build step. [Q6]
- Game rules (`game.js`) stay pure (state in, state out, no DOM access) and are kept separate from the screens (`ui.js`). [Q6]
- Every tunable number lives in one data file, `data.js`. [Q6]
- No automatic formatter or linter. [Q6]
- Language-idiomatic naming (camelCase for JS).
- Real `<button>` elements, visible focus states, touch targets of at least 44px, text contrast of at least 4.5:1, and never colour alone. [source: brief section 5.2]
## Forbidden

<!-- Team-specific forbidden patterns -->

## Mandated

<!-- Team-specific mandates -->

## Corrections

<!-- Self-learning loop appends here. -->
