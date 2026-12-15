# Interaction Specification: Chip Quest

How each part of the game behaves. It builds on the mockups (`mockups.md` in this folder), the rough wireframes (`ideation/rough-mockups/wireframes.md`), the user flow (`ideation/rough-mockups/user-flow.md`), the stories (`inception/user-stories/stories.md`), the requirements (`inception/requirements-analysis/requirements.md`) and the approved practices (`inception/practices-discovery/team-practices.md`). Component sections follow the component specification template. Every number is illustrative.

## Screen Behaviour

| Screen | Focus on arrival | Heading | Main action | Keys |
|---|---|---|---|---|
| Title | The Play button | h1 "Chip Quest" | Play | Enter or Space on the focused button |
| How to play | The Skip button | h1 "How to play" | Start round 1 | Tab order: Skip, Start round 1 |
| Pick | The first chip | h1 "Round N of 3: job name" | Deploy | Arrow keys move between chips; Enter or Space selects; Tab reaches Deploy |
| Battle | The Scan button | h1 job name | Scan | Space scans (only on this screen); Enter on the button also scans |
| Result | Next round (or See your result) | h1 result headline | Next round | Enter or Space |
| Final | Share score | h1 "X of 3 jobs done" | Share score, Play again | Tab order: Share score, Play again, See chips |

- When the screen changes, focus is placed as listed and the h1 is the first thing read, so a keyboard or screen reader player is never left on a button that no longer exists.
- Only the moves in the screen flow table in `mockups.md` are possible; nothing else is offered as a control [FR8].
- Space has its normal meaning everywhere except the Battle screen [FR14; AC4.4.2].
- One key press gives exactly one scan. The screen-wide Space handler ignores a press whose target is the Scan button itself, so Space on the focused button is handled once, by the button. A held key does not repeat the scan: only the first press counts until the key is released. A test checks both cases.
- During the 1-second pause after a round ends, Scan is disabled but keeps keyboard focus (it is marked disabled without being removed from the page), so focus is not lost; when the Result screen opens, focus moves to Next round as listed above.

## Timing and Feedback

- Every change on the Battle screen (catch bar, heart, battery bar) takes under 0.3 seconds and nothing flashes more than 3 times a second [Q3; NFR6]. There is no other animation.
- The game does not switch the movement off for people who ask their device for less motion, because the feedback is short and you chose the brief's rules only (rough mockups Q2, refined Q3). This is listed as a known limit.
- After the round ends, the Battle screen shows the final state for 1 second, then moves to Result. Scan is disabled during that second, so a double click or held Space does nothing [FR4.7; AC4.1.5].
- Share score shows "Copied" for 2 seconds, then returns to "Share score".

## Components

### Button

| Field | Value |
|---|---|
| Component | Button |
| Description | The single control for every action |
| Category | input |

| State | Description | Trigger |
|---|---|---|
| default | Accent fill, dark text | screen shown |
| hover | Slightly lighter fill | mouse over |
| focus | A 3-pixel outline in the text colour with a 2-pixel gap | keyboard focus |
| pressed | Slightly darker fill | press |
| disabled | Muted fill, muted text, reason written next to it | not allowed yet |

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| label | string | yes | none | Words on the button |
| onPress | function | yes | none | What happens when activated |
| disabled | boolean | no | false | Whether it can be used |
| reason | string | no | none | Why it is disabled, shown as text |

| Breakpoint | Behaviour |
|---|---|
| Under 700 wide or under 500 tall | Full width, 48 pixels tall, fixed to the bottom of the screen |
| 700 and wider | At least 44 pixels tall, natural width |

| Requirement | Implementation |
|---|---|
| Element | A real `<button>` |
| Keyboard | Enter or Space activates |
| Contrast | Dark text on the accent fill is above 4.5 to 1 (to be checked in Construction) |
| Screen reader | Reads its label and, when disabled, its reason |
| Focus | Never removed; a disabled button keeps its place in the page but is not focusable except where the reason must be read |

### Chip Card

| Field | Value |
|---|---|
| Component | Chip card |
| Description | One chip's name, block, four stat bars and a select control |
| Category | input |

| State | Description | Trigger |
|---|---|---|
| default | Panel colour, line border | screen shown |
| hover | Border in the chip's colour | mouse over |
| focus | The Button focus outline around the card | keyboard focus |
| selected | Border in the chip's colour, a tick mark, the words "Selected" | chosen |
| over-budget | Greyed, words "Over budget: $N allowed", not selectable | chip cost above budget |

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| chip | object | yes | none | Name, colour, speed, accuracy, power, cost from the data file |
| budget | number | yes | none | The job's budget per device |
| selected | boolean | no | false | Whether it is chosen |

| Breakpoint | Behaviour |
|---|---|
| 700 wide and 500 tall or more | Three cards in a row |
| Under 700 wide or under 500 tall | Cards stacked, each with its four stat bars in a compact form (two lines of two, each with a short label and the number written beside it), so every chip can be compared without selecting it first |

