# Constraint Register: Chip Quest

Constraints come from your answers in `feasibility-questions.md` and from the brief's locked decisions and hard constraints, as carried in the approved intent statement (`ideation/intent-capture/intent-statement.md`).

## Organizational Constraints

| ID | Constraint | Source | Impact |
|---|---|---|---|
| CON-01 | The deadline is today | Q1 | Everything must be finished and the link sent today |
| CON-02 | Time is limited: the core game must work end to end, and polish and playtests may shrink | Q2 | Scope pressure on every unit of work |
| CON-03 | Nothing can be cut if time runs short | Q7 | Conflicts with CON-01 and CON-02; carried as a top risk (RISK-01) |
| CON-04 | The code needs clear comments and short explanations of key decisions | Q3 | Extra writing per unit; supports the interview, where every decision must be explained |
| CON-05 | The playable link goes to Ben Chan before the deadline | Intent statement, Success Metrics | Hard delivery gate |

## Technical Constraints

| ID | Constraint | Source | Impact |
|---|---|---|---|
| CON-06 | Plain HTML, CSS and JavaScript only: no framework, no build step, no backend | Brief section 6 | Keeps the build simple; rules out frameworks and server features |
| CON-07 | Hosted as a static site on GitHub Pages from a public repository | Brief section 6; Q4 | The code will be publicly visible |
| CON-08 | Works in Chrome and Safari, on laptop and phone | Intent statement, Success Metrics | Needs real-device checks |
| CON-09 | No network requests beyond Google Fonts | Intent statement, Success Metrics | No analytics, no remote data |
| CON-10 | A full run takes 3 to 6 minutes, and round 1 starts in under 30 seconds | Intent statement, Success Metrics | Limits round count and screen length |

## Regulatory and Content Constraints

| ID | Constraint | Source | Impact |
|---|---|---|---|
| CON-11 | No personal information is collected: no forms, logins or analytics calls | Brief section 3; Q6 | Rules out lead capture, which is also out of scope |
| CON-12 | All chips and numbers are labelled fictional or illustrative on screen | Intent statement, Success Metrics | A label needed on every screen that shows numbers |
| CON-13 | No existing characters or other protected material (for example Pokemon) | Brief section 5.1; Q6 | Original artwork only |
| CON-14 | No other rules apply beyond the brief's | Q6 | None |
