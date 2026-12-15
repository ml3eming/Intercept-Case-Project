# Functional Spec: u1-thin-slice

How the thin slice behaves: the smallest working version of the whole game, built first to prove the pieces connect before the real features go in. A player can open the page, press Play, pick a chip, scan until the round ends and reach the Result screen. This spec is the source of truth for the screen flow, the first rules and the data file of this unit. It is built from the unit definition (`unit-of-work.md`), the story map (`unit-of-work-story-map.md`), the stories (`stories.md`), the requirements (`requirements.md`), the component catalogue (`components.md`), the contracts (`contract-summary.md`) and your answers in `functional-design-questions.md` ([Q1] to [Q6]). Every number is illustrative.

The unit is a `ui` unit, so it has no `entities.md` or `rules.md`: the data shapes and the first rules are written here, and the screen pieces are in `frontend-components.md`.

## What This Unit Builds

| Part | Component | In this unit |
|---|---|---|
| `data.js` | GameData | The three chips, three jobs and settings, plus the few fixed sentences the shells need |
| `game.js` | RulesEngine | The six-screen move rule, the budget gate, and one real scan (speed, accuracy, power, check) |
| `ui.js` | ScreenLayer | The six screens, the shared pieces, the tracking stub and the page-failure message |
| `index.html`, `style.css` | (static files) | The page, the fonts, the colours and the basic layout |
| `tests/` | (verifies RulesEngine) | Tests for the first rules, written straight after them (test-after) |

Not in this unit: scoring, hints, tiers, the share text, the leaned-toward line, the data check, the real Pick, Battle, Result and Final contents, the phone layouts and the accessibility pass. They belong to U2, U4, U5 and U6.

## Page and Files

- `index.html` at the repository root holds one page with a single mount area for the screens, a small footer, a "needs JavaScript" note for browsers with scripts off, and three script tags in this order: `data.js`, `game.js`, `ui.js` (FR21, NFR12).
- A viewport meta tag, the page language (`lang="en"`) and a title ("Chip Quest") are present.
- Google Fonts (Space Grotesk and Inter) are requested from the page with a fallback to the browser's own fonts. This is the only outside request (FR18, NFR7; AC7.3.1).
- No framework, no build step, no cookies, no storage and no forms (NFR7, NFR12; AC7.3.2).
- The game's own files stay well under 500 KB in total and need no image files: the chips are plain coloured blocks (AC1.1.3; FR17).

## How the Files Load [Q1]

Each file is a plain script that adds its pieces to one shared name, `ChipQuest`, so it works when `index.html` is opened from a folder and on GitHub Pages. In `game.js` and `data.js`, a short two-line guard also exports the same pieces when the file runs in Node, so the tests load them directly with `require` and no build step.

```
// last lines of game.js (and data.js)
var root = (typeof window !== 'undefined') ? window : globalThis;
root.ChipQuest = Object.assign(root.ChipQuest || {}, { rules: rules });
if (typeof module !== 'undefined') { module.exports = rules; }
```

`game.js` never reads `window`, `document` or `data.js` (ADR-002; NFR8). The screens read the data once and hand it to every rules call.

## The Data File in This Unit (contract C2)

All numbers live here and nowhere else (FR1.2). Types are fixed as follows.

| Field | Type | Rule |
|---|---|---|
| `chips[].chipId` | text | `pebble`, `halden`, `blazer`; unique |
| `chips[].name` | text | "Pebble B1", "Halden H2", "Blazer X" |
| `chips[].speed` | whole number | 3, 5, 9 |
| `chips[].accuracy` | whole number, a percentage | 60, 80, 90; the roll hits when the random number is below accuracy / 100 |
| `chips[].power` | whole number | 3, 2, 7 (battery used per scan) |
| `chips[].cost` | whole number of dollars | 1, 3, 8 |
| `chips[].colour` | text, `#RRGGBB` | `#A78BFA`, `#4FD1C5`, `#FF6B4A` |
| `jobs[]` | as the C2 example | Three jobs in order: jobNumber 1 to 3; `battery`, `budgetPerDevice`, `devices`, `threatSpeed`, `catchesToWin` are whole numbers; `threatName` and `name` are text |
| `settings` | one object | `startingHearts` 3 and `lowBatteryScans` 2 are used now; `winPoints` 500 and `pointsPerDollarSaved` 50 are stored now and used by U2 |
| `text[]` | list of `{ textKey, text }` | `loss-hearts` "Too many threats got through"; `loss-battery` "Battery died"; `win-headline` "YOU WON"; `loss-headline` "YOU LOST"; `page-failure` "Something went wrong. Reload the page." |

