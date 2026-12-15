# Security Requirements: u3-balance-simulation

What the balance simulation must never do. It is a local Node tool that players never receive, with no network and no stored player data, so the surface is small: what it reads, what it writes, and what ends up in its report. It is built from the functional spec (`functional-spec.md`), the rules (`rules.md`), the requirements (`requirements.md`) and the contracts (`contract-summary.md`), with your answers in `nfr-requirements-questions.md` and the project rules (no personal information, no tracking or analytics calls, nothing outside the project). Each detailed requirement carries its inception ID with a sub-number. Every number is illustrative.

## Requirements

| ID | Requirement | Pass or fail check |
|---|---|---|
| NFR7.1 | The tool collects, holds and prints no personal information. Its only inputs are the data file, the rules file and three command-line options (`--seed`, `--runs`, `--save`) | A test reads every line the report prints for a sample run and finds only game numbers, chip and job names, the seed, the run counts and fixed sentences; a text search of `sim/sim.js` finds none of the whole words `email`, `password`, `username`, `userId`, `cookie` |
| NFR7.2 | The tool makes no network call and starts no other program | A text search of `sim/sim.js` (comments removed) finds none of `fetch`, `XMLHttpRequest`, `WebSocket`, `child_process`, `spawn`, `exec`, `http`, `https`, `net`, `dgram`, `dns`, `worker_threads` |
| NFR7.3 | The tool loads only these modules: `fs` and `path` (built in), `../game.js` and `../data.js`. It loads nothing else and installs nothing | A test lists every `require(` in `sim/sim.js` and finds exactly those four targets |
| NFR7.4 | The tool never changes `game.js` or `data.js`. Number proposals are tried on deep copies of the data and only listed | A test runs a failing-target case and then compares the real data object with a copy taken before, finding no difference; a text search finds the file-writing and removing calls (`writeFile`, `writeFileSync`, `appendFile`, `appendFileSync`, `rename`, `unlink`, `rm`, `rmdir`, `mkdir`, `mkdirSync`) only inside the function `saveReport` and the object `defaultIo` (which `saveReport` never calls directly; it writes only through the `io` it is given) |
| NFR7.5 | The only file the tool ever writes is `docs/balance.md`, only with `--save`. The path is `path.join(__dirname, '..', 'docs', 'balance.md')`, built from the tool's own folder and three literals, never from an option or from text in the data. `saveReport` makes the `docs` folder when missing and writes the report through the `io` object of NFR12.8 | A test with a fake `io` finds exactly one `makeFolder` and one `write`, the write path ending in `docs/balance.md` inside the project folder, with `--save`, and no call without it; the text search finds `__dirname` and the three literals in that one expression and no other path expression with a variable |
| NFR7.6 | The tool builds no code from text: no `eval`, no `new Function` | A text search finds neither |
| NFR7.7 | The report holds no date, time, user name, folder name or machine detail, so it can be published as it is | A test searches a sample report for the working folder path, the home folder name, the words `Date`, `os`, `hostname`, and an ISO date pattern, and finds none; a text search finds no `Date`, `process.env`, `os` module use or `Math.random` (BR1.2). `__dirname` appears only in the save path expression of NFR7.5 and in none of the report text |
| NFR7.8 | Command-line values are checked before use: a seed must be a whole number written in plain digits from 0 to 2,147,483,647 and a run count a whole number from 10,000 to 10,000,000 (no signs, no decimals, no hex), and any unknown option is refused (rule BR6.3). A refusal never prints more than the option's name | Tests: each bad option returns exit code 2 with a one-sentence message that does not repeat the offending value beyond the option name |
| NFR7.9 | Output shows that every chip and number is illustrative | A test finds the sentence "All chips and numbers are illustrative." in every report |

## Notes

- There is no sign-in, role, secret or key anywhere in this unit, so authentication, authorization and secrets handling do not apply.
- The data file is the project's own file and is trusted. A broken one is caught by the data check at start (rule BR1.1), not sanitised as input from a person.
- The saved report is plain Markdown and is published with the repository, so NFR7.7 is a real requirement and not only a tidy-up.
- The text-search checks are tests in `tests/`, in the style of unit 1 and unit 2. Every search is case-sensitive, matches whole words, and runs on the code with comments and the contents of string literals removed, so the report's own prose can use ordinary words. The `require` targets in NFR7.3 are read before the strings are removed. The checks are added to unit 1's `tests/checks.test.js`, as unit 2's were. Each pattern has a sample bad line that proves it matches.

## Assumptions & Open Questions

- The tool needs `fs` only to make the `docs` folder and write one file, and `path` to build that path; `process.argv` and `process.exit` are used for options and the exit code. These are the named exceptions to "reaches nothing outside the project"; the text search lists them.
- `os` and `process.env` are not used. If a later change needs them, this list is changed first.
