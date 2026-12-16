# NFR Design Questions: u4-screen-content

The quality targets for unit 4 are settled, and the design is mostly a set of fences (text only, no network, nothing kept) plus how the Battle screen updates quickly and gently. One choice remains. It is built from the performance requirements (`performance-requirements.md`), the security requirements (`security-requirements.md`), the tech stack decisions (`tech-stack-decisions.md`), the functional spec (`functional-spec.md`) and the contracts (`contract-summary.md`). Every number is illustrative.

## Question 1: How should the Battle screen change after each scan?

Each scan changes the catch bar, one heart, the battery bar, the log and the "Battery low" word. The change must finish in under 0.3 seconds, nothing may flash more than 3 times a second, and keyboard focus must stay on the Scan button.

A. Build the Battle screen once when it opens, then change only the parts that moved (a bar's width, a heart's symbol, a line of text). The style file animates the bars and the focus never leaves the Scan button.
B. Redraw the whole Battle screen after every scan, as the unit 1 shell does. Simpler code, but the bars jump instead of sliding, and focus must be put back on Scan each time.
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

Options: Looks correct / Request changes

[Answer]: Looks correct
