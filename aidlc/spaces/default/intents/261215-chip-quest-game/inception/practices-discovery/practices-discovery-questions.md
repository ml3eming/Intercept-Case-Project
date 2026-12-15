# Practices Discovery: Questions

These questions settle how the work is done from here on. The suggested answers are drafts based on the framework's defaults and your brief; nothing is affirmed until you answer.

## Q1. [Process] How should work be saved and shared?

- A. Solo work straight on the `main` branch, with each build step ending in tests, a short summary and your approval
- B. A short-lived branch per step, merged into `main` when approved
- C. Not yet defined
- X. Other (please specify)

[Answer]: B. A short-lived branch per step, merged into `main` when approved

## Q2. [Process] Build a thin end-to-end slice first? A walking skeleton is a minimal version that runs the whole way through, built first to prove the pieces connect before the real features go in.

- A. Yes, build the thin slice first, then add features
- B. No, build the rules first and the screens after
- C. Not yet defined
- X. Other (please specify)

[Answer]: A. Yes, build the thin slice first, then add features

## Q3. [Quality] When should tests be written relative to the code?

- A. After each piece of code: write the game rules, then their tests
- B. Before the code (test-first) for the game rules
- C. Not yet defined
- X. Other (please specify)

[Answer]: A. After each piece of code: write the game rules, then their tests

## Q4. [Quality] How much of the code must tests cover?

- A. At least 80% of the lines in the game rules file (`game.js`), plus the balance simulation as a pass or fail check
- B. At least 80% of all code, plus the balance simulation
- C. No fixed percentage; the brief's tests and the simulation are enough
- D. Not yet defined
- X. Other (please specify)

[Answer]: A. At least 80% of the lines in the game rules file (`game.js`), plus the balance simulation as a pass or fail check

## Q5. [Delivery] How should the game be published and checked?

- A. One live place only (GitHub Pages from `main`); after each publish, play the live link once; to undo, revert the change on `main`
- B. Also run automated checks on every push (for example GitHub Actions)
- C. Not yet defined
- X. Other (please specify)

[Answer]: A. One live place only (GitHub Pages from `main`); after each publish, play the live link once; to undo, revert the change on `main`

## Q6. [Code] What code style rules apply?

- A. Plain HTML, CSS and JavaScript with no framework or build step, game rules kept separate from screens, tunable numbers kept in one data file; no automatic formatter or linter
- B. The same, plus a formatter and linter (Prettier and ESLint)
- C. Not yet defined
- X. Other (please specify)

[Answer]: A. Plain HTML, CSS and JavaScript with no framework or build step, game rules kept separate from screens, tunable numbers kept in one data file; no automatic formatter or linter

## Q7. [Rules] Should any of the brief's product rules become permanent project rules? These are: collect no personal information, make no tracking or analytics calls, label all numbers as illustrative, and use no existing characters or brands.

- A. Yes, make all four permanent rules
- B. No, they stay as requirements in the brief only
- C. Not yet defined
- X. Other (please specify)

[Answer]: A. Yes, make all four permanent rules

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
