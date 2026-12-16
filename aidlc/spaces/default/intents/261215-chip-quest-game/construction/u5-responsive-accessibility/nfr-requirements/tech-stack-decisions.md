# Tech Stack Decisions: u5-responsive-accessibility

Nothing new is added to the stack. Built from the functional spec (`functional-spec.md`), the requirements (`requirements.md`) and the contracts (`contract-summary.md`).

| ID | Decision | Why | Not chosen |
|---|---|---|---|
| NFR12.1 | Layout, sticky bar and compact bars are style-sheet rules; `ui.js` only builds the bar and labels, moves focus and handles Enter on a chip | Plain HTML, CSS and JavaScript with no build step | A layout library; a resize handler in script |
| NFR12.2 | `index.html`, `game.js`, `data.js` and `sim/` are not changed | This unit adds no feature or rule | - |
| NFR8.1 | Existing tests stay green; `ui.js` still loads with no page; drawing is checked by hand | Team practices | Browser test tools (no install step) |
| NFR8.2 | Contrast is measured by hand, not by an automatic test | Your choice in the functional design | A colour test in `tests/` |
| NFR9.1 | No data value or colour is written into the script; colours stay in `style.css` and `data.js` | Keeps reskinning simple | - |
