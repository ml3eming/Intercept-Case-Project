# NFR Requirements Questions: u4-screen-content

The quality targets for the real Pick, Battle and Result screens are mostly settled by the requirements: load speed and size (NFR3), layout (NFR5), accessibility (NFR6), privacy and network use (NFR7), a pure rules file with the coverage floor (NFR8), graceful failure (NFR11) and the plain stack (NFR12). Two choices remain. It is built from the functional spec (`functional-spec.md`), the requirements (`requirements.md`) and the contracts (`contract-summary.md`). Every number is illustrative.

## Question 1: How much of the accessibility rules does this unit meet?

Unit 5 is the accessibility and phone pass, and it re-measures contrast and checks every item. But the screens built here are the ones that carry most of the controls, so building them wrong now means redoing them.

A. Build to the accessibility rules now: touch targets of at least 44 pixels, the focus outline, real buttons and radio inputs, text and bar contrast of at least 4.5 to 1 from the design system, never colour alone. Unit 5 then re-measures and checks the whole game.
B. Build the screens first and leave every accessibility rule to unit 5, which then fixes what it finds.
C. Not yet defined
X. Other (please specify)

[Answer]: B

## Question 2: Should the screens announce each scan to a screen reader?

The unit 1 Battle shell has a small hidden-from-view announcement that reads out the latest scan line ("Scan 3: missed, lost a heart"). The interaction spec says screen-reader announcements of battle changes are not included, because you chose the brief's accessibility rules only.

A. Keep the polite announcement of the latest scan line. It is small, adds no sound or motion, and the log still shows the same words.
B. Remove it, so the screens follow the interaction spec exactly. Every bar still has its text beside it.
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

Options: Looks correct / Request changes

[Answer]: Looks correct