| Requirement | Implementation |
|---|---|
| Role | The three cards form a radio group (native radio inputs with labels) |
| Keyboard | Arrow keys move between cards; Space selects; Tab leaves the group |
| Screen reader | Reads the chip name, the four stats with their units, and whether it is over budget |
| Contrast | All text on the panel colour is above 4.5 to 1 |
| Focus | After selecting, focus stays on the card |

### Stat Bar

| Field | Value |
|---|---|
| Component | Stat bar |
| Description | A labelled bar for one stat with its number written beside it |
| Category | display |

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| label | string | yes | none | "Speed", "Accuracy", "Uses" or "Costs" |
| value | number | yes | none | The stat value |
| max | number | yes | none | The scale (10, 100, 10, 10) |
| kind | string | yes | none | "good" (accent colour) or "keep low" (warning orange) |
| text | string | yes | none | The value as written, for example "60%" or "$3" |

| Requirement | Implementation |
|---|---|
| Role | Decorative bar plus text; the text carries the meaning |
| Colour | Never the only signal: the label and number are always written |
| Screen reader | Reads "Speed 5" and similar, not the bar |

### Scan Button

| Field | Value |
|---|---|
| Component | Scan button |
| Description | The large Button on the Battle screen that shows its battery cost |
| Category | input |

States are the Button states, plus **round over** (disabled) and **cannot afford** (not shown: when the next scan cannot be afforded the round has already ended).

| Requirement | Implementation |
|---|---|
| Label | "Scan (uses N battery)" |
| Keyboard | Space or Enter; Space works only while this screen is active |
| Double input | Further presses after the round ends do nothing |
| Size | At least 48 pixels tall on a phone |

### Hearts Meter

Three heart symbols and the words "Hearts: N of 3". Lost hearts are drawn as empty outlines, so the count never depends on colour. A heart drop takes under 0.3 seconds.

### Battery Bar

A bar plus the words "Battery: N of M". At or below the cost of 2 scans for the chosen chip, the bar turns warning orange, flashes at most 3 times a second, and the words "Battery low" appear beside it. The "2 scans" threshold is a design choice made here to settle a gap the requirements review found in FR5; it is shown in the mockups and can be changed in the data file.

### Catch Progress

A bar plus the words "Caught: N of T". It fills in under 0.3 seconds on a catch.

### Job Card

Shows battery, budget per device, number of devices (and the total when there is more than one), threat name and speed, catches to win, and the bonus rule "50 points per $1 saved in total, only if you win". The values come from the data file for the current round [FR11; AC3.1.1 to AC3.1.4].

### Log (laptop only)

The last 5 scans, newest first, for example "Scan 2: caught". Each line comes from the same result that updates the catch bar, so the log and the count cannot disagree [AC4.2.3]. Hidden on small or short screens.

### Points Panel (laptop only)

"If you win this round": base 500, dollars saved in total times 50, and the total. Updates when the chip is chosen and stays fixed during the battle. Hidden on small or short screens [FR5].

### Result Comparison

Three rows (battery, speed, budget), each with what the job needed on the left and what the player brought on the right as a bar plus a number. Under the bars, the same comparison is written as one sentence [AC5.1.3]. The hint line follows the table in `mockups.md`.

### Tier Bar

Four bands in a row with the player's band marked "you are here" and the tier name written. Band limits come from the data file once approved.

### Share Control

| State | Description | Trigger |
|---|---|---|
| default | "Share score" | screen shown |
| copied | "Copied" for 2 seconds | copy succeeded |
| fallback | A text box holding the share text, selected, with the words "Copy this text" | copy refused |

The share text has the form `Chip Quest <battery emoji> <score> pts (<tier>)` followed by a line of one square per round (red for lost, green for won) and the round names [FR13.1].

## Error and Edge States

| Condition | What the player sees |
|---|---|
| Fonts fail | The browser's own fonts; layout unchanged [FR18] |
| Clipboard refused | The fallback text box above [FR13.2] |
| Phone turned mid-battle | The layout changes; hearts, battery and catches stay as they were [AC7.1.3] |
| Page reloaded | The Title screen; nothing is saved |
| Nothing selected on Pick | Deploy disabled with "Pick a chip first" |
| Only two chips affordable | The over-budget chip shows its reason |
| Rapid or held input on Scan | Each press is one scan; presses after the round ends are ignored |

## Assumptions & Open Questions

- The 1-second pause before the Result screen and the 2-second "Copied" message are working values, not in the brief.
- The "Battery low" threshold (2 scans) is a design choice made here.
- Screen reader announcements of battle changes are not included, because you chose the brief's accessibility rules only; text equivalents exist for every bar.
- The game does not honour a device's reduced-motion setting [Q3].
