# Logical Components: u1-thin-slice

Where each quality pattern applies. It is built from the quality targets (`performance-requirements.md`, `security-requirements.md`, `tech-stack-decisions.md`), the functional spec (`functional-spec.md`), the contracts (`contract-summary.md`) and the designs in this folder (`performance-design.md`, `security-design.md`). The game is one static page with no server, so there is one failure domain: the player's browser tab. Every number is illustrative.

## Inventory

| Logical component | What it is | Quality patterns that apply |
|---|---|---|
| Page (`index.html`) | The page shell, the content security tag, the font links, the loading paragraph, the no-script note, the footer, the five-file script and style links | Content security tag; loading paragraph; `defer`; font hints; viewport |
| Styles (`style.css`) | Colours, fonts, fallback font list, basic layout | Font fallback; no fixed font-width layout |
| GameData (`data.js`) | The chips, jobs, settings and fixed sentences | Plain data only, no code; text shown as text |
| RulesEngine (`game.js`) | The first rules | Pure; no page, storage or network access; refusals returned, never thrown |
| ScreenLayer (`ui.js`) | The six screens, the live run, the tracking stub | Removes the loading paragraph on a good start; catches startup errors; `textContent` only; console-only tracking |
| Tests (`tests/`) | Rules tests, data tests and the text-search test | Fails on forbidden words (network, storage, inline code, `innerHTML`) |
| Google Fonts | Outside service for Space Grotesk and Inter | Fallback fonts; the only allowed outside host |
| GitHub Pages | Where the files are served | No headers can be set, so the policy is a page tag |

## Technology and Quality Controls

How the technology choices in `tech-stack-decisions.md` are applied and checked in this unit.

| ID | Applied where | Measurable check |
|---|---|---|
| NFR12.1 | Whole unit | The repository holds only the five page files, `tests/` and project documents; the text-search test finds no framework import and no `package.json` is needed to play |
| NFR12.2 | `data.js`, `game.js` guards; `index.html` script order | Node `require` of `game.js` and `data.js` succeeds in a test, and the page plays in a browser (from a folder, or from a local server under the decision rule in `security-design.md`) |
| NFR12.3 | `tests/` | `node --test --experimental-test-coverage --test-coverage-lines=80 tests/` passes. The coverage threshold applies to the total of the files the report lists, so the tests load only `game.js` and `data.js`, and the report is read to confirm `game.js` alone is at least 80% |
| NFR12.4 | Repository root | No `package.json` or lock file is added; if the test command is later found to need one, that is raised to you first |
| NFR12.5 | `index.html`, `style.css` | The font link is the last element, the fallback list is in `style.css`, and the font-failure and hanging-host checks in `performance-design.md` pass |
| NFR4.1, NFR4.2 | All scripts and styles | One play-through in current Chrome and Safari (the full device check is U7); the code uses only standard features: `const`, `let`, arrow functions, `Object.assign`, flexible layout and grid |
| NFR5.2 | `style.css` | Not built in this unit: the 700 pixel and 500 pixel media rules are U5's; this unit's fluid layout is checked at laptop width and by shrinking the window once for a sideways scroll |
| NFR6.1 | `index.html`, `ui.js`, `style.css` | By inspection and one keyboard-only play-through: every control is a real button or native radio input; the page has `lang="en"`; each screen has one h1 and focus lands where `functional-spec.md` lists; the colours' contrast is measured with the browser's contrast checker for the footer, buttons and body text and is at least 4.5 to 1 |
| NFR8.1 | `game.js` | A test loads `game.js` in Node (so it cannot use the page) and a test checks it never reads `window`, `document` or `data.js` by the text-search test; every call is given its data as an argument |
| NFR9.1 | `data.js` | A test changes one chip's cost in a copy of the data and shows the budget gate changes, and a text search finds no number from the data file (such as the chip costs or threat speeds) written as a literal inside `game.js` or `ui.js` |

## Failure Domains and Blast Radius

| Failure | Affected | Everything else |
|---|---|---|
| Font host unavailable | Fonts only | The game plays the same in fallback fonts |
| A script file missing or throwing | The whole page | The loading or failure message shows; nothing is half-working |
| A page reload | The current run | By design nothing is saved |
| A publish with a broken file | The live link until fixed | Rollback is reverting on `main` (team practices) |

Because there is one browser tab and no shared resources, there is nothing to isolate, replicate or scale.

## Shared Resources

None. No cache, queue, database or storage is shared or used. The only shared thing is the one name `ChipQuest` that the scripts add their pieces to (`functional-spec.md`).

## Handoff to Infrastructure Design

There is no infrastructure to design beyond publishing static files to GitHub Pages from `main`, which is already recorded in the team practices. Infrastructure Design for this unit should record that there is nothing to provision.

## Assumptions & Open Questions

- Whether Infrastructure Design is skipped for this unit is decided by the engine; no infrastructure choices remain open.
