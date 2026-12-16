# Tech Stack Decisions: u6-end-of-game

Source: `requirements.md`, `functional-spec.md`, `contract-summary.md`.

| ID | Decision | Alternative rejected |
|---|---|---|
| NFR12.1 | Plain HTML, CSS and JavaScript; no new file, no build step | A sharing library: an outside dependency for one call |
| NFR12.2 | `navigator.clipboard.writeText` with the text-block fallback; it needs a secure page (GitHub Pages is), and opening the file directly may take the fallback | The old select-and-copy command: deprecated |
| NFR8.1 | `game.js` stays pure; its rules are unchanged | Sharing logic in the rules |
| NFR8.2 | Recorded test command unchanged | |
| NFR9.1 | Tier names, limits and words live in `data.js` only | Writing them in `ui.js` |
