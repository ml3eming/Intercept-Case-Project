# Wireframes: Chip Quest

Low-fidelity wireframes for the six screens, drawn from the written descriptions in your brief because no reference mockups exist (Q1). They follow the approved intent statement (`ideation/intent-capture/intent-statement.md`), the scope document (`ideation/scope-definition/scope-document.md`) and the intent backlog (`ideation/scope-definition/intent-backlog.md`).

## Design Decisions Carried Into These Wireframes

- Laptop first, with a one-column layout on phones in both portrait and landscape (Q3).
- Chips are plain coloured blocks for now; the characters come later (Q4). Chip colours: Pebble purple, Halden teal, Blazer orange-red, as in the brief.
- Accessibility follows the brief's rules only (Q2): real buttons, visible focus, touch targets of at least 44 pixels, text contrast of at least 4.5 to 1, and never colour alone.
- Every number shown is marked "illustrative" (constraint register, CON-12). The mark appears once per screen as a small line, not beside every number.
- Halden appears only as a small "Presented by" footer, as the H2 chip, and on the final screen.
- The tier names are not chosen yet, so the wireframes show `[Tier name]` (scope document, open points). The bonus uses total dollars saved at 50 points per $1 (scope document).
- No pop-ups and no sales copy during play.

Key for the sketches: `[ Button ]` is a button, `[###---]` is a bar, `( )` is a label, and `{ }` marks something shown only on a laptop.

## Screen 1: Title

```
+--------------------------------------------------------------+
|  CHIP QUEST                                                  |
|                                                              |
|  Your doorbell camera runs on one small battery...           |
|  Which chip would you trust with it?                         |
|                                                              |
|              [   Play   ]                                    |
|                                                              |
|  No sign-up. Nothing saved.                                  |
|                                                              |
|  Chips and numbers in this game are illustrative.            |
|  Presented by Halden Microsystems                            |
+--------------------------------------------------------------+
```

Accessibility: one `h1` (the game name); landmarks are `main` and `footer`; the keyboard starts on the Play button.

## Screen 2: How to Play

```
+--------------------------------------------------------------+
|  HOW TO PLAY                                      [ Skip >> ]|
|                                                              |
|  1. Pick a chip for the job. Over budget? It is greyed out.  |
|  2. Press Scan until you catch the threat.                   |
|  3. See what the job needed, then take the next job.         |
|                                                              |
|  Four things to watch (one line each):                       |
|  Speed ....... who acts first                                |
|  Accuracy .... how often a scan catches the threat           |
|  Power ....... battery used by every scan                    |
|  Cost ........ what it costs per device                      |
|                                                              |
|  Score: win a round, then earn a bonus for money left over.  |
|                                                              |
|              [ Start round 1 ]                               |
|  All numbers are illustrative.                               |
+--------------------------------------------------------------+
```

Accessibility: `h1` "How to play" with an ordered list for the three steps; landmark `main`; the keyboard starts on Skip, and Start round 1 is the next stop. Skip and Start round 1 both go to the pick screen, so the screen can be passed in one click.

## Screen 3: Pick a Chip

Laptop layout:

```
+--------------------------------------------------------------------+
|  ROUND 1 OF 3: DOORBELL CAMERA                                     |
|  +---------------------------------------------------------------+ |
|  | THE JOB                                                       | |
|  | Battery: 30     Budget: $10 per device     Devices: 1         | |
|  | Threat: package thief (speed 4)    Catch 5 to win             | |
|  | Bonus: 50 points per $1 saved in total, only if you win       | |
|  +---------------------------------------------------------------+ |
|                                                                    |
|  +---------------+  +---------------+  +---------------+           |
|  | [block] PEBBLE|  | [block] H2    |  | [block] BLAZER|           |
|  | Speed [##----]|  | Speed [###---]|  | Speed [#####-]|           |
|  | Accur [###---]|  | Accur [####--]|  | Accur [#####-]|           |
|  | Power [#-----]|  | Power [##----]|  | Power [####--]|           |
|  | Cost  $1      |  | Cost  $3      |  | Cost  $8      |           |
|  | [ Select ]    |  | [ Select ]    |  | [ Select ]    |           |
|  +---------------+  +---------------+  +---------------+           |
|                                                                    |
|                         [ Deploy ]                                 |
|  Illustrative numbers.            Presented by Halden Microsystems |
+--------------------------------------------------------------------+
```

