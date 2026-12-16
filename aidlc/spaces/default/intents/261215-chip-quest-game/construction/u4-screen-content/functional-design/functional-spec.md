# Functional Spec: u4-screen-content

How the real Pick, Battle and Result screens behave. They replace the plain shells built in unit 1 and use the finished rules from unit 2. This spec is the source of truth for what each of the three screens shows, in what order, and what the player can do on it. It is built from the unit definition (`unit-of-work.md`), the story map (`unit-of-work-story-map.md`), the stories (`stories.md`), the requirements (`requirements.md`), the component catalogue (`components.md`), the contracts (`contract-summary.md`), the mockups (`mockups.md`), the interaction spec (`interaction-spec.md`) and your answers in `functional-design-questions.md` ([Q1] to [Q4]). Every number is illustrative.

The unit is a `ui` unit, so it has no `entities.md` or `rules.md`. It decides no rule: the budget gate, the scan, the win and lose checks, the scoring and the hint choice all stay in the rules (`game.js`, unit 2). The screen pieces are in `frontend-components.md`. This unit has no performance-requirements document of its own: the only timing targets are the 0.3-second feedback and the 1-second pause below, which come from the interaction spec.

## What This Unit Builds

| Part | Component | In this unit |
|---|---|---|
| `ui.js` | ScreenLayer | The real Pick, Battle and Result screens, replacing the shells |
| `style.css` | ScreenLayer | The look of the job card, chip cards, stat bars, hearts, battery bar, log, points panel and comparison bars, and a simple narrow-screen fallback [Q2] |
| `data.js` | GameData | The eight hint lines and the fallback line, and the four bar scales (10, 100, 10, 10) as plain numbers in the settings, so the screen writes no data number as a literal; nothing else in the data file changes. "Battery low" is shown when the battery is at or below the existing `lowBatteryScans` setting times the chosen chip's power; the screen only compares these two numbers for display and no rule depends on it |
| `game.js` | RulesEngine | One new read-only function that previews the win score for the chosen chip before a round starts (the Battle screen's points panel). You approved this addition. No existing rule or number changes; the function is tested like the rest of the rules |

Not in this unit: the Final screen (unit 6); the fixed bottom action bar, compact stat bars, the sideways-phone rules and the full accessibility checklist (unit 5, [Q2]); any change to an existing rule or number.

## Screen Flow Used Here

Only these moves exist, as in unit 1: Pick to Battle (Deploy), Battle to Result (the round ends, after a 1-second pause), Result to Pick (Next round, rounds 1 and 2) and Result to Final (See your result, round 3). The screens offer no control for any other move; every move is checked by the rules.

## The Pick Screen (US3.1 to US3.3)

Heading (h1): "Round N of 3: job name". Focus on arrival: the first selectable chip.

**The job card** shows, from the data file for the current round: battery, budget per device, number of devices, the threat's name and speed, the catches needed to win, and the bonus rule "50 points per $1 saved in total, only if you win" (AC3.1.1 to AC3.1.4). Round 3 shows 500 devices and the $2,000 total next to the $4 budget per device. No job value is written in the screen file; all come from the data file.

**The three chip cards** (a radio group; one choice at a time) each show:

- the chip's plain colour block (decoration, empty alt text) and its name;
- four stat bars with the number written beside each: Speed (out of 10), Accuracy (out of 100%), "Uses" for power (out of 10) and "Costs" for cost (out of $10) (AC3.2.1). Speed and accuracy bars are in the accent colour; "Uses" and "Costs" are in warning orange and carry those words, so colour is never the only signal. A longer bar always means more;
- a Select control and, when chosen, a tick mark and the word "Selected".

**Over-budget chips** (round 3, Blazer X): greyed, not selectable, with the words "Over budget: $4 allowed" taken from the rules' own answer, not written again in the screen (AC3.3.1). In rounds 1 and 2 all three can be chosen (AC3.3.2).

**Deploy** is disabled with the words "Pick a chip first" until an affordable chip is chosen (AC3.3.3). Pressing it hands the chosen chip to the rules; the Battle screen then appears (AC3.3.4). **Who remembers the choice [Q1]:** the screen keeps it and the rules hear of it only when Deploy is pressed; it is cleared whenever the screen leaves Pick. The points panel is not shown on Pick, so nothing else needs the chosen chip before Deploy.

**Narrow screens [Q2]:** below the mockups' breakpoint (under 700 pixels wide, or under 500 pixels tall at any width) the job card and the three cards stack in one column. The fixed bottom bar and the compact cards (two lines of two stats) are unit 5's work.

## The Battle Screen (US4.1 to US4.4)

Heading (h1): the job name. Focus on arrival: the Scan button.

| Part | What it shows |
|---|---|
| Threat | The threat's name; "Caught: N of T" in words with a progress bar (AC4.2.1) |
| Who acts first | One line from the two speeds, for example "You act first: speed 5 vs 4" or "The threat acts first: speed 3 vs 4" (a heart is lost each scan). The two speeds are never equal (data check) |
| Your chip | The chip's name and colour block; "Hearts: N of 3" in words with three heart symbols, lost hearts drawn as empty outlines (AC4.2.1, AC4.1.3) |
| Battery | "Battery: N of M" in words with a bar. At or below the cost of `lowBatteryScans` scans (2, from the data file) for the chosen chip the bar turns warning orange and the words "Battery low" appear beside it (AC4.2.2) |
| Log (laptop only) | The last five scans, newest first, for example "Scan 2: caught" or "Scan 3: missed, lost a heart". Each line is the rules' own line, so the log and the catch count cannot disagree (AC4.2.3) |
| Points panel (laptop only) | "If you win this round": 500, then dollars saved in total times 50, then the total, taken from the new read-only preview function in the rules (see below), never worked out by the screen. It is set when the Battle screen opens and does not move during the fight (AC4.2.4). With Halden H2 in round 3 it reads "$500 saved x 50 = 25,000, total 25,500" |
| Scan button | "Scan (uses N battery)" with the chip's own power number |

**The preview function (approved addition to the rules).** Today the rules give the bonus figures only once a round is over. This unit adds one read-only function, `previewScore(run, data)`, that answers for the chip chosen for the current round: the base points, dollars saved in total, the bonus, the total and each of those written with thousands separators. It uses the same scoring sum as the real round result (so there is one scoring rule, not two), changes no state, and refuses with a plain reason when no chip has been deployed. The round result is unchanged. The screen never repeats the scoring sum.

**One scan** = one press of Scan or one press of Space. The screen sends one request to the rules with the browser's random function and redraws every part from the result: catch bar, heart, battery bar, log line (AC4.1.1, AC4.1.2, AC4.1.4). A miss adds no catch and the scan is still spent. The change takes under 0.3 seconds and nothing flashes more than 3 times a second; the only motion is the bar, heart and battery changes.

**When the round ends** (win or loss), Scan is marked disabled with `aria-disabled` (not removed or really disabled) so it keeps keyboard focus, further presses and held Space do nothing (AC4.1.5), the final state stays on screen for 1 second, then the Result screen opens.

**Keys (US4.4):** Space scans on this screen only. A press aimed at a button is left to that button, so one press gives exactly one scan; a held key counts once (AC4.4.1). On every other screen Space only activates the control in focus (AC4.4.2). Every step from Title to the end can be done with the keyboard alone (AC4.4.3; unit 5 checks it again).

**Narrow screens [Q2]:** under 700 pixels wide, or under 500 pixels tall at any width, the log and the points panel are hidden, and everything else stacks in one column.

## The Result Screen (US5.1, US5.2)

Heading (h1): "Round N: YOU WON" or "Round N: YOU LOST". Focus on arrival: the Next round button (or See your result).

- A loss names its reason in words: "Too many threats got through" or "Battery died", taken from the rules' own text (AC4.3.1, AC4.3.2, AC5.1.2).
- Three counts: Scans, Catches and Battery used (AC5.1.1).
- **What the job needed against what you brought** (three rows, each with a bar and the number): battery needed against battery used; the threat's speed against your chip's speed; budget per device against the chip's cost. Each row is also written as text underneath, for example "Needed battery 30, you used 12. Needed speed above 4, you had 5. Budget $10, you spent $3." so the comparison works without seeing the bars (AC5.1.3).
- **Round 3 money [Q3]:** the rows stay per device (budget $4, spent $3 with Halden H2). One extra written line gives the totals, for example "500 devices: budget $2,000, spent $1,500, saved $500". Rounds 1 and 2 have one device and need no extra line. The totals line is display arithmetic only (budget per device times devices, and the chip's cost times devices, from the data file; "saved" is the rules' own dollars-saved figure). Numbers of 1,000 or more are written with a comma between each group of three digits by a fixed rule in the page, never by the browser's language setting, so the line reads the same on every device. No scoring rule is repeated here.
- **Round score:** "Round score: 500 + 350 = 850 points" on a win, and "Round score: 0 points" on a loss with no bonus line (AC5.2.1 to AC5.2.4). Round 3 with Halden H2 reads 500 + 25,000 = 25,500 with a thousands separator (AC5.2.3). There is no retry inside a run; only Play again starts a new run, and the Result screen offers no retry control (AC5.2.5).
- **One hint line**, taken from the rules' hint answer (below).
- The button reads "Next round" in rounds 1 and 2, leading to the next Pick screen, and "See your result" after round 3, leading to the Final screen (AC5.1.4, AC5.1.5).

## The Hints

The rules choose the hint line for the job and chip pair that was played, from a list in the data file (BR5.1 in unit 2). The data shape the rules already expect, and this unit now writes, is:

- `data.hints`: a list of entries, each with a `hintKey` made of the job number, a dash and the chip id (for example `1-halden`, `3-pebble`) and a `text`: one for each of the eight playable pairs;
- one text line with the key `hint-fallback` in the existing `data.text` list, used when a pair has no entry, so the hint line is never empty.

The lines are the ones in `mockups.md`:

| Pair | Hint line |
|---|---|
| 1 Pebble B1 | Pebble was slower than the threat (3 against 4), so it lost a heart on every scan and ran out of hearts after 3 scans. |
| 1 Halden H2 | Halden H2 acts first and uses only 2 battery a scan, enough for about 15 scans. |
| 1 Blazer X | Blazer is fast, but it uses 7 battery a scan, so a battery of 30 runs out after 4 scans. |
| 2 Pebble B1 | The falling boxes are faster than Pebble (8 against 3), so it lost a heart on every scan. |
| 2 Halden H2 | The falling boxes are faster than Halden H2 (8 against 5), so it lost a heart on every scan. |
| 2 Blazer X | Here speed was the need: Blazer acts first (9 against 8) and its battery of 80 lasts about 11 scans. |
| 3 Pebble B1 | Pebble is cheap but misses 4 in 10 scans, so 10 catches need about 17 scans and its battery lasts 13. |
| 3 Halden H2 | Halden H2 catches 8 in 10 scans and its battery lasts 20 scans, with $500 saved across 500 devices. |
| Anything else | Not what the numbers usually give: compare what the job needed with what this chip uses. |

**Checked by hand against the chip and job numbers [Q4]:** Pebble in the Doorbell round loses a heart each scan and is out after 3; Halden H2 uses 2 of 30 battery (15 scans); Blazer X uses 7 of 30 and is out after 4 scans; the falling boxes (speed 8) beat Pebble (3) and Halden H2 (5) but not Blazer X (9), whose 80 battery lasts 11 scans; Pebble's 40 battery lasts 13 scans at 3 a scan and 10 catches at 60% need about 17; Halden H2's 40 battery lasts 20 scans at 2 a scan, and ($4 - $3) x 500 = $500 saved. The unit 3 report agrees: Pebble B1 wins Shelf sensors 16.9% of the time, Halden H2 100% and Blazer X cannot be chosen there. The check is repeated once more after the hints are written (Code Generation) and recorded in the code summary; there is no automatic test of the wording [Q4].

**The lucky win [your choice: drop the extra line].** A Pebble B1 win in round 3 is rare (about 17%) and the ordinary Pebble line reads oddly after a win. You chose not to add a separate lucky-win line, so after such a win the ordinary Pebble line for round 3 is shown, unchanged. The mockups' "A lucky win" line is dropped from this unit. The screen shows the hint exactly as the rules return it and makes no hint choice of its own.

## The Workflow: One Round, Start to Finish

1. Pick shows the job card and three chip cards; Deploy is disabled.
2. You choose an affordable chip; Deploy enables; you press it.
3. Battle shows 3 hearts, the full battery and 0 catches; you scan until the round ends.
4. After 1 second Result shows the headline, the comparison, the score and the hint.
5. Next round (rounds 1 and 2) shows the next Pick; See your result (round 3) shows the Final screen.

## Errors and Edge Cases

| Condition | What happens |
|---|---|
| A rules call refuses (`ok` false) | The state is unchanged and the reason is shown as text next to the control, never as a pop-up |
| A rules call throws (a programming mistake) | The page shows the plain failure message from unit 1 and writes the error to the console |
| Nothing chosen on Pick | Deploy disabled with "Pick a chip first" |
| Blazer X in round 3 | Greyed with its reason in words; cannot be chosen by mouse or keyboard |
| A heart lost on every scan | The heart symbols drop one by one; the words always say how many remain |
| Battery low | The bar turns orange and "Battery low" appears in words |
| Scan pressed or Space held after the round ends | Nothing happens |
| No hint line for a pair | The fallback line is shown, so the hint line is never empty |
| Fonts fail to load | The browser's own fonts; the layout is unchanged |
| Page reloaded | The Title screen; nothing is saved |

## Tests and Checks for This Unit (test-after)

Drawing on the page is checked by playing it, not by unit tests (team practices, Testing Posture). The checks this unit adds are:

- the recorded command stays green with all 214 existing tests, `game.js` stays at its coverage, and the new preview function gets its own tests (the chosen chip's win score for each round and chip, a refusal when no chip is deployed, the same total as the real round result, and the data left unchanged);
- the text-search checks in `tests/checks.test.js` are extended for the screen file in the same way as for the other files: the screens write text only with `textContent`, make no network call, read no cookies or storage, and the page still loads only its own files and the fonts;
- a by-hand play-through in a browser, listed in the test instructions: all three rounds with each chip, a lost round on hearts, a lost round on battery, the over-budget chip in round 3, the log and points panel on a laptop, and keyboard-only play.

I cannot open a browser, so the play-through is yours to do; I will say so plainly when the code is done rather than call it verified.

## Story Coverage

| Acceptance criteria | Where this spec covers them |
|---|---|
| AC3.1.1 to AC3.1.4 | The Pick Screen (the job card) |
| AC3.2.1 to AC3.2.3 | The Pick Screen (chip cards, bars, plain blocks); Errors (fonts) |
| AC3.3.1 to AC3.3.4 | The Pick Screen (over-budget chips, Deploy) |
| AC4.1.1, AC4.1.2, AC4.1.4 | Handed to unit 2 (the scan rules); this unit shows the result of each scan (The Battle Screen) |
| AC4.1.3, AC4.1.5 | The Battle Screen (3 hearts shown; presses after the round ends do nothing) |
| AC4.2.1 to AC4.2.4 | The Battle Screen |
| AC4.3.1, AC4.3.2 | The Result Screen (the reasons in words) |
| AC4.3.3, AC4.3.4 | Handed to unit 2 (the win and lose checks) |
| AC4.4.1 to AC4.4.3 | The Battle Screen (Keys) |
| AC5.1.1 to AC5.1.5 | The Result Screen |
| AC5.2.1 to AC5.2.5 | The Result Screen (the round score line; no retry control) |

## Assumptions & Open Questions

- The hint lines are the mockups' wording; their figures were checked by hand above and will be checked once more after they are written. Wording can be refined later without any rule change.
- The points panel uses a new read-only rules function, approved by you; the thousands-separator rule it uses must match the existing one in the rules, so the panel, the round score and the totals line all read the same.
- The Pebble B1 lucky-win hint is dropped by your choice; after such a win the ordinary round 3 Pebble line shows. The wording may be refined later without a rule change.
- The simple narrow-screen fallback here is only a stack in one column below the mockups' breakpoint; unit 5 owns the real phone layout, so some narrow-screen details here are provisional.
- The 1-second pause and the 0.3-second feedback are the interaction spec's working values, not in the brief.
- The "Battery low" threshold of 2 scans is the interaction spec's design choice and lives in the data file.
- No automatic test checks the hint wording or the drawing; a hand play-through is the check [Q4].
