# Contract Design: Questions

A contract is the agreement at a boundary: what crosses it, in what shape, and what happens when something goes wrong. This game is one static site with no server, no database and no outside consumer, so there is no public API to define. The boundaries that remain are inside the code: the rules that the screens and the simulation call (units U1, U2, U3, U4, U6), and the shape of the data file that everything reads. These questions cover only what the units and decisions leave open.

## Q1. [Format] How should these contracts be written down?

- A. In plain language: each rules function with its inputs, outputs and the refusals it can give, plus one written description of the data file's shape (field names and meaning), with an example for each
- B. As formal schema files kept in the project and checked by a test, in addition to the plain description
- C. Not yet defined
- X. Other (please specify)

[Answer]: A. In plain language: each rules function with its inputs, outputs and the refusals it can give, plus one written description of the data file's shape (field names and meaning), with an example for each

## Q2. [Ownership] Who owns each contract?

- A. The data file's shape is owned by the first unit (U1), and the rules' call shapes by the rules unit (U2), with U1's minimal version replaced by U2's; later units may only add to them
- B. Each unit that uses a contract owns its own copy of what it needs
- C. Not yet defined
- X. Other (please specify)

[Answer]: A. The data file's shape is owned by the first unit (U1), and the rules' call shapes by the rules unit (U2), with U1's minimal version replaced by U2's; later units may only add to them

## Q3. [Change policy] How should a change to a contract be handled?

- A. Adding a field or function is always allowed; renaming or removing one needs your approval and the tests and callers updated in the same unit
- B. Any change is allowed as long as the tests pass
- C. Not yet defined
- X. Other (please specify)

[Answer]: A. Adding a field or function is always allowed; renaming or removing one needs your approval and the tests and callers updated in the same unit

## Q4. [Errors] What should the rules do when asked for something that is not allowed or when the data is wrong?

Examples: picking a chip over budget, moving to a screen that is not allowed, pressing Scan after the round has ended, or a data file with a missing number.

- A. The rules give back an unchanged state and a clear refusal with a reason in words, never an error; and a data check that the tests (and the simulation) run catches a bad data file before the game is used
- B. The rules throw an error for anything not allowed
- C. Not yet defined
- X. Other (please specify)

[Answer]: A. The rules give back an unchanged state and a clear refusal with a reason in words, never an error; and a data check that the tests (and the simulation) run catches a bad data file before the game is used

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
