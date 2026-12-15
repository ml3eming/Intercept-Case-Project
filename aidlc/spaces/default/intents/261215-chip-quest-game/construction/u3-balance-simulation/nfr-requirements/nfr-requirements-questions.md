# NFR Requirements Questions: u3-balance-simulation

Unit 3 is a local Node tool with no screen, no network and no stored player data, so most quality targets are settled by the requirements (the rules are reused, the same seed gives the same report, nothing is sent anywhere) and by earlier units (plain scripts, Node's built-in test runner, the 80% floor). Two things are not settled. They are built from the functional design (`functional-spec.md`, `rules.md`), the requirements (`requirements.md`) and the contracts (`contract-summary.md`). Every number is illustrative.

## Question 1: Should the full run have a time limit?

A default run plays 10,000 rounds for each of nine chip and round pairs, then 10,000 full runs for each of four strategies. When a target fails it also tries up to 126 single-number changes. The rules are small, so it should be quick, but nothing in the requirements says how long is too long.

A. Yes, a simple target checked once by hand: the default run finishes in under 60 seconds on this machine when all targets pass, and under 5 minutes when a target fails and changes are tried. The times are written in the code summary. It is not an automatic test, because timing tests fail at random.
B. No target now. If it feels slow when run, I raise it then.
C. Not yet defined
X. Other (please specify)

[Answer]: B

## Question 2: How should the tool's command line be tested?

The tool's pieces (the table, strategies, spread, bands, proposals, report text) are tested with small run counts. The command line itself refuses fewer than 10,000 runs, so a test that runs it end to end would take the full default time.

A. Test the option checking and the pieces automatically, with a small run count through the tool's own functions, and run the real command line by hand once, with the result written in the code summary.
B. Also add one automatic test that runs the real command line with the default 10,000 runs and checks the exit code and that two runs with the same seed print the same text. The test run gets slower by the same amount.
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

Options: Looks correct / Request changes

[Answer]: Looks correct
