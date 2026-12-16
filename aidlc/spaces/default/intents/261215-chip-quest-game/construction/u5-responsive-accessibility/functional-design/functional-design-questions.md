# Functional Design Questions: u5-responsive-accessibility

Unit 5 makes every screen work on a phone in both orientations and meet the accessibility checklist (`accessibility-checklist.md`). It is built from the unit definition (`unit-of-work.md`), the stories US7.1 and US7.2 (`stories.md`), the mockups (`mockups.md`), the interaction spec (`interaction-spec.md`), the design system mapping (`design-system-mapping.md`) and the recorded deferrals from unit 4 (larger touch targets, contrast). Three choices are open. Every number is illustrative.

## Question 1: Where does the fixed bottom action bar apply?

The mockups say the main button sits in a bar fixed to the bottom "on every screen". The design system mapping says it is fixed only under 700 pixels wide or under 500 pixels tall. The two sources disagree.

A. Phone and short screens only. On a laptop the buttons stay where they are in the page; the bar is fixed only in the one-column layout.
B. Every screen at every size, as the mockups say.
C. Not yet defined
X. Other (please specify)

[Answer]: B

## Question 2: What happens if a colour fails the 4.5 to 1 contrast check when measured?

The design system's contrast figures are approximate. When each pair is measured, one may fall short (for example orange text, or the accent on the panel colour).

A. Adjust that colour just enough to pass, keeping its look as close as possible, and list every change in the code summary.
B. Stop and ask you each time before any colour changes.
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Question 3: How should contrast be measured?

The checklist says to run a standard accessibility scan, but the project has no install step, so no scanning tool is available.

A. A small automatic test in `tests/` that reads the colours from `style.css`, works out each listed pair's ratio and fails below 4.5 to 1 (3 to 1 for graphics), so a later colour change cannot quietly break it. A real-device look is still yours.
B. By hand only, with a browser's own contrast tool, recorded in the code summary.
C. Not yet defined
X. Other (please specify)

[Answer]: B

## Consolidated Summary Confirmation

Options: Looks correct / Request changes

[Answer]: Looks correct
