# Functional Design Questions: u1-thin-slice

These questions settle how the thin slice (the smallest working version of the whole game, built first to prove the pieces connect) behaves. They are built from the unit definition (`unit-of-work.md`), the story map (`unit-of-work-story-map.md`), the stories (`stories.md`), the requirements (`requirements.md`), the component catalogue (`components.md`) and the contracts (`contract-summary.md`). Every number is illustrative.

Already settled upstream, so not asked again: the six screens and the six allowed moves (FR8); the data file shape (C2); the call shapes of the rules (C1); the console-only tracking stub (C5); focus placement and keys (`interaction-spec.md`); Title and How-to-play wording (`mockups.md`); the "illustrative" note and Halden footer placement.

## Question 1: How the files load

The page and Node both need to use the same `data.js` and `game.js` with no build step (an open question in `contract-summary.md`). Which approach?

A. Plain script tags, each file adding its pieces to one shared name (for example `ChipQuest`); in Node the same file also exports itself through a small two-line guard. Works when `index.html` is opened from a folder and on GitHub Pages, and Node tests load the files directly.
B. Browser modules (`<script type="module">`) with `import` and `export`. Tidy, but opening `index.html` straight from a folder is blocked by the browser, so you would need a local server to play it.
C. Plain script tags only, with Node tests loading the files in a sandbox. No guard in the files, but the tests need extra setup code.
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Question 2: How much scan logic the thin slice has

The thin slice needs enough scan logic to finish one round. How real should it be?

A. The real four-step scan (speed, then accuracy, then power, then the win and lose check, win first) with the random function passed in, with no score, hint, tier or share text. U2 then adds the rest and the full tests without changing the call shapes.
B. A fake scan that catches the threat on every press, so the round ends after the target number of presses. Quickest, but it proves nothing about the real rules and U2 rewrites it.
C. The full rules now, including scoring and tiers. That is U2's work and would make U1 much bigger.
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Question 3: What the Pick screen shows in the thin slice

The real Pick screen with stat bars is U4's work, but one round cannot be played without choosing a chip. What does the thin slice's Pick screen hold?

A. The job name and its budget, three plain chip choices (name and cost only) that follow the real budget rule (an over-budget chip is shown with the reason in words and cannot be chosen), and Deploy, which says "Pick a chip first" until a chip is chosen.
B. Only a Deploy button that always uses Halden H2. Simplest, but it skips the budget rule and the chip choice.
C. The three chip choices with no budget rule yet, since the rule is U2's work.
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Question 4: What the Battle and Result shells show

What do the plain Battle and Result screens show in the thin slice?

A. Battle: the job name, the chosen chip, "Caught: N of T", "Hearts: N of 3", "Battery: N of M" as text only, and the Scan button. Result: the win or loss headline (a loss names its reason), scans, catches and battery used as text, and the Next round or See your result button. No score line yet (scoring is U2's work).
B. The same as A, plus a round score line written "Score: not yet" so the place is held for later.
C. Only the buttons, with no numbers at all. Too thin to prove the scan works.
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Question 5: The browser's Back button

The game is one page with no web addresses for its screens. What should the browser's Back button do?

A. Nothing special: the screens do not change the web address, so Back leaves the game as it would leave any page. Simple, and it matches "nothing is saved", but a player who presses Back mid-run loses it.
B. Add each screen to the browser history so Back goes to the previous allowed screen. More code, and it risks allowing a move the six allowed moves forbid.
C. Ask "Leave the game?" before the page closes. Adds a pop-up, which the brief avoids.
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Question 6: If the page code fails

If a script fails to load or throws an error (a missing file after a bad publish, for example), what does the player see?

A. A short plain message on the page ("Something went wrong. Reload the page.") with the error written to the console, so a bad publish is noticed at once instead of leaving a blank page.
B. Nothing: let the browser show its usual blank page. No extra code.
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

Options: Looks correct / Request changes

[Answer]: Looks correct
