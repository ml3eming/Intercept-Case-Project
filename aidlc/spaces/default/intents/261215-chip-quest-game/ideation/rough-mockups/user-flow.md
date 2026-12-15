# User Flow: Chip Quest

The path a player takes through the six screens in `wireframes.md`, based on the approved intent statement (`ideation/intent-capture/intent-statement.md`), the scope document (`ideation/scope-definition/scope-document.md`) and the intent backlog (`ideation/scope-definition/intent-backlog.md`). The goal is for a first-time player to start round 1 in under 30 seconds and finish in 3 to 6 minutes.

## Screen Map

```
+-------+     +-----------+     +------+     +--------+     +--------+
| Title |---->| How to    |---->| Pick |---->| Battle |---->| Result |
+-------+     | play      |     +------+     +--------+     +--------+
    |         +-----------+        ^                           |   |
    |               |              |                           |   |
    |               v              |      next round (1 or 2)  |   |
    +------------------------------+<--------------------------+   |
                                                                   | after round 3
                                                                   v
                                    +----------+            +---------+
                                    | Play     |<-----------| Final   |
                                    | again    |            | summary |
                                    +----------+            +---------+
                                         |
                                         v
                                      Title
```

<!-- Text fallback: Title leads to How to play, or straight to Pick. Pick leads to Battle, Battle to Result. After rounds 1 and 2 the Result screen goes back to Pick for the next round. After round 3 it goes to the Final summary. Play again on the Final summary returns to Title. -->

Only these moves are allowed: title to rules or pick, rules to pick, pick to battle, battle to result, result to pick or summary, summary to title.

## Flow 1: A Full Run (Happy Path)

**Persona:** an engineering or product leader at a device maker who is not shopping for chips.
**Trigger:** they open the link.

| Step | Screen | Player action | What happens |
|---|---|---|---|
| 1 | Title | Presses Play | Moves to How to play |
| 2 | How to play | Presses Start round 1, or Skip | Moves to Pick for round 1 |
| 3 | Pick | Selects a chip and presses Deploy | A chip over the job's budget cannot be selected; Deploy moves to Battle |
| 4 | Battle | Presses Scan (button, or Space) until the threat is caught | Each scan follows the brief's order: speed, accuracy, power, then the win and lose check |
| 5 | Result | Reads what the job needed against what they brought, then presses Next round | Moves to Pick for the next round |
| 6 | Repeat steps 3 to 5 | Rounds 2 and 3 | After round 3 the button reads "See your result" |
| 7 | Final summary | Reads the score and tier, then shares or plays again | Share copies plain text; Play again returns to Title |

**Success outcome:** the player can say the lesson in one sentence: the fastest chip is not the best chip, and the right chip fits the job.

## Flow 2: A Lost Round

| Step | Screen | Condition | What happens |
|---|---|---|---|
| 1 | Battle | Hearts reach 0 | Moves to Result with "Too many threats got through", score 0 |
| 2 | Battle | Battery is too low for the next scan | Moves to Result with "Battery died", score 0 |
| 3 | Result | Player reads the comparison and hint | The hint says what the job needed; Next round continues (no retry within a run) |

**Why this matters:** a lost round is where the lesson lands, because the "what the job needed against what you brought" comparison shows exactly why the chip did not fit.

## Flow 3: Skipping the Instructions

| Step | Screen | Player action | What happens |
|---|---|---|---|
| 1 | Title | Presses Play | Moves to How to play |
| 2 | How to play | Presses Skip | Moves to Pick for round 1 in one click |

## Flow 4: Playing Again

| Step | Screen | Player action | What happens |
|---|---|---|---|
| 1 | Final summary | Presses Play again | Everything resets, and the game returns to Title |

## Keyboard Behaviour

- Every screen can be used with the keyboard alone.
- Space triggers Scan only on the battle screen. On any other screen Space activates the focused button as normal.

## Error and Edge Paths

| Condition | What the player sees | Recovery |
|---|---|---|
| Share cannot copy to the clipboard | A text box with the share text appears | The player copies it by hand |
| Fonts fail to load | The game uses the browser's own fonts | None needed |
| Only one chip is affordable | The other chips are greyed out with their reason | The player selects the affordable chip |
| Player leaves mid-run | Nothing is saved (best score is not stored, Q8 of scope definition) | They start again from Title |
| Phone is rotated mid-battle | The layout reflows to the new orientation and the battle state is kept | None needed |

## Information Hierarchy by Screen

| Screen | Most important | Then | Last |
|---|---|---|---|
| Title | Play | The hook line | "No sign-up" and the illustrative note |
| How to play | Start round 1 | The three steps | The four-stat explainer |
| Pick | The three chips | The job card | Deploy |
| Battle | The Scan button | Catch progress and battery | The log and the points panel (laptop only) |
| Result | Win or loss and why | Needed against brought | Round score and the hint |
| Final | Score and tier | The round-by-round list | Share, Play again and the Halden card |

## Assumptions & Open Questions

- The How-to-play screen is kept (scope definition Q6), but the brief also asks for a test with and without it; that comparison happens in the playtests, not here.
- The exact wording of the hint on the result screen is not written yet.
- The clipboard text box fallback is my addition; the brief only says Share copies plain text.