Decisions:

- Accuracy is stored as a whole-number percentage, as in the contract example, so the file reads like the brief (60 not 0.6).
- `settings` has no `settingsId`: there is exactly one, so an identifier would never be used. This settles the contract's open point; adding one later is an additive change.
- No chip speed (3, 5, 9) equals a threat speed (4, 8, 2). The check that keeps it so (`checkData`) is U2's work; until then the first tests assert it directly.
- `tiers` and `hints` are not in the file yet. U4 adds the hints and U6 the tiers; adding them changes nothing built here.

## The First Rules (contract C1, minimal version)

`game.js` provides the calls below in the same shapes as C1, so U2 replaces what is inside and not the shape (contract-design Q2). Every call takes the state and the data and returns `{ ok: true, state, report }` or `{ ok: false, state, reason }` with the state unchanged. A call with a missing argument throws, and only that does.

| Call | Does in this unit |
|---|---|
| `newRun(data)` | A new Run on the Title screen: round 1, no picks, no results, no Battle |
| `canMoveTo(run, screen)` | True when the pair (current screen, requested screen) is one of the six allowed moves |
| `moveTo(run, screen, data)` | Makes the four plain moves: Title to How to play, How to play to Pick, Battle to Result (only when the round has ended), Final to Title. Refuses the other two with the reason "Use Deploy" or "Use Next round", and refuses everything else with "That move is not allowed" |
| `canPick(data, jobNumber, chipId)` | The budget gate: ok when the chip's cost is not above the job's budget per device, otherwise a refusal "Over budget: $N allowed" |
| `startBattle(run, data, chipId)` | Pick to Battle: checks the budget gate, records the pick, and returns the Run on the Battle screen with a new Battle |
| `scan(run, data, random)` | One scan as described below |
| `roundResult(run, data)` | For a finished round: outcome, reason, scans, catches and battery used (no score or hint yet) |
| `nextRound(run, data)` | Result to Pick for rounds 1 and 2, or to Final after round 3 |
| `finalSummary(run, data)` | Only `jobsDone` (the number of rounds won) in this unit |

### The Run and the Battle (shapes in this unit)

| Field | Type | Meaning |
|---|---|---|
| `Run.currentScreen` | one of `title`, `howto`, `pick`, `battle`, `result`, `final` | Where the player is |
| `Run.roundNumber` | 1 to 3 | The current job |
| `Run.picks` | list of chip identifiers | One per started round |
| `Run.roundResults` | list of round results | One per finished round |
| `Run.battle` | Battle or empty | The live battle; empty outside the Battle and Result screens |
| `Battle.hearts` | whole number, 0 to 3 | Starts at `startingHearts` |
| `Battle.battery` | whole number | Starts at the job's battery |
| `Battle.catches` | whole number | Starts at 0 |
| `Battle.scans` | whole number | Starts at 0 |
| `Battle.log` | list of text lines | Newest last; one line per scan |
| `Battle.outcome` | `playing`, `won` or `lost` | Starts at `playing` |
| `Battle.reason` | text key or empty | `loss-hearts` or `loss-battery` for a loss |

There is no `runId` in this unit: only one run exists at a time and nothing is stored, so nothing needs to tell runs apart. U2 may add one if the simulation needs it (an additive change).

### One scan (FR4, in the fixed order)

```
scan(run, data, random):
  if no battle or outcome is not playing -> refuse "The round is over"   // FR4.7
  1 speed:    if job.threatSpeed > chip.speed -> hearts - 1
  2 accuracy: if random() < chip.accuracy / 100 -> catches + 1   // one call per scan
  3 power:    battery - chip.power
  4 check:    scans + 1; append the log line
              if catches >= job.catchesToWin -> outcome won          // win first, FR4.6
              else if hearts <= 0            -> lost, reason loss-hearts
              else if battery < chip.power   -> lost, reason loss-battery
```

