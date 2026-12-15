# RAID Log: Chip Quest

Risks, Assumptions, Issues and Dependencies, drawn from `feasibility-assessment.md`, `constraint-register.md` and the approved intent statement (`ideation/intent-capture/intent-statement.md`).

## Risks

| ID | Risk | Likelihood | Impact | Basis | Possible response |
|---|---|---|---|---|---|
| RISK-01 | The work does not fit before the deadline: the deadline is today, nothing can be cut, and the workflow adds an approval stop at each stage | High | High | CON-01, CON-02, CON-03 | Decide at the next approval which approval stops or tests give way, or accept a late send. Not decided here |
| RISK-02 | The balance simulation misses a target and the numbers need changing | Medium | Medium | Hypothesis in `feasibility-assessment.md` | The brief says to propose number changes and not change rules without asking |
| RISK-03 | A perfect run scores exactly 2,000, the Top 1% cut-off, with no margin; changing the bonus rule would break the tiers | Medium | Medium | Scoring Observation in `feasibility-assessment.md` | Decide the bonus basis before the tiers are final |
| RISK-04 | Safari or the phone layout behaves differently from Chrome on a laptop | Medium | Medium | CON-08 | Test on the real phone and both browsers |
| RISK-05 | Playtesters cannot state the lesson in one sentence | Medium | High | Intent statement, Success Metrics | Change the game before sending, or record the finding for the interview |
| RISK-06 | A public repository exposes the code and the brief | Low | Low | CON-07; Q4 | You said a public repository is acceptable |

## Assumptions

| ID | Assumption | Status |
|---|---|---|
| ASM-01 | The deadline, "today", falls at the noon cut-off the brief describes | Unconfirmed: the clock time was not recorded |
| ASM-02 | The back-of-envelope balance check holds up when 10,000 or more games are simulated | Unconfirmed: a hypothesis |
| ASM-03 | Google Fonts can be reached from the playtesters' networks | Unconfirmed |

## Issues

| ID | Issue | Status |
|---|---|---|
| ISS-01 | Two answers conflict: the deadline is today (Q1) and time is limited (Q2), yet nothing can be cut (Q7) | Open: accepted as RISK-01 |

## Dependencies

| ID | Dependency | Needed for |
|---|---|---|
| DEP-01 | GitHub Pages is available for a public repository | Publishing the playable link |
| DEP-02 | Google Fonts is available | Fonts the brief specifies |
| DEP-03 | 2 to 3 people who have not seen the game | Playtests and the lesson check |
| DEP-04 | A real phone and a laptop with Chrome and Safari | Device checks |

## Pending Decisions Carried Forward

These are the four open questions in section 13 of the brief. None are answered in this stage:

- Whether the cost bonus uses total dollars saved or per-device dollars (see RISK-03).
- Whether to keep the How-to-play screen or replace it with first-time hints.
- Whether tiers get names or stay as percentages only.
- Whether a best score is saved in the browser.
