# Functional Spec: u6-end-of-game

The Final screen and everything after the third round. All chips and numbers are illustrative. Built from `unit-of-work.md` (u6-end-of-game), `requirements.md` (FR7, FR13, FR16) and `components.md` (ScreenLayer, GameData).

## Scope

- Changes: `ui.js`, `style.css`, `data.js` (tiers and words). `game.js` keeps its rules: `finalSummary`, the tier picker and the screen-move rule are used as they are.
- No outside request, nothing stored, nothing collected.

## Data added to `data.js`

| Item | Content |
|---|---|
| `tiers` | 1 Chip Rookie 0 to 25,499; 2 Chip Picker 25,500 to 26,349; 3 Systems Thinker 26,350 to 26,949; 4 Chip Architect from 26,950 (approved) |
| `needText` on each job | "low power" (Doorbell), "speed" (Robot), "low cost" (Sensors) |
| `text` lines | `leaned-speed`, `leaned-accuracy`, `leaned-power`, `leaned-cost`, `leaned-balanced`, each one sentence starting "Your picks leaned toward"; the Halden card line "Halden H2 is one of the H-Series chips." |

Shapes: a tier is `{ tierNumber, name, lowestScore, highestScore }` (the top tier has no `highestScore`). The Halden card line has `textKey` `halden-card`. `settings.copiedMillis` is 2000 (the "Copied" time). The five sentences are:

| textKey | Text |
|---|---|
| `leaned-speed` | Your picks leaned toward speed. |
| `leaned-accuracy` | Your picks leaned toward accuracy. |
| `leaned-power` | Your picks leaned toward low power. |
| `leaned-cost` | Your picks leaned toward low cost. |
| `leaned-balanced` | Your picks leaned toward no single stat. |

## Existing tests that the new data changes

Seven tests in `tests/scoring.test.js` assume `data.js` has no tiers or leaned sentences: their test data (the made-up data, or for those that use the real data a copy of it) must first clear the real tiers and `leaned-` lines, with their assertions unchanged. One test in `tests/sim.test.js` expects no `data.tiers`: it changes to expect the four approved bands. No other assertion is changed or weakened.

## Final screen, in reading order

1. Heading (h1): "X of 3 jobs done", from the summary.
2. Score with thousands separators and the word "points"; the tier badge with the tier name.
3. Tier bar: four equal parts in order, each with its name. The player's part is marked by a filled background, a border and the words "you are here", never by colour alone. It carries no numbers.
4. Share score control, its status, and the fallback text box.
5. "Round by round" (h2): one row per round with the job name (from `data.js`), chip name, what the job needed, dollars saved and points. A lost round shows "none" for dollars saved and 0 points. The points add up to the score.
6. The leaned line (left out if empty).
7. Halden card: the card line and a See chips control.
8. The bottom action bar with Play again.

## Rules

- **Tier.** Chosen by score only (the person's choice). Zero wins gives score 0 and Chip Rookie. **Departure from FR7:** a lucky Pebble B1 win in the Sensors round (75,500 or more) reaches Chip Architect without all three jobs done.
- **Share.** Press copies the summary's share text as it is: "Chip Quest 🔋 <score> pts (<tier>)" and a second line of one square per round (green won, red lost) followed by the round names. On success the button reads "Copied" for `settings.copiedMillis` (2 seconds), then "Share score" again. A status line announces "Copied to the clipboard".
- **Copy refused or unavailable.** If the browser has no clipboard function or refuses, a labelled text box appears below the button. It is not a form field: it is a block element (`pre`, wrapping kept, `tabindex` 0, a `group` role and an accessible name "Share text"), so the line break survives and the existing privacy checks on form fields stay unchanged. It receives focus with its text selected. The status line says "Copy did not work. Select the text below and copy it." Pressing Share score again tries again; if it works the box is removed.
- **Leaving the screen** cancels the "Copied" timer; a late copy result for an old screen is ignored.
- **See chips.** A button with `aria-expanded`. It shows and hides, on the same screen, the three chips with speed, accuracy, power per scan and cost, read from `data.js`. No link leaves the page.
- **Play again.** Goes to Title with a new run; nothing carries over (3 hearts, full battery, no score).
- **Other moves.** Only Title is allowed from Final, as the rules already say.
- **Brand.** Halden appears only as the footer, the H2 chip and this card. No pop-up and no sales copy.

## Focus and keyboard

On arrival focus is on Share score without moving the page, and the window starts at the top. Tab order: Share score, text box when shown, See chips, Play again. This differs from the interaction spec's order (Share score, Play again, See chips) because Play again sits in the bottom bar. Enter or Space presses a button; a held key counts once.

## Errors

A summary that is refused (run not over) or a data error uses the existing page-failure message. A clipboard failure is handled by the text box and is never silent.
