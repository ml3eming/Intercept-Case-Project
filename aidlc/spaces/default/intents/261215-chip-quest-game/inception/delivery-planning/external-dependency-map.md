# External Dependency Map: Chip Quest

The things outside the build that a Bolt (one build pass over a piece of the work, ending in something that runs) needs, who owns them, and what happens if they slip. Everything the AI builds is self-contained, so this list is short. It is built from `bolt-plan.md`, the requirements (`requirements.md`), the stories (`stories.md`), the mockups (`mockups.md`), the component catalogue (`components.md`), the units (`unit-of-work.md`, `unit-of-work-dependency.md`, `unit-of-work-story-map.md`), the contracts (`contract-summary.md`), the team practices (`team-practices.md`) and your answer to Q5 in `delivery-planning-questions.md`.

| # | Dependency | Owner | How long it takes | Needed by | If it slips |
|---|---|---|---|---|---|
| E1 | The wording still open: the hint lines and the round 3 job card wording | You | A few minutes in B3 | B3 | Use the drafts in `mockups.md` and mark them as drafts in `DECISIONS.md`; change them later in the data file |
| E2 | Approval of the tier bands the simulation proposes | You | A few minutes after B5 | B6 | B6 cannot finish; use the proposed bands and flag them as unapproved in the summary until you confirm |
| E3 | The tier names | You | A few minutes in B6 | B6 | Use plain placeholder names ("Tier 1" to "Tier 4"), labelled as placeholders, and replace them in the data file |
| E4 | Approval of any number or rule change a failed balance target proposes | You | A few minutes after B5 | B5, B6 | Nothing is changed without it (brief); keep the numbers and record the failed target |
| E5 | A real phone (upright and sideways) and a real laptop, in Chrome and Safari | You | Minutes per check | B4, B7 | Use browser device emulation for B4; B7's real check is required by the practices, so it is recorded as not done if missing |
| E6 | Three people who have not seen the game, for the playtest | You | Time to find and run them | B7 | The playtest is recorded as not run, and the lesson target (NFR10) is reported as unmet |
| E7 | Google Fonts being reachable | Google | Not applicable | Every Bolt | The browser's own fonts are used and the game still works (FR18) |
| E8 | GitHub Pages publishing from `main` | GitHub | A minute or two after each merge | Every Bolt (live link), B7 | Play the page from local files; the live link is checked again when Pages recovers |
| E9 | Node on this machine (version 26.12.0 is installed) | You | Not applicable | B2, B5 | The tests and the simulation need it; none is planned to run elsewhere |
| E10 | Ben Chan's deadline clock time | You | A moment to record | B7 | Treat the end of today as the deadline until it is recorded |

## Bolt-by-Bolt View

| Bolt | Depends on |
|---|---|
| B1 | E7, E8, E9 |
| B2 | E9 |
| B3 | E1, E7, E8 |
| B4 | E5 |
| B5 | E4, E9 |
| B6 | E2, E3, E4 |
| B7 | E5, E6, E8, E10 |

None of these is another team's hand-off, and none is an outside API we call (the only network use is the font request, E7).

## Assumptions & Open Questions

- E10's lead time is unknown until the clock time is recorded.
- GitHub Pages must already be switched on for the repository; if it is not, that is a one-time step for you before the first live link (see the CI Pipeline question left in `bolt-plan.md`).
