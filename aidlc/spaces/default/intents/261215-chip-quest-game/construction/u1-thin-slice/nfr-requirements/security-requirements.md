# Security Requirements: u1-thin-slice

What keeps the thin slice safe for players: it collects nothing, stores nothing and contacts nobody except the font host. It is built from the functional spec (`functional-spec.md`), the requirements (`requirements.md`) and the contracts (`contract-summary.md`), with your answers in `nfr-requirements-questions.md` ([Q1] to [Q3]) and the project rules (never collect personal information; no tracking or analytics network calls, with Google Fonts the only outside request; no existing characters or brands). Each detailed requirement carries its inception ID with a sub-number.

There is no sign-in, no account and no data to protect, so there is no authentication or authorization model and no compliance regime to map. The risks are an accidental outside call, an injected script, and a brand or personal detail slipping in.

## Requirements

| ID | Requirement | How it is met | How it is checked |
|---|---|---|---|
| NFR7.1 | No personal information is collected | No forms, no logins, no text inputs, no cookies, nothing written to browser storage | Search the code for `localStorage`, `sessionStorage`, `document.cookie` and `<form`; none appear |
| NFR7.2 | Only the font host is contacted | The page carries a content security tag (below) so the browser refuses any other request, even if a mistake enters the code later [Q1] | The network list of one full play shows only the Google Fonts requests; a test request to another host is blocked |
| NFR7.3 | The tracking stub sends nothing | `track(event, details)` writes one console line, makes no network call and stores nothing; it never throws | A test calls it and checks the console output; search the code for `fetch`, `XMLHttpRequest`, `sendBeacon` and `WebSocket`; none appear |
| NFR7.4 | No inline code | Scripts and styles live in their own files, and no `onclick`-style attributes are used, so the content security tag can forbid inline code | Search the page for `<script>` bodies, `style=` attributes and `on...=` attributes; none appear |
| NFR7.5 | Nothing the player types or copies leaves the page | No input exists in this unit; the share text (U6) is plain text the player copies by hand | By inspection |
| NFR7.6 | Text from the data file is shown as text | The screens write text with `textContent`, never as markup, so a changed sentence in `data.js` can never run as code | Search the screens' code for `innerHTML`; none appear |
| NFR7.7 | No existing characters or brands | The chips are plain coloured blocks and the names are the fictional ones in the data file; the only company name is the fictional Halden Microsystems | By inspection against the project rules |
| NFR7.8 | Every number and chip is labelled illustrative | The footer on every screen reads "Numbers and chips are illustrative." (FR15) | By inspection of each of the six screens |

## The Content Security Tag

Placed in the page head, with no other source allowed than these:

| Directive | Allows | Why |
|---|---|---|
| `default-src` | nothing | Everything not listed below is blocked |
| `script-src` | the game's own files only | No inline scripts, no outside scripts |
| `style-src` | the game's own file and `fonts.googleapis.com` | The font style file |
| `font-src` | `fonts.gstatic.com` | The font files |
| `img-src` | the game's own origin | None used now; room for later art |
| `connect-src` | nothing | No request from the code at all, which also blocks any tracking call |
| `form-action`, `base-uri` | nothing | No forms and no changed base address |

Consequence: the code must never set a `style` attribute as text or use inline handlers. Setting a bar's width through the browser's style object is allowed and is how the bars are drawn. If a rule blocks something by mistake, the page shows the failure message and the console names the blocked rule.

## Threat Notes

| Threat | Likelihood | Impact | Response |
|---|---|---|---|
| A later change adds an analytics call by accident | Low | High (breaks the project rule) | The content security tag blocks it and the test search for network calls flags it (NFR7.2, NFR7.3) |
| The font host is unavailable or hostile | Low | Low | Fonts are styling only; the fallback fonts keep the game working (NFR11.1) |
| A pasted sentence in the data file contains markup | Low | Low | Text is shown as text only (NFR7.6) |
| The page is published with a broken file | Medium | Medium | The failure message appears at once, and the live link is played once after each publish (team practices) |

## Assumptions & Open Questions

- The content security tag is delivered as a page tag because GitHub Pages does not let the project set response headers; a tag cannot enforce everything a header can (for example, it does not stop the page being framed), which is acceptable for a game with nothing to protect.
