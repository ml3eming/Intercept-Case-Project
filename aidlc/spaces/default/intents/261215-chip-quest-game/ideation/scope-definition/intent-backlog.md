# Intent Backlog: Chip Quest

The prioritized list of pieces of work (proto-Units) that later stages turn into requirements, stories and Units of work. Priorities follow the split in `scope-document.md`; the order follows your value-first choice (Q3). Constraints come from `ideation/feasibility/constraint-register.md`, and the goals come from the approved intent statement (`ideation/intent-capture/intent-statement.md`). Risks refer to `ideation/feasibility/raid-log.md`, and the assessment is in `ideation/feasibility/feasibility-assessment.md`.

## Backlog

| Order | ID | Item | Priority | Depends on | Maps to the brief's units |
|---|---|---|---|---|---|
| 1 | BL-01 | The rules and chip data: three chips, three rounds, the battle order, win and lose checks | Must | None | 1 Rules engine |
| 2 | BL-02 | A playable game from start to finish: title, pick, battle, result and final screens, laptop layout | Must | BL-01 | 3 Screens |
| 3 | BL-03 | Scoring with the total-dollars bonus, and tiers with reset bands and names | Must | BL-01 | 5 End-of-game |
| 4 | BL-04 | "Illustrative" labels on every number, and no personal data collected | Must | BL-02 | 3 Screens, 6 Ship |
| 5 | BL-05 | Publish the live link and send it to Ben Chan | Must | BL-02, BL-03, BL-04 | 6 Ship |
| 6 | BL-06 | The balance simulation and its saved results, including a check of the reset tier bands | Should | BL-01, BL-03 | 2 Simulation |
| 7 | BL-07 | The How-to-play screen, skippable in one click | Should | BL-02 | 3 Screens |
| 8 | BL-08 | Phone layout and accessibility basics | Should | BL-02 | 4 Responsive and accessibility |
| 9 | BL-09 | The share text and the Halden "See chips" card | Should | BL-03 | 5 End-of-game |
| 10 | BL-10 | The decision log and the README | Should | None | 6 Ship |
| 11 | BL-11 | The playtest log, from 2 to 3 playtesters | Could | BL-02 | 6 Ship |

Left out: saving a best score in the browser (Q8).

## Why This Order

- BL-01 to BL-05 form the smallest game you can send: it plays through, scores, is labelled and is online. Publishing it at order 5 means a working link exists even if later items run short.
- The simulation moves after the playable game (BL-06), because you chose value first (Q3). The cost is that a balance problem may show up later. The feasibility check suggests the targets are reachable, but it is still a hypothesis.
- BL-06 also has to check the reset tier bands, because the bonus change moves the scores a long way.

## Dependencies

- BL-02 to BL-05 all depend on BL-01 directly or through BL-02.
- BL-05 needs BL-02, BL-03 and BL-04 to be done first.
- BL-10 depends on nothing and can happen at any time.

## Assumptions & Open Questions

- The tier names and new tier bands are not chosen (needed for BL-03).
- The How-to-play screen is placed as Should have (BL-07) although the accepted split did not name it.
- BL-05 is both the delivery and the first publish; whether a later, polished publish is also needed is not decided.
