# Tech Stack Decisions: u1-thin-slice

The technology the thin slice uses and why. It is built from the functional spec (`functional-spec.md`), the requirements (`requirements.md`) and the contracts (`contract-summary.md`), with your answers in `nfr-requirements-questions.md` ([Q1] to [Q3]) and the team practices (plain HTML, CSS and JavaScript; no framework or build step; tests run locally with Node). Each detailed requirement carries its inception ID with a sub-number.

## Decisions

| ID | Choice | Why | Alternative rejected |
|---|---|---|---|
| NFR12.1 | Plain HTML, CSS and vanilla JavaScript; no framework, no build step, no backend | The brief and your practices ask for it; the whole game is small enough that a framework would cost more than it saves | A framework: more files and tooling for one person against a deadline today |
| NFR12.2 | Classic script tags that add their pieces to one shared name (`ChipQuest`), with a short guard so Node can `require` the same files (functional design, Q1) | Works from a folder, on GitHub Pages and in Node tests with no build step | Browser modules (cannot be opened straight from a folder); sandboxed loading in tests (extra setup code) |
| NFR12.3 | Node's built-in test runner (`node --test`) with its built-in coverage report, in `tests/` | No install and no packages; it is the command you approved for checking each unit (`node --test --experimental-test-coverage --test-coverage-lines=80 tests/`); Node 26.12.0 is installed | A test package such as Jest: an install step and a dependency for no gain |
| NFR12.4 | No package manager file and no dependencies | Nothing to install, update or secure; the repository holds only the game's files | A `package.json` with dev tools: not needed now (a minimal one may be added later only if the test command needs it) |
| NFR12.5 | Fonts: Space Grotesk (headings and numbers) and Inter (body) from Google Fonts with a browser-font fallback (NFR3.3, NFR11.1) | The look in the brief; the only outside request allowed | Self-hosted fonts: adds files and drifts from the "Google Fonts only" rule's intent; browser fonts only: drops the look |
| NFR4.1 | Target the latest two major versions of Chrome and Safari, on a laptop and an iPhone | The brief and the requirements | Other browsers: not tested, though plain features should work |
| NFR4.2 | Use only features those browsers already support without a flag (for example standard classes, `const` and `let`, flexible layout and grid) | Keeps the game working without a build step or converter | Newer experimental features: risk on an iPhone |
| NFR9.1 | Every number and fixed sentence lives in `data.js` | Lets another client be swapped in by editing the data file and the art (FR1.2) | Numbers spread across files: harder to rebalance and reskin |
| NFR8.1 | `game.js` is pure: state in, state out, no access to the page, no loading of `data.js`, the random function passed in | Lets the tests and the simulation use the rules with no browser (ADR-002); it is also what makes the 80% coverage floor reachable | Rules mixed into the screens: not testable without a page |
| NFR6.1 | Basic accessibility from the first screen: real `<button>` elements and native radio inputs, visible focus, a page language, one h1 per screen, and the brief's colours at 4.5 to 1 contrast or better | Cheaper to start right than to fix later; U5 runs the full checklist and measures contrast | Leaving it all to U5: rework |
| NFR5.2 | CSS with plain media rules at the 700 pixel and 500 pixel breakpoints, written in U5; this unit uses one fluid layout and the viewport tag | Matches the layout rules in `mockups.md` | A layout library: not needed |

## Repository Layout for This Unit

| Path | Content |
|---|---|
| `index.html` | The page, the content security tag, the font link, the script tags |
| `style.css` | Colours, fonts, basic layout |
| `data.js` | GameData |
| `game.js` | RulesEngine (minimal) |
| `ui.js` | ScreenLayer |
| `tests/` | Tests for `game.js` and the data file, run with `node --test` |

The repository root is served as it is by GitHub Pages from `main` (FR21; team practices). Later units add `sim/sim.js` (U3), `README.md`, `DECISIONS.md` and `docs/` (U7).

## Quality Gates for This Unit

- The recorded unit check (`node --test --experimental-test-coverage --test-coverage-lines=80 tests/`) passes with at least 80% line coverage on `game.js` (NFR8; team practices).
- One round played through in a browser from the Title screen to the Result screen (team practices, Walking Skeleton).
- No formatter or linter is used (team practices, Code Style).

## Assumptions & Open Questions

- The coverage flag for Node's test runner is marked experimental in Node 26.12.0's documentation at the time of the approved command; if it behaves differently the command may need a small change, which needs your approval as the recorded check.
- Whether `node --test` finds `game.js` coverage correctly when the file also assigns to a browser global is confirmed when the first test runs.
