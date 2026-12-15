# Tech Stack Decisions: u3-balance-simulation

The technology the simulation uses and why. It adds no new technology: it is one more plain JavaScript file run with the Node already used for the tests. It is built from the functional spec (`functional-spec.md`), the rules (`rules.md`), the requirements (`requirements.md`) and the contracts (`contract-summary.md`), with your answers in `nfr-requirements-questions.md` ([Q1], [Q2]) and the team practices. Each detailed requirement carries its inception ID with a sub-number. Every number is illustrative.

## Decisions

| ID | Choice | Why | Alternative rejected |
|---|---|---|---|
| NFR12.1 | One plain JavaScript file, `sim/sim.js`, run with `node sim/sim.js`; no framework, no package, no build step | The brief and your practices; the tool is small | A package for statistics or a command-line parser: a dependency for a few dozen lines |
| NFR12.2 | The file loads the rules and the data with `require('../game.js')` and `require('../data.js')`, and exports its pieces for the tests. The command line starts only when the file is run directly | Unit 1 and unit 2 files already export for Node; no new loading approach | Copying the rules into the tool: a second copy that could drift (contract C1, "no hidden copies") |
| NFR12.3 | Node's built-in test runner and coverage report, in `tests/sim.test.js`, with the approved command: `node --test --experimental-test-coverage --test-coverage-lines=80 tests/` | No install | A test package: an install step for no gain |
| NFR8.1 | The tool's work is split into pure functions (table, strategies, spread, bands, proposals, report text) that take the data, the rules, the generator and the counts as arguments. A thin `run(argv)` returns the exit code and the text; only the last few lines that call it and exit are not covered by the tests | The pieces are testable with small counts and the same seed; the real command line is run by hand once [Q2] | A single long script: not testable |
| NFR8.2 | Line coverage of `sim/sim.js` at least 80%, read from the report at each unit, in addition to the 80% on the report total | Your practices ask for the simulation to be a pass or fail check and the floor to hold | Counting only `game.js`: leaves the new file unchecked |
| NFR8.3 | The tool has its own small seeded generator inside `sim/sim.js`, giving numbers from 0 up to but not including 1 | Keeps the tool self-contained; unit 2's tests have their own copy (unit 2 quality targets) | A shared helper file: one more file with no second user |
| NFR9.1 | The nine targets and the "about 0%" limit are held as one table at the top of `sim/sim.js`; no game number is copied into the tool | They belong to the check, not the game; every game number is read from the data file | Targets in the data file: changes unit 1's data, needs your approval |
| NFR12.4 | Runs in Node 26.12.0 (installed) and any current Node; not a browser tool. This is the tool's own choice; the browser support in NFR4 is for the page and does not apply | It is never shipped to players | Browser version: not needed |
| NFR12.5 | Only language features that Node 26 supports, with no flag | Keeps it simple | n/a |
| NFR12.6 | No speed target for the full run [Q1]. The time of the real run is written in the code summary for the record. (The play length in NFR1 is the game's, not the tool's) | You chose no target now | A 60-second target: more to check by hand |
| NFR12.7 | A bad option, a broken data file or a failed save ends the run with one plain sentence and exit code 2, never a stack trace. (NFR11 is the page's graceful failure and does not apply) | The person running it is you, not a developer reading code | Letting the error escape: noisy |
| NFR12.8 | `run(argv, io)` takes an optional `io` object with `write(path, text)` and `makeFolder(path)`, defaulting to `fs`. Tests pass fake ones; the real command line uses the defaults | Makes the save testable with no file written | Patching `fs` in tests: fragile |

## Repository Layout for This Unit

| Path | Content |
|---|---|
| `sim/sim.js` | BalanceSimulation (new) |
| `tests/sim.test.js` | Tests of the pieces and the option checks, with small run counts (new) |
| `tests/checks.test.js` | Extended with the text-search checks for `sim/sim.js` (NFR7.2 to NFR7.7) |
| `docs/balance.md` | Written only by `node sim/sim.js --save`, once, when the unit is checked |
| `game.js`, `data.js` | Unchanged |

## Quality Gates for This Unit

- The recorded unit check passes, with at least 80% line coverage on `sim/sim.js` and on the report total.
- The text-search checks in `security-requirements.md` pass.
- Two runs of the real command line with the same seed print identical text (checked by hand once [Q2], and automatically with small counts through the tool's own functions).
- The real command line is run by hand with `--save`, and its exit code and the saved table are recorded in the code summary. A failed target is reported honestly, with the proposals, not hidden.
- No formatter or linter is used (team practices, Code Style).
- The 80% on `sim/sim.js` alone is read by hand from the coverage report at the unit check; the recorded command enforces only the report total (NFR8.2).

## Assumptions & Open Questions

- Running the real tool is the first time the nine targets are checked against the real numbers (requirements, Open Questions). If a target fails, unit 3 does not change `data.js`: it lists proposals for your approval.
- A rough size of the run: 90,000 simulated rounds for the table and 120,000 full runs for the strategies; the rules are small, so this should take seconds, but it is not measured until the tool exists [Q1].
