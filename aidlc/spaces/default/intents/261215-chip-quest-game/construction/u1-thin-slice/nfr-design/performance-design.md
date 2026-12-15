# Performance Design: u1-thin-slice

How the thin slice meets its speed, size and failure targets. It is built from the quality targets (`performance-requirements.md`, `security-requirements.md`, `tech-stack-decisions.md`), the functional spec (`functional-spec.md`) and the contracts (`contract-summary.md`), with your answers in `nfr-design-questions.md` ([Q1], [Q2]). The page has no server, database or user load, so the design is about how the files load and what shows when something fails. Every number is illustrative.

## Loading Design

| Requirement | Design | Why |
|---|---|---|
| NFR3.1 (playable within 3 seconds) | Five small own files, no image files, no framework; the three scripts sit at the end of the page, in order `data.js`, `game.js`, `ui.js`, and are marked `defer` so the page is drawn before they run | Nothing on the page waits for fonts or images, so the Title screen is limited only by five small downloads |
| NFR3.2 (own files under 500 KB) | A size command adds up `index.html`, `style.css`, `data.js`, `game.js` and `ui.js`, run in this unit and in U7; the files are written by hand and not minified | The game is a few thousand lines at most, well under budget; minifying would need a build step |
| NFR3.3 (nothing blocks the first screen) | The font style file link is the very last element of the page, after the three script tags, so it blocks neither the drawing of the page nor the running of the scripts (a stylesheet only holds back scripts that come after it). Early connection hints to the two font hosts sit in the head (a hint never blocks). The file is requested with `display=swap`, and the page's own CSS names a full fallback font list (system sans-serif) | Text shows at once in the browser font and switches when the fonts arrive; a slow, hanging or blocked font host cannot hold up the Title screen or the start of the game, because nothing waits on that link |
| NFR2.1 (two presses to the first round) | The Title screen's only button is Play and How to play opens with Skip focused, so the path is Play, then Skip | Matches the flow in `functional-spec.md` |

No caching design is needed: GitHub Pages serves the files with its normal cache headers and the game keeps nothing between visits.

## Failure Design

| Requirement | Design | Why |
|---|---|---|
| NFR11.1 (a font failure never stops the game) | The fallback font list gives the same sizes and weights; layout rules use no fixed widths that depend on a font's width | A different font may change line breaks but never hides a control |
| NFR11.2 (a code failure is visible) | Two messages, both without inline code. (1) The page holds a plain paragraph in the main area: "Loading the game... If this stays on screen, reload the page." [Q1]. If `ui.js` is missing or fails to load, nothing can run, so this paragraph stays. (2) When `ui.js` does run, its first step checks that `ChipQuest.data` and `ChipQuest.rules` both exist; if either is missing (`data.js` or `game.js` absent or broken), or if starting or any action throws, it writes the error to the console and replaces the main area with "Something went wrong. Reload the page." Only on a good start does it remove the loading paragraph. This is how NFR11.2 is met: the upstream wording "Something went wrong. Reload the page." applies whenever any script can run, and the loading paragraph covers the one case where none can; this design is the later, more precise statement of that requirement | The content security tag forbids inline code, so the page cannot run anything of its own when `ui.js` fails to load; text already in the page is the only thing that can show |
| NFR11.2 (scripts switched off) | A `noscript` note: "This game needs JavaScript." | Covers the one case the loading paragraph would otherwise hide behind |
| NFR11.3 (nothing is lost that was never kept) | The live run is one object held in memory and replaced on every successful action; nothing is written anywhere | A reload returns to the Title screen by design |
| NFR5.1 (viewport) | A viewport meta tag; layout uses flexible widths so there is no sideways scroll at laptop width | The phone layouts come in U5 |

## Checking Plan

| Check | When | How it passes |
|---|---|---|
| File size | End of this unit and U7 | The command's total is under 500 KB |
| Load time | End of this unit and U7 (live link) | One browser run with a custom network profile named "ten-meg" in the developer tools (10 megabits per second down, 5 megabits up, 40 milliseconds latency) shows the Title screen playable within 3 seconds |
| Font failure, fast | End of this unit | Block the font host in the developer tools; play one round; every screen works in the fallback fonts |
| Font host that hangs | End of this unit | With the font host's requests stalled (the tools' offline setting for those requests, or a request that never answers), the Title screen still appears and Play works within 3 seconds |
| Script failure: `ui.js` missing | End of this unit | Rename `ui.js` locally; the page shows "Loading the game... If this stays on screen, reload the page." and no blank page |
| Script failure: `data.js` missing | End of this unit | Rename `data.js` locally; the page shows "Something went wrong. Reload the page." and the console names the missing piece |
| Script failure: `game.js` missing | End of this unit | Rename `game.js` locally; the same "Something went wrong. Reload the page." and a console line naming the missing piece |
| Opening from a folder | End of this unit | The page opens and plays from a folder in Chrome and Safari with no console policy errors; if not, see the security design |

## Assumptions & Open Questions

- The "Loading the game..." paragraph may be visible for a moment on a slow connection; it is a plain line and not an animation.
- The custom "ten-meg" profile is a stand-in for "about 10 megabits per second"; real-device speed checks happen in U7.
- The "Opening from a folder" check follows the decision rule in `security-design.md`.
