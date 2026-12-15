# Mockups: Chip Quest

Mid-fidelity layouts for the six screens, refined from the rough wireframes (`ideation/rough-mockups/wireframes.md`) and the user flow (`ideation/rough-mockups/user-flow.md`), and checked against the stories (`inception/user-stories/stories.md`), the requirements (`inception/requirements-analysis/requirements.md`) and the approved practices (`inception/practices-discovery/team-practices.md`). Your answers are in `refined-mockups-questions.md` (cited as [Q1] to [Q4]). Every number is illustrative.

Key for the sketches: `[ Label ]` is a button, `[####----]` is a bar (filled, empty), `( )` is a label, `*` marks an item shown only on a laptop. Colours are named in `design-system-mapping.md`.

## Layout Rules for All Screens

| Condition | Layout |
|---|---|
| Screen 1024 pixels wide or more | Multi-column, content centred, widest block 1100 pixels |
| 700 to 1023 pixels wide and 500 pixels tall or more | The same multi-column layout with narrower gaps |
| Under 700 pixels wide, or under 500 pixels tall at any width | One column; the log and the points panel are hidden [Q1; FR5; NFR5] |
| Every screen | The main action button sits in a bar fixed to the bottom of the screen, so it is never pushed off screen on a short phone [Q1] |
| Every screen | A small footer line says the numbers are illustrative, and (on the Title and Final screens) "Presented by Halden Microsystems" |

A phone turned sideways is about 800 to 930 pixels wide and 360 to 430 tall, so the "under 500 tall" rule gives it the same one-column layout as an upright phone [Q1; AC7.1.1, AC7.1.3].

## Screen 1: Title

Stories: US1.1. Requirements: FR9, FR15, FR16, NFR3.

```
+--------------------------------------------------------------+
|  CHIP QUEST                                      (h1, large) |
|                                                              |
|  Your doorbell camera runs on one small battery...           |
|  Which chip would you trust with it?                         |
|                                                              |
|  [ block ][ block ][ block ]   (the three chips, plain)      |
|                                                              |
|              [   Play   ]                                    |
|                                                              |
|  No sign-up. Nothing saved.                                  |
|  Numbers and chips are illustrative.                         |
|  Presented by Halden Microsystems                            |
+--------------------------------------------------------------+
```

- The three plain blocks are decoration with an empty alt text; they carry no information.
- Play is the only button. Pressing it opens How to play.
- States: loaded (above); fonts not loaded (browser fonts, same layout).

## Screen 2: How to Play

Stories: US2.1. Requirements: FR10, NFR2.

```
+--------------------------------------------------------------+
|  HOW TO PLAY                                   [ Skip >> ]   |
|                                                              |
|  1. Pick a chip for the job. Over budget? It is greyed out.  |
|  2. Press Scan until you catch the threat.                   |
|  3. See what the job needed, then take the next job.         |
|                                                              |
|  Four things to watch:                                       |
|  Speed ....... who acts first                                |
|  Accuracy .... how often a scan catches the threat           |
|  Power ....... battery every scan uses                       |
|  Cost ........ what it costs per device                     |
|                                                              |
|  Score: win a round = 500 points, plus 50 points for every   |
|  $1 you save in total. Lose a round = 0.                     |
|                                                              |
|  ------------------------------------------------------------|
|  [ Start round 1 ]                                           |
|  Numbers are illustrative.                                   |
+--------------------------------------------------------------+
```

- Skip and Start round 1 both open the Pick screen for round 1 [AC2.1.2, AC2.1.3].
- On a phone the four things collapse to a single list and the fixed bar holds Start round 1.

## Screen 3: Pick a Chip

Stories: US3.1, US3.2, US3.3. Requirements: FR1.1, FR2, FR3, FR11, FR17, FR18.

Laptop, round 1:

