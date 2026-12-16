# Tech Stack Decisions: u7-ship

Source: `requirements.md` and `contract-summary.md`.

| ID | Decision | Alternative rejected |
|---|---|---|
| NFR12.1 | GitHub Pages from `main`, no build step, no CI; rollback by reverting on `main` | A hosting service or pipeline: not needed and not in the practices |
| NFR12.2 | Documents are plain Markdown: `README.md`, `DECISIONS.md`, `docs/playtests.md` | Generated documentation |
| NFR9.1 | The README says how to reskin by editing `data.js` and the art | |
| NFR3.1 | Size and load time checked by count and by hand on the live link | |
| NFR4.1 | Chrome and Safari on a laptop, Safari on an iPhone, by hand | |
