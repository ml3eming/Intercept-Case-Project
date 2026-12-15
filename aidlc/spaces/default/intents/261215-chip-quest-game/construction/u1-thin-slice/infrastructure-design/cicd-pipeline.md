# Release Process: u1-thin-slice

How the thin slice gets from a finished unit to the live link. Your practices say there is no automated pipeline (no CI), so this is a short manual release process, written as stages so it can be followed the same way every time. It is built from the quality designs (`performance-design.md`, `security-design.md`, `logical-components.md`), the infrastructure specification (`infrastructure-specification.md`), the functional spec (`functional-spec.md`), the component catalogue (`components.md`) and the contracts (`contract-summary.md`), with your answers in `infrastructure-design-questions.md` and the team practices (Way of Working, Testing Posture, Deployment). Every number is illustrative.

## Why There Is No Pipeline

| Reason | Source |
|---|---|
| Your practices say "No CI: tests and the simulation run locally with Node" | Team practices, Deployment |
| One person works one step at a time against a deadline today, so an automated pipeline would cost more time than it saves | Requirements, Constraints |
| The site has one environment and no secrets, so there is nothing for a pipeline to promote or protect | `infrastructure-specification.md` |

A pipeline file for GitHub is therefore not part of this unit. If one were added later, it would run the same recorded check below.

## Stages

| Stage | Who | What happens | Passes when |
|---|---|---|---|
| 1. Build | Nobody | There is no build step; the files are the product | Not applicable |
| 2. Check | The builder, locally | Run the recorded unit check: `node --test --experimental-test-coverage --test-coverage-lines=80 tests/`. This also runs the text-search test for forbidden code (`security-design.md`). Then run the size command | The tests pass, the 80% floor holds for the report total, the report is read to confirm `game.js` alone is at least 80% (`logical-components.md`, NFR12.3), and the own files are under 500 KB |
| 3. Play | You | Load the page and play one round to the Result screen, from a local server or a folder as `security-design.md` decides | The round reaches the Result screen with no console error |
| 4. Approve | You | Approve the unit at its checkpoint | Your approval is recorded |
| 5. Merge | The builder | Merge the step's short-lived branch into `main` (team practices) | `main` holds the approved files |
| 6. Publish | GitHub Pages | Pages rebuilds from `main` by itself, usually within a few minutes | Settings, then Pages, shows the site as live |
| 7. Smoke test | You | Play the live link once after a hard refresh (Pages can serve cached files for about ten minutes), with the browser's network list open | The game plays; the only outside requests are Google Fonts; no console error |

## Promotion and Environments

There is one environment, the live site. A step reaches it only through stages 2 to 5, so nothing unchecked or unapproved is published.

## Rollback

| Situation | Response |
|---|---|
| The smoke test fails | Revert the merge on `main`. Pages republishes the previous files within a few minutes; hard-refresh before judging (team practices, Deployment) |
| A later unit breaks an earlier one | Revert that unit's merge; the earlier units' files remain |
| Pages itself shows a failed publish | Re-run the failed "pages build and deployment" run from the repository's Actions tab, or revert and merge again |

After a rollback, play the live link once more to confirm the earlier version is back.

## Branches and Artifacts

| Item | Rule |
|---|---|
| Branches | One short-lived branch per step, merged into `main` when the step is approved; no long-lived release branches (team practices) |
| Artifacts | None. The repository files are served as they are; no package, image or archive is built |
| Secrets | None used anywhere |
| Feature flags | None |

## Assumptions & Open Questions

- Pages needs to be switched on for the `main` branch and root (done by you); the check is in `infrastructure-specification.md`.
- The CI Pipeline stage in the plan is for you to settle with the practices: it can run as a design record of this same manual process, or be skipped, since your practices say no CI.