- The roll is made even on a scan that costs the last heart; the check comes last, so a scan that reaches the target while emptying hearts or battery is a win (AC4.3.4).
- The report of a scan holds `scanNumber`, `hit` (true or false), `heartLost` (true or false), `batteryUsed` and `line`. The line reads "Scan N: caught" or "Scan N: missed", with ", lost a heart" added when a heart was lost. The log and the catch count come from the same result, so they cannot disagree (AC4.2.3). U4 may refine the wording without changing the fields.
- The random function is called once per accepted scan and not at all for a refused one (contract C3).

## Screen Flow (FR8)

```mermaid
stateDiagram-v2
  [*] --> Title
  Title --> HowToPlay: Play
  HowToPlay --> Pick: Start round 1 or Skip
  Pick --> Battle: Deploy
  Battle --> Result: round ends, after 1 second
  Result --> Pick: Next round (rounds 1 and 2)
  Result --> Final: See your result (after round 3)
  Final --> Title: Play again
```

<!-- Text fallback: Title goes to How to play (Play); How to play goes to Pick (Start round 1 or Skip); Pick goes to Battle (Deploy); Battle goes to Result (the round ends, then 1 second); Result goes to Pick for rounds 1 and 2 (Next round) or to Final after round 3 (See your result); Final goes to Title (Play again). No other move exists. -->

- Only these six moves are offered as controls, and the rules refuse any other (AC6.4.3).
- **Play again** asks `canMoveTo(run, 'title')`; when allowed, the screens replace the live Run with `newRun(data)`, so hearts, battery and picks start fresh and no score carries over (contract-design open point settled; AC6.4.1, AC6.4.2 are finished by U6).
- **Battle to Result** is triggered by the screens: when a scan returns a round that has ended, Scan is disabled and keeps focus for 1 second, then the screens call `moveTo(run, 'result')`. The rules refuse this move while the outcome is still `playing`.
- The browser's Back button has no special behaviour [Q5]: screens do not change the web address, so Back leaves the game like any page, and a reload returns to the Title screen with nothing saved.

## Screens in This Unit

| Screen | Heading (h1) | Shows | Controls | Focus on arrival |
|---|---|---|---|---|
| Title | "Chip Quest" | The hook line ("Your doorbell camera runs on one small battery... Which chip would you trust with it?"), three plain chip blocks in the chip colours, "No sign-up. Nothing saved." | Play | Play |
| How to play | "How to play" | Three numbered steps, one line each for speed, accuracy, power and cost, and the score rule, all as in `mockups.md` | Skip, Start round 1 | Skip |
| Pick (shell) | "Round N of 3: job name" | Budget per device; three plain chip choices (name and cost) as radio buttons; an over-budget choice is disabled and shows "Over budget: $N allowed" | Deploy ("Pick a chip first" and disabled until an affordable chip is chosen) | The first chip choice |
| Battle (shell) | The job name | The chosen chip; "Caught: N of T"; "Hearts: N of 3"; "Battery: N of M" as text | Scan ("Scan (uses N battery)"); Space also scans on this screen only | Scan |
| Result (shell) | "Round N: YOU WON" or "Round N: YOU LOST" | A loss names its reason; scans, catches and battery used as text | Next round, or See your result after round 3 | The next button |
| Final (shell) | "X of 3 jobs done" | The count of rounds won, from `finalSummary` | Play again | Play again |

Every screen also shows the footer: "Numbers and chips are illustrative." and "Presented by Halden Microsystems" (FR15, FR16). No screen has a pop-up, a form or sales copy (AC6.3.3, AC7.3.2). Real Pick, Battle, Result and Final contents replace the shells in U4 and U6, and the Final screen's Share, round list and Halden card come in U6.

### Keyboard

- Every control is a real `<button>` (the chip choices are native radio inputs with labels), so Enter and Space work as normal on every screen.
- Space triggers Scan only while the Battle screen is active. A press whose target is the Scan button itself is handled once, by the button, and a held key makes only one scan (`interaction-spec.md`; AC4.4.1, AC4.4.2).
- Focus moves as the table above lists whenever the screen changes, and the h1 is read first.

## The Workflow: One Round (the verification path)

