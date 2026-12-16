# Tech Stack Decisions: u4-screen-content

The technology the real screens use and why. It adds no new technology: the same plain HTML, CSS and JavaScript as units 1 to 3. It is built from the functional spec (`functional-spec.md`), the requirements (`requirements.md`) and the contracts (`contract-summary.md`), with your answers in `nfr-requirements-questions.md` ([Q1], [Q2]) and the team practices. Each detailed requirement carries its inception ID with a sub-number. Every number is illustrative.

## Decisions

| ID | Choice | Why | Alternative rejected |
|---|---|---|---|
| NFR12.1 | Plain HTML, CSS and vanilla JavaScript; no framework, no build step, no package. The screens are drawn by `ui.js` into the one page and styled by `style.css` | The brief and your practices | A UI library: an install and a build for three screens |
| NFR12.2 | Chip colour blocks, stat bars, the catch bar and the battery bar are plain page elements sized and coloured through the script's style settings; hearts are text symbols (a filled and an outline heart) | No image files, no new request, nothing to fail to load, works in the page's security policy | Picture or vector files: more requests and more to review |
| NFR12.3 | The 0.3-second feedback is done with the style file's own transitions on width and colour only; nothing else is animated | One place to set the time; nothing flashes more than 3 times a second | Script timers for animation: more code and more to test |
| NFR12.4 | The score preview is one new read-only function in `game.js` that shares the scoring sum with the real round result, so there is one scoring rule | You approved it; avoids a second copy of the rule in the screen (contract C1, "no hidden copies") | The screen working out the sum itself: a second copy that could drift |
| NFR12.5 | The eight hint lines and the fallback line go in `data.js` in the shape the rules already read; the screen shows what the rules return. The four bar scales (speed out of 10, accuracy out of 100, power out of 10, cost out of 10) also go in the data file's settings as plain numbers, because the existing check forbids writing a data number such as 10 as a literal in `ui.js`. They change no rule; adding them needs your approval at plan approval, as the data file is unit 1's | Contract C2: every fixed sentence and number lives in the data file | Hint text inside `ui.js`: breaks the one-data-file rule |
| NFR8.1 | Drawing the screens is checked by playing it, not by unit tests (team practices). The new rules function is tested in `tests/rules.test.js` or `tests/scoring.test.js` | Your practices | Browser-driving tests: an install and a browser for little gain |
| NFR8.2 | The recorded command stays: `node --test --experimental-test-coverage --test-coverage-lines=80 tests/`. `game.js` stays at its coverage and the report total stays at or above 80%. `tests/checks.test.js` already loads `ui.js` once with no page (to prove it does not start itself and exposes `track` and `start`); the current coverage report does not list `ui.js`, so its drawing code does not count against the total, and the new `ui.js` must still load that way with no `document` | Your practices; a loaded `ui.js` would add many uncovered lines | Lowering the floor: never |
| NFR8.3 | The text-search checks in `tests/checks.test.js` are extended, each with a sample bad line: personal-data words, `new Image` and script or link addresses, and a style set as an attribute, all for `ui.js` (NFR7.1, NFR7.2, NFR7.5), plus the existing `game.js` word lists still passing with the new preview function (NFR7.9) | Same method as units 2 and 3 | A separate checking tool: another file for one list of patterns |
| NFR9.1 | Everything a reskin would change stays in `data.js`: chips, jobs, settings, fixed sentences and now the hint lines; the README's reskinning note is unit 7's | The brief says another client is swapped in by editing the data and the art | Numbers or words in the screen code: harder to reskin |
| NFR12.6 | Works in the latest two major versions of Chrome and Safari; the real-device checks are unit 7's. Only features those browsers support with no flag | NFR4 | n/a |

## Repository Layout for This Unit

| Path | Content |
|---|---|
| `ui.js` | The real Pick, Battle and Result screens (changed) |
| `style.css` | The look of the three screens and the narrow-window fallback (changed) |
| `data.js` | The hint lines, fallback line and the four bar scales added (changed) |
| `game.js` | One new read-only score preview function (changed; no existing function changes) |
| `tests/` | New tests for the preview function; `checks.test.js` extended |
| `index.html` | Unchanged |

## Quality Gates for This Unit

- The recorded unit check passes with the report total at or above 80% and `game.js` at its current level; all 214 existing tests stay green.
- The text-search checks in `security-requirements.md` pass.
- The size of the game's own files is added up and stays under 500 KB.
- A by-hand play-through in a browser (all three rounds, a loss on hearts, a loss on battery, the over-budget chip in round 3, the log and points panel on a laptop, keyboard-only play) is done by you; I cannot open a browser and will say so plainly.
- No formatter or linter is used (team practices, Code Style).

## Assumptions & Open Questions

- Because no test loads `ui.js`, its drawing code is checked only by playing the game and by the text searches.
- Accessibility rules beyond the basics are unit 5's [Q1].
