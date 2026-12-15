# NFR Design Questions: u2-rules-engine

The quality targets for unit 2 are settled, and the design is a set of fences around one pure file plus the checks that prove them. One choice remains. It is built from the security requirements (`security-requirements.md`), the tech stack decisions (`tech-stack-decisions.md`), the functional spec (`functional-spec.md`) and the contracts (`contract-summary.md`). Every number is illustrative.

## Question 1: Where should the new text-search checks for `game.js` live?

Unit 1's `tests/checks.test.js` already holds the text-search checks for the page and the screens, with one list of files and patterns.

A. Extend `tests/checks.test.js`: add `game.js` and its word lists to the one existing list, so every text-search rule is in one place.
B. A new file, `tests/rules-checks.test.js`, only for `game.js`: this unit's checks stay together and unit 1's file is not touched.
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

Options: Looks correct / Request changes

[Answer]: Looks correct
