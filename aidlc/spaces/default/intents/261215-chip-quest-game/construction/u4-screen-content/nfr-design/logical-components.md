# Logical Components: u4-screen-content

The small parts the real Pick, Battle and Result screens are made of and how they connect, so the quality designs in `performance-design.md` and `security-design.md` have a place to live. It is built from the functional spec (`functional-spec.md`), the screen pieces in `frontend-components.md`, the tech stack decisions (`tech-stack-decisions.md`) and the contracts (`contract-summary.md`). It describes decisions, not code. Every number is illustrative.

## Components

| Component | What it does | Uses | Notes |
|---|---|---|---|
| Element helper | Makes an element and sets its words with `textContent` only | The page | The only way text reaches the page (NFR7.4) |
| Bar builder | Makes a labelled stat bar with its number written beside it; sets width and colour through style settings; the scale of each bar comes from the data file's settings, never a literal | Element helper, Data file | Used by chip cards, the catch bar, the battery bar and the comparison rows |
| Pick screen | Job card, three chip cards, Deploy; holds the chosen chip until Deploy | Element helper, Bar builder, the rules' budget gate and Deploy call | The screen keeps the chosen chip [Q1 of the functional design] |
| Battle screen | Builds the Battle screen once and keeps its changing parts in one record | Element helper, Bar builder, Battle updater, Scan handler, Points panel source, Data file | The record (parts, refusal slot, announcement line and the active scan action) is created each time the Battle screen opens and dropped when any screen change happens (together with the pause timer and Scan state, as unit 1 already does); never rebuilt during a round. "Redraws" in the functional spec means this update |
| Failure guard note | The Failure guard wraps every action of every screen, as the Components table below shows for the App | App | Drawn once in the diagram from the App, as in unit 1 |
| Battle updater | Reads the live run and changes only the parts that moved: bar widths, heart symbols, words, log, "Battery low" (shown when battery is at or below the `lowBatteryScans` setting times the chip's power, a display comparison only), the refusal slot, the announcement line and the Scan button state. The points panel is set once when the screen opens and is not touched | The record of parts, Data file | The one place the screen changes after a scan (performance design) |
| Scan handler | Turns one press of Scan or Space into one request to the rules; handles refusals, the 1-second pause and focus | The rules' scan call, Battle updater | Space on this screen only; held key counts once |
| Result screen | Headline, counts, comparison rows with the written version, round score, hint, next button | Element helper, Bar builder, the rules' round result | Round 3 adds the written totals line |
| Points panel source | The rules' read-only score preview | The rules | The screen holds no scoring sum (NFR12.4) |
| Style sheet | Layout, colours, bar and heart looks, 0.2-second width and colour transitions, narrow and wide rules | None | The only place layout and timing live |
| Hint data | Eight hint lines and the fallback line | Data file | Plain data; the rules choose, the screen shows |
| Failure guard | Wraps every action; shows the plain failure message and logs the error | App from unit 1 | Unchanged from unit 1 |
| Checks | Text searches in `tests/checks.test.js` | The three code files | Listed in `security-design.md` |

## Dependencies

```mermaid
graph TD
  App["App (unit 1)"] --> Pick["Pick screen"]
  App --> Battle["Battle screen"]
  App --> Result["Result screen"]
  App --> Guard["Failure guard"]
  Pick --> Elem["Element helper"]
  Pick --> Bars["Bar builder"]
  Battle --> Elem
  Battle --> Bars
  Battle --> Updater["Battle updater"]
  Battle --> Scan["Scan handler"]
  Scan --> Updater
  Result --> Elem
  Result --> Bars
  Bars --> Elem
  Pick --> Rules["Rules (game.js)"]
  Scan --> Rules
  Battle --> Preview["Points panel source: score preview"]
  Preview --> Rules
  Result --> Rules
  Pick --> Data["Data file"]
  Battle --> Data
  Result --> Data
  Result --> Hints["Hint lines (in the data file, chosen by the rules)"]
  Elem --> Style["Style sheet"]
  Bars --> Style
```

<!-- Text fallback: the App draws the Pick, Battle and Result screens and wraps them in the Failure guard. Every screen uses the Element helper; the Pick, Battle and Result screens also use the Bar builder, which itself uses the Element helper. The Battle screen uses the Battle updater and the Scan handler, and the Scan handler uses the updater. The Pick screen, the Scan handler and the Result screen call the rules; the Battle screen reads the score preview, which is part of the rules. The Pick, Battle and Result screens read the data file for job and chip values; only the Result screen shows a hint line, which the rules choose from the data file. The Element helper and the Bar builder rely on the Style sheet for looks and timing. -->

The screens decide no rule; they only call the rules and show the answers. Real file, network and storage calls exist nowhere in these components. Each part can be checked by reading it: the rules and data by automatic tests, the screens by playing the game and the text searches.

## Technology and Quality Controls

| Control | Where it lives | Requirement |
|---|---|---|
| Update only what moved | Battle updater | NFR6.1, NFR11.4 |
| 0.2-second animations, no flashing | Style sheet | NFR6.1 |
| Written meaning beside every bar | Bar builder | NFR6.2 |
| Real buttons, radio group, focus outline | Element helper and Style sheet | NFR6.3 |
| Larger targets and contrast (deferred) | Unit 5 | NFR6.4 |
| Narrow and wide layout | Style sheet | NFR5.1, NFR5.2, NFR11.5 |
| Text only, no network, nothing kept, no style text | Element helper, Style sheet, Checks | NFR7.1 to NFR7.5 |
| Illustrative note and no brand | Page footer, Hint data | NFR7.6, NFR7.7, NFR7.8 |
| Pure score preview | Rules | NFR7.9 |
| Visible refusals and failures, font fallback | Pick screen, Scan handler, Failure guard, Style sheet | NFR11.1, NFR11.2, NFR11.3 |
| Short path, small files, no images | Whole unit | NFR2.1, NFR3.1, NFR3.2, NFR3.3 |
