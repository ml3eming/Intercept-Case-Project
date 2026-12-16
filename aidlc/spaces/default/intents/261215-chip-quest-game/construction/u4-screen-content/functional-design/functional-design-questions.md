# Functional Design Questions: u4-screen-content

Unit 4 replaces the plain Pick, Battle and Result shells with the real screens, using the finished rules. Most of the design is already settled in the mockups (`mockups.md`) and the interaction spec (`interaction-spec.md`), so only four choices remain. It is built from the unit definition (`unit-of-work.md`), the story map (`unit-of-work-story-map.md`), the stories (`stories.md`), the requirements (`requirements.md`), the component catalogue (`components.md`) and the contracts (`contract-summary.md`). Every number is illustrative.

## Question 1: Who remembers which chip is selected on the Pick screen?

Today the screen holds the selected chip and hands it to the rules when you press Deploy. A review note from Domain Design (R-01) asks for this to be settled in this unit.

A. The screen keeps it, as now. The rules only hear about the chip when you press Deploy. Nothing in the rules changes.
B. The rules remember it too. Selecting a chip tells the rules, and the points panel and Deploy read it from there. This means changing the finished rules and their tests.
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Question 2: How much of the phone layout is built in this unit?

The unit definition says this unit builds "the one-column layout rules for these three screens", but unit 5 is the phone and accessibility pass (fixed bottom bar, compact stat bars, sideways phones).

A. Build the laptop layout, plus a simple one-column fallback on narrow screens that just stacks the pieces and hides the log and points panel. Unit 5 then adds the fixed bottom bar, compact bars and the sideways-phone rules.
B. Build only the laptop layout here and leave every narrow-screen rule to unit 5.
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Question 3: How should the Result screen show money for the Shelf sensors round?

The comparison shows "Budget $10, you spent $3" in rounds 1 and 2. In round 3 the budget is $4 per device across 500 devices ($2,000 in total), and the bonus counts the total saved.

A. Show both: the per-device figures in the rows (budget $4, spent $3), and one extra written line with the totals ("500 devices: budget $2,000, spent $1,500, saved $500").
B. Show per-device figures only, in every round, and leave the totals to the round score line.
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Question 4: How do we keep the hint lines honest?

The eight hint lines in the mockups contain figures worked out by hand (for example "a battery of 30 runs out after 4 scans"). They are fixed text written into `data.js`. Unit 3's simulation now exists, so they can be checked.

A. Keep the hand-written lines, and add an automatic test that recomputes each line's figures from the chip and job numbers and fails if one is wrong or the data changes.
B. Keep the hand-written lines and check them against the simulation report once by hand; no new test.
C. Not yet defined
X. Other (please specify)

[Answer]: B

## Consolidated Summary Confirmation

Options: Looks correct / Request changes

[Answer]: Looks correct
