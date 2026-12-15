# Accessibility Checklist: Chip Quest

The checks below turn the brief's accessibility rules (`planning/CHIP_QUEST_BRIEF.md`, section 5.2) and requirement NFR6 (`inception/requirements-analysis/requirements.md`) into things that can be tested. You chose the brief's rules only (rough mockups Q2), so this list does not add screen reader announcements or a reduced-motion setting; those are listed under "Not Included". It follows the mockups (`mockups.md`), the interaction spec (`interaction-spec.md`), the stories (`inception/user-stories/stories.md`), the wireframes and user flow in `ideation/rough-mockups/`, and the practices in `inception/practices-discovery/team-practices.md`.

## Checks

| ID | Check | How to test | Pass condition | Story |
|---|---|---|---|---|
| A1 | Every control is a real button or native radio input | Inspect the page code | No control is a clickable `div` or `span` | US7.2 |
| A2 | Every control has a visible focus outline | Tab through each screen | A 3-pixel outline with a 2-pixel gap is visible on every focused control | US7.2 |
| A3 | Touch targets are at least 44 by 44 pixels (48 for the main phone button) | Measure on a phone | Every control meets the size, with at least 8 pixels between neighbours | US7.2 |
| A4 | Text contrast is at least 4.5 to 1 | Contrast checker on every text and background pair, including dark text on the accent button, disabled button text, orange on the page background, the accent on the panel colour, muted text on the panel colour and each chip colour on the page background | All pass; graphics and control edges at least 3 to 1 | US7.2 |
| A16 | One key press gives one scan | Press Space once, then hold it, with focus on Scan and elsewhere on the Battle screen | Exactly one scan per press; a held key does not repeat; no scan on any other screen | US4.4 |
| A17 | All three chips can be compared on a phone | Open the Pick screen on a phone in both orientations | All four stats of all three chips are visible without selecting a chip | US3.2 |
| A5 | Colour is never the only signal | Review each screen in greyscale | Over-budget, low battery, win or loss, hearts, and the tier each also have words or symbols | US7.2 |
| A6 | Battery flashing is limited | Watch the low-battery bar | No more than 3 flashes in any second | US7.2 |
| A7 | The whole game works by keyboard | Play from Title to Final without a mouse | Every step can be completed | US4.4 |
| A8 | Space scans only on the Battle screen | Press Space on each screen | One scan on Battle; normal button behaviour elsewhere | US4.4 |
| A9 | Focus lands where the interaction spec says after each screen change | Move through the screens by keyboard | Focus is on the listed control each time | US4.4 |
| A10 | Headings are in order | Review each screen | One h1, then h2 where listed, no skipped levels | US7.2 |
| A11 | The page has a language and a viewport tag | Inspect the page head | `lang="en"` and a viewport meta tag are present | US7.1 |
| A12 | Bars have written equivalents | Read each screen with the bars hidden | Every value is available as text | US5.1 |
| A13 | The layout works sideways on a phone | Turn a phone sideways on each screen | One column, main action visible, nothing resets | US7.1 |
| A14 | The page works zoomed to 200% | Zoom a laptop browser | No text is cut off and every control is still reachable | US7.2 |
| A15 | Decorative blocks are hidden from assistive tools | Inspect the chip blocks on the Title screen | Empty alt text or hidden | US7.2 |

## Landmarks and Headings per Screen

| Screen | Landmarks | Headings |
|---|---|---|
| Title | main, footer | h1 Chip Quest |
| How to play | main | h1 How to play |
| Pick | main, footer | h1 Round N of 3, h2 The job, h2 for each chip |
| Battle | main | h1 job name, h2 threat, h2 your chip |
| Result | main | h1 headline, h2 what the job needed and what you brought |
| Final | main, footer | h1 X of 3 jobs done, h2 round by round, h2 Halden card |

## Not Included (by your choice)

- Screen reader announcements of battle changes (a live region): not added, because you chose the brief's rules only. Every value is still available as text a screen reader can read when it moves to it.
- A setting that removes motion for people who ask their device for less motion [refined mockups Q3]. The movement that remains is under 0.3 seconds and never flashes more than 3 times a second.

## Test Plan

- Automated: run a standard accessibility scan on each screen in Construction when the screens are built.
- By hand: keyboard-only play-through, a play-through at 200% zoom, a greyscale check, and a play-through on a real phone in both orientations.
- These checks run in the responsive and accessibility unit of the build and again before the link is sent [team practices: manual checks on a real phone and a real laptop].

## Assumptions & Open Questions

- A screen reader pass is not planned, so A10 and A12 are checked by inspection only.
- Contrast values in `design-system-mapping.md` are approximate until A4 is run.
- Review finding R-05 of User Stories (keyboard play is a Must in the stories but accessibility basics are Should in the scope document) remains open; the build order decides how early these checks run.