```
+--------------------------------------------------------------------+
|  ROUND 1 OF 3: DOORBELL CAMERA                         (h1)        |
|  +---------------------------------------------------------------+ |
|  | THE JOB                                                       | |
|  | Battery 30 | Budget $10 per device | 1 device                 | |
|  | Threat: package thief, speed 4 | Catch 5 to win               | |
|  | Bonus: 50 points per $1 saved in total, only if you win       | |
|  +---------------------------------------------------------------+ |
|                                                                    |
|  +---------------+  +---------------+  +---------------+           |
|  | [purple block]|  | [teal block]  |  | [orange block]|           |
|  | PEBBLE B1     |  | HALDEN H2     |  | BLAZER X      |           |
|  | Speed    3    |  | Speed    5    |  | Speed    9    |           |
|  |  [###-------] |  |  [#####-----] |  |  [#########-] |           |
|  | Accuracy 60%  |  | Accuracy 80%  |  | Accuracy 90%  |           |
|  |  [######----] |  |  [########--] |  |  [#########-] |           |
|  | Uses     3    |  | Uses     2    |  | Uses     7    |           |
|  |  [###-------] |  |  [##--------] |  |  [#######---] |           |
|  | Costs   $1    |  | Costs   $3    |  | Costs   $8    |           |
|  |  [#---------] |  |  [###-------] |  |  [########--] |           |
|  | ( ) Select    |  | ( ) Select    |  | ( ) Select    |           |
|  +---------------+  +---------------+  +---------------+           |
|                                                                    |
|  [ Deploy ]  (disabled until a chip is selected: "Pick a chip first")|
|  Numbers and chips are illustrative.   Presented by Halden         |
+--------------------------------------------------------------------+
```

Bars show the amount, so a longer bar means more [Q2]. Speed and accuracy bars are in the accent colour; the "Uses" and "Costs" bars are in warning orange and labelled with those words, so they read as things to keep low and never rely on colour alone. Bar scales: speed out of 10, accuracy out of 100%, uses out of 10, cost out of $10.

Round 3 job card (500 devices):

```
|  | Battery 40 | Budget $4 per device ($2,000 for 500 devices)   | |
|  | Threat: empty shelf, speed 2 | Catch 10 to win                | |
|  | Bonus: 50 points per $1 saved in total, only if you win       | |
```

Round 3 Blazer X (over budget):

```
|  +---------------+
|  | [grey block]  |
|  | BLAZER X      |
|  | Costs   $8    |
|  | OVER BUDGET   |
|  | $4 allowed    |
|  | Select: off   |
|  +---------------+
```

Phone and short screens (one column; all three chips shown with compact bars so they can be compared without selecting each one; fixed bar holds Deploy):

```
+--------------------------+
| ROUND 1 OF 3             |
| THE JOB (short form)     |
| Battery 30  $10/device   |
| Thief, speed 4, catch 5  |
| (  ) PEBBLE B1           |
|  Spd [##]   Acc [###]    |
|  Use [##]   Cost [#]     |
| (  ) HALDEN H2           |
|  Spd [###]  Acc [####]   |
|  Use [#]    Cost [##]    |
| (  ) BLAZER X            |
|  Spd [#####] Acc [#####] |
|  Use [####] Cost [####]  |
+--------------------------+
| [        Deploy        ] |
+--------------------------+
```

The compact form puts each chip's four bars in two lines of two, each with its short label and number written beside it (for example "Spd 3", "Acc 60%", "Use 3", "Cost $1"). The page scrolls between the job card and the fixed Deploy bar, so a short screen still shows every chip [Q1; R-02 of this stage's review; AC3.2.1].

- The chips are a radio group: one choice at a time. Selecting a chip does not move the screen.
- Deploy opens the Battle screen with the selected chip.
- States: nothing selected (Deploy disabled), chip selected, over-budget chip (disabled with reason in words), round 1 and 2 (all three affordable), round 3 (two affordable).

## Screen 4: Battle

Stories: US4.1 to US4.4. Requirements: FR4, FR5, FR14, NFR6.

Laptop:

```
+--------------------------------------------------------------------+
|  ROUND 1 OF 3: DOORBELL CAMERA                         (h1)        |
|                                                                    |
|  THREAT: package thief                         (h2)                |
|  Caught: 2 of 5   [####------]                                     |
|  You act first: speed 5 vs 4                                       |
|                                                                    |
|  YOUR CHIP: Halden H2 [teal block]            (h2)                 |
|  Hearts: 3 of 3   (heart)(heart)(heart)                            |
|  Battery: 26 of 30  [########--]                                   |
|                                                                    |
|  *LOG                              *IF YOU WIN THIS ROUND          |
|  *Scan 2: caught                   *Win: 500 points                |
|  *Scan 1: caught                   *Bonus: $7 saved x 50 = 350     |
|                                    *Total: 850 points              |
|                                                                    |
|  [  SCAN  (uses 2 battery)  ]    Press Space to scan               |
|  Numbers are illustrative.                                         |
+--------------------------------------------------------------------+
```

