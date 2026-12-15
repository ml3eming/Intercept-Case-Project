# Domain Design: Questions

The brief and your approved practices already fix the files (`index.html`, `style.css`, `data.js`, `game.js`, `ui.js`, `sim/sim.js`, `tests/`), that `game.js` is pure (state in, state out, no page access), and that every tunable number lives in `data.js`. These questions cover only what they leave open: where each piece of behaviour lives, who owns each piece of game information, and how the screens are put together. A "building block" here is a piece of code we write, not a service.

## Q1. [Boundaries] Where should the rule for which screen can follow which live?

The requirements (FR8) allow only six moves between the six screens, and any other move must be refused. The checks must be testable, but your practices say page drawing (`ui.js`) is checked by hand, not by unit tests.

- A. In `game.js` as a pure rule: it takes the current screen and the requested screen and says allowed or refused, so the six moves can be tested without a page
- B. In `ui.js`, next to the code that shows each screen, tested by hand along with the rest of the page
- C. Not yet defined
- X. Other (please specify)

[Answer]: A. In `game.js` as a pure rule: it takes the current screen and the requested screen and says allowed or refused, so the six moves can be tested without a page

## Q2. [Responsibilities] Where should the wording rules live: the result hint, the "your picks leaned toward" line and the share text?

These are text the game chooses from the run's data (which hint fits this job and chip, which stat the picks leaned toward, what the copied share text says). They contain no page drawing, but the words themselves are still being settled.

- A. The choosing rules live in `game.js` (pure and tested), and the words themselves live in `data.js` with the other tunable content
- B. Both the choosing and the words live in `ui.js`, so the screens own everything they show
- C. Not yet defined
- X. Other (please specify)

[Answer]: A. The choosing rules live in `game.js` (pure and tested), and the words themselves live in `data.js` with the other tunable content

## Q3. [Interaction] How should the rules get the chips, jobs and scoring numbers?

`game.js` must never reach into the page. It also needs the chip and job numbers, and your tests and the balance simulation must be able to run it with different numbers (for example a test chip, or a changed number the simulation proposes).

- A. The rules are handed the data when they are called (the numbers come in as input), so they never load `data.js` themselves and tests and the simulation can pass in other numbers
- B. `game.js` loads `data.js` directly, which is simpler to read but ties the rules to one set of numbers
- C. Not yet defined
- X. Other (please specify)

[Answer]: A. The rules are handed the data when they are called (the numbers come in as input), so they never load `data.js` themselves and tests and the simulation can pass in other numbers

## Q4. [UI structure] How should `ui.js` be put together?

The interaction spec already defines the reusable pieces (button, chip card, stat bar, hearts meter, battery bar, catch progress, job card, result comparison, tier bar, share control). The six screens are built from them.

- A. One drawing routine per screen, each assembled from shared small pieces, and a single place that keeps the current run and hands every action to the rules (so there is one source of truth and focus is placed by each screen as the spec lists)
- B. One routine that redraws the whole page from the run state after every action, with no per-screen routines
- C. Not yet defined
- X. Other (please specify)

[Answer]: A. One drawing routine per screen, each assembled from shared small pieces, and a single place that keeps the current run and hands every action to the rules (so there is one source of truth and focus is placed by each screen as the spec lists)

## Q5. [Boundaries] Where should the tracking stub and the clipboard copy live?

The tracking stub `track(event, details)` only writes to the browser console (FR19). The share copy uses the browser clipboard and needs a fallback when it is refused (FR13.2). Both touch the browser, so neither can be in the pure rules.

- A. Both are small named functions inside `ui.js`, so no new file is added to the list in the brief
- B. Both go in their own small file (for example `services.js`), keeping `ui.js` for drawing only
- C. Not yet defined
- X. Other (please specify)

[Answer]: A. Both are small named functions inside `ui.js`, so no new file is added to the list in the brief

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
