# Bolt Plan: Chip Quest

The order the game is built in. A **Bolt** is one build pass over a piece of the work, ending in something that runs, with a clear "done" test and a prediction of what it will teach us. Here each Bolt builds exactly one unit of work, because you chose one unit per Bolt [Q3] and one after another [Q4] (`delivery-planning-questions.md`). A **walking skeleton** is the first thin slice that runs from one end of the game to the other, built before any real feature; Bolt 1 is the walking skeleton.

The plan is built from the requirements (`requirements.md`), the stories (`stories.md`), the mockups (`mockups.md`), the component catalogue (`components.md`), the units and their dependencies (`unit-of-work.md`, `unit-of-work-dependency.md`, `unit-of-work-story-map.md`), the contracts (`contract-summary.md`) and the team practices (`team-practices.md`). Every number is illustrative.

## Sequence

| Bolt | Unit | Directory | Order reason in one line |
|---|---|---|---|
| B1 | U1 | u1-thin-slice | The thin slice that proves the pieces connect (walking skeleton) |
| B2 | U2 | u2-rules-engine | Everything else needs the finished rules |
| B3 | U4 | u4-screen-content | The real Pick, Battle and Result screens: the first playable game |
| B4 | U5 | u5-responsive-accessibility | Makes what exists work on a phone and for every player |
| B5 | U3 | u3-balance-simulation | Checks the numbers and proposes the tier bands |
| B6 | U6 | u6-end-of-game | Needs the tier bands from B5 |
| B7 | U7 | u7-ship | Documents, real-device checks, playtest, publish, send the link |

The order is value-first [Q1, Q7]: a playable game that works on a phone comes soonest. It is a valid order for the dependency map: every Bolt comes after every unit it depends on (checked in `risk-and-sequencing-rationale.md`). Each Bolt ends with passing tests, a short summary and your approval, is merged to `main`, and goes live; after each publish the live link is played once (team practices, Deployment).

## B1: Thin slice (U1, walking skeleton)

- **Included unit.** U1, u1-thin-slice.
- **Walking skeleton.** Yes. It proves the page files, the data file, a minimal rules file and the six screens work together, and that the same rules file can be used by the page and by Node.
- **Prerequisites.** None. U1 depends on no other unit, so it is the first in the dependency map as well as in this plan.
- **Definition of Done.** The six screens exist and move only as the six allowed moves permit; Title and How-to-play are finished (including Skip); the data file holds the three chips, three jobs and settings; the minimal rules play one round; the "illustrative" note and Halden footer are on the screens; the tracking stub writes only to the console; tests for the minimal rules pass; the page is merged to `main` and the live link plays.
- **Confidence hypothesis.** Plain files with no build step load in both the browser and Node, and a round can be played from Title to Result.
- **Expected demo.** Open the page, press Play, press Skip, pick a chip, press Deploy, press Scan until the round ends, and reach the Result screen. The other screens appear as plain shells.
- **Real project check.** The verification command (below) passes, plus the browser play-through above done by you.

## B2: Rules (U2)

- **Included unit.** U2, u2-rules-engine. **Prerequisites:** B1.
- **Definition of Done.** All the rules in `contract-summary.md` (C1 to C4) are built: scan order and win-first, the budget gate, scoring, the tier choice, the hint, leaned-toward and share-text choosing, the run reset and ignoring scans after the end; the data check exists; tests cover turn order, win and lose checks, scoring and the budget gate with a seeded random function; line coverage of `game.js` is at least 80%.
- **Confidence hypothesis.** The rules give the scores in the requirements exactly (850, 600 and 25,500 in the three examples) and the same seed always gives the same round.
- **Expected demo.** The test run and its coverage figure; the same Bolt-1 page now plays on the finished rules.

## B3: Real screens (U4)

