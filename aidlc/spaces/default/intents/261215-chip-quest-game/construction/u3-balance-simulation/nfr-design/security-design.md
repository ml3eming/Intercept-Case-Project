# Security Design: u3-balance-simulation

How the balance simulation keeps to the security requirements. It is one local Node tool that players never receive, so the design is a set of fences (what it loads, what it may write, what its report may contain) and the checks that prove them. It is built from the security requirements (`security-requirements.md`), the tech stack decisions (`tech-stack-decisions.md`), the functional spec (`functional-spec.md`) and the contracts (`contract-summary.md`), with your answer in `nfr-design-questions.md` (Q1 B). This library unit has no performance-requirements document (you chose no time target) and no scalability, reliability or observability requirements, so those designs are not produced. Every number is illustrative.

## Approach

| Layer | What it does | Requirement |
|---|---|---|
| 1. Narrow reach | The tool loads exactly four things: `fs`, `path`, `../game.js`, `../data.js`. No network, no other program, no other module. It prints nothing but the report (no progress lines, Q1 B) | NFR7.2, NFR7.3 |
| 2. Read-only on the game | The rules and data are used as they are. Anything tried (a proposed number change) is made on a deep copy of the data and thrown away | NFR7.4 |
| 3. One writer | `saveReport` is the only caller of a write: it is called only with `--save`, builds its path from `__dirname` and three literals, and writes only through the `io` object it is handed, so tests never touch the disk. The real file calls (`fs.writeFileSync`, `fs.mkdirSync`) exist in exactly one other place, a small object named `defaultIo` that the runner hands to `saveReport` when no `io` is given. The write words may appear only inside `saveReport` and `defaultIo` | NFR7.4, NFR7.5, NFR12.8 |
| 4. Clean report | The report is built from game numbers, chip and job names, the seed, the run counts and fixed sentences. It holds no date, time, folder, user or machine detail, and always says everything is illustrative | NFR7.1, NFR7.7, NFR7.9 |
| 5. Checked inputs | Seed and run count are read as plain digits within fixed ranges; unknown options are refused with one sentence naming the option only | NFR7.8 |
| 6. Checks | Text-search tests and shape tests that fail if any fence is removed | all above |

## The Checks

The text-search checks are added to unit 1's `tests/checks.test.js`, in its one list of files and patterns, as unit 2's were. Every search is case-sensitive and matches whole words. Each pattern has a sample bad line that proves it matches.

**Two views of the file.** A small scanner in the test reads `sim/sim.js` one character at a time, knowing line comments, block comments, single and double quoted strings and template strings, so a `//` inside `'http://'` is not taken for a comment. It makes two views:

- **View A**: comments removed, everything else as written. Used for the `require` targets and the one fixed path expression, which need their string literals.
- **View B**: comments removed and the contents of strings removed (a template string's text parts are removed but the code inside `${...}` is kept, so nothing hides in it). Used for every word ban, so the report's own prose can use ordinary words.

`sim/sim.js` holds no regular-expression literals, because a scanner cannot always tell one from a division; a check fails on a `/` that opens a regular expression. A word ban that clashes with a legitimate identifier is resolved by renaming that identifier in the code, never by dropping the word from the list.

| Check | Searches `sim/sim.js` for | Requirement |
|---|---|---|
| No network or other program (view B) | `fetch`, `XMLHttpRequest`, `WebSocket`, `child_process`, `spawn`, `exec`, `http`, `https`, `net`, `dgram`, `dns`, `worker_threads` | NFR7.2 |
| Loads only four modules (view A) | Every `require(` target is exactly one of `fs`, `path`, `../game.js`, `../data.js` | NFR7.3 |
| Writes only in two places (view B) | `writeFile`, `writeFileSync`, `appendFile`, `appendFileSync`, `rename`, `unlink`, `rm`, `rmdir`, `mkdir`, `mkdirSync` appear only inside the functions or objects named `saveReport` and `defaultIo`; and `saveReport` itself contains none of them (it writes only through its `io` argument) | NFR7.4 |
| One fixed path (view A) | The text `path.join(__dirname, '..', 'docs', 'balance.md')` appears exactly once, `__dirname` appears nowhere else, and no other `path.join` or `path.resolve` takes a variable | NFR7.5 |
| No code from text (view B) | `eval`, `new Function` | NFR7.6 |
| No machine or time detail (view B) | `Date`, `process.env`, `Math.random`, `hostname`, and any use of the `os` module | NFR7.7, BR1.2 |
| No personal-data words (view B) | `email`, `password`, `username`, `userId`, `cookie` | NFR7.1 |
| No regular-expression literals (view B) | A `/` whose previous non-space character is one of `(`, `,`, `=`, `:`, `[`, `!`, `&`, `\|`, `?`, `{`, `}`, `;`, or that starts a line (that is where a regular expression can begin; a division follows a name, a number or `)`) | the scanner above |
| Shape tests | A sample report holds only the allowed kinds of line and contains exactly the sentence "All chips and numbers are illustrative."; its text has no working folder path, home folder name, the words `Date`, `os` or `hostname`, or an ISO date pattern; a failing-target case leaves the real data object unchanged; a fake `io` sees one `makeFolder` and one `write` with `--save` and none without; each bad option returns exit code 2 with a short sentence | NFR7.1, NFR7.4, NFR7.5, NFR7.7, NFR7.8, NFR7.9 |

## Threats Considered

| Threat | Why it does not apply, or what stops it |
|---|---|
| A bad option value reaching a path or a shell | Options are never used to build a path or run a program; the seed and run count are checked as digits (layer 5) |
| The data file holding odd values | It is the project's own file and is checked by `checkData` before anything runs (rule BR1.1); the tool never writes it |
| The saved report leaking where it was made | Layer 4 and the checks for NFR7.7 keep any machine detail out; the report is published with the repository |
| The tool overwriting a game file | The only write is the fixed path `docs/balance.md`; the text checks fail on any other write call or path expression |
| A dependency with unwanted behaviour | There are none (NFR7.3); nothing is installed |

## Assumptions & Open Questions

- The word lists are the design's own and may be extended in code generation if a clearly related word is found, never shortened.
- `process.argv` and `process.exit` are used for the options and the exit code; neither is a risk listed above, and the text checks do not ban them.
