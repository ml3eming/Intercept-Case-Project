# Unit Dependencies: Chip Quest

Which unit needs which, and nothing more. It follows your choice to record only real dependencies [Q3], so units that do not need each other are not forced into a line. It is built from `unit-of-work.md` (this folder), the component catalogue (`components.md`), its decisions (`decisions.md`), the requirements (`requirements.md`), the stories (`stories.md`), the mockups (`mockups.md`) and the interaction spec (`interaction-spec.md`). It says what can depend on what. It does not choose a build order or a critical path; the next planning stage does that.

## Dependency Graph

```mermaid
graph TD
  U1["U1 u1-thin-slice"]
  U2["U2 u2-rules-engine"]
  U3["U3 u3-balance-simulation"]
  U4["U4 u4-screen-content"]
  U5["U5 u5-responsive-accessibility"]
  U6["U6 u6-end-of-game"]
  U7["U7 u7-ship"]
  U2 --> U1
  U3 --> U2
  U4 --> U1
  U4 --> U2
  U5 --> U4
  U6 --> U3
  U6 --> U4
  U7 --> U5
  U7 --> U6
```

<!-- Text fallback: an arrow "A --> B" means A depends on B. U1 depends on nothing. U2 depends on U1. U3 depends on U2. U4 depends on U1 and U2. U5 depends on U4. U6 depends on U3 and U4. U7 depends on U5 and U6. -->

## Edge Block

```yaml
units:
  - name: u1-thin-slice
    kind: ui
    depends_on: []
  - name: u2-rules-engine
    kind: library
    depends_on: [u1-thin-slice]
  - name: u4-screen-content
    kind: ui
    depends_on: [u1-thin-slice, u2-rules-engine]
  - name: u5-responsive-accessibility
    kind: ui
    depends_on: [u4-screen-content]
  - name: u3-balance-simulation
    kind: library
    depends_on: [u2-rules-engine]
  - name: u6-end-of-game
    kind: ui
    depends_on: [u3-balance-simulation, u4-screen-content]
  - name: u7-ship
    kind: packaging
    depends_on: [u5-responsive-accessibility, u6-end-of-game]
```

## Why Each Dependency Exists

| Unit | Depends on | Reason |
|---|---|---|
| U2 | U1 | Replaces the minimal `game.js` that U1 starts, and uses the data file and screen-move rule U1 creates |
| U3 | U2 | The simulation plays the real rules, so it needs the finished rules and the data file (ADR-008) |
| U4 | U1, U2 | Builds on the screen shells and `ui.js` from U1 and calls the finished rules from U2 |
| U5 | U4 | Adjusts the layout and accessibility of the screens U4 builds |
| U6 | U3, U4 | The tier bands come from the simulation results and your approval; the Final screen builds on the screen pieces and run flow from U4 |
| U7 | U5, U6 | Final checks, documents and publishing need the finished, phone-ready game, including the end of the game |

## Integration Points

| Between | What crosses | Notes |
|---|---|---|
| ScreenLayer and RulesEngine (U1, U2, U4, U6) | The run state and each player action (state in, state out) | The rules never touch the page (ADR-003, ADR-007) |
| GameData and the rules (all units) | Chips, jobs, settings, bands and wording handed in on each call | The rules never load `data.js` (ADR-002) |
| BalanceSimulation and RulesEngine (U3) | The same calls the game makes, with a seeded random function | ADR-008 |
| U3 and U6 | The approved tier bands | Written into `data.js` by U6 after your approval |
| U1 and later units | `index.html`, `style.css`, `data.js`, `game.js`, `ui.js` | One set of plain static files; later units extend, not replace, them |

There is no network, no database and no event between units; everything is files in one static site.

## Parallel Development Opportunities

Pairs of units with no dependency between them, in either direction, so more than one valid order exists:

- U3 and U4 (both need only U2 and U1).
- U3 and U5.
- U5 and U6.

Your practices have one person finishing and getting approval for each unit before the next starts, so these are possibilities in the graph, not a plan. The next planning stage chooses the order.

## First Unit and the Thin Slice

U1 is the only unit with no dependency, and it is the thin slice: it can run on its own before any later unit exists. It carries the six screens as shells, the data file and just enough rules to play one round to the result screen, so the pieces are shown to connect before the real features are added (team practices, Walking Skeleton [Q1]).

## Assumptions & Open Questions

- U4 lists U1 as a direct dependency even though U2 already depends on U1, because U4 uses U1's screen code directly.
- U6 depends on U3 only for the approved tier bands. If you approve the bands from a hand calculation instead of the simulation, that edge could be dropped, but the simulation is the plan in the requirements (FR20.5).
- The shared files are edited by several units. Because each unit is built in turn on a short-lived branch merged into `main` (team practices), two units are never changing the same file at once unless you choose to build them in parallel.
