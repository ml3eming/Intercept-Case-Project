# Security Design: u1-thin-slice

How the thin slice keeps its promise to players: it collects nothing, stores nothing and contacts nobody except the font host. It is built from the quality targets (`security-requirements.md`, `performance-requirements.md`, `tech-stack-decisions.md`), the functional spec (`functional-spec.md`) and the contracts (`contract-summary.md`), with your answers in `nfr-design-questions.md` ([Q1], [Q2]) and the project rules. There is no sign-in, no data and no encryption need, so the design is about blocking mistakes at the browser level and writing the page so nothing unsafe is possible.

## Defence in Depth

| Layer | Control | Requirements met |
|---|---|---|
| 1. The page | A content security tag in the head, written as the first element, allows only: scripts and the game's own style file from the game's own address; the font style file from `fonts.googleapis.com`; font files from `fonts.gstatic.com`; images from the game's own address; and no connections, forms or base address changes | NFR7.2, NFR7.3, NFR7.4 |
| 2. The code | No `fetch`, `XMLHttpRequest`, `sendBeacon` or `WebSocket`; no `localStorage`, `sessionStorage` or cookies; no `innerHTML`; no inline `<script>`, `style=` or `on...=` attributes; screens write text with `textContent` only | NFR7.1, NFR7.3, NFR7.4, NFR7.6 |
| 3. The checks | The text-search test and the stub and network checks listed under "The Checks" below | NFR7.1, NFR7.2, NFR7.3, NFR7.4, NFR7.6 |
| 4. The content | Chips are plain coloured blocks with fictional names; the footer on every screen says the numbers and chips are illustrative; no character art, logos or other company names | NFR7.7, NFR7.8 |
| 5. The release | After each publish the live link is played once with the network list open; only the Google Fonts requests appear (U7 repeats it for the whole game) | NFR7.2 |

## The Checks

**Text-search test** (runs in Node as part of the recorded unit check; the list of files is written in one place, and a later unit that adds a file adds it there):

| Pattern | Files | Meaning |
|---|---|---|
| `fetch(`, `XMLHttpRequest`, `sendBeacon`, `WebSocket`, `EventSource`, `importScripts` | `game.js`, `ui.js`, `data.js` | No network from code (NFR7.3) |
| `localStorage`, `sessionStorage`, `indexedDB`, `document.cookie` | `game.js`, `ui.js`, `data.js` | No storage (NFR7.1) |
| `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval(`, `new Function` | `ui.js`, `game.js` | No markup or code made from text (NFR7.6) |
| `<form`, `<input type="text"`, `<textarea` | `index.html`, `ui.js` | No text inputs or forms (NFR7.1) |
| `<script>` with a body, ` style="`, and an attribute name beginning `on` followed by a letter and `=` inside a tag (written as the pattern `<[^>]+\son[a-z]+=`) | `index.html` only | No inline code (NFR7.4); the pattern is applied to tags only so words like `action=` in code are never matched |

Comments in the source files are stripped before the search, and `data.js` sentences are not searched for the first three rows (they are text, shown as text). Each pattern has one test that proves it matches a sample bad line, so the test cannot pass by searching nothing.

**Other checks:**

| Check | How |
|---|---|
| The tag refuses another host (NFR7.2) | With the page loaded, run `fetch('https://example.com')` once in the browser console: the console reports a content security violation and no request leaves |
| The stub is console-only and never throws (NFR7.3) | A test replaces the console writer, calls `track` with normal, missing and odd arguments, checks one line is written each time, and checks no call throws |
| Network list after play (NFR7.2) | One full play with the network list open shows only the font style file and the font files |

## The Content Security Tag

```html
<meta http-equiv="Content-Security-Policy"
  content="default-src 'none'; script-src 'self'; style-src 'self' https://fonts.googleapis.com;
           font-src https://fonts.gstatic.com; img-src 'self'; connect-src 'none';
           form-action 'none'; base-uri 'none'">
```

- **Allowed by this policy:** the game's own scripts and style file, the font style file, the font files, and bar widths set through the script's style object (the browser permits these; only a `style` attribute written as text is refused).
- **Not allowed:** inline code of any kind, so the failure message is plain text in the page rather than a script (see the performance design).
- **Opening from a folder:** a page opened straight from a folder has an address the browser may not match to `'self'`. This is checked in Chrome and Safari in this unit [Q2]. Decision rule: if a browser refuses the game's own files from a folder, the tag stays and the game is checked through a small local server instead (for example `node` with a one-line static server or any equivalent the README names). In that case the walking-skeleton check ("load `index.html` in a browser and play one round") means loading it from that local server, the README says so, and the "works from a folder" reason for classic scripts in `tech-stack-decisions.md` is read as "works without a build step and on GitHub Pages". The tag is never loosened to allow everything.
- **Limit:** a tag in the page cannot stop the page being shown inside another site's frame, because GitHub Pages does not let the project set response headers. The game has nothing to steal, so this is accepted.

## Input and Output Handling

| Item | Design |
|---|---|
| Player input | Only button presses, radio choices and the Space key; no text is read from the player |
| Text from the data file | Written to the page with `textContent`, so a sentence containing angle brackets is shown as plain text and never runs as markup (NFR7.6) |
| Keyboard | The Space handler acts only when the Battle screen is active and ignores a press aimed at another control (`functional-spec.md`) |
| Console output | The tracking stub writes event names and small details only; it never writes anything the player typed (nothing is typed) |

## Threat Responses

| Threat | Response |
|---|---|
| A later change adds an analytics call | The tag blocks it in the browser (`connect-src 'none'`) and the text-search test fails the build of the unit |
| A later change writes to browser storage | The text-search test fails; no code path reads it back |
| A sentence in the data file contains markup | Shown as plain text |
| The font host is slow, blocked or replaced | Only styling is affected; the fallback fonts keep the game fully playable |
| A broken file is published | The loading paragraph stays visible and the live-link play after publishing catches it |

## Assumptions & Open Questions

- The text-search test lists the forbidden words in one place and reads the five own files, so a later unit adding a file must add it to the list.
- Whether Safari treats a page opened from a folder as matching `'self'` is not known until it is tried [Q2].