Other states, shown as the lines that change:

```
Threat acts first:   The threat acts first: speed 3 vs 4   (a heart is lost each scan)
Low battery:         (Halden H2, uses 2 a scan) Battery: 4 of 30  [#---------]   BATTERY LOW
                     (low means 4 or less for Halden H2, 6 or less for Pebble B1, 14 or less for Blazer X)
One heart left:      Hearts: 1 of 3   (heart)(empty)(empty)
Round over:          [ SCAN ] is disabled and the screen moves to the result after 1 second
```

- "Battery low" appears when the battery is at or below the cost of 2 scans for the chosen chip, in words as well as the orange bar [AC4.2.2].
- The points panel shows the real total from the rules: base 500, then dollars saved in total times 50. In round 3 with Halden H2 it reads "$500 saved x 50 = 25,000, total 25,500", which is the moment the player sees cost count [FR6.2].
- On a phone the log and points panel are hidden, and Scan sits in the fixed bottom bar.
- Space triggers Scan only on this screen [FR14].
- Feedback after a scan lasts under 0.3 seconds: the catch bar fills, a heart drops, the battery bar shrinks. Nothing else moves [Q3].

## Screen 5: Round Result

Stories: US5.1, US5.2. Requirements: FR6, FR12.

```
+--------------------------------------------------------------------+
|  ROUND 1: YOU WON                                      (h1)        |
|  Scans 6  |  Catches 5  |  Battery used 12                         |
|                                                                    |
|  WHAT THE JOB NEEDED          WHAT YOU BROUGHT        (h2)         |
|  Battery  30 [##########]      12 used  [####------]               |
|  Speed     4 [####------]       5       [#####-----]               |
|  Budget  $10 [##########]      $3       [###-------]               |
|  (text version) Needed battery 30, you used 12. Needed speed       |
|  above 4, you had 5. Budget $10, you spent $3.                     |
|                                                                    |
|  Round score: 500 + 350 = 850 points                               |
|  Hint: Halden H2 acts first and uses only 2 battery a scan.        |
|                                                                    |
|                      [ Next round ]                                |
|  Numbers are illustrative.                                         |
+--------------------------------------------------------------------+
```

- Loss variants: headline "ROUND 1: YOU LOST", a reason line ("Too many threats got through" or "Battery died"), and "Round score: 0 points".
- After round 3 the button reads "See your result".
- The text version under the bars repeats the comparison, so it works without seeing the bars [AC5.1.3].

### The Hints

One hand-written line for each job and chip pair [Q4]. There are eight playable pairs, not nine, because Blazer X cannot be picked in round 3 (over budget), so its ninth hint is never shown. The numbers below are worked from the chip and job data and must be checked against the simulation before they are fixed.

| Round | Chip | Hint line |
|---|---|---|
| 1 Doorbell | Pebble B1 | Pebble was slower than the threat (3 against 4), so it lost a heart on every scan and ran out of hearts after 3 scans. |
| 1 Doorbell | Halden H2 | Halden H2 acts first and uses only 2 battery a scan, enough for about 15 scans. |
| 1 Doorbell | Blazer X | Blazer is fast, but it uses 7 battery a scan, so a battery of 30 runs out after 4 scans. |
| 2 Robot | Pebble B1 | The falling boxes are faster than Pebble (8 against 3), so it lost a heart on every scan. |
| 2 Robot | Halden H2 | The falling boxes are faster than Halden H2 (8 against 5), so it lost a heart on every scan. |
| 2 Robot | Blazer X | Here speed was the need: Blazer acts first (9 against 8) and its battery of 80 lasts about 11 scans. |
| 3 Sensors | Pebble B1 | Pebble is cheap but misses 4 in 10 scans, so 10 catches need about 17 scans and its battery lasts 13. |
| 3 Sensors | Halden H2 | Halden H2 catches 8 in 10 scans and its battery lasts 20 scans, with $500 saved across 500 devices. |
| 3 Sensors | Blazer X | Not shown: Blazer is over budget in this round. |

