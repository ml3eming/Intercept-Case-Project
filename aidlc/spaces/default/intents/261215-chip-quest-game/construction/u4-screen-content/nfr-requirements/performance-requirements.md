# Performance Requirements: u4-screen-content

The speed, size, feedback and failure targets for the real Pick, Battle and Result screens. They are built from the functional spec (`functional-spec.md`), the requirements (`requirements.md`) and the contracts (`contract-summary.md`), with your answers in `nfr-requirements-questions.md` ([Q1], [Q2]). Each detailed requirement carries the inception ID it comes from with a sub-number. Every number is illustrative.

This is still a static page with no server, database or user count, so there are no throughput, scalability or observability targets. What matters here is that the richer screens do not slow the first load, that every change on the Battle screen is quick and gentle, and how the screens behave when something fails.

## Requirements

| ID | Requirement | Target | How it is checked |
|---|---|---|---|
| NFR2.1 | The path to the first fight stays short | Title to the Pick screen in two presses, then one press of Deploy to start the fight; no extra screen is added by this unit | By playing it |
| NFR3.1 | The richer screens do not slow the first load | The Title screen is still playable within 3 seconds at about 10 megabits per second | One throttled browser run (10 megabit setting), written in the code summary; repeated on the live link in unit 7 |
| NFR3.2 | The game's own files stay small | HTML, CSS and JavaScript together under 500 KB, not counting fonts, after this unit | A command that adds up the sizes of the game's own files, run in this unit and again in unit 7 |
| NFR3.3 | Still nothing blocks the first screen | No image files and no new outside request: the chip blocks, bars and hearts are drawn with plain page styling and text symbols | By inspection and the network list in the throttled run |
| NFR5.1 | The screens give way to a narrow window | Under 700 pixels wide, or under 500 pixels tall at any width, the Pick, Battle and Result screens stack in one column and the log and points panel are hidden; no sideways scroll at laptop width. The fixed bottom bar, compact bars and sideways-phone checks are unit 5's | By resizing a browser window in this unit |
| NFR6.1 | Feedback is quick and gentle | Every visible change after a scan (catch bar, heart, battery bar) completes in under 0.3 seconds, and nothing flashes more than 3 times a second; there is no other animation | By playing it and watching the Battery low warning |
| NFR6.2 | Meaning never rests on colour alone | Every bar has its label and number written beside it; hearts are text plus symbols with lost ones drawn as outlines; "Battery low", "Over budget" and "Selected" are words, not only colours | By reading the three screens with the colours ignored |
| NFR6.3 | The basics of accessibility stay as built in unit 1 | Every action is a real `<button>`; the chip choice is a native radio group with labels; the 3-pixel focus outline with a 2-pixel gap stays on every control; nothing in this unit removes any of these | By tabbing through the three screens |
| NFR6.4 | **Recorded deferral:** the rest of the accessibility rule is unit 5's, by your choice [Q1] | Touch targets of at least 44 pixels and text and bar contrast of at least 4.5 to 1 are NOT promised by this unit. This departs from the team Code Style rule for the length of this unit only; unit 5 must meet and re-measure them before the game ships, and unit 4 is not called accessible until it has | Unit 5's checklist; the departure is repeated in this unit's code summary |
| NFR5.2 | The wide layout is multi-column | At 1024 pixels wide or more, the chip cards sit in a row and the log and points panel show beside the battle; content is centred with the widest block 1100 pixels | By viewing a laptop-width window |
| NFR11.5 | Resizing or turning the window loses nothing | The layout change is done by the style file alone; the screens are not redrawn on resize, so hearts, battery, catches and the chosen chip stay as they were | By resizing the window mid-battle |
| NFR11.1 | A refusal is visible, not silent | When the rules refuse a move, the state is unchanged and the reason is shown as text beside the control, never as a pop-up | By trying to pick Blazer X in round 3 |
| NFR11.2 | A code failure is visible, not silent | If a script is missing or throws, the page shows "Something went wrong. Reload the page." and writes the error to the console | Rename a script locally and load the page |
| NFR11.3 | A font failure never stops the game | If the fonts do not load, the browser's own fonts are used and every screen works with the same layout | Block the font host and play one round |
| NFR11.4 | Fast or held input cannot break a round | One press of Scan or Space gives exactly one scan; a held key counts once; presses after the round ends do nothing, and Scan keeps keyboard focus during the 1-second pause | By pressing and holding Space and double-clicking Scan |

The other accessibility rules (touch targets of at least 44 pixels, text contrast of at least 4.5 to 1, the full keyboard checks, headings and language) are unit 5's work by your choice [Q1] (NFR6.4); this unit builds the screens with real buttons, real radio inputs and written meanings so that unit 5 can apply them without redrawing. The Battle screen keeps a small polite announcement of the latest scan line [Q2].

Two inception targets have no requirement in this unit: the play length (NFR1) and the lesson-taught playtest (NFR10) can only be measured on the finished game, so they belong to unit 7.

## Budget Notes

| Item | Budget | Why |
|---|---|---|
| Files the page loads from the game | `index.html`, `style.css`, `data.js`, `game.js`, `ui.js` | Five requests, as in unit 1; nothing is added |
| Outside requests | Two to Google Fonts (a style file, then the font files) | The only outside request allowed (project rules) |
| Scan feedback | Under 0.3 seconds for any visible change | From `interaction-spec.md` |
| Pause after a round ends | 1 second | From `interaction-spec.md` |

## Assumptions & Open Questions

- "An ordinary home connection" is about 10 megabits per second, the working value in `requirements.md`.
- The throttled run measures one machine and one browser, so it is a sanity check, not a guarantee; real-device checks are unit 5's and unit 7's.
- Because accessibility is left to unit 5 [Q1], some of what unit 4 builds (target sizes, contrast pairs) may be changed there; that is expected.