1. The page loads `data.js`, `game.js` and `ui.js`; the screens read the data and start with `newRun(data)` on the Title screen.
2. The player presses **Play**: the rules allow Title to How to play.
3. The player presses **Skip** or **Start round 1**: the rules allow How to play to Pick for round 1.
4. The player chooses a chip. `canPick` answers for each chip; over-budget chips are disabled with their reason in words. Deploy becomes available.
5. The player presses **Deploy**: `startBattle` checks the budget gate and returns the Run on the Battle screen with 3 hearts, full battery and 0 catches.
6. The player presses **Scan** (or Space) repeatedly: each press calls `scan` with the browser's random function and shows the new numbers. A press after the round ends changes nothing.
7. When the round ends, Scan is disabled for 1 second; then `moveTo(run, 'result')` shows the Result screen with `roundResult`.
8. The player presses **Next round**: `nextRound` returns the Pick screen for round 2 (or the Final screen after round 3).
9. After round 3, **See your result** shows the Final shell and **Play again** starts a fresh run on the Title screen.

## Errors and Edge Cases

| Condition | What happens |
|---|---|
| A script fails to load or throws while starting or acting [Q6] | The page shows "Something went wrong. Reload the page." in the main area, and the error is written to the console, so a bad publish is noticed at once (NFR11) |
| Scripts are switched off in the browser | A plain "This game needs JavaScript" note is shown |
| Fonts fail to load | The browser's own fonts are used; the layout is the same (AC3.2.3, NFR11) |
| A move that is not one of the six | Refused with its reason; the screen does not change |
| Scan pressed twice quickly, or Space held | The first scan counts; presses after the round ends do nothing |
| Chip over budget chosen by a script or a stray key | `startBattle` refuses it with "Over budget: $N allowed" |
| Page reloaded mid-run | The Title screen; nothing is saved |
| Phone turned mid-battle | The state is held in the one live Run, so nothing resets (the layout change itself is U5's work) |

## The Tracking Stub (contract C5)

`track(event, details)` writes one line to the browser console and does nothing else: no network call, no storage, and it never throws. This unit calls it for `play`, `deploy`, `scan`, `round-end`, `next-round` and `play-again` (the final list is for U7's README). It collects no personal information (AC7.3.4; project rules).

## Tests for This Unit (test-after)

Written straight after each rule, run in Node with a seeded random function, and covering the happy path and at least two error cases each (construction rules):

- The move rule: all six moves are allowed, and a sample of other pairs is refused with the screen unchanged.
- The budget gate: Blazer X refused in round 3 with "Over budget: $4 allowed"; all three allowed in round 1.
- One scan: Halden H2 against Doorbell loses no heart and uses 2 battery; Pebble B1 loses 1 heart before the roll; a miss adds no catch and still spends the scan.
- The check: a win, a loss on hearts, a loss on battery, a win on the same scan that empties hearts or battery (win first), and a scan after the round ended being refused.
- The data: no chip speed equals a threat speed, and the three jobs are in order.

The page and its screens are checked by playing one round through in a browser (team practices). The checks the engine runs for this unit are the recorded verification command and that play-through.

## Story Coverage

| Acceptance criteria | Where this spec covers them |
|---|---|
| AC1.1.1 to AC1.1.4 | Page and Files (load, size, Title content); Screens (Title); Screen Flow (Play to How to play) |
| AC2.1.1 to AC2.1.4 | Screens (How to play); Screen Flow; The Workflow (Play then Skip reaches the first round in two presses) |
| AC6.3.1, AC6.3.3 | Screens (the footer only; no pop-up or sales copy); the Halden H2 chip is a normal chip choice |
| AC6.3.2 | Handed to U6 (the Halden card on the Final screen) |
| AC7.3.1, AC7.3.2 | Page and Files (the only outside request is for fonts; no forms or storage) |
| AC7.3.3, AC7.3.4 | Screens (the illustrative note on every screen); The Tracking Stub |

## Assumptions & Open Questions

- The Result headline wording ("Round N: YOU WON" and "YOU LOST") and the scan log line wording are working text taken from the mockups; U4 may refine them additively.
- The 1-second pause after a round ends is the mockups' working value, not in the brief.
- AC1.1.1 (playable within 3 seconds) and AC2.1.4 (first-time player reaches round 1 in under 30 seconds) are timed on real devices and with real playtesters in U7; this design keeps both easy by needing no images, no framework and two presses (Play, then Skip).
- The Halden footer is shown on every screen as a small line, a reading of "as a small footer elsewhere" in the mockups; U6 adds the Halden card on the Final screen.
- The exact event list for the tracking stub is not final; U7 lists it in the README.
