# Logical Components: u2-rules-engine

The pieces inside `game.js` and how they fit, so the code can be written and tested part by part. It is built from the security design (`security-design.md`), the security requirements (`security-requirements.md`), the tech stack decisions (`tech-stack-decisions.md`), the functional spec (`functional-spec.md`) and the contracts (`contract-summary.md`). It is a library with no deployed parts: everything below lives in one file and runs inside the player's page or in Node. Every number is illustrative.

## Components

| Component | What it holds | Calls | Notes |
|---|---|---|---|
| Call surface | The public calls: `newRun`, `canMoveTo`, `moveTo`, `canPick`, `startBattle`, `scan`, `roundResult`, `nextRound`, `finalSummary`, `checkData` | The pieces below | The shapes of contract C1; unchanged names from unit 1 |
| Result helpers | `ok`, `refuse`, `need` (throws for a missing argument), `withRun` (copy with changes), `findJob`, `findChip` | None | Exist in unit 1; keep one way to build a result |
| Scan resolver | The four steps of BR1.1 to BR1.4 in order, with the single random draw | `findJob`, `findChip` | Unchanged; the only user of the random function |
| Round scorer | Dollars saved, bonus and score for a finished round (BR3.1, BR3.2) | `findJob`, `findChip` | Pure; used by `roundResult` only |
| Hint picker | Looks up the hint by job and chip key, then the fallback sentence, then empty (BR5.1) | `data.hints`, `data.text` | Missing lists count as empty |
| Tier picker | Chooses the band by the highest lowest score at or below the total, or none (BR4.1) | `data.tiers` | Takes the first band when below all; none when absent |
| Lean counter | Rank totals per stat over the picks, with ties giving 'balanced' (BR5.2) | `data.chips` | Pure; equal values rank the same |
| Text builder | Thousands separators and the two-line share text (BR5.3, BR5.4) | The round names list inside the rules | Written without the browser's language setting |
| Data checker | `checkData` (BR6.2) | `data` only | Returns a list of sentences; never throws for bad data |

## Dependencies

```mermaid
graph TD
  Surface["Call surface"] --> Helpers["Result helpers"]
  Surface --> Scan["Scan resolver"]
  Surface --> Scorer["Round scorer"]
  Surface --> Hint["Hint picker"]
  Surface --> Tier["Tier picker"]
  Surface --> Lean["Lean counter"]
  Surface --> Text["Text builder"]
  Surface --> Checker["Data checker"]
  Scan --> Helpers
  Scorer --> Helpers
```

<!-- Text fallback: the call surface uses the result helpers, the scan resolver, the round scorer, the hint picker, the tier picker, the lean counter, the text builder and the data checker. Only the scan resolver and the round scorer also use the result helpers (`findJob`, `findChip`). None reaches outside the file. -->

The call surface uses every component. The only other dependencies are the scan resolver and the round scorer using the result helpers, which hold no state; none reaches outside the file. Each component is testable alone, with the helpers supplied.

## Failure Domains and Blast Radius

| Failure | Blast radius | Behaviour |
|---|---|---|
| A call with a missing argument | That call only | Throws; found by the tests (NFR7.4, NFR11.1) |
| A refused request | That call only | `ok: false`, the Run unchanged, a fixed sentence |
| An absent tier, hint or leaned-toward sentence | One field of one report | The field is empty; the screens show nothing there; no error |
| A broken data file | Every call that reads it | `checkData` names the problem before play; in the page it would show as a wrong number, caught in the tests |

## Technology and Quality Controls

| ID | Applied where | Measurable check |
|---|---|---|
| NFR12.2 | The loader lines at the end of `game.js` | `require` of `game.js` in Node succeeds in a test; the page plays in a browser (unit 1's play-through, repeated at the unit 2 checkpoint) |

## Assumptions & Open Questions

- The dependency list above is the whole list; a component that needs another not shown here is a design change.
- The text-search checks for these components extend `tests/checks.test.js` (your answer Q1 A in `nfr-design-questions.md`).
- The component names are labels for pieces of one file, not separate files; code generation may group them as it sees fit as long as each stays testable alone.
