# Tech Stack Decisions: u2-rules-engine

The technology unit 2 uses and why. This unit adds no new technology: it finishes `game.js` in the stack unit 1 chose. It is built from the functional spec (`functional-spec.md`), the rules (`rules.md`), the requirements (`requirements.md`) and the contracts (`contract-summary.md`), with your answers in `nfr-requirements-questions.md` ([Q1] to [Q3]) and the team practices. Each detailed requirement carries its inception ID with a sub-number. Every number is illustrative.

## Decisions

| ID | Choice | Why | Alternative rejected |
|---|---|---|---|
| NFR12.1 | Plain JavaScript in the existing `game.js`; no framework, no package, no build step | The brief and your practices; unit 1 already works this way | A rules library or a state-machine package: a dependency for a few hundred lines |
| NFR12.2 | The same classic-script loading as unit 1: pieces added to the shared `ChipQuest` name, with a short guard so Node can `require` the file | Works from a folder, on GitHub Pages and in Node tests with no build step | Browser modules: cannot be opened from a folder |
| NFR12.3 | Node's built-in test runner and coverage report, in `tests/`, with the command you approved: `node --test --experimental-test-coverage --test-coverage-lines=80 tests/` | No install, no packages | A test package: an install step for no gain |
| NFR8.1 | `game.js` stays pure: state in, state out, no page access, no loading of `data.js`, the random function passed in (ADR-002) | The tests and the simulation use it with no browser | Rules that read the data file themselves: untestable without a page |
| NFR8.2 | Line coverage of `game.js` at least 80%, enforced by the recorded command on the report total, and the per-file figure read from the report at each unit. No stricter target [Q2] | Your practices; the thin slice already reached 100% | A 95% target on `game.js` alone: more to keep, no one asked for it |
| NFR8.3 | The tests inject a seeded random function that they define themselves; unit 3 writes its own for the simulation [Q1] | Keeps this unit's test files self-contained | One shared helper file: one source of truth, but a file outside this unit's tests |
| NFR9.1 | Every tunable number is read from the data file; the rules hold no chip, job, score or setting number as a literal. The only literals in the rules are structural (the six screen names, the three fixed round names, the squares and the rank points 1 to 3) | Lets another client be swapped in by editing the data file (FR1.2) | Numbers in the rules: harder to rebalance |
| NFR4.1 | The rules run in the latest two major versions of Chrome and Safari, and in Node 26.12.0 for the tests | The brief and the requirements | Other runtimes: not tested |
| NFR4.2 | Only standard language features those browsers support without a flag (`const`, `let`, arrow functions, `Object.assign`, array methods). No optional chaining or newer syntax that older Safari may lack | Keeps the file working on an iPhone with no converter | Newer syntax: risk on an iPhone |
| NFR11.1 | A refusal never throws and never changes the Run; the only call that throws is one with a missing argument (contract C1) | The game never stops on a bad request; mistakes in the code are found by the tests | Throwing for every bad request: the screens would need to catch each one |

## Repository Layout for This Unit

| Path | Content |
|---|---|
| `game.js` | RulesEngine, completed |
| `tests/rules.test.js` and new test files named for the part they test | Tests for scoring, tiers, hints, the leaned-toward line, the share text and the data check, plus updates to unit 1's tests |
| `data.js` | Unchanged by this unit |

## Quality Gates for This Unit

- The recorded unit check passes, with at least 80% line coverage on `game.js` (NFR8.2).
- The text-search checks for `game.js` in `security-requirements.md` pass (NFR7.1 to NFR7.6, NFR9.1). For NFR9.1 the number search ignores the structural literals 0, 1, 2 and 3 (rank points, array positions), and finds no other data-file number written in `game.js`.
- A test loads `game.js` in Node with no page (NFR8.1), and the whole suite passes under the recorded command in Node 26.12.0 (NFR4.1).
- A search of `game.js` finds none of the syntax newer than the target browsers allow, such as `?.` and `??` (NFR4.2).
- Each refusal case in `functional-spec.md` returns `ok: false` with the Run unchanged, and only a missing argument throws (NFR11.1).
- Every worked example in `functional-spec.md` is a test.
- No formatter or linter is used (team practices, Code Style).

## Assumptions & Open Questions

- No speed target is set for the rules [Q3]. Unit 3 measures the whole simulation (at least 10,000 runs for each chip in each round) and raises it if it is slow.
- Two separate seeded generators [Q1] could differ in their sequence. Unit 3's "identical tables for the same seed" check covers the simulation only; this unit's tests use their own generator and do not depend on matching it.
