# Monitoring Design: u1-thin-slice

How anyone would know the thin slice is working once it is live. It is built from the quality designs (`performance-design.md`, `security-design.md`, `logical-components.md`), the infrastructure specification (`infrastructure-specification.md`), the functional spec (`functional-spec.md`) and the contracts (`contract-summary.md`). A static game with no server and no data has no metrics pipeline, alerts or dashboards: the checks are done by a person after each publish, which is the practice the team chose (live link played once after each publish). Every number is illustrative.

## Metrics and KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| Title screen playable | One load of the live link on the throttled profile | Within 3 seconds (NFR3.1) | The first-impression target |
| Own files total size | A size command over the five files | Under 500 KB (NFR3.2) | Keeps the load fast |
| Outside requests | The browser's network list during one play | Only Google Fonts requests (NFR7.2) | The project rule that nothing else is contacted |
| Console errors during one play | The browser console | None, apart from the tracking stub's own lines | A broken script or a blocked rule shows here (NFR11.2) |
| Events recorded by the stub | The browser console | One line per play, deploy, scan, round-end, next-round and play-again | Proves the stub works and sends nothing |

## Alerts

| Alert | Condition | Severity | Routes to |
|---|---|---|---|
| None automated | There is no server or monitoring service to send one | Not applicable | Not applicable |
| A person's notice | The live-link play after a publish shows the "Loading the game..." line staying, a blank screen or a console error | High | You, in the unit summary, with a revert on `main` as the first response |

## SLIs and SLOs

| SLI | SLO target | Measurement window |
|---|---|---|
| The live link plays from Title to Result without a console error | Yes, on every publish | After each merge to `main` (checked once by hand) |
| Title screen playable | Within 3 seconds at about 10 megabits per second | One run per publish of a Bolt, and again in the final check |

These are checked by hand, not measured continuously, because the game has no operating hours to protect: it needs to work when Ben Chan and the playtesters open it.

## Logs and Tracing

| Item | Design |
|---|---|
| Logs | The browser console only. The tracking stub writes one line per event and nothing leaves the page (NFR7.3). The README (U7) lists the events a real launch would record |
| Page failure | The error is written to the console and the page shows its failure message (NFR11.2) |
| Tracing | None |
| Dashboards | None; GitHub's own Pages status in the repository's Settings shows whether the last publish succeeded |

## Assumptions & Open Questions

- A real launch would add an analytics service and uptime check; that is outside this prototype and forbidden by the project rules (no tracking or analytics network calls).
- If GitHub's Pages status shows a failed publish, the response is the same as for a bad play: revert on `main`.
