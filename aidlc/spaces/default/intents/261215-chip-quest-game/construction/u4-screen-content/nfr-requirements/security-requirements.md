# Security Requirements: u4-screen-content

The privacy and safety rules for the real Pick, Battle and Result screens. The game is a static page with no accounts, no server and no personal information, so the risks are small: the page must never send anything anywhere, keep anything, or turn text into code. They are built from the functional spec (`functional-spec.md`), the requirements (`requirements.md`), the contracts (`contract-summary.md`) and the project rules. The speed and failure targets are in `performance-requirements.md`. Each detailed requirement carries its inception ID with a sub-number. Every number is illustrative.

## Requirements

| ID | Requirement | How it is checked |
|---|---|---|
| NFR7.1 | **No personal information.** The screens have no text box, form, login or sign-up. The only inputs are the three radio buttons for choosing a chip. Nothing a player does is recorded about them | The existing "text inputs or forms" search already covers `ui.js`; this unit adds a search of `ui.js` for the words email, password, username, userId and cookie, each with a sample bad line proving it matches |
| NFR7.2 | **No network use.** The screens make no network request. The only outside request the page makes is for the Google Fonts style and font files, from the page itself | The existing "network from code" search already covers `ui.js` (fetch, XMLHttpRequest, sendBeacon, WebSocket, EventSource, importScripts); this unit adds a search of `ui.js` for `new Image` and for setting a script or link address, with sample bad lines; the network list in the browser shows only the fonts |
| NFR7.3 | **Nothing is kept in the browser.** No localStorage, sessionStorage, indexedDB or cookie. The live run is in memory only | A text search of `ui.js` finds none of those words; reload returns to the Title screen |
| NFR7.4 | **Text is never turned into code or markup.** Every word on screen, including the eight hint lines, is written with `textContent` (or the equivalent plain-text setting). No innerHTML, outerHTML, insertAdjacentHTML, document.write, eval or new Function | A text search of `ui.js` finds none of them, with a sample bad line |
| NFR7.5 | **Bars are styled through the script, not the page text.** The page's security policy allows no inline style attributes, so bar widths and chip colours are set through the script's own style settings, never as text in a markup string | The policy line in `index.html` is unchanged (no `unsafe-inline`); a new text search of `ui.js` for setting a style attribute as text (`setAttribute('style'`) with a sample bad line guards it automatically, and the bars show in the browser with no policy error in the console (checked by you) |
| NFR7.6 | **Everything shown is labelled illustrative.** The note "Numbers and chips are illustrative." stays on every screen, including the three built here | By reading the three screens |
| NFR7.7 | **No existing character or brand.** The chips are plain colour blocks with their own made-up names; no hint line or other text names a real brand or character | By reading the data file's hint lines and the screens |
| NFR7.8 | **The data file stays plain data.** The hint lines are plain text in the existing list; no code, no page access, no network | The existing data checks and text searches on `data.js` still pass |
| NFR7.9 | **The new rules function stays pure.** The read-only score preview added to `game.js` takes the run and the data, changes nothing and touches no page, network or storage | The existing text searches on `game.js` still pass; its tests show the data and run unchanged afterwards |

## Assumptions & Open Questions

- The inline-style point (NFR7.5) is an assumption about how the page's security policy treats styles set through the script; it is confirmed by loading the page in a browser and checking the console, which only you can do. The unit 1 screens already set colours this way.
- Fonts come from Google Fonts only; that request is the one the project rules allow.
