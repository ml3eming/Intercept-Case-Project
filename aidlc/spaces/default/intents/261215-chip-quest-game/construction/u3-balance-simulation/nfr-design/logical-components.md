# Logical Components: u3-balance-simulation

The pieces inside `sim/sim.js` and how they fit, so the code can be written and tested part by part. It is built from the security design (`security-design.md`), the security requirements (`security-requirements.md`), the tech stack decisions (`tech-stack-decisions.md`), the functional spec (`functional-spec.md`) and the contracts (`contract-summary.md`), with your answer in `nfr-design-questions.md` (Q1 B). It is one file with no deployed parts, run by hand with Node. Every number is illustrative.

## Components

| Component | What it holds | Calls | Notes |
|---|---|---|---|
| Runner | `run(argv, io)`: reads the options, makes the one Generator, runs the data check on the real data (BR1.1, the rules' `checkData`), runs the stages in order passing the Generator to each stage that needs it, returns the exit code and the report text; `io` has `write` and `makeFolder` (NFR12.8) | All below, and the rules' `checkData` | The only part that sets the exit code; a short block at the very end of the file calls it and exits when the file is run directly |
| Default io | `defaultIo`: the real folder and file calls, handed to the Saver when no `io` is given | `fs` | The only place real file calls exist; covered by the by-hand run, not by an automatic test |
| Options reader | Reads `--seed`, `--runs`, `--save`; refuses the rest (BR6.3, NFR7.8) | None | Pure; returns the settings or one sentence |
| Generator | The seeded random function, from 0 up to but not including 1 (BR1.2, NFR8.3) | None | One per run, or one fresh per proposal trial (BR5.1) |
| Round player | Plays one round, or a whole three-round run, through the rules' own calls (BR1.3), and stops a round that passes 200 scans (BR1.6, owner of that guard) | The rules, the Generator | The only part that moves a run with the rules (moves, picks, scans, next round) |
| Table builder | The win-rate table: for each round and chip, allowed or not (asks the rules' budget gate `canPick`, BR1.5), runs, wins, rate (BR1.4) | Round player, the rules' `canPick` | Takes the Generator as an argument |
| Target checker | The nine targets and whether each cell meets its target (BR2.1 to BR2.3) | None | Pure |
| Strategy runner | The four strategies and their full runs (BR3.1 to BR3.3) | Round player, Table builder's result | Best match reads the table |
| Spread maker | The figures per strategy and the percentiles (BR3.4) | None | Pure; nearest-rank |
| Tier proposer | Pools the scores and proposes four bands, with the wins mix and the lucky-win line (BR4.1 to BR4.4) | Spread maker | Pure |
| Proposal search | Single-number trials on deep copies, quick then confirmed (BR5.1, BR5.2) | Table builder, Target checker | Runs only when a target failed |
| Report writer | The report text in the order of the spec (BR6.1) | None | Pure; no date or machine detail |
| Saver | `saveReport`: makes the `docs` folder and writes the one file, only through the `io` it is given (BR6.2, NFR7.5) | `io` | Never calls `fs` itself; the real calls live in Default io |

## Dependencies

```mermaid
graph TD
  Runner --> Options["Options reader"]
  Runner --> Table["Table builder"]
  Runner --> Check["Target checker"]
  Runner --> Strat["Strategy runner"]
  Runner --> Spread["Spread maker"]
  Runner --> Tier["Tier proposer"]
  Runner --> Search["Proposal search"]
  Runner --> Report["Report writer"]
  Runner --> Saver
  Runner --> Gen["Generator"]
  Runner --> DefIo["Default io"]
  Runner --> RulesCheck["rules: checkData"]
  Table --> Player["Round player"]
  Table --> RulesGate["rules: canPick"]
  Strat --> Player
  Search --> Table
  Search --> Check
  Search --> Gen
  Tier --> Spread
  Player --> Gen
  Player --> RulesPlay["rules: moves, picks, scans"]
  Saver --> DefIo
```

<!-- Text fallback: the runner uses the options reader, table builder, target checker, strategy runner, spread maker, tier proposer, proposal search, report writer, saver, the generator, default io and the rules' checkData. The table builder uses the round player and the rules' canPick; the strategy runner uses the round player; the proposal search uses the table builder, target checker and a fresh generator for each trial; the tier proposer uses the spread maker; the round player uses the generator and the rules' moves, picks and scans; the saver writes through io, which is Default io unless a test supplies one. -->

The rules are called in three places only: the runner (the data check), the table builder (the budget gate) and the round player (moves, picks and scans). Real file calls exist only in Default io, and the saver reaches them only through the `io` it is handed. The Generator is made once by the runner and passed down as an argument to the table builder, strategy runner and round player; the proposal search makes a fresh one per trial. Every other component is pure and testable alone with small run counts.

## Failure Domains and Blast Radius

| Failure | Blast radius | Behaviour |
|---|---|---|
| A bad option | The whole run | One sentence, exit code 2, nothing simulated |
| A broken data file | The whole run | Problems named, exit code 2 (BR1.1) |
| A round that never ends | The whole run | Stops naming the round, chip and seed, exit code 2 (BR1.6) |
| A target not met | The report only | Exit code 1, with proposals (BR2.3, BR5.1) |
| A failed save | The saved file only | Named in words, exit code 2; the printed report is still shown |
| No number proposal found | The proposals section | The report says none was found with single changes |

## Technology and Quality Controls

| ID | Applied where | Measurable check |
|---|---|---|
| NFR12.8 | Runner and Saver | A test with a fake `io` sees one folder call and one write with `--save`, none without |

## Assumptions & Open Questions

- The component names are labels for pieces of one file, not separate files; code generation may group them as long as each stays testable alone.
- The text-search checks for these components extend `tests/checks.test.js`.
- With no progress lines (Q1 B), a long run is silent until the report is ready.
