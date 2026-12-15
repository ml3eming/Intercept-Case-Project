# NFR Design Questions: u3-balance-simulation

The quality targets for unit 3 are settled, and the design is a set of fences around one Node tool plus the checks that prove them. One choice remains. It is built from the security requirements (`security-requirements.md`), the tech stack decisions (`tech-stack-decisions.md`), the functional spec (`functional-spec.md`) and the contracts (`contract-summary.md`). Every number is illustrative.

## Question 1: Should the tool show progress while it runs?

The default run plays about 200,000 simulated rounds and, when a target fails, up to 126 more trials. You chose no time target, so it may take a while, and a silent terminal can look stuck. The report itself must stay identical for the same seed and must hold no machine detail.

A. Print one short progress line per stage (for example "Win-rate table: round 2 of 3") to the terminal's error channel. The saved report and the printed report never contain them.
B. Print nothing until the report is ready.
C. Not yet defined
X. Other (please specify)

[Answer]: B

## Consolidated Summary Confirmation

Options: Looks correct / Request changes

[Answer]: Looks correct
