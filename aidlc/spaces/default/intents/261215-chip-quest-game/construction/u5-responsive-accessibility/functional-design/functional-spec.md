# Functional Spec: u5-responsive-accessibility

How every screen works on a phone in both orientations and meets the accessibility checklist. It is built from the unit definition (`unit-of-work.md`), the story map (`unit-of-work-story-map.md`), the stories (`stories.md`), the requirements (`requirements.md`), the component catalogue (`components.md`), the contracts (`contract-summary.md`), the mockups (`mockups.md`), the interaction spec (`interaction-spec.md`), the accessibility checklist (`accessibility-checklist.md`), the design system mapping (`design-system-mapping.md`) and your answers in `functional-design-questions.md` ([Q1] to [Q3]). Every number is illustrative.

The unit is a `ui` unit. It adds no feature and no rule: it changes `style.css` and makes small changes in `ui.js`. It also closes the two items unit 4 left to it: 44-pixel targets and 4.5 to 1 contrast.

## Layout by Window Size

| Condition | Layout |
|---|---|
| 1024 wide or more, 500 tall or more | Multi-column, content centred, widest block 1100 pixels (AC7.1.2) |
| 700 to 1023 wide, 500 tall or more | The same with narrower gaps |
| Under 700 wide, or under 500 tall at any width | One column; the log and points panel hidden; compact stat bars (AC7.1.1) |

These breakpoints are the ones unit 4 already uses. Only the style sheet decides layout; there is no resize handler and no screen is redrawn when the window changes, so turning a phone during a battle keeps hearts, battery, catches, the log and the round state (AC7.1.3).

## The Bottom Action Bar [Q1]

The main action sits in a bar fixed to the bottom of the window on every screen at every size.

| Screen | In the bar |
|---|---|
| Title | Play |
| How to play | Skip, then Start round 1 (the existing tab order) |
| Pick | Deploy, with "Pick a chip first" or a refusal beside it |
| Battle | Scan, the "Press Space to scan" hint and any refusal (the refusal slot moves into the bar; the live announcement line stays in the content) |
| Result | Next round, or See your result |
| Final | Play again (the Final screen's other controls are unit 6's) |

- The bar is the last part of the screen's content in page order, so keyboard and screen-reader order do not change.
- **How it works.** The bar is the last child of the page's `main` area, which lays its content out as a column; the bar is pushed to the bottom of `main` and is made "sticky" at the bottom of the window by the style sheet. It therefore stays at the bottom of the window while the content scrolls, with no height reserved by hand and no change to `index.html`. The footer comes after `main`, so it can never be covered: at the very end of a page the bar sits just above the footer, and on a short screen the footer sits below the bar.
- **Focus is never hidden.** The page's scroll padding leaves room for the bar (tall enough for the bar with a line of reason text) whenever the browser scrolls a focused control into view. When a chip radio receives focus, `ui.js` also scrolls its whole card into view (nearest edge), and the card carries the same clearance, so the focused card is not left behind the bar.
- **Main button on How to play:** Start round 1 is the main button; Skip is the secondary one.
- The bar has a solid background (the page colour) and a top edge in the muted grey, so content scrolling behind it never shows through.
- The bar lives inside `main`, so it is as wide as the content (1100 pixels at most), not the whole window; its contents line up with the content above.
- The clearance for focused controls is applied once, as the page's scroll padding (the chip card adds none of its own), and is sized for the bar with a wrapped line of reason text.
- Under 700 pixels wide (an upright phone) the main button is full width; everywhere else, including a sideways phone, it has its natural width so the hint and reason sit beside it. It is at least 48 pixels tall in the one-column layout and 44 otherwise.
- When a screen opens, the window is scrolled back to the top. The card scroll happens only when the player moves focus between chips, not when Pick first focuses its first chip.
- On Title the "No sign-up. Nothing saved." note now comes before Play in page order, because the bar is last; this is the one place order changes.
- If the words wrap (a narrow window or 200% zoom) the bar grows to fit; nothing is cut off.

## Compact Stat Bars

In the one-column layout each chip card shows its four stats as two lines of two, with the short labels "Spd", "Acc", "Use" and "Cost" and the number beside each (the short labels are hidden from screen readers and the full words stay readable to them, only hidden from sight), so all four stats of all three chips can be read without selecting a chip (A17). The page scrolls between the job card and the fixed Deploy bar. Wider layouts keep the full labels "Speed", "Accuracy", "Uses" and "Costs".

## Accessibility Checklist

