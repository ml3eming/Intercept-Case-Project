# Security Design: u6-end-of-game

How `security-requirements.md` is met. The only new browser capability is writing text to the clipboard when the player presses Share score.

| Control | Design | Requirement |
|---|---|---|
| Clipboard write only | One call to `navigator.clipboard.writeText` with the summary's share text, inside the press handler, guarded for a missing `navigator.clipboard` object, a missing function, a call that throws at once and a rejected promise; each one shows the fallback block. A new search test fails on `readText` or `clipboard.read` | NFR7.1, NFR7.3 |
| Content | The text comes from `finalSummary`; `ui.js` adds nothing to it | NFR7.2 |
| No storage, no network | Nothing added; existing search tests | NFR7.1, NFR7.4 |
| Fallback | A `pre` block, text set as text, selected with the selection API; no form field | NFR7.5, NFR7.6 |
| No link | See chips is a button that shows content already built. A new search test fails on creating an `a` element or setting an `href`, by any spelling including `setAttribute` | NFR7.7 |
| Page policy | `index.html` is not changed | NFR7.6 |

Each new search test has a sample bad line it must catch and matches nothing in the real file.
