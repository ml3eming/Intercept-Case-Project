# Performance Requirements: u1-thin-slice

The speed, size and failure targets for the thin slice. They are built from the functional spec (`functional-spec.md`), the requirements (`requirements.md`) and the contracts (`contract-summary.md`), with your answers in `nfr-requirements-questions.md` ([Q1] to [Q3]). Each detailed requirement carries the inception ID it comes from with a sub-number. Every number is illustrative.

This is a static page: there is no server, no database and no user count to scale for, so there are no throughput, scalability, reliability or observability targets. What matters is how fast the page becomes playable, how small it is and how it behaves when something fails.

## Requirements

| ID | Requirement | Target | How it is checked |
|---|---|---|---|
| NFR2.1 | A first-time player reaches the first round without a manual | Title to the Pick screen of round 1 in two presses (Play, then Skip or Start round 1) | By playing it in this unit; the timed under-30-second playtest is U7's |
| NFR3.1 | The Title screen is playable quickly on an ordinary home connection | Within 3 seconds at about 10 megabits per second | One throttled browser run (10 megabit setting) in this unit, written in the unit summary; repeated on the live link in U7 [Q2] |
| NFR3.2 | The game's own files stay small | HTML, CSS and JavaScript together under 500 KB, not counting fonts | A command that adds up the sizes of the game's own files, run in this unit and again in U7 [Q2] |
| NFR3.3 | Nothing blocks the first screen | No image files; scripts are plain files loaded at the end of the page; fonts load with "swap" and an early connection hint to the font host, so text shows at once in the browser's own font and changes when Space Grotesk and Inter arrive [Q3] | By inspection and the throttled run |
| NFR11.1 | A font failure never stops the game | If the fonts do not load, the browser's own fonts are used and every screen works with the same layout | Block the font host in the browser and play one round |
| NFR11.2 | A code failure is visible, not silent | If a script is missing or throws, the page shows "Something went wrong. Reload the page." and writes the error to the console (functional design, Q6) | Rename a script file locally and load the page |
| NFR11.3 | Nothing is lost that was never kept | The live run is held in memory only; a reload returns to the Title screen | By reloading mid-run |
| NFR5.1 | The page is ready to scale to small screens | A viewport meta tag is present and the layout does not need a sideways scroll at laptop width; the one-column phone layout is U5's work | By inspection |

Two inception targets have no requirement in this unit: the 3 to 6 minute play length (NFR1) and the lesson-taught playtest (NFR10) can only be measured on the finished game, so they belong to U7.

## Budget Notes

| Item | Budget | Why |
|---|---|---|
| Files the page loads from the game | `index.html`, `style.css`, `data.js`, `game.js`, `ui.js` | Five requests keep the first load simple; no bundling is needed at this size |
| Outside requests | Two to Google Fonts (a style file, then the font files) | The only outside request allowed (project rules) |
| Scan feedback | Under 0.3 seconds for any visible change | From `interaction-spec.md`; the shells here change text at once |
| Pause after a round ends | 1 second | From `interaction-spec.md` |

## Assumptions & Open Questions

- "An ordinary home connection" is taken as about 10 megabits per second, the working value in `requirements.md`; correct it if the real figure differs.
- The throttled run measures one machine and one browser, so it is a sanity check, not a guarantee; the real-device checks are in U7.
