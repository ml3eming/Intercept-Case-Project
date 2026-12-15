# Frontend Components: u1-thin-slice

The pieces of the screen layer (`ui.js`) that the thin slice builds, how they fit together and what they hold. It is built from the functional spec in this folder (`functional-spec.md`), the unit definition (`unit-of-work.md`), the story map (`unit-of-work-story-map.md`), the stories (`stories.md`), the requirements (`requirements.md`), the component catalogue (`components.md`), the contracts (`contract-summary.md`) and the interaction spec (`interaction-spec.md`), with your answers in `functional-design-questions.md` ([Q1] to [Q6]). Every number is illustrative.

The screen layer draws from small shared pieces and keeps the one live Run; it never decides a rule (ADR-001, ADR-005 in `decisions.md`).

## Hierarchy

```mermaid
graph TD
  App["App: the one live Run and the mount area"] --> Screen["Screen routine: one per screen"]
  App --> Footer["Footer: illustrative note and Halden line"]
  App --> Failure["Failure message"]
  Screen --> Heading["Heading (h1)"]
  Screen --> Button["Button"]
  Screen --> ChipChoice["Chip choice (Pick only)"]
  Screen --> StateText["State text lines (Battle and Result)"]
```

<!-- Text fallback: App holds the live Run and the mount area and draws a Screen routine (one per screen), the Footer and, when needed, the Failure message. Each Screen routine draws a Heading and Buttons; the Pick routine also draws Chip choices; the Battle and Result routines draw State text lines. -->

## Components

### App

| Field | Value |
|---|---|
| Holds | The one live Run, replaced by whatever the rules return (never edited in place) |
| Props | none (reads `ChipQuest.data` and `ChipQuest.rules` once at start) |
| Does | Draws the screen for `run.currentScreen`; passes each action to the rules; shows the new state; places focus; calls `track` |
| Refusals | When a call returns `ok: false`, the state is unchanged and the reason is shown next to the control, never as a pop-up |
| Start | `newRun(data)`; shows the Title screen. If the data or rules are missing, shows the Failure message |

### Screen routines (one per screen)

| Routine | Draws | Calls into the rules |
|---|---|---|
| Title | h1 "Chip Quest", the hook line, three plain chip blocks (empty alt text), Play, "No sign-up. Nothing saved." | `moveTo(run, 'howto')` |
| How to play | h1, three numbered steps, the four stat lines, the score rule, Skip, Start round 1 | `moveTo(run, 'pick')` |
| Pick (shell) | h1 "Round N of 3: job name", budget per device, `ChipChoice` x 3, Deploy | `canPick` for each chip; `startBattle` |
| Battle (shell) | h1 job name, chosen chip, three state lines, Scan | `scan`; then `moveTo(run, 'result')` after 1 second |
| Result (shell) | h1 headline, reason on a loss, scans, catches, battery used, next button | `roundResult`; `nextRound` |
| Final (shell) | h1 "X of 3 jobs done", Play again | `finalSummary`; `canMoveTo(run, 'title')` then `newRun(data)` |

Each routine clears the mount area, draws its parts, and places focus as `functional-spec.md` lists. The h1 is the first thing read on arrival.

### Button

The one control for every action, a real `<button>` (`interaction-spec.md`, Button).

| Prop | Type | Required | Notes |
|---|---|---|---|
| `label` | text | yes | The words on the button |
| `onPress` | function | yes | What happens when it is activated |
| `disabled` | true or false | no | Default false |
| `reason` | text | no | Shown as text beside a disabled button ("Pick a chip first") |

States are default, hover, focus (a 3-pixel outline in the text colour with a 2-pixel gap), pressed and disabled. On Scan during the 1-second pause after a round ends, the button is marked disabled but keeps keyboard focus, so focus is never lost. The named exception to "a disabled button is not focusable" (`interaction-spec.md`, open review note R-08) is written into U5's checklist work.

### Chip choice (Pick shell only)

| Prop | Type | Required | Notes |
|---|---|---|---|
| `chip` | object from the data file | yes | Name and cost are shown; colour is a small block |
| `budget` | whole number | yes | The job's budget per device |
| `selected` | true or false | no | Default false |

