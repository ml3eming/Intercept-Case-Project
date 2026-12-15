# Unit-to-Story Map: Chip Quest

Which unit builds each of the 19 user stories. It is built from `stories.md`, `unit-of-work.md` (this folder), the requirements (`requirements.md`), the component catalogue and decisions (`components.md`, `decisions.md`), the mockups (`mockups.md`) and the interaction spec (`interaction-spec.md`). A unit is named on a row only when it builds part of that story. Where a story needs rules in one unit and a screen in another, both are named and the first is the main one.

## Story Map

| Story | Units | Directories | Reached through |
|---|---|---|---|
| US1.1 | U1 | u1-thin-slice | - |
| US2.1 | U1 | u1-thin-slice | - |
| US3.1 | U4 | u4-screen-content | - |
| US3.2 | U4 | u4-screen-content | - |
| US3.3 | U2; U4 | u2-rules-engine; u4-screen-content | - |
| US4.1 | U2; U4 | u2-rules-engine; u4-screen-content | - |
| US4.2 | U4 | u4-screen-content | - |
| US4.3 | U2; U4 | u2-rules-engine; u4-screen-content | - |
| US4.4 | U4 | u4-screen-content | - |
| US5.1 | U4 | u4-screen-content | - |
| US5.2 | U2; U4 | u2-rules-engine; u4-screen-content | - |
| US6.1 | U6; U2; U3 | u6-end-of-game; u2-rules-engine; u3-balance-simulation | - |
| US6.2 | U6; U2 | u6-end-of-game; u2-rules-engine | - |
| US6.3 | U6; U1 | u6-end-of-game; u1-thin-slice | - |
| US6.4 | U6; U2 | u6-end-of-game; u2-rules-engine | - |
| US7.1 | U5 | u5-responsive-accessibility | - |
| US7.2 | U5 | u5-responsive-accessibility | - |
| US7.3 | U1; U7 | u1-thin-slice; u7-ship | - |
| US7.4 | U7 | u7-ship | existing: the live game link, which the playtesters play |

Column "Reached through" is only needed for a story whose units are all library, spec or packaging; "-" means a ui unit builds the screen or control.

## What Each Unit Builds Within a Story

| Story | Unit and part |
|---|---|
| US1.1 | U1: the Title screen and the page. The size and load-time check is repeated in U7 |
| US2.1 | U1: the How-to-play screen with Skip |
| US3.1 | U4: the job card on the Pick screen, with values from the data file (U1) |
| US3.2 | U4: the three chip cards and stat bars |
| US3.3 | U2: the budget gate rule. U4: greyed chips with the reason in words, and the Deploy button states |
| US4.1 | U2: scan order and the ignore-after-end rule. U4: the Scan button and what each scan shows |
| US4.2 | U4: catch progress, who acts first, hearts, battery, log and points panel |
| US4.3 | U2: the win and lose checks. U4: the reasons shown on the Battle and Result screens |
| US4.4 | U4: Space to scan only on the Battle screen, and keyboard play from Title to end (with U5 checking it) |
| US5.1 | U4: the Result screen and the comparison, with written text |
| US5.2 | U2: scoring. U4: the round score shown on the Result screen |
| US6.1 | U6: the Final screen. U2: the tier choice rule. U3: the proposed tier bands |
| US6.2 | U6: the Share control and its fallback. U2: the share text rule |
| US6.3 | U6: the Halden card. U1: the small footer shown from the start |
| US6.4 | U6: the Play again control on the Final screen. U2: the reset of the whole run |
| US7.1 | U5: one column below about 700 pixels wide or under about 500 pixels tall, and the layout change when a phone is turned |
| US7.2 | U5: real buttons, focus, targets, contrast, never colour alone, flashing limit |
| US7.3 | U1: no forms or storage, the tracking stub and the "illustrative" notes on its screens. U7: the network check and the check on the final game |
| US7.4 | U7: the timed playtests with and without the How-to-play screen |

Cross-cutting rows (more than one unit): US3.3, US4.1, US4.3, US5.2, US6.1, US6.2, US6.3, US6.4 and US7.3. The "illustrative" note and the Halden footer appear on screens built across U1, U4 and U6, so each unit adds them to the screens it builds.

## Screens, Controls and Commands

Every screen, control and piece shown in the mockups belongs to a unit that says it builds it:

| Item | Unit |
|---|---|
| Title screen, Play, "No sign-up. Nothing saved." | U1 |
| How-to-play screen, Start round 1, Skip | U1 |
| Pick screen, job card, chip cards, stat bars, over-budget state, Deploy | U4 |
| Battle screen, Scan, hearts, battery, catch progress, log, points panel | U4 |
| Result screen, comparison, hint line, Next round, See your result | U4 |
| Final screen, tier badge and bar, round list, "leaned toward" line | U6 |
| Share score and its fallback, Play again | U6 |
| Halden card, See chips | U6 |
| Halden footer and "illustrative" note | U1 (screens it builds), U4, U6 |
| Phone layouts and fixed bottom bar | U5 |
| Tracking stub (console only) | U1 |

Shell versions of the Pick, Battle, Result and Final screens are in U1 so the six moves can be played; their real content is in the units above.

## Implementation Order Within Each Unit

- **U1:** data file, then page and style basics, then the screen-move rule, then the six screens, then play one round through.
- **U2:** scan resolution, then the budget gate, then scoring, then tier choice, then hint, leaned-toward line and share text, then the run reset, with each piece's tests written straight after it.
- **U3:** the seeded generator and runs, then the win-rate table and target check, then the strategies and score spread, then the band proposal.
- **U4:** Pick screen, then Battle screen, then Result screen.
- **U5:** the one-column layout, then the fixed bar and compact bars, then the accessibility checklist.
- **U6:** the Final screen and tier display, then the share control, then the Halden card.
- **U7:** documents, then the checks on real devices, then the playtest, then publish and send the link.

## Requirements Not Written as Stories

These come from `requirements.md` and have no story. Each belongs to a unit:

| Requirement | Unit |
|---|---|
| FR1.2 (all tunable numbers in `data.js`) | U1, with later units adding to it |
| FR4.8 (random roll passed in), NFR8 (pure rules, 80% coverage) | U2 |
| FR20 (balance simulation) | U3 |
| FR21 (live link from GitHub Pages) | U1 (first live), U7 (final check) |
| FR22, FR23 (documents, link sent), NFR9 (reskinning notes) | U7 |
| NFR12 (plain stack) | All units |

## Coverage Verification

- All 19 stories (US1.1 to US7.4) have a row and at least one unit.
- Every unit has at least one row: U1 (US1.1, US2.1, US6.3, US7.3), U2 (US3.3, US4.1, US4.3, US5.2, US6.1, US6.2, US6.4), U3 (US6.1), U4 (US3.1 to US5.2), U5 (US7.1, US7.2), U6 (US6.1 to US6.4), U7 (US7.3, US7.4).
- No story is left with no unit, and no unit's finished work gets a new story.

## Assumptions & Open Questions

- US6.1 names U3 because the tier bands come from the simulation; if the bands are approved another way, U3 would drop off that row.
- US7.4 is built by U7 as a playtest, not as code, so its "Reached through" is the live game link.
- The Domain Design review noted that nothing owns the page-level requirements in `index.html` and `style.css` (FR17, FR18, NFR3, NFR4, NFR6). U1 owns the first version of them, U5 the accessibility and phone work, and U7 the final checks.
