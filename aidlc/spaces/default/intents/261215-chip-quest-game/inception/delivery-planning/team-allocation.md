# Team Allocation: Chip Quest

Who builds each Bolt (a Bolt is one build pass over a piece of the work, ending in something that runs). It is built from the Bolt plan (`bolt-plan.md`), the units (`unit-of-work.md`, `unit-of-work-dependency.md`, `unit-of-work-story-map.md`), the requirements (`requirements.md`), the stories (`stories.md`), the mockups (`mockups.md`), the component catalogue (`components.md`), the contracts (`contract-summary.md`) and the team practices (`team-practices.md`).

No team-formation step was run in this plan (the scope skips it), so there is no mob. A **mob** is a small group of people and agents who build a piece of work together; here the plan has one person and one AI builder, so this is a one-builder plan and there is no program board to coordinate.

## Allocation

| Bolt | Unit | Builder | Approves | Your hands-on tasks in this Bolt |
|---|---|---|---|---|
| B1 | U1 | Developer agent (AI) | You | Play one round in a browser |
| B2 | U2 | Developer agent (AI) | You | None beyond approval |
| B3 | U4 | Developer agent (AI) | You | Play three rounds; decide the hint and round 3 job card wording |
| B4 | U5 | Developer agent (AI) | You | Test on a real phone, upright and sideways |
| B5 | U3 | Developer agent (AI) | You | Approve or change the proposed tier bands and any proposed number changes |
| B6 | U6 | Developer agent (AI) | You | Choose the tier names; play to the Final screen on a phone and a laptop |
| B7 | U7 | Developer agent (AI) | You | Real-device checks, find three playtesters, send the link to Ben Chan |

## How the Work Is Shared

- **The AI builds and tests.** It writes the code, writes the tests straight after each piece (team practices, test-after), runs the tests, and writes the short summary at the end of each Bolt.
- **You decide and approve.** You approve each Bolt before the next starts, and you alone decide the things listed above: the tier names and bands, any change to a number or rule ("Don't change rules without asking", brief), and the wording that is still open.
- **You test on real things.** The checks on a real phone and a real laptop in Chrome and Safari are yours, because the AI cannot hold a phone.
- **One at a time.** Only one Bolt is open at a time [Q4], so the shared files (`data.js`, `ui.js`, `style.css`) are never edited by two Bolts at once.

## Load and Gaps

- The heaviest load on you is in B3 (wording decisions), B5 and B6 (bands and names), and B7 (devices, playtesters and sending). Those four decisions are on the critical path of the schedule risk, so the plan asks for them as late as their Bolt allows and no later.
- No skill gap is expected: the stack is plain HTML, CSS and JavaScript.
- Escalation: if a Bolt cannot be finished in the time left, you decide what the next Bolt does; nothing in the brief may be cut without your say (feasibility), so the plan never drops anything by itself.
