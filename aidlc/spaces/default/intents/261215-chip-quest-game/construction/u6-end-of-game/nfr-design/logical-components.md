# Logical Components: u6-end-of-game

Built to the stack in `tech-stack-decisions.md`, using only what `contract-summary.md` already offers.

| Component | Where | Does | Depends on |
|---|---|---|---|
| Final screen drawer | `ui.js` | Reads the summary once and builds the screen | `finalSummary`, `data` |
| Tier bar | `ui.js`, `style.css` | Four named parts, marks the player's | `data.tiers` |
| Round list | `ui.js`, `style.css` | One row per stored round result | summary rounds, `data.jobs`, `data.chips` |
| Share control | `ui.js` | Copies; "Copied" timer; fallback block | clipboard, summary |
| Halden card | `ui.js` | Shows and hides the three chips | `data.chips` |
| Words and limits | `data.js` | Tiers, need words, leaned sentences, card line, copied time | none |

No service, store or background process is added.

## Data needed from the data file

Tier shape `{ tierNumber, name, lowestScore, highestScore }`, `needText` per job, the `leaned-` and `halden-card` text lines, `settings.copiedMillis`. All screen words that vary by client (tier names, need words, card line, leaned sentences) live there; fixed control labels stay in `ui.js`.