- **Included unit.** U4, u4-screen-content. **Prerequisites:** B1, B2.
- **Definition of Done.** The Pick, Battle and Result screens are built as in `mockups.md` and `interaction-spec.md`: job card, chip cards with bars, over-budget chips with words, Deploy states, the battle display with the laptop log and points panel, Space to scan on the Battle screen only, the Result comparison with its written version and the hint line; keyboard focus lands where the spec lists.
- **Confidence hypothesis.** A player can tell what each job needs and why they won or lost without reading the rules.
- **Expected demo.** Play three rounds on a laptop. The Final screen is still a shell.

## B4: Phone and accessibility (U5)

- **Included unit.** U5, u5-responsive-accessibility. **Prerequisites:** B3.
- **Definition of Done.** One column below about 700 pixels wide or under about 500 pixels tall, compact stat bars, the fixed bottom button, the battle kept when a phone is turned, and every item in `accessibility-checklist.md` passing on the screens that exist (Title to Result); contrast measured.
- **Confidence hypothesis.** The game is playable on a phone in both orientations and by keyboard alone.
- **Expected demo.** Play rounds on a real phone, held upright and sideways, and by keyboard on a laptop.
- **Known gap.** The Final screen does not exist yet. B6 carries its own phone and accessibility check, and B7 repeats the real-device check on all six screens.

## B5: Balance simulation (U3)

- **Included unit.** U3, u3-balance-simulation. **Prerequisites:** B2.
- **Definition of Done.** At least 10,000 runs per chip per round through the real rules with a seeded generator; the win-rate table checked against the targets; the score spread for the four strategies; the table saved for `docs/balance.md`; tier bands proposed for your approval; any proposed number change listed and not applied; the hint figures in B3 checked against the table.
- **Confidence hypothesis.** The right chip wins each job at the target rates, and the tier bands separate a good fit from a bad one.
- **Expected demo.** The printed table and the proposed bands, which you approve or change.
- **Accepted risk.** If a target fails and a number must change, screens built in B3 and B4 may need adjusting (see the rationale).

## B6: End of the game (U6)

- **Included unit.** U6, u6-end-of-game. **Prerequisites:** B3 and B5 (it also builds on B4's layout).
- **Definition of Done.** The Final screen with tier badge and bar, round list that adds up, leaned-toward line, Share score with its copied and text-box states, Play again, and the Halden card; the approved tier names and bands are in the data file; the Final screen passes its own phone and accessibility checks (layout, focus, contrast, targets).
- **Confidence hypothesis.** A finished run reads as a result worth sharing and the lesson is restated at the end.
- **Expected demo.** Play three rounds to the Final screen on a laptop and a phone, press Share score and paste it.

## B7: Ship (U7)

- **Included unit.** U7, u7-ship. **Prerequisites:** B4 and B6.
- **Definition of Done.** `README.md`, `DECISIONS.md`, `docs/balance.md` and `docs/playtests.md` written; the real-device checks on a phone and a laptop in Chrome and Safari for all six screens; the file-size, load-time and network checks; the three-person playtest with and without the How-to-play screen; the live link played once; the link sent to Ben Chan before the deadline.
- **Confidence hypothesis.** At least 2 of 3 playtesters state the lesson in their own words and each finishes in 3 to 6 minutes.
- **Expected demo.** The live link, and the link sent.

## Construction Settings

- **Order of work.** Unit by unit: each unit's design stages and its build run one after another, then its checkpoint, before the next unit starts (the recorded setting, `unit-major`, run `serial`).
- **First unit.** The engine builds first the unit with no dependency, which is U1, the thin slice. This agrees with B1.
- **Order of the others.** The dependency map allows several orders. The order above is the one you chose; the dependency map's list of units is arranged to match it, so the build follows it.

## Assumptions & Open Questions

- Each Bolt's size is "one unit"; the sizes in `unit-of-work.md` are rough guesses, and the deadline of today with no recorded clock time stays the main risk.
- The CI Pipeline stage is still in this workflow's plan while your practices say there is no CI. That conflict is left for that stage to settle with you.
- The verification command is proposed at the end of this stage and needs your approval.
