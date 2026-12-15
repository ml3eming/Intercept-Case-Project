# Security Design: u2-rules-engine

How the full rules keep to the security requirements. The rules are pure functions in one file with no screen, network or storage, so the design is mostly a set of fences and the checks that prove them. It is built from the security requirements (`security-requirements.md`), the tech stack decisions (`tech-stack-decisions.md`), the functional spec (`functional-spec.md`) and the contracts (`contract-summary.md`). This library unit has no performance-requirements document (you chose no speed target) and no scalability, reliability or observability requirements, so those designs are not produced. No design questions were needed: every choice was settled by the requirements and your earlier answers. Every number is illustrative.

## Approach

| Layer | What it does | Requirement |
|---|---|---|
| 1. No reach | `game.js` has no way to reach the page, the network, storage or the console. It receives its data and its random function as arguments and returns plain objects and text | NFR7.1, NFR7.2, NFR7.6 |
| 2. No code from text | Every sentence is plain text returned to the screens. The rules never build markup or run text as code | NFR7.3 |
| 3. Loud mistakes, quiet refusals | A missing argument throws so the tests catch it. Anything merely not allowed returns a refusal and leaves the state unchanged. A refusal's reason is one of the rules' own fixed sentences and never repeats text the caller passed in | NFR7.4 |
| 4. Fixed-shape output | The share text and the summary are built from fixed templates and the data file's own words, with only game numbers filled in | NFR7.1, NFR7.5 |
| 5. Checks | Text-search tests and shape tests that fail if any fence is removed | all above |

## The Checks

By your answer in `nfr-design-questions.md` (Q1 A), the checks are added to unit 1's existing `tests/checks.test.js`, in its one list of files and patterns, not to a new file. That test file reads `game.js` as text, removes comments and the three loader lines at the end, and then searches. The loader lines are matched as exact whole lines, copied from the current end of `game.js` (the line choosing `window` or `globalThis`, the line attaching the rules to `ChipQuest`, and the line exporting for Node); the test fails if any of the three is missing or changed, so no other line containing `window` can hide behind the exemption. Matching is case-sensitive on whole words (`Function(` is searched as `new Function` and `Function(`; `document.write` as written); string contents are not stripped, so a fixed sentence in `game.js` must avoid these words (none does today). This replaces the separate `typeof window` special case in unit 1's existing check, and the shape tests (summary fields, share text, refusals, missing arguments) go in `tests/rules.test.js`, not in the text-search list. The lists here are a superset of the requirement lists in `security-requirements.md` (NFR7.1, NFR7.2, NFR7.3, NFR7.6); `cookie` is searched in the storage row. Each pattern has a test that proves it matches a sample bad line, so the check cannot pass by searching nothing.

| Check | Searches `game.js` for (whole words) | Requirement |
|---|---|---|
| No network | `fetch`, `XMLHttpRequest`, `sendBeacon`, `WebSocket`, `EventSource`, `importScripts` | NFR7.2 |
| No storage and no page | `localStorage`, `sessionStorage`, `indexedDB`, `document`, `window`, `navigator`, `location`, `cookie` | NFR7.2 |
| No code from text | `eval`, `Function(`, `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write` | NFR7.3 |
| No logging | `console` | NFR7.6 |
| No personal-data words | `form`, `email`, `password`, `username`, `userId` | NFR7.1 |
| Shape tests | A finished run's summary holds only the fields in `entities.md`; the share text equals the exact two-line form for several runs, with and without a tier; each refusal returns `ok: false` with the Run unchanged and a fixed sentence; each call throws for each missing argument | NFR7.1, NFR7.4, NFR7.5 |

## Threats Considered

| Threat | Why it does not apply, or what stops it |
|---|---|
| A player edits the data file | They cannot: it ships as a static file the player only reads. A bad value is caught by `checkData` in the tests and the simulation, and in play it only changes their own copy |
| A player passes odd values to the rules from the console | The rules return refusals or throw; nothing is stored or sent anywhere, so the only effect is on that player's own page |
| Text in the data file carrying markup | The screens write every sentence with `textContent`, so markup is shown as text (unit 1, `security-design.md`); the rules never read the text for meaning |
| The share text leaking something | It is built from the score, tier name, three squares and three fixed names only (NFR7.5); the screen copies it only when the player presses Share |
| A script from another host | Blocked by the page's content security tag (unit 1); this unit adds no script |

## Assumptions & Open Questions

- The word lists above are the design's own; they may be extended in code generation if a clearly related word is found, never shortened.
- The two checks for the screens' own files (`ui.js`, `index.html`) remain unit 1's and are not repeated here.
