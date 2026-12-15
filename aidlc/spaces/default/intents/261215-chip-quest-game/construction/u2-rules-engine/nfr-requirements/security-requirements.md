# Security Requirements: u2-rules-engine

What the full rules must never do. They are pure game logic with no screen, no network and no storage, so the security surface is small, and the requirements below mostly keep it that way. It is built from the functional spec (`functional-spec.md`), the rules (`rules.md`), the requirements (`requirements.md`) and the contracts (`contract-summary.md`), with your answers in `nfr-requirements-questions.md` and the project rules (no personal information, no tracking or analytics calls, Google Fonts as the only outside request). Each detailed requirement carries its inception ID with a sub-number. Every number is illustrative.

## Requirements

| ID | Requirement | Pass or fail check |
|---|---|---|
| NFR7.1 | `game.js` collects, holds and returns no personal information. Its only inputs are the data file, the live Run and the random function, and its outputs hold only game numbers, chip and job names, a tier name and short fixed sentences | A test lists every field of a finished run's summary and finds none outside the entities in `entities.md`; a text search finds none of the whole words `form`, `email`, `password`, `username`, `userId`, `cookie` in `game.js`, with comments removed |
| NFR7.2 | `game.js` makes no network call, uses no browser storage, reads no cookie, and never touches the page | A text search of `game.js` finds none of `fetch`, `XMLHttpRequest`, `sendBeacon`, `WebSocket`, `localStorage`, `sessionStorage`, `indexedDB`, `document`, `window`, `navigator`, `location` . The search first removes comments and the file's loader lines, which are exactly the three lines at the end of the file that choose the global object (`typeof window`, `globalThis`), attach the rules to `ChipQuest`, and export for Node (`module.exports`). Words are matched as whole words, outside comments only |
| NFR7.3 | `game.js` builds no code or markup from text: no `eval`, no `new Function`, no `innerHTML`; every sentence is returned as plain text for the screens to write with `textContent` | A text search of `game.js` finds none of those words; the screens' own search is in unit 1's checks |
| NFR7.4 | A call made with a missing argument throws at once (a programming mistake caught by tests). A request that is merely not allowed (a move, a pick, a scan after the round ended, a summary before the run is over) returns a refusal and leaves the state unchanged. The refusal never contains text from the caller | Tests: each call throws for each missing argument; each refusal case returns `ok: false` with the Run unchanged |
| NFR7.5 | The share text is plain text only and contains only the score, the tier name when there is one, one square per round and the three fixed round names. It holds no link, no identifier, no date and no player information | A test compares the share text with the exact two-line form in `rules.md` (BR5.3) for several runs, including a run with no tier |
| NFR7.6 | The rules never log, record or send what a player picks or scores. Recording a pick or a result is the screens' tracking stub (console only), not the rules | A text search of `game.js` finds no `console` call |

## Notes

- There is no sign-in, no role, no secret and no key anywhere in this unit, so authentication, authorization and secrets handling do not apply.
- The data file is trusted: it is the project's own file and is checked by `checkData`, not sanitised as input from a person. Nothing in it comes from a player.
- NFR7.1 to NFR7.6 repeat and tighten the project rules for this unit's file; they add no new restriction on the game.

## Assumptions & Open Questions

- The text-search checks are tests in `tests/`, in the same style as unit 1's checks; they strip comments before searching, so the word "document" in a comment does not fail the test.
- The loader lines at the end of `game.js` are the only exception to NFR7.2's "never touches the page", as in unit 1 (`tech-stack-decisions.md`, NFR12.2). Their exact form is unit 1's: a line choosing `window` or `globalThis`, a line attaching the rules to `ChipQuest`, and a line exporting for Node.
