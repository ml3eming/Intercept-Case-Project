# Risk and Sequencing Rationale: Chip Quest

Why the Bolts are in this order (a Bolt is one build pass over a piece of the work, ending in something that runs). It is built from `bolt-plan.md`, the units and their dependencies (`unit-of-work.md`, `unit-of-work-dependency.md`, `unit-of-work-story-map.md`), the requirements (`requirements.md`), the stories (`stories.md`), the mockups (`mockups.md`), the component catalogue (`components.md`), the contracts (`contract-summary.md`), the team practices (`team-practices.md`) and your answers in `delivery-planning-questions.md` ([Q1] to [Q7]).

## Method

A plain written argument [Q2], not a scored ranking. There are seven units and one builder, so a scoring model would add effort without changing the answer. The argument combines two named ideas:

- **Walking skeleton first** (Cockburn): the first Bolt is the smallest thing that runs from one end to the other, so the pieces are shown to connect before real features go in. This is your practice (`team-practices.md`).
- **Value-first** (Cohn, user-story sequencing): after the skeleton, build in the order that gets a playable, good-looking game soonest [Q1, Q7]. A game that works on a phone is what you could show if time ran out today.

## The Order and Why

1. **B1 thin slice (U1).** First because nothing else can run without the page, the data file and a minimal rules file, and because it proves plain files work in both the browser and Node.
2. **B2 rules (U2).** Every later unit uses the finished rules, and the tests give early confidence that the scores in the requirements come out right.
3. **B3 real screens (U4).** The first moment there is something a player can actually play and judge. This is the highest value to show.
4. **B4 phone and accessibility (U5).** Makes what exists usable on a phone and by keyboard, which is a Should Have the person may show on a phone.
5. **B5 balance simulation (U3).** Placed after the screens by your choice. It must come before the end-of-game screen, because the tier bands that screen needs come from it.
6. **B6 end of the game (U6).** Built once the bands are approved.
7. **B7 ship (U7).** Documents, real-device checks, playtest, publish and send.

## Check Against the Dependency Map

The dependency map (`unit-of-work-dependency.md`) says U2 needs U1; U3 needs U2; U4 needs U1 and U2; U5 needs U4; U6 needs U3 and U4; U7 needs U5 and U6. The sequence U1, U2, U4, U5, U3, U6, U7 puts every unit after everything it depends on, so it is a valid order. It differs from the order the map's list would give by itself (which would place U3 before U4); that difference is the point of this plan, and the map's list has been arranged to match, so the build follows this order.

## Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| The deadline is today and nothing can be cut, so the schedule may not fit (feasibility; your biggest worry [Q6]) | High | Critical | Small Bolts with a live link after each, so something playable exists early; the order puts the playable game first; the deadline clock time still needs recording |
| The balance check (B5) shows a target fails and a number must change, forcing rework of screens built in B3 and B4 (accepted by choosing value-first [Q7]) | Medium | High | Run the simulation as soon as B2 is done as a quick private check if time allows; numbers live in one data file, so most changes touch no screen code; any change needs your approval |
| The hint wording in B3 gives figures that the simulation later disproves | Medium | Medium | B5's Definition of Done checks every hint figure against the table |
| The phone and accessibility pass (B4) comes before the Final screen exists, so the Final screen is not covered by it | High | Medium | B6 carries its own phone and accessibility check; B7 repeats the real-device check on all six screens |
| A lucky Pebble B1 win in the Sensors round scores 75,500, so the top tier is ill-defined (requirements, Open Questions) | Medium | Medium | Decide the top tier from B5's score spread before B6 |
| Several Bolts edit the same three files, so a later Bolt could break an earlier screen | Medium | Medium | One Bolt at a time [Q4]; each Bolt ends with passing tests and a play-through |
| Your decisions (wording, tier names, band approval) arrive late | Medium | Medium | Each is asked for only in the Bolt that needs it, and each has a fallback (see `external-dependency-map.md`) |
| The playtest finds players do not learn the lesson (NFR10) | Medium | High | It runs last by nature; the How-to-play screen is tested with and without; changes found are small wording and layout ones |
| Real-device testing needs a real phone and laptop in time | Low | Medium | Device emulation in B4 as a first check; the real check in B7 |

## Deviation From Topological Order

The plan follows a valid topological order (see the check above). It is not the order that finds the biggest unknown first; that would be risk-first (U1, U2, U3, U4, U6, U5, U7), which you considered and did not choose [Q1, Q7]. The cost of that choice is the second risk in the table.

## Assumptions & Open Questions

- The time each Bolt takes is not estimated in hours, because none was given; the deadline's clock time is also not recorded, so the plan cannot say whether it fits.
- The CI Pipeline stage appears later in this workflow although your practices say there is no CI; that stage must settle it with you.