Your answer asked for nine hints [Q4]. Eight are written because the ninth pair, Blazer X in round 3, can never be played: the budget gate stops it (FR3). This is a deliberate change from nine to eight, not an omission.

Fallback lines for results no hint covers:

- Pebble B1 winning round 3 by luck: "A lucky win: Pebble B1 usually misses too often for this job."
- Any other result not covered above (for example Halden H2 running out of battery in round 1, which is very unlikely): "Not what the numbers usually give: compare what the job needed with what this chip uses."

## Screen 6: Final Summary

Stories: US6.1 to US6.4. Requirements: FR7, FR13, FR16.

```
+--------------------------------------------------------------------+
|  2 OF 3 JOBS DONE                                      (h1)        |
|  Score: 1,450 points      [Tier name: PLACEHOLDER]  (tier badge)   |
|  [ Rest ---- Tier 3 ---- Tier 2 ---- Top ]   you are here: ^       |
|                                                                    |
|  ROUND BY ROUND                                        (h2)        |
|  Doorbell   Halden H2   needed: low power   saved $7   850 pts     |
|  Robot      Blazer X    needed: speed       saved $2   600 pts     |
|  Sensors    Pebble B1   needed: low cost    --           0 pts     |
|                                                                    |
|  Your picks leaned toward: low power                               |
|                                                                    |
|  [ Share score ]   [ Play again ]                                  |
|                                                                    |
|  +--------------------------------------------------+              |
|  | Halden H2 is one of the H-Series chips.          | (h2)         |
|  | [ See chips ]                                    |              |
|  +--------------------------------------------------+              |
|  Numbers and chips are illustrative.  Presented by Halden          |
+--------------------------------------------------------------------+
```

- The sample figures add up: 850 + 600 + 0 = 1,450 [AC6.1.2].
- Tier names and band limits are not chosen yet; the bar carries no numbers until the simulation proposes bands for your approval [Q1 of requirements; FR7].
- After Share score the button reads "Copied" for a moment. If the browser refuses, a text box with the share text appears [AC6.2.3].
- On a phone the fixed bar holds Play again, and Share score sits above the round list.

## Screen Flow Check

| From | To | Control |
|---|---|---|
| Title | How to play | Play |
| How to play | Pick (round 1) | Start round 1 or Skip |
| Pick | Battle | Deploy |
| Battle | Result | Round ends (win or loss) |
| Result | Pick (next round) | Next round (rounds 1 and 2) |
| Result | Final | See your result (round 3) |
| Final | Title | Play again |

No other move is offered or allowed [FR8]. The wireframes' note that Title could go straight to Pick is dropped: the Skip button on How to play already gives the one-click way past the instructions [AC2.1.2].

## Changes From the Rough Wireframes

- Added the fixed bottom action bar and the "under 500 tall" rule for sideways phones [Q1].
- Bars now all show amounts, with power and cost labelled and coloured as things to keep low [Q2].
- The battle points panel shows dollars saved times 50 and the total, so the cost bonus is visible during play.
- Sample figures corrected: the final screen now adds up (1,450). The battle sample's log now shows two catches, matching "Caught: 2 of 5" (an earlier version of this document claimed this was fixed while the log still showed one miss; the reviewer caught it, and it is fixed now).
- On phones and short screens all three chips show compact stat bars, so chips can be compared before choosing; the earlier selected-chip-only layout was dropped.
- The result hints are fixed for each pair [Q4].

## Assumptions & Open Questions

- Tier names and band limits are open until the simulation proposes bands. Screen 6 cannot be finished until the person approves the bands; its tier badge, tier bar and share text are placeholders until then.
- Hint lines contain figures worked out by hand; the simulation must confirm them.
- The "needed" comparison on the result screen uses three rows (battery, speed, budget); the brief gives no accuracy row, so none is shown.
- The label "Presented by Halden Microsystems" appears on the Title and Final screens and as a small footer elsewhere, as the brief allows.
- Review finding R-01 from Requirements Analysis (a lucky Pebble B1 win scores 75,500) is still open and is decided when the tier bands are proposed.
