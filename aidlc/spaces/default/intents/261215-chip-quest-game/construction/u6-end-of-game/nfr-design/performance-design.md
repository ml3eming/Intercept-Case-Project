# Performance Design: u6-end-of-game

How the targets in `performance-requirements.md` are met, within `functional-spec.md`, `tech-stack-decisions.md` and `contract-summary.md`.

| Concern | Design | Target |
|---|---|---|
| Load | No new file or request; a few lines in three existing files | NFR2.1, NFR3.2 |
| Drawing | The Final screen is built once from one summary; Share, See chips and "Copied" change only their own elements | NFR3.1 |
| Layout | Existing breakpoints in the style sheet; the round table becomes stacked labelled rows in one column; no resize handling | NFR4.1, NFR5.1 |
| Focus and targets | Share score takes focus without scrolling, then the window goes to the top; existing 44-pixel button rules | NFR6.1, NFR6.2 |
| Focus never hidden | The 160-pixel scroll margin used for chip cards also applies to the Final screen's focusable controls and text block outside the bar (Share score, See chips, the block); the block gets the same 3-pixel focus outline as buttons | NFR6.1 |
| Contrast and state | Existing colour tokens; the player's tier is the background colour on the accent fill, and says "you are here" | NFR6.3, NFR6.4 |
| Share timing | Each press clears the running "Copied" timer first. The screen keeps a draw number; a copy result or timer for an older number is ignored | NFR11.1 |
| Failure | A rejected or missing clipboard shows the text block; a late result for an old screen is ignored; the timer is cleared on screen change | NFR11.1 |
