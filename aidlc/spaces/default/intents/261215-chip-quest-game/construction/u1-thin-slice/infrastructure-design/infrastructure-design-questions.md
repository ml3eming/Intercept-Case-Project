# Infrastructure Design Questions: u1-thin-slice

The thin slice has almost no infrastructure: static files published to GitHub Pages from `main`, already decided in the team practices (one live site, no staging tier, no automated pipeline, rollback by reverting on `main`, the live link played once after each publish). There is no server, database, queue, secret or scaling to design. These questions only settle the facts about the hosting that the design needs. They are built from the quality designs (`performance-design.md`, `security-design.md`, `logical-components.md`), the component catalogue (`components.md`), the functional spec (`functional-spec.md`) and the contracts (`contract-summary.md`). Every number is illustrative.

## Question 1: Is GitHub Pages already switched on for this repository?

Publishing needs the repository's Pages setting pointed at the `main` branch and the repository root. It is a one-time setting on GitHub, not a file in the project.

A. Not switched on yet. You will switch it on once (the design lists the exact steps), before the first live link is needed.
B. Already switched on, from `main` and the root.
C. Not sure. The design lists the steps to check and, if needed, switch it on.
D. Not yet defined
X. Other (please specify)

[Answer]: B (in your words: "yes just turned it on")

## Question 2: Is the repository public?

On a free GitHub account, Pages only publishes public repositories. A private repository needs a paid plan.

A. Public.
B. Private, and the account has a plan that allows Pages from a private repository.
C. Not sure. The design says what to check, and asks you before anything is made public.
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

Options: Looks correct / Request changes

[Answer]: Looks correct
