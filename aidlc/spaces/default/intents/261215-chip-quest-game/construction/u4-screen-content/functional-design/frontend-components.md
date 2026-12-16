# Frontend Components: u4-screen-content

The pieces of the screen layer (`ui.js`) that the real Pick, Battle and Result screens use, how they fit together and what they hold. It is built from the functional spec in this folder (`functional-spec.md`), the unit definition (`unit-of-work.md`), the story map (`unit-of-work-story-map.md`), the stories (`stories.md`), the requirements (`requirements.md`), the component catalogue (`components.md`), the contracts (`contract-summary.md`), the mockups (`mockups.md`), the interaction spec (`interaction-spec.md`) and your answers in `functional-design-questions.md` ([Q1] to [Q4]). Unit 1's `frontend-components.md` describes the App, Button, Footer, Failure message and Tracking stub, which this unit keeps as they are. Every number is illustrative.

The screen layer draws from small shared pieces and keeps the one live Run; it never decides a rule (ADR-001, ADR-005 in `decisions.md`). This unit has no performance-requirements document of its own; its only timing values are the 0.3-second feedback and 1-second pause in the interaction spec.

## Hierarchy

```mermaid
graph TD
  App["App: the one live Run (unit 1)"] --> Pick["Pick screen"]
  App --> Battle["Battle screen"]
  App --> Result["Result screen"]
  Pick --> JobCard["Job card"]
  Pick --> ChipCard["Chip card x 3"]
  Pick --> Deploy["Deploy button"]
  ChipCard --> StatBar["Stat bar x 4"]
  Battle --> Catch["Catch progress"]
  Battle --> First["Who acts first line"]
  Battle --> Hearts["Hearts meter"]
  Battle --> Battery["Battery bar"]
  Battle --> Log["Log (laptop only)"]
  Battle --> Points["Points panel (laptop only)"]
  Battle --> Scan["Scan button"]
  Result --> Compare["Result comparison"]
  Result --> Hint["Hint line"]
  Result --> Next["Next round or See your result button"]
  Compare --> StatBar
```

<!-- Text fallback: the App draws the Pick, Battle and Result screens. Pick draws the Job card, three Chip cards (each with four Stat bars) and the Deploy button. Battle draws Catch progress, the Who acts first line, the Hearts meter, the Battery bar, the Log and Points panel (laptop only) and the Scan button. Result draws the Result comparison (which reuses the Stat bar), the Hint line and the Next round or See your result button. -->

## Components

### Job card

| Field | Value |
|---|---|
| Used on | Pick |
| Props | `job` (object from the data file), `devices` shown with a total when more than one |
| Shows | Battery, budget per device, devices (with the total, for example "$2,000 for 500 devices"), threat name and speed, catches to win, and "50 points per $1 saved in total, only if you win" |
| Source | Every value from the data file for the current round; the bonus wording uses the data file's points-per-dollar number |

### Chip card

| Prop | Type | Required | Notes |
|---|---|---|---|
| `chip` | object from the data file | yes | Name, colour and the four stats |
| `budget` | whole number | yes | The job's budget per device |
| `gate` | object from the rules (`ok`, `reason`) | yes | The rules' own budget answer |
| `selected` | true or false | no | Default false |

- Draws the colour block (decoration), the name, four Stat bars and a native radio input with its label. Arrow keys move between the three cards, Space selects, Tab leaves the group.
- States: default; hover (border in the chip's colour); focus (3-pixel outline in the text colour, 2-pixel gap); selected (border in the chip's colour, a tick mark and the word "Selected"); over budget (greyed, not selectable, with the reason in words from `gate`).
- After a choice, focus stays on the card. Selecting enables Deploy and clears "Pick a chip first".

### Stat bar

| Prop | Type | Required | Notes |
|---|---|---|---|
| `label` | text | yes | "Speed", "Accuracy", "Uses" or "Costs" |
| `value` | number | yes | The stat |
| `max` | number | yes | The scale: 10, 100, 10, 10 |
| `kind` | text | yes | "good" (accent colour) or "keep low" (warning orange) |
| `text` | text | yes | The value as written, for example "60%" or "$3" |

A decorative bar plus the written label and number; a screen reader reads "Speed 5", not the bar. A longer bar always means more. The same piece draws the Result comparison rows.

### Deploy button

The unit 1 Button, with `reason` "Pick a chip first" shown as text beside it while nothing is chosen. Pressing it hands the chosen chip to the rules. **The chosen chip is held by the screen only [Q1]** and cleared whenever the screen leaves Pick.

### Catch progress

A bar plus the words "Caught: N of T". Updated only from the result of the last scan; fills in under 0.3 seconds.