Over-budget chip (shown on any chip that costs more than the job's budget; in round 3 this is Blazer):

```
+---------------+
| [grey] BLAZER |
| Cost  $8      |
| Over budget:  |
| $4 allowed    |
| [ Select ] off|
+---------------+
```

The wording "Over budget: $4 allowed" is text, so the state never relies on colour alone.

Phone layout (one column, chips stacked, Deploy fixed at the bottom):

```
+----------------------+
| ROUND 1 OF 3         |
| THE JOB (short form) |
| [ Pebble ]  $1       |
| [ H2 ]      $3       |
| [ Blazer ]  $8       |
| [   Deploy   ]       |
+----------------------+
```

Accessibility: `h1` is the round and job; `h2` for the job card and each chip; landmark `main`; the keyboard starts on the first chip. Chips act as a radio group, Deploy stays disabled until a chip is selected, and an over-budget chip is disabled with its reason as text.

## Screen 4: Battle

Laptop layout:

```
+--------------------------------------------------------------------+
|  ROUND 1 OF 3: DOORBELL CAMERA                                     |
|                                                                    |
|  THREAT: package thief                                             |
|  Caught: 2 of 5   [####------]                                     |
|  You act first: speed 5 vs 4                                       |
|                                                                    |
|  YOUR CHIP: Halden H2                                              |
|  Hearts: 3 of 3                                                    |
|  Battery: 26 of 30  [########--]                                   |
|                                                                    |
|  { LOG                          { IF YOU WIN THIS ROUND            |
|    Scan 2: caught!                Win: 500 points                  |
|    Scan 1: missed                 Bonus: shown as dollars saved }  |
|  }                                                                 |
|                                                                    |
|            [  SCAN  (uses 2 battery)  ]    Space also scans        |
|  Illustrative numbers.                                             |
+--------------------------------------------------------------------+
```

The log and the "If you win this round" panel are laptop only. Phone layout hides both and keeps threat, chip, battery and the Scan button in one column.

Low battery state (adds text, not just colour):

```
|  Battery: 5 of 30  [#---------]   BATTERY LOW                      |
```

When the chip is slower than the threat, the "You act first" line reads "The threat acts first: speed 3 vs 4", and each scan costs a heart.

Accessibility: `h1` is the job; `h2` for the threat and your chip; landmark `main`; the keyboard starts on Scan. Space triggers Scan only while this screen is active. Hearts, catches and battery are also written as text so no information depends on a bar or a colour. The battery bar flashes only when low, no more than three times a second.

## Screen 5: Round Result

```
+--------------------------------------------------------------------+
|  ROUND 1: YOU WON  (or: ROUND 1: YOU LOST)                         |
|  Scans: 6    Catches: 5    Battery used: 12                        |
|                                                                    |
|  WHAT THE JOB NEEDED          WHAT YOU BROUGHT                     |
|  Battery  30 [##########]      12 used  [####------]               |
|  Speed     4 [####------]       5       [#####-----]               |
|  Budget  $10 [##########]      $3       [###-------]               |
|                                                                    |
|  Round score: 500 + 350 bonus = 850 points   (loss: 0 points)      |
|  Hint: (one line, for example "Blazer would have run out of        |
|         battery after 4 scans.")                                   |
|                                                                    |
|                      [ Next round ]                                |
|  Illustrative numbers.                                             |
+--------------------------------------------------------------------+
```

On a loss the headline gives the reason in words ("Too many threats got through" or "Battery died") and the round score is 0. After round 3 the button reads "See your result".

Accessibility: `h1` is the result headline; `h2` for the comparison; landmark `main`; the keyboard starts on Next round. The bar comparison is repeated as text, so it works without seeing the bars.

## Screen 6: Final Summary

```
+--------------------------------------------------------------------+
|  2 OF 3 JOBS DONE                                                  |
|  Score: 1,150 points          [Tier name]  (tier badge)            |
|  [Rest ---- Tier 3 ---- Tier 2 ---- Top tier]  you are here: ^     |
|                                                                    |
|  ROUND BY ROUND                                                    |
|  Doorbell   Halden H2   needed: low power    saved $7   850 pts    |
|  Robot      Blazer X    needed: speed        saved $2   600 pts    |
|  Sensors    Pebble B1   needed: low cost     --         0 pts      |
|                                                                    |
|  Your picks leaned toward: (one stat, for example "low power")     |
|                                                                    |
|  [ Share score ]   [ Play again ]                                  |
|                                                                    |
|  +--------------------------------------------------+              |
|  | Halden H2 is one of the H-Series chips.          |              |
|  | [ See chips ]                                    |              |
|  +--------------------------------------------------+              |
|  All chips and numbers are illustrative.                           |
+--------------------------------------------------------------------+
```

The tier bar shows four bands. The band limits and the tier names are not chosen yet, and the bonus change means the old 2,000-point top band no longer fits (scope document), so the bar carries no numbers in these wireframes.

Share confirmation: after Share score, the button text changes to "Copied" for a moment. If the browser refuses to copy, a short text box with the share text appears so it can be copied by hand.

Accessibility: `h1` is "X of 3 jobs done"; `h2` for the round list and the Halden card; landmarks `main` and `footer`; the keyboard starts on Share score. The tier badge carries its name in text.

## Screen States Not Shown Above

| Screen | State | What the player sees |
|---|---|---|
| Any screen | Fonts did not load | The game uses the browser's own fonts and still works |
| Pick | Nothing selected | Deploy is disabled, with text "Pick a chip first" |
| Pick | Only one chip is affordable | That chip is the only one that can be selected; the others show why they are off |
| Battle | Hearts at 1 | Hearts line reads "Hearts: 1 of 3" |
| Battle | Scan missed | Log line "missed", the scan still costs battery |
| Result | Loss by hearts | Headline "Too many threats got through" |
| Result | Loss by battery | Headline "Battery died" |
| Final | Zero wins | "0 of 3 jobs done", score 0, lowest tier, and Play again is the main button |
| Final | Three wins | "3 of 3 jobs done" |

## Assumptions & Open Questions

- The tier names and the tier band limits are not chosen, so the final screen shows placeholders.
- The size of the bonus line on the pick screen and the points panel on the battle screen depends on the new total-dollars rule, whose wording is not yet written.
- The hint line on the result screen is shown as an example only; its wording is for a later stage.
- No reference mockups exist (Q1), so the layouts are my reading of the brief.