| Check | What this unit does |
|---|---|
| A1 | Confirms every control is a real button or native radio |
| A2 | A 3-pixel outline with a 2-pixel gap on every focused control, including the chip cards (AC7.2.1) |
| A3 | Every control at least 44 by 44 pixels (48 for the main button on a phone), at least 8 pixels apart (AC7.2.2). The chip card as a whole is the target for its radio |
| A4 | Each pair in the list below is measured by hand [Q3]; a failing colour is changed just enough to pass (at least 4.5 to 1 for text, 3 to 1 for graphics and control edges) and listed in the code summary [Q2] (AC7.2.3) |
| A5 | Over budget, low battery, win or loss and hearts each have words or symbols (AC7.2.4) |
| A6 | The low-battery bar stays steady, so it never flashes more than 3 times a second (AC7.2.5) |
| A7 to A9 | Keyboard play from Title to the end, Space scanning only on Battle, and focus landing where the interaction spec says are kept and checked again (AC4.4.1 to AC4.4.3) |
| A10 | One h1 per screen, then h2: the job card and each chip name on Pick (a heading hidden from sight before each card, outside the card's label, so the card still selects the chip and its radio still reads the name, the four stats and any over-budget reason); the threat and your chip on Battle; the comparison on Result |
| A11 | The page keeps `lang="en"` and the viewport tag |
| A12 | Every bar keeps its written value |
| A13, A14 | One column sideways on a phone and at 200% zoom, with nothing cut off |
| A15 | Decorative chip blocks stay hidden from assistive tools |
| A16, A17 | One press gives one scan; all chip stats visible on a phone |

Enter on a focused chip radio selects that chip, as the interaction spec says (a small change in `ui.js`; Space already does).

## Contrast Pairs to Measure

| Pair | Kind | Needed |
|---|---|---|
| Text on page background; text on panel | Text | 4.5 |
| Muted text on page background; muted text on panel (including disabled button words) | Text | 4.5 |
| Accent words on panel ("Selected") | Text | 4.5 |
| Warning orange words on panel ("Battery low") and on the page background (refusals) | Text | 4.5 |
| Dark words on the accent button, also in its hover and pressed shades | Text | 4.5 |
| Heart symbols on panel; chip colour blocks against their surroundings | Graphic | 3 |
| Bar fills (accent, orange, grey for a disabled card) against the bar track | Graphic | 3 |
| Chip card edge, secondary button edge and focus outline against page and panel | Control edge | 3 |

One pair is already known to fail by calculation from the colour values: the unselected chip card's edge uses the faint line colour (about 1.4 to 1). Lightening that colour would also change every panel, so instead the card edge uses the existing muted grey (well above 3 to 1); the line colour stays for decorative panel edges and bar tracks, which carry no meaning because every value is written. This change is listed in the code summary.

The Final screen is still the unit 1 shell. The bar, target, focus and colour rules apply to it now; unit 6 checks its own content against the same list.

The polite announcement of each scan that unit 4 added is kept, as you chose then, although the checklist did not ask for it.

## Workflow: One Round on a Phone

1. Pick shows the job card and three compact chip cards; you scroll if needed; Deploy stays at the bottom.
2. You tap a card, then Deploy.
3. Battle shows one column; Scan stays under your thumb at the bottom. Turning the phone changes only the layout.
4. Result shows one column; Next round stays at the bottom.

## Errors and Edge Cases

| Condition | What happens |
|---|---|
| Very short window (sideways phone, about 360 tall) | The bar is one row where it fits (hint and reason beside the button); content scrolls behind it and focus is scrolled clear |
| 200% zoom on a laptop | The one-column layout; the bar wraps if needed |
| Phone turned mid-battle | Layout changes; nothing resets |
| Fonts fail | The browser's own fonts; layout unchanged |

## Tests and Checks for This Unit (test-after)

- The recorded command stays green with all existing tests.
- The existing text searches keep holding for `ui.js` (text only, no style attributes, no network or storage).
- By hand, by you, since I cannot open a browser: both phone orientations, keyboard-only play, 200% zoom, a greyscale look, target sizes, the contrast measurements [Q3], and the latest two major versions of Chrome and Safari on a laptop and an iPhone (AC7.1.4). The code summary will list these as not verified until you do them.

## Assumptions & Open Questions

- Contrast is measured by hand [Q3]. The ratios can also be worked out from the colour values as a guide, but that is not the recorded measurement, so AC7.2.3 is not verified until you measure.
- No automatic accessibility scan is run, because the project has no install step; the checklist's test plan item for it is replaced by the hand checks.
- No reduced-motion setting and no further screen-reader work, as chosen earlier.
- The bar on wide screens follows the mockups [Q1]; the design system mapping's narrower rule is superseded.
