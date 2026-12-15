# Scope Document: Chip Quest

Built from the approved intent statement (`ideation/intent-capture/intent-statement.md`), the feasibility assessment (`ideation/feasibility/feasibility-assessment.md`) and the constraint register (`ideation/feasibility/constraint-register.md`), plus your answers in `scope-definition-questions.md`.

## Scope Boundary

### In scope for this first version

The full set described in the brief (Q1):

- Three jobs to choose chips for (a doorbell camera, a warehouse robot and shelf sensors), with three chips to pick from.
- A battle for each job, a result after each round, and a final summary with a tier.
- A title screen, a How-to-play screen skippable in one click (Q6), a pick screen, a battle screen, a result screen and a final screen.
- A cost bonus based on total dollars saved, at 50 points per $1 (Q5, Q9).
- Tiers that carry names, which you will choose later (Q7). The tier bands are reset to match the larger scores (Q9).
- Every number labelled as illustrative, and no personal information collected (constraint register, CON-11 and CON-12).
- A live link to the game.

### Out of scope for this first version

- Everything on the exclusion list already confirmed in the intent statement: real leaderboards or percentiles from other players' data; accounts, email capture and lead forms; sound, complex animation and a level editor; the "big model" toggle and the retry-for-half-points idea.
- Saving a best score in the browser (Q8). Nothing is saved.

## Priorities (MoSCoW)

The split you accepted (Q2):

| Priority | Capabilities |
|---|---|
| Must have | The battle rules with three chips and three rounds; the pick, battle, result and final screens plus the title screen; scoring and tiers; the "illustrative" labels; no personal data collected; a live link |
| Should have | The balance simulation and its saved results; the phone layout; accessibility basics (real buttons, visible focus, readable contrast); the share text; the Halden "See chips" card on the final screen; the decision log; the README; the How-to-play screen |
| Could have | The playtest log |
| Won't have this time | A saved best score (Q8) |

Two things to note about this table:

- The How-to-play screen is in scope (Q6), but the split you accepted did not name it, so it is placed under Should have here. This is carried as an open point below.
- A saved best score was a Could have in the proposed split, but your later answer (Q8) leaves it out, so Q8 wins.

## Sequencing

Value first (Q3): get a playable game on screen from start to finish as early as possible, publish the link, then add the simulation and the polish. This fits the feasibility finding that the schedule is the main risk (RISK-01 in the RAID log): a playable link exists early, even if later work runs short.

## Timeline

- One deadline: the link to Ben Chan, due today (Q4; constraint register, CON-01).
- No capability has a separate date of its own (Q4).

## Scope Against Timeline

You said nothing can be cut (feasibility Q7), yet the deadline is today and time is limited (feasibility Q1 and Q2). The scope above is the full brief. The priorities table gives a clear order to work in, but it does not remove the schedule risk. The `mvp` workflow also adds further approval stops after this one. This stays an open risk (RISK-01).

## Consequence of the Bonus Decision

With a total-dollars bonus at 50 points per $1 (Q5, Q9), the best choices score about 350 for the doorbell round, 100 for the robot round and 25,000 for the shelf sensors round (500 devices with $1 saved on each). The sensors round would decide almost every final score, and the original band of 2,000 points for the top tier no longer fits. The tier bands must be reset, and the simulation should confirm that the reset bands still separate strong and weak runs. You were told this when you chose it.

## Value Stream

```
+-------------+   +--------------+   +----------------+   +-------------+   +-----------------+
| Open link   |-->| Pick a chip  |-->| Watch the      |-->| See result  |-->| Final tier and  |
| (no sign-up)|   | for each job |   | consequences   |   | and what    |   | Halden card     |
+-------------+   +--------------+   +----------------+   | the job     |   +-----------------+
                                                           | needed      |
                                                           +-------------+
```

<!-- Text fallback: the player opens the link without signing up, picks a chip for each job, watches the consequences in a battle, sees a result that shows what the job needed against what they brought, and ends on a final tier with the Halden card. The outcome is that they remember the lesson that the right chip fits the job. -->

## Assumptions & Open Questions

- The tier names and the new tier bands have not been chosen yet.
- The priority of the How-to-play screen was not named in the accepted split and is placed under Should have.
- Whether the simulation targets in the brief still hold under the changed bonus has not been checked.
- The exact clock time of today's deadline is still not recorded.
