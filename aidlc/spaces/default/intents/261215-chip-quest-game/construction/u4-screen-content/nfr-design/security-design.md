# Security Design: u4-screen-content

How the real Pick, Battle and Result screens keep the promises in `security-requirements.md`: no personal information, no network use beyond fonts, nothing kept in the browser, no text turned into code, and one pure rules function. It is built from those requirements, the speed and failure targets in `performance-requirements.md`, the tech stack decisions (`tech-stack-decisions.md`), the functional spec (`functional-spec.md`) and the contracts (`contract-summary.md`). It describes decisions, not code. Every number is illustrative.

## Approach

The page has no server, accounts or personal data, so the design is a few plain fences, each backed by an automatic text search so a later change cannot quietly break it.

| Layer | Design | Requirements |
|---|---|---|
| 1. Text only | Every piece of the screens is made by two small helpers: one makes an element and sets its words with `textContent`; the other makes a bar, heart row or card from such elements. The two exceptions are the radio input with its label, and plain text nodes, which are built directly but still carry words only as text. No markup is ever built from a string, so a hint line or a chip name cannot become code | NFR7.4 |
| 2. No outside reach | The screens call nothing that reaches the network, storage or another page. They create no script, link, frame or image element and set no address. The page's own security policy already forbids it; the text search is the second guard | NFR7.1, NFR7.2, NFR7.3 |
| 3. Styles through the script | Bar widths and chip colours are set through the element's own style settings or by switching a class, never by writing a style attribute as text, because the page's security policy allows no inline style text | NFR7.5 |
| 4. Honest content | The footer "Numbers and chips are illustrative." stays on every screen (it lives in the page file, unchanged). Chip names, hint lines and the job card are plain text from the data file with no brand or character | NFR7.6, NFR7.7, NFR7.8 |
| 5. Pure rules | The new score preview in `game.js` takes the run and the data, returns a new answer and changes nothing; it uses only what the other rules already use, so the existing word lists for `game.js` still hold | NFR7.9 |

## The Checks

The text searches are added to unit 1's `tests/checks.test.js`, in its one list of patterns, as units 2 and 3 added theirs. Each has a sample bad line that must match it, so a search that stopped working would fail its own test.

| What is forbidden | Where | Requirement |
|---|---|---|
| Text inputs and forms written as markup text (existing search; it only sees literal markup, so it guards `index.html` but not scripted elements) | `ui.js`, `index.html` | NFR7.1 |
| Scripted text boxes and forms (new): creating a textarea, form or select element, creating an input element whose type is anything but radio, and any `.type` assignment other than radio. Elements are created both by `createElement(` and by the screen's own element helper `node(`, so the search matches either, with single or double quotes around the element name | `ui.js` | NFR7.1 |
| The words email, password, username, userId and cookie (new) | `ui.js` | NFR7.1 |
| fetch, XMLHttpRequest, sendBeacon, WebSocket, EventSource, importScripts (existing search) | `ui.js` | NFR7.2 |
| `new Image`; creating a script, link, frame, iframe, object, embed or img element through either `createElement(` or the screen's `node(` helper, with single or double quotes; and any assignment to a `.src` or `.href` address (new) | `ui.js` | NFR7.2 |
| localStorage, sessionStorage, indexedDB, document.cookie (existing search) | `ui.js` | NFR7.3 |
| innerHTML, outerHTML, insertAdjacentHTML, document.write, eval, new Function (existing search) | `ui.js` | NFR7.4 |
| Setting a style as an attribute with `setAttribute(` followed by the word style in single or double quotes (new) | `ui.js` | NFR7.5 |
| A style attribute written in the page file (existing search) | `index.html` | NFR7.5 |
| The existing word lists for `game.js` (network, storage and page, code from text, logging, personal data, newer syntax) | `game.js` | NFR7.9 |
| The three loader lines at the end of `game.js`, matched as exact whole lines (existing) | `game.js` | NFR7.9 |
| Loading `ui.js` with no page does not start the screens and exposes the tracking stub (existing) | `ui.js` | NFR7.2, NFR7.3 |

The searches for `ui.js` run on the file as written, as the existing ones do. Each new search is first tried against the current `ui.js` and must match nothing there (no false alarm on code that is allowed), and each has a sample bad line that must match it. The exact steps for the checks that need a browser are: add up the sizes of `index.html`, `style.css`, `data.js`, `game.js` and `ui.js` and confirm the total is under 500 KB; load the page with the browser's 10 megabit throttle and note when the Title screen is playable; open the browser console and the network list while playing one round. Two things no search can show are checked by you: that the browser's console shows no policy error when the bars are drawn, and that the network list shows only the fonts (NFR7.2, NFR7.5).

## What Is Not Needed

No authentication, encryption, input validation or secrets: there are no accounts, no stored data, no text input and nothing sent anywhere. The tracking stub still writes one line to the console only.

## Open Points

- The policy behaviour for script-set styles is an assumption confirmed only in a real browser; the unit 1 screens already rely on it.
- Searches cannot see a word built from pieces; the text-only helpers and a read-through at the unit check are the guard against that.
