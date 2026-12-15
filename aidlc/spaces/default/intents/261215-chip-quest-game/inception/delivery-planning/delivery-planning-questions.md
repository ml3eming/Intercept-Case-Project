# Delivery Planning: Questions

This stage decides the order the seven units are built in. In the next phase each build pass over a piece of the work, ending in something that runs, is called a **Bolt**. The units fix what must come before what (`unit-of-work-dependency.md`); they do not fix the order, so the order is yours to choose. Already settled and not asked again: the first Bolt is the thin end-to-end slice (the "walking skeleton": six screens joined to a minimal rules engine, proven by playing one round to the result), each unit is merged to `main` and goes live when you approve it, and one person builds with the AI doing the work.

## Q1. [Order] After the thin slice, which order should the rest follow?

The rules unit (U2) must come second. After it, three units are free to go in more than one order: the balance simulation (U3, which also proposes the tier bands), the real screens (U4), and the phone and accessibility pass (U5). The end-of-game unit (U6) needs U3 and U4, and shipping (U7) comes last.

- A. Risk-first: U1, U2, U3, U4, U6, U5, U7. The balance check and tier bands come before the screens are drawn, so a number that does not work is found while it is cheap to change. The phone and accessibility pass comes after every screen exists, so it covers the Final screen too
- B. Value-first: U1, U2, U4, U5, U3, U6, U7. A playable, good-looking game on a phone comes sooner, but a balance problem found later could mean redoing screens that were built around the first numbers
- C. Not yet defined
- X. Other (please specify)

[Answer]: B. Value-first: U1, U2, U4, U5, U3, U6, U7. A playable, good-looking game on a phone comes sooner, but a balance problem found later could mean redoing screens that were built around the first numbers

## Q2. [Method] How should the order be justified?

- A. A plain written argument (risk first, with the thin slice first), because there are only seven units and one builder
- B. A scored ranking (value, urgency and risk against size, "WSJF"), with weights you set
- C. Not yet defined
- X. Other (please specify)

[Answer]: A. A plain written argument (risk first, with the thin slice first), because there are only seven units and one builder (the "risk first" wording is settled in Q7: the argument is value-first)

## Q3. [Size] How big should one Bolt be?

- A. One unit per Bolt, so seven Bolts, each ending with passing tests, a short summary and your approval, as your practices say
- B. Bundle the small units into fewer, larger Bolts (for example the phone pass with the end-of-game screen)
- C. Not yet defined
- X. Other (please specify)

[Answer]: A. One unit per Bolt, so seven Bolts, each ending with passing tests, a short summary and your approval, as your practices say

## Q4. [Pace] Can more than one Bolt be built at the same time?

- A. No, one after another: one person approves each before the next starts, and the shared files (`data.js`, `ui.js`, `style.css`) are then never edited by two Bolts at once
- B. Yes, where the units do not depend on each other (for example U3 beside U4)
- C. Not yet defined
- X. Other (please specify)

[Answer]: A. No, one after another: one person approves each before the next starts, and the shared files (`data.js`, `ui.js`, `style.css`) are then never edited by two Bolts at once

## Q5. [Outside needs] Which things outside the build could hold it up?

These are the ones found so far: your decisions (tier names, tier band approval, the hint and round 3 wording), a real phone and a real laptop for testing, three people for the playtest, Google Fonts and GitHub Pages being available, and Ben Chan's deadline time (still not recorded).

- A. These are the outside dependencies; plan for each to be ready before the Bolt that needs it
- B. There are others to add (say which)
- C. Not yet defined
- X. Other (please specify)

[Answer]: A. These are the outside dependencies; plan for each to be ready before the Bolt that needs it

## Q6. [Worry] What worries you most about this build, so it is tackled early?

- A. The schedule: the deadline is today and nothing can be cut
- B. The balance: the numbers might not make the right chip win each job
- C. The phone layout and accessibility
- D. The playtest: players might not learn the lesson
- X. Other (please specify)

[Answer]: A. The schedule: the deadline is today and nothing can be cut

## Q7. [Follow-up] Your Q1 answer is value-first, but the written argument in Q2 was worded as "risk first". Which argument should the plan give?

- A. A value-first argument: a playable, phone-ready game comes soonest, which suits a deadline of today; the risk that the later balance check (U3) forces changes to the screens is written down as accepted, and U3 runs before the end-of-game screen (U6) that needs its tier bands
- B. Switch the order to risk-first (U1, U2, U3, U4, U6, U5, U7) so it matches the written argument
- C. Not yet defined
- X. Other (please specify)

[Answer]: A. A value-first argument: a playable, phone-ready game comes soonest, which suits a deadline of today; the risk that the later balance check (U3) forces changes to the screens is written down as accepted, and U3 runs before the end-of-game screen (U6) that needs its tier bands

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
