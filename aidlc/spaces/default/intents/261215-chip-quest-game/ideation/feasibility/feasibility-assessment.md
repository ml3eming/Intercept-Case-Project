# Feasibility Assessment: Chip Quest

Builds on the approved intent statement (`ideation/intent-capture/intent-statement.md`), which sets the problem (buyers compare chips by raw speed), the audience (engineering and product leaders not currently shopping for chips), and the success measures.

## Overall Verdict

**Technically feasible. Schedule is the main risk.** The game itself is small and needs no outside services. The risk is the calendar: the deadline is today (Q1), time is limited (Q2), and nothing may be cut (Q7).

| Area | Verdict | Basis |
|---|---|---|
| Technical viability | High | A browser game with no backend, no accounts and no integrations; the brief fixes plain HTML, CSS and JavaScript |
| Hosting | High | GitHub account available and a public repository is acceptable (Q4) |
| Compliance | High | No personal information is collected and no rules exist beyond the brief's (Q6) |
| Testing resources | High | Laptop, phone, both browsers and 2 to 3 playtesters are available (Q5) |
| Game balance | Medium (hypothesis) | See below; to be confirmed by the simulation |
| Schedule | Low | Deadline today, limited time, nothing can be cut (Q1, Q2, Q7) |

## Technical Viability

- Nothing in the game needs a server, a database, a login or an outside service. The only outside request the brief allows is a font download.
- The rules are small and fully specified in the brief (three chips, three rounds, one battle order), so there is little technical uncertainty.
- You rated your JavaScript comfort as "somewhat" (Q3), so the code should carry clear comments and short explanations of key decisions, to help you explain it at the interview.

## Balance Feasibility (hypothesis)

The brief sets target win rates for every chip and round. A back-of-envelope check of the locked numbers suggests the targets are reachable, but this is a hypothesis until the simulation runs 10,000 or more games per chip per round:

- **Doorbell:** the balanced chip acts before the threat and has enough battery for many scans, so it should win almost always. The fast chip runs out of battery before catching enough threats. The cheap chip is hit on every scan and loses its three hearts first.
- **Robot:** the fast chip acts first and has enough battery for about eleven scans, so it should win almost always. The other two chips are hit on every scan and lose their hearts first.
- **Sensors:** the threat is slow, so no chip is hit. The balanced chip has enough battery and accuracy to win almost always. The cheap chip should win roughly one game in six, inside the "25% or less" target.

## Scoring Observation (hypothesis)

If the best chip is chosen in every round, the per-device bonus gives 850 + 600 + 550 = 2,000 points. That is exactly the "Top 1%" cut-off, so a perfect run has no margin. The brief's first open question, whether the bonus should use total dollars saved, would change these numbers sharply (the 500-device sensor round would dwarf the others) and the tier bands would need to be reset. This should be decided before the tiers are final.

## Schedule Viability

- The brief suggests six units of work, each ending in tests passing and human approval, plus real-device tests and playtests.
- The `mvp` workflow adds 18 further approval stops after this one. Each stop costs review time, which is a real cost when the deadline is today.
- You said nothing can be cut (Q7), so the schedule risk is carried in the RAID log (`raid-log.md`) rather than resolved here.

## Support Review

The AWS platform and compliance specialists were not brought in. The game uses no AWS services, and the only compliance rules are the ones already in the brief and confirmed in Q6.

## Open Points

- The interview time is given only as "the deadline is today" (Q1); the exact clock time is not recorded.
- The four open questions in section 13 of the brief (bonus basis, how-to-play screen, tier names, saving a best score) are not answered in this stage and are listed as pending decisions in the RAID log.