- The three choices form a native radio group with labels; arrow keys move between them and Space selects.
- Over-budget state: disabled, with the words "Over budget: $N allowed", from the same `canPick` answer the rules give. Colour is never the only signal.
- Selecting one enables Deploy and clears the "Pick a chip first" note. The real chip card with four stat bars is U4's work.

### State text lines (Battle and Result shells)

Plain text lines: "Caught: N of T", "Hearts: N of 3", "Battery: N of M" on the Battle screen, and "Scans N", "Catches N", "Battery used N" on the Result screen. Each is updated from the result of the last call, so the log and the counts cannot disagree. Bars, hearts symbols and the points panel are U4's work.

### Footer

On every screen: "Numbers and chips are illustrative." and "Presented by Halden Microsystems" in small, muted text with at least 4.5 to 1 contrast against the background (FR15, FR16; AC6.3.1, AC7.3.3). It has no link, no pop-up and no sales copy (AC6.3.3). The Halden H2 chip appears only as an ordinary chip choice.

### Failure message

A short plain message in the mount area ("Something went wrong. Reload the page.") shown when a script is missing, or when starting the game or handling an action throws; the error is also written to the console [Q6]. The page also holds a "This game needs JavaScript" note for browsers with scripts off.

### Tracking stub

`track(event, details)` writes one line to the console only and never throws (contract C5; AC7.3.4). It is called for `play`, `deploy`, `scan`, `round-end`, `next-round` and `play-again`. It makes no network call and stores nothing, as the project rules require.

## State

| State | Where | Notes |
|---|---|---|
| The Run | App, one copy | Replaced on every successful call; reset by Play again |
| The selected chip | App, for the Pick screen only | Cleared when the screen leaves Pick; not part of the rules' Run (the overlap with the Run's picks is open risk R-01 from Domain Design, kept for U4) |
| The scan pause | App, a 1-second timer | Disables Scan; cleared when the screen changes |
| Nothing else | - | Nothing is saved in the browser (NFR7; AC7.3.2) |

## Interaction Flows

1. **Open and start.** Page loads, Title shows with focus on Play. Play shows How to play with focus on Skip. Skip or Start round 1 shows Pick for round 1 (two presses from the Title to the first round; AC2.1.2, AC2.1.3).
2. **Pick.** Arrow keys move between chip choices; Space selects an affordable one; Deploy enables. An over-budget choice stays disabled with its reason.
3. **Battle.** Scan, or Space on this screen only, makes one scan. When the round ends, Scan is disabled for 1 second, then the Result screen shows with focus on the next button.
4. **Next.** Next round shows the next Pick screen; after round 3 the button reads "See your result" and shows the Final shell. Play again returns to a fresh Title.

## Validation

- There are no text inputs, so there is nothing to validate beyond the choice rules: a chip can be chosen only when `canPick` allows it, and Deploy needs a chosen chip.
- Every move between screens is checked by the rules (`canMoveTo`, `moveTo`, `startBattle`, `nextRound`); the screens offer no control for a move that is not one of the six.

## Integration Points

| Point | What the screens do | Failure behaviour |
|---|---|---|
| `ChipQuest.data` (data file) | Read once at start; handed to every rules call | Missing: the Failure message |
| `ChipQuest.rules` (rules file) | Called for every action; the returned state replaces the live Run | `ok: false`: the reason is shown beside the control and the state is unchanged. A throw (a programming mistake): the Failure message |
| Browser random function | Passed to `scan` | Not applicable |
| Browser console | The tracking stub writes to it | Ignored if it fails |
| Google Fonts | Linked from the page | Fonts fail: the browser's own fonts, same layout |

## Assumptions & Open Questions

- The selected chip is held by the screens and passed to `startBattle` on Deploy; whether the rules should also remember it is left to U4 (Domain Design risk R-01).
- Disabling Scan while keeping focus (R-08) is built here and recorded in U5's checklist work.
- Exact sizes, spacing and colours for these shells come from `design-system-mapping.md` when the CSS is written; only the basics are built now.
