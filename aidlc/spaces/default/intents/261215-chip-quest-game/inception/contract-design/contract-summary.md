# Contract Summary: Chip Quest

The agreements at every boundary between units, so each unit can be built and tested on its own and still fit with the others. It is built from the unit definitions (`unit-of-work.md`), the dependency map (`unit-of-work-dependency.md`), the component catalogue (`components.md`) and the requirements (`requirements.md`), all approved, and from your answers in `contract-design-questions.md` ([Q1] to [Q4]).

The game is one static site: no server, no database and no outside consumer. So there is **no public or external API** to define. Every contract below is inside the code, between the units. Function and field names here are the working names; Functional Design fixes the exact data types and allowed values (`entities.md`), and nothing here adds a requirement. Every number is illustrative.

## Contracts

| # | Provider Unit | Consumer | Mechanism | Owner |
|---|---|---|---|---|
| C1 | U2 (U1 supplies the minimal first version) | U1, U4, U6 (the screens), U3 (the simulation) | Plain function calls in the page or in Node: state in, state out | U2 |
| C2 | U1 | U2 (via its callers), U3, U4, U6 | Shared schema: the shape of the data file | U1 |
| C3 | The caller (U1, U4, U6 pass the browser's random function; U3 and the tests pass a seeded one) | U2 | A random-number function passed in as an argument | U2 |
| C4 | U2 | U6 and the player's clipboard | Plain text format of the share text | U2 |
| C5 | U1 | U1, U4, U6 (each screen's actions) | A single named function that writes to the browser console | U1 |
| C6 | U3 | U6 and U7 | Files and your approval: the printed table, the proposed tier bands and proposed number changes | U3 |

No contract crosses a network. Units depend on each other only as listed in `unit-of-work-dependency.md`; a contract exists for each of those edges that carries data (U2 to U1, U3 to U2, U4 to U1 and U2, U6 to U3 and U4).

## C1: The Rules' Call Shapes (U2)

How the screens and the simulation use the rules. Every call takes the current state and the game data, and returns a result. The rules keep nothing between calls, never touch the page and never load the data file themselves (ADR-002, ADR-007).

```yaml
shared-schema: rules-calls
result_shape:
  on_success: { ok: true, state: "<the new Run>", report: "<what happened, for the screen to show>" }
  on_refusal: { ok: false, state: "<the Run unchanged>", reason: "<plain-language reason>" }
calls:
  - name: newRun
    in: [data]
    out: "a new Run on the Title screen, round 1, no picks, score 0"
  - name: canMoveTo
    in: [run, requestedScreen]
    out: "ok, or a refusal if the move is not one of the six allowed moves"
    note: "Allowed: Title to How to play; How to play to Pick; Pick to Battle; Battle to Result; Result to Pick (rounds 1 and 2) or Final (after round 3); Final to Title."
  - name: moveTo
    in: [run, requestedScreen, data]
    out: "the Run on the new screen, or a refusal"
  - name: canPick
    in: [data, jobNumber, chipId]
    out: "ok, or a refusal such as 'Over budget: $4 allowed'"
  - name: startBattle
    in: [run, data, chipId]
    out: "the Run on the Battle screen with a new Battle (3 hearts, full battery, 0 catches), or a refusal if the chip is over budget"
  - name: scan
    in: [run, data, random]
    out: "the Run after one scan (speed, then accuracy, then power, then the win and lose check), and a report of what happened; a refusal if the round has already ended"
  - name: roundResult
    in: [run, data]
    out: "the finished round's RoundResult: outcome, reason, scans, catches, battery used, dollars saved in total, score, and the chosen hint"
  - name: nextRound
    in: [run, data]
    out: "the Run on the Pick screen for the next round, or on the Final screen after round 3"
  - name: finalSummary
    in: [run, data]
    out: "jobs done, total score, tier, the leaned-toward line and the share text"
  - name: checkData
    in: [data]
    out: "a list of problems (empty when the data is sound)"
```

**Example.** Doorbell with Halden H2: `scan` returns `ok: true`, the Run with battery 28, no heart lost, and a report saying whether the roll caught the threat. A second call after the round ended returns `ok: false` with the reason "The round is over" and the Run unchanged (FR4.7).

**Failure behaviour [Q4].**
- A request that is not allowed (an over-budget chip, a move between screens that is not one of the six, a scan after the round ended) returns a refusal with a reason in words. The state is returned unchanged. The rules never throw for these.
- A broken data file is caught by `checkData`, which the tests and the simulation run before they start. It checks that every number the rules need is present, no chip speed equals any job's threat speed, the three jobs are in order, and the tier bands do not overlap.
- If a call is made with a missing argument, that is a programming mistake, and the call throws so the tests catch it at once. This is the only case that throws.

**Timeouts and retries.** Not applicable: calls are immediate and local.

## C2: The Data File's Shape (U1)

The one place every tunable number and fixed sentence lives (FR1.2). The shape follows the entities in `components.md`: Chip, Job, Settings, TierBand, HintLine and TextLine. Everyone reads it; only U1 owns its shape, and later units add values to it.

```yaml
shared-schema: game-data
chips:
  - { chipId: pebble, name: "Pebble B1", speed: 3, accuracy: 60, power: 3, cost: 1, colour: "#A78BFA" }
  - { chipId: halden, name: "Halden H2", speed: 5, accuracy: 80, power: 2, cost: 3, colour: "#4FD1C5" }
  - { chipId: blazer, name: "Blazer X",  speed: 9, accuracy: 90, power: 7, cost: 8, colour: "#FF6B4A" }
jobs:
  - { jobNumber: 1, name: "Doorbell camera", battery: 30, budgetPerDevice: 10, devices: 1,   threatName: "Thief", threatSpeed: 4, catchesToWin: 5 }
  - { jobNumber: 2, name: "Warehouse robot", battery: 80, budgetPerDevice: 10, devices: 1,   threatName: "Threat", threatSpeed: 8, catchesToWin: 6 }
  - { jobNumber: 3, name: "Shelf sensors",   battery: 40, budgetPerDevice: 4,  devices: 500, threatName: "Threat", threatSpeed: 2, catchesToWin: 10 }
settings:
  winPoints: 500
  pointsPerDollarSaved: 50
  startingHearts: 3
  lowBatteryScans: 2
tiers:              # added by U6 once you approve the bands; four entries, lowest first
  - { tierNumber: 1, name: "<to be chosen>", lowestScore: 0, highestScore: "<from the simulation>" }
hints:              # added by U4; one per job and chip pair that can be played
  - { hintKey: "1-pebble", jobNumber: 1, chipId: pebble, text: "<written in U4>" }
text:               # added by U4 and U6: loss reasons, fallback hint, leaned-toward lines, share text pieces
  - { textKey: "loss-hearts", text: "Too many threats got through" }
```

Accuracy is written as a whole-number percentage in the example (60 means 60%). Functional Design fixes the exact types. The chip speeds (3, 5, 9) never equal a threat speed (4, 8, 2), and `checkData` keeps it that way.

**Example change.** Changing Halden H2's cost from 3 to 5 in the data file makes it over budget in round 3 (budget $4), so the Pick screen greys it out with the reason in words. No other file is edited (FR1.2).

**Failure behaviour.** A missing or wrong value is reported by `checkData` (C1) and fails the tests before it can reach a player. The screens never read a number from anywhere but this file.

## C3: The Random Function (U2)

The rules take a function that returns a number from 0 up to but not including 1, and use it for each accuracy roll (FR4.8). The browser version passes the browser's own random function. The tests and the simulation pass a seeded one, so two runs with the same seed give identical results.

- A scan with the same state, data and seed always gives the same result.
- The rules call it once per scan, after the speed step, and not at all when a scan is refused.
- Failure behaviour: if the function is missing, the call throws (a programming mistake, see C1).

## C4: The Share Text (U2)

Plain text only, built by the rules from the final summary and copied by the screen (FR13.1). Nothing else is ever copied or sent.

```yaml
shared-schema: share-text
line_1: "Chip Quest 🔋 <score> pts (<tier name>)"
line_2: "<one square per round, in order: red for a lost round, green for a won round> <the three round names>"
example:
  - "Chip Quest 🔋 1,450 pts (<tier name>)"
  - "🟥🟩🟩 Doorbell, Robot, Sensors"
```

The tier name in the example is a placeholder until the names are chosen. No personal information appears in it. If the clipboard is refused, the screen shows this same text in a text box (FR13.2).

## C5: The Tracking Stub (U1)

`track(event, details)` is the only place the screens report that something happened. It writes one line to the browser console and does nothing else: no network call and no storage (FR19; project rules). It never throws; a failure to write is ignored. The README (U7) lists the events a real launch would record: for example `play`, `deploy`, `scan`, `round-end` and `share`.

## C6: The Simulation's Hand-off (U3)

What the simulation gives to the rest of the work. It is files and a decision, not a function call.

- **The win-rate table and score spread** are printed and saved for `docs/balance.md` (FR20.2, FR20.3). Two runs with the same seed give identical tables.
- **Proposed tier bands** are listed for your approval (FR20.5). U6 writes them into the data file only after you approve them.
- **Proposed number changes**, when a target fails, are listed and never applied (FR20.4).

## Ownership Rules

- Each contract has one owner (the table above). Other units may use it and may add to it, but only the owner changes its meaning.
- **U1 to U2 hand-over [Q2]:** U1's minimal rules and U2's full rules follow the same call shapes in C1, so U2 replaces the inside and not the shape. U2 then owns C1.
- **Additive changes are safe [Q3]:** adding a field, a call or a new hint is always allowed. Callers ignore fields they do not know.
- **Breaking changes need your approval [Q3]:** renaming or removing a field or a call needs your approval first, and the tests and every caller are updated in the same unit.
- **Versioning:** there is no version number; the data file and the rules ship together in one static site, so every caller is always the current one.
- **No hidden copies [Q2]:** no unit keeps its own copy of a contract.

## Open Questions

| Contract | Question | Blocks |
|---|---|---|
| C1 | How the same rules file is loaded by the browser and by Node with no build step (the loading approach is not decided) | U2, U3 |
| C1 | The exact fields of the "report" a scan returns (what each screen needs to show the log line) | U2, U4 |
| C2 | Exact types and allowed values (Functional Design), and where hint wording and tier names are written once chosen | U4, U6 |
| C2 | The top tier's definition in light of a lucky Pebble B1 win scoring 75,500 (requirements, Open Questions) | U3, U6 |
| C4 | The tier names, which fill the share text | U6 |
| C5 | The final list of events the stub records | U1, U7 |

## Assumptions

- The contract names such as `scan` and `canMoveTo` are working names for the plain-language contract; Functional Design may rename them under the change rule above before any code exists.
- Accuracy is shown as a percentage in the example for readability. Whether it is stored as 60 or 0.6 is for Functional Design.
- The shared data file is a single object read by the screens and passed to the rules, as decided in `decisions.md` (ADR-002).