### Hearts meter

Three heart symbols plus the words "Hearts: N of 3". Lost hearts are drawn as empty outlines, so the count never depends on colour. A drop takes under 0.3 seconds.

### Battery bar

A bar plus the words "Battery: N of M". At or below the cost of `lowBatteryScans` scans (from the data file) for the chosen chip, the bar turns warning orange, flashes at most 3 times a second, and the words "Battery low" appear beside it.

### Who acts first line

One line from the chip's speed and the threat's speed: "You act first: speed 5 vs 4" or "The threat acts first: speed 3 vs 4" followed by "(a heart is lost each scan)". Speeds are never equal (data check).

### Log (laptop only)

The last five scan lines, newest first, each exactly the line the rules returned for that scan, so the log and the catch count cannot disagree. Hidden on narrow screens [Q2].

### Points panel (laptop only)

"If you win this round": 500, then dollars saved in total times 50, then the total, each exactly as the new read-only `previewScore` function in the rules returns it (numbers and their comma-written text). Set when the Battle screen opens; it does not change during the fight. Hidden under 700 pixels wide or under 500 pixels tall [Q2].

### Scan button

The Button with the label "Scan (uses N battery)" using the chip's own power number. Space on this screen also scans (see Interaction Flows). When the round ends it is marked `aria-disabled` (not removed and not really disabled) so it keeps keyboard focus; the 1-second pause is a timer held by the App and cleared when the screen changes.

### Result comparison

Three rows (battery, speed, budget): what the job needed on the left, what the player brought on the right, each as a Stat bar with its number. The same three comparisons are written as one sentence underneath. In round 3 one extra line gives the totals for all devices [Q3]: display arithmetic only (budget and chip cost times devices, from the data file; "saved" from the rules), written with a fixed comma rule in the page, never the browser's language setting. The bars never carry the meaning alone.

### Hint line

Shows the one line the rules return for the pair (an entry in `data.hints` with key "job number, dash, chip id", else the `hint-fallback` text). The screen makes no hint choice of its own. By your choice there is no separate lucky-win line: after a rare Pebble B1 win in round 3 the ordinary line shows.

## State

| State | Where | Notes |
|---|---|---|
| The Run | App, one copy | Replaced on every successful call; reset by Play again |
| The chosen chip | App, Pick only | Cleared when the screen leaves Pick; the rules hear of it on Deploy [Q1] |
| The points panel's numbers | Battle only | Set when the screen opens; read-only afterwards |
| The scan pause | App, a 1-second timer | Disables Scan; cleared when the screen changes |
| Nothing else | - | Nothing is saved in the browser |

## Interaction Flows

1. **Pick.** Arrow keys move between chips; Space selects an affordable one; Tab reaches Deploy. An over-budget card stays disabled with its reason.
2. **Battle.** A press of Scan, or of Space on this screen only, makes exactly one scan. A press aimed at a button is left to that button (one press, one scan). A held key counts once. After the round ends, further presses do nothing.
3. **Result.** Focus lands on the next button. Enter or Space activates it.
4. **Next.** Next round shows the next Pick; after round 3, See your result shows the Final screen.

## Validation

- There are no text inputs. A chip can be chosen only when the rules' budget answer allows it, and Deploy needs a chosen chip.
- Every move between screens is checked by the rules; the screens offer no control for a move that is not one of the four used here.

## Integration Points

| Point | What the screens do | Failure behaviour |
|---|---|---|
| `ChipQuest.data` | Read at start; handed to every rules call; supplies the job values, the chip values, settings, hints and fixed sentences | Missing: the Failure message |
| `ChipQuest.rules` | Called for every action; the returned state replaces the live Run; supplies the budget answer, each scan's result, the round result and the hint | `ok: false`: the reason is shown beside the control and the state is unchanged; a throw: the Failure message |
| Browser random function | Passed to each scan | Not applicable |
| Browser console | The tracking stub writes to it | Ignored if it fails |
| Google Fonts | Linked from the page | Fonts fail: the browser's own fonts, same layout |

## Assumptions & Open Questions

- **Where the points panel's numbers come from.** Decided with you: a new read-only `previewScore` function in the rules, which uses the same scoring sum as the real round result. The screen holds no copy of the scoring rule. No existing rule changes.
- **Hints.** No lucky-win line, by your choice; the screen shows exactly what the rules return.
- The simple narrow-screen stack here (under 700 pixels wide or under 500 tall) is provisional until unit 5 builds the real phone layout.
- Exact sizes, spacing and colours come from `design-system-mapping.md` when the style file is written.
