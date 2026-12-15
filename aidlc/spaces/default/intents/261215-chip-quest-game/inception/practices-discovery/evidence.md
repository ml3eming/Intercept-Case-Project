# Evidence

## Participants

- Lead: aidlc-pipeline-deploy-agent (first draft turn and final integration turn).
- Collaborators: off for this run. No support agents were dispatched and no contribution files exist.
- Interview: held; seven questions answered and the summary confirmed ("Looks correct").

## What the lead inspected

- `.claude/aidlc-common/stages/inception/practices-discovery.md` (stage procedure).
- `aidlc/spaces/default/memory/org.md` sections Way of Working, Walking Skeleton, Testing Posture, Deployment, Code Style (suggested defaults, greenfield).
- `aidlc/spaces/default/memory/team.md` was empty, so this is not a re-run.
- `planning/CHIP_QUEST_BRIEF.md` (stack, hosting, structure, tests, simulation, units of work, definition of done).
- `git rev-parse --short HEAD`: `23e34ae`. Repository is on `main`; the working tree has uncommitted changes (a deleted `Basics.md` and untracked `planning/`, `test.md`, intent record).
- No CI configuration, formatter config, linter config or test tooling exists; the project is greenfield.

## Interview decisions

- Q1 Way of Working: a short-lived branch per step, merged into `main` when approved. Integration branch stays `main`.
- Q2 Walking Skeleton: yes, build the thin slice first, then add features.
- Q3 Testing ordering: test-after; write the game rules, then their tests.
- Q4 Coverage: at least 80% of lines in `game.js`, plus the balance simulation (`sim/sim.js`) as a pass or fail check.
- Q5 Deployment: GitHub Pages from `main` only; play the live link once after each publish; roll back by reverting on `main`; no CI.
- Q6 Code Style: plain HTML, CSS and JS, no framework or build step, pure `game.js` separate from the UI, tunable numbers in `data.js`; no formatter or linter.
- Q7 Hard rules: all four brief rules made permanent (no personal information, no tracking or analytics calls, label numbers and chips as illustrative, no existing characters or brands). Recorded in `discovered-rules.md`.

## Unresolved uncertainty

- Coverage tooling for plain JS (for example Node's built-in test runner with coverage, or c8) is not chosen; the 80% floor on `game.js` is affirmed but how it is measured is left to Construction.
- Whether the simulation's pass/fail threshold (what result counts as a pass) is defined; the brief sets the run count, but the exact pass criterion is to be fixed when `sim/sim.js` is built.
- The working tree has uncommitted changes, so the commit hash in the timestamp is not a clean snapshot.

## Sources

- [desc] Initial description: small browser game, plain HTML/CSS/vanilla JS, GitHub Pages, one person, same-day deadline.
- `planning/CHIP_QUEST_BRIEF.md`
- `aidlc/spaces/default/memory/org.md`
- `aidlc/spaces/default/memory/phases/inception.md`
- `aidlc/spaces/default/intents/261215-chip-quest-game/inception/practices-discovery/practices-discovery-questions.md`

## Assumptions & Open Questions

None.
