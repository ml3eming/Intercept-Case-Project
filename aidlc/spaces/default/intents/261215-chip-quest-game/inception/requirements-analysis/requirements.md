# Requirements: Chip Quest

Built from the approved intent statement (`ideation/intent-capture/intent-statement.md`), the scope document (`ideation/scope-definition/scope-document.md`), the approved team practices (`inception/practices-discovery/team-practices.md`), the project brief (`planning/CHIP_QUEST_BRIEF.md`, cited as "brief"), the wireframes (`ideation/rough-mockups/wireframes.md`) and your answers in `requirements-analysis-questions.md` (cited as [Q1] to [Q4]).

## Intent Analysis

Build a 3 to 6 minute browser game that teaches one idea: on a device, speed, power use, cost and accuracy trade off against each other, so the fastest chip is not the best chip and the right chip fits the job. The player learns it by choosing chips for three jobs and watching the consequences, not by reading. The audience is engineering and product leaders at device makers who are not buying now, so the aim is memory, not lead capture. The game is judged on what it teaches, how the mechanic teaches it, the experience, and the reasons behind each decision. (intent statement; brief section 1)

## Functional Requirements

Acceptance criteria use Given/When/Then. Every number is illustrative.

### Chips and rounds (data)

- **FR1. The game offers three chips with fixed stats.** Each chip has speed, accuracy, power draw (battery per scan) and cost per device. [brief 4.2]
  - **FR1.1** Pebble B1: speed 3, accuracy 60%, power 3, cost $1. Halden H2: speed 5, accuracy 80%, power 2, cost $3. Blazer X: speed 9, accuracy 90%, power 7, cost $8.
  - **FR1.2** Every tunable number (chips, rounds, scoring, tiers) lives in one data file, `data.js`, and nowhere else. [brief section 6; team practices, Code Style]
  - Given the chip data changes in `data.js`, When the game is reloaded, Then screens, rules and the simulation all use the new values with no other file edited.
- **FR2. The game has three fixed rounds, always in this order.** [brief 4.4]
  - **FR2.1** Round 1, Doorbell camera: battery 30, budget $10 per device, 1 device, threat speed 4, 5 catches to win.
  - **FR2.2** Round 2, Warehouse robot: battery 80, budget $10 per device, 1 device, threat speed 8, 6 catches to win.
  - **FR2.3** Round 3, Shelf sensors: battery 40, budget $4 per device ($2,000 total), 500 devices, threat speed 2, 10 catches to win.
  - Given a new run starts, When round 1 is played, Then rounds 2 and 3 follow in that order and no round repeats within a run.

### Pick a chip

- **FR3. A chip that costs more than the job's budget cannot be selected.** [brief 4.1, 5]
  - **FR3.1** An over-budget chip is shown greyed out with the reason written in words (for example "Over budget: $4 allowed"), never by colour alone.
  - **FR3.2** The Deploy button is disabled until one affordable chip is selected, and says "Pick a chip first".
  - Given round 3 (budget $4), When the pick screen is shown, Then Blazer X ($8) cannot be selected and Halden H2 ($3) and Pebble B1 ($1) can.
  - Given round 1 (budget $10), When the pick screen is shown, Then all three chips can be selected.

### Battle

- **FR4. Each Scan resolves in a fixed order: speed, accuracy, power, then the win and lose check.** [brief 4.3]
  - **FR4.1 Speed.** If the threat's speed is higher than the chip's, the player loses 1 heart. Speeds are chosen so ties never happen.
  - **FR4.2 Accuracy.** A random roll against the chip's accuracy. A hit adds 1 catch; a miss adds nothing and the scan is still spent.
  - **FR4.3 Power.** Battery falls by the chip's power draw.
  - **FR4.4 Check.** Catches at or above the target means win. Hearts at 0 means loss ("Too many threats got through"). Battery below the chip's power draw (the next scan cannot be afforded) means loss ("Battery died").
  - **FR4.5** The player starts every round with 3 hearts.
  - **FR4.6** When a single scan reaches the win condition and a lose condition together, the win is decided first.
  - **FR4.7** Once a round has ended, further Scan presses (including a double click or a held Space key) change nothing.
  - **FR4.8** The random roll comes from a function passed in to the rules, so tests and the simulation can supply a seeded generator.
  - Given Doorbell with Halden H2 (speed 5 against 4), When Scan is pressed, Then no heart is lost, the roll is made, battery falls by 2, and the check runs.
  - Given Doorbell with Pebble B1 (speed 3 against 4), When Scan is pressed, Then 1 heart is lost before the roll.
  - Given a chip whose power draw is 7 and 5 battery left after a scan, When the check runs and the win is not reached, Then the round is lost with "Battery died".
  - Given a seeded generator and the same picks, When the round is played twice, Then both plays give identical results.
- **FR5. The battle screen shows the state at all times.** It shows the threat and catch progress (for example "Caught: 2 of 5"), who acts first ("You act first: speed 5 vs 4"), hearts as text and symbols (for example "Hearts: 3 of 3"), battery as a bar plus text (for example "Battery: 26 of 30"), a "Battery low" label with the bar when battery is low, a short log of recent scans, and a Scan button that shows its battery cost. On a laptop it also shows a live "If you win this round" points panel. [brief 5; wireframes, Screen 4]
  - Given the log shows scans, When a scan hits, Then the log line and the catch count agree.

### Scoring and tiers

- **FR6. Scoring.** [brief 4.5; scope document, Q5 and Q9]
  - **FR6.1** A win scores 500 points.
  - **FR6.2** On a win only, a bonus of 50 points per $1 saved in total is added, where dollars saved in total = (budget per device − chip cost) × number of devices.
  - **FR6.3** A loss scores 0, with no bonus.
  - **FR6.4** There are no retries inside a run; Play again starts a new run.
  - Given Doorbell won with Halden H2 ($7 saved), Then the round scores 500 + 350 = 850.
  - Given Robot won with Blazer X ($2 saved), Then the round scores 500 + 100 = 600.
  - Given Sensors won with Halden H2 ($1 saved on each of 500 devices = $500 saved), Then the round scores 500 + 25,000 = 25,500.
  - Given any round is lost, Then its score is 0.
- **FR7. The final tier is chosen from fixed score bands, not from other players.** There are four tiers, the top one for a perfect run, each with a name. The band limits are set from the simulation results and approved by the person before they are used [Q1]. The tier names are chosen by the person later (scope document, Q7).
  - Given a final score, When it falls in a band, Then that band's tier is shown with its name and a tier bar marking the position.
  - Given zero wins, Then the lowest tier is shown with score 0.

### Screens and flow

- **FR8. The game has six screens and only valid moves between them.** Title, How to play, Pick, Battle, Result and Final. The allowed moves are: Title to How to play, How to play to Pick (Start round 1 or Skip), Pick to Battle, Battle to Result, Result to Pick (rounds 1 and 2) or Final (after round 3), and Final to Title (Play again). Any other move is refused. [brief 5, 6; wireframes; user flow]
  - Given the player is on the Battle screen, When any control for another screen is activated, Then the screen does not change.
- **FR9. Title screen.** Game name, the hook line ("Your doorbell camera runs on one small battery…"), a Play button, and "No sign-up. Nothing saved." [brief 5]
- **FR10. How-to-play screen.** Three numbered steps, a one-line explanation of each of the four stats, the score rule, and Start round 1. It can be skipped in one click. [brief 5; scope document, Q6]
  - Given the How-to-play screen, When Skip is pressed, Then the Pick screen for round 1 appears with one click.
- **FR11. Pick screen.** A job card (battery, budget per device, number of devices and total budget where more than 1 device, threat, threat speed, catches to win, and the bonus rule worded as "50 points per $1 saved in total, only if you win") and three chip cards, each with four stat bars shown with their numbers as text. [brief 5; wireframes, Screen 3]
- **FR12. Result screen.** A win or loss headline (a loss names its reason), scans, catches, battery used, a comparison of what the job needed against what the player brought, the round score, one hint line, and Next round (after round 3 the button reads "See your result"). The comparison is also written as text. [brief 5; wireframes, Screen 5]
- **FR13. Final screen.** "X of 3 jobs done", the score, the tier badge and tier bar, a per-round list (chip, what the job needed, dollars saved, points), a line saying which stat the player's picks leaned toward, Share score, Play again, and the Halden card with a See chips control. [brief 5; wireframes, Screen 6]
  - **FR13.1** Share score copies plain text only, in the form: `Chip Quest 🔋 <score> pts (<tier>)` then a line of one square per round (red for a loss, green for a win) with the round names. The button then shows "Copied".
  - **FR13.2** When the browser refuses the copy, a text box holding the share text appears so it can be copied by hand.
  - Given a run with Doorbell lost, Robot won, Sensors won, Then the share text's second line shows red, green, green for those rounds.
- **FR14. Keyboard.** Space triggers Scan only while the Battle screen is active. On every other screen Space does what it normally does to the focused control. Every function can be done by keyboard alone. [brief 6; practices, Code Style]

### Content and brand

- **FR15. Every number and chip shown is labelled illustrative.** Each screen carries a visible "illustrative" note. [brief section 3; project rules]
- **FR16. Halden appears only in three places.** A small "Presented by Halden Microsystems" footer, as the H2 chip, and on the Final screen. There are no pop-ups and no sales copy during play. [brief 5]
- **FR17. Chips are original characters.** They are plain coloured blocks in their chip colours for this first version (Pebble `#A78BFA`, Halden `#4FD1C5`, Blazer `#FF6B4A`), with no existing characters or brands. Characters come later. [brief 5.1; practices, rules; mockups Q4]
- **FR18. The look follows the brief's colours and fonts.** Dark interface (background `#12161F`, panels `#1C2230`, lines `#2C3446`, text `#F2F4F8`, muted `#9AA3B5`, accent `#C6F432`, warnings `#FF8A3D`, hearts `#FF5C7A`); Space Grotesk for headings and numbers, Inter for body text. If the fonts fail to load, the browser's own fonts are used and the game still works. [brief 5.1]
- **FR19. A tracking stub exists but sends nothing.** `track(event, details)` only writes to the browser console. The events a real launch would record are documented in the README. [brief 6]

### Balance simulation

- **FR20. A balance simulation runs the rules without a browser.** `sim/sim.js` runs at least 10,000 simulated runs for each chip in each round and prints a win-rate table. [brief 7]
  - **FR20.1** Targets: Doorbell: Halden H2 at least 90%, Blazer X 0% (battery), Pebble B1 about 0% (hearts). Robot: Halden H2 about 0%, Blazer X at least 90%, Pebble B1 about 0%. Sensors: Halden H2 at least 85%, Blazer X not allowed (budget), Pebble B1 at most 25%.
  - **FR20.2** It also prints the distribution of final scores for four player strategies: always fastest, always cheapest, random, and best match.
  - **FR20.3** The table is saved to `docs/balance.md`.
  - **FR20.4** When a target fails, the simulation reports the failure and proposes changes to the numbers in `data.js`; no rule is changed without the person's approval.
  - **FR20.5** The simulation's results are used to propose the tier bands, which the person approves [Q1].
  - Given a seeded generator, When the simulation is run twice, Then the tables are identical.

### Delivery and documents

- **FR21. The game is published as a live link.** It is served from GitHub Pages from `main`, with `index.html` at the repository root. [brief 6; practices, Deployment]
- **FR22. Supporting documents exist.** `README.md` explains how to run, test, simulate, deploy and reskin the game; `DECISIONS.md` logs each decision with date, decision, options considered, reason, source (person, AI or playtest) and accepted or rejected, seeded with the decisions already made; `docs/balance.md` holds the simulation table; `docs/playtests.md` logs playtests (Could have). [brief 11, 12; scope document, MoSCoW]
- **FR23. The link is sent to Ben Chan before the deadline.** [intent statement, success metrics]

## Non-Functional Requirements

- **NFR1. Play length.** A full run takes 3 to 6 minutes in a timed playtest. [brief 3; intent statement]
- **NFR2. Time to start.** A first-time player starts round 1 in under 30 seconds, without a manual. [brief 3]
- **NFR3. Load speed.** The game is playable within 3 seconds on an ordinary home connection, and its own files (HTML, CSS and JavaScript, not fonts) total under 500 KB. [Q3]
- **NFR4. Browsers and devices.** Works in the latest two major versions of Chrome and Safari, on a laptop and on an iPhone (Safari). [Q2; brief section 9]
- **NFR5. Layout.** Laptop first, with multiple columns at 1024 pixels wide and above. Below about 700 pixels wide the game uses one column and hides the log and the points panel, in both portrait and landscape phone orientations. A viewport meta tag is present. [brief 6; mockups Q3]
  - Given a phone turned from portrait to landscape during a battle, When the layout changes, Then the battle state is kept and nothing resets.
- **NFR6. Accessibility.** Real `<button>` elements; visible focus states; touch targets of at least 44 pixels; text contrast of at least 4.5 to 1; never colour alone (state is also given in words or symbols). The battery bar does not flash more than 3 times a second. [brief 5.2; mockups Q2]
- **NFR7. Privacy and network use.** The game collects no personal information: no forms, no logins, no analytics network calls, and nothing saved in the browser. No network requests are made other than for Google Fonts. [brief section 3, 6, 9; scope document Q8; project rules]
- **NFR8. Testability.** The rules file (`game.js`) is pure: state in, state out, no access to the page. Tests cover turn order, win and lose checks, scoring and the budget gate. Line coverage of `game.js` is at least 80%, and the simulation passes as a check. Tests are written after each piece of code. [brief 6, 7; practices, Testing Posture]
- **NFR9. Reskinnable.** Another client could be swapped in by editing `data.js` plus the art; the README says so. [brief 6]
- **NFR10. Lesson taught.** In a playtest of 3 people who have not seen the game, at least 2 state the lesson in their own words, and the same testers each finish within 3 to 6 minutes. The playtest is run with and without the How-to-play screen, and the screen is cut if players do not need it. [Q4; brief 12]
- **NFR11. Graceful failure.** Fonts failing, a refused clipboard copy, or a rotated phone never stop the game or lose the current run. [corner sweep]
- **NFR12. Plain stack.** Plain HTML, CSS and vanilla JavaScript; no framework, no build step, no backend. [brief 6; practices, Code Style]

## Constraints

- One person builds it, with limited time, against a deadline of today (scope document; feasibility).
- Nothing in the brief may be cut (feasibility Q7), so the schedule stays the main risk.
- Must run as static files on GitHub Pages.
- No existing characters, brands or other people's intellectual property.
- Work proceeds one branch per step, each step ending in passing tests, a short summary and the person's approval (practices, Way of Working), with a thin end-to-end slice built first (practices, Walking Skeleton).

## Corner Sweep

Conditions that apply to this game, and how each is settled:

| Condition | How it is settled |
|---|---|
| Double click or held key on Scan | FR4.7: ignored once the round has ended |
| Win and lose on the same scan | FR4.6: win decided first |
| Tie between threat speed and chip speed | Speeds are chosen so ties never happen; the data file check in NFR8 tests that no chip speed equals any threat speed |
| Over-budget chip | FR3 |
| Nothing selected on Pick | FR3.2 |
| Zero wins in a run | FR7: lowest tier, score 0 |
| Three wins | Shown as "3 of 3 jobs done" |
| Score display | Scores show thousands separators (for example 25,500); the shown round scores add up to the shown total |
| Window resized or phone rotated mid-battle | NFR5, NFR11 |
| Fonts fail | FR18, NFR11 |
| Clipboard refused | FR13.2 |
| Page reloaded mid-run | Nothing is saved, so the game returns to the Title screen (assumption below) |
| Sound, accounts, saving personal data | Out of scope |

## Assumptions

- Play again returns to the Title screen and resets the whole run. Reason: the wireframes and brief show no other target.
- Reloading the page mid-run restarts from the Title screen. Reason: nothing is saved (scope document, Q8).
- The game has no sound, so no audio controls are needed. Reason: sound is out of scope.
- The "ordinary home connection" in NFR3 means a broadband connection of about 10 megabits per second. Reason: no figure was given, so this is a working value you can correct.
- The reduced-motion setting is not required beyond keeping flashing under 3 per second. Reason: you chose the brief's accessibility rules only (mockups Q2).
- The hint line on the result screen and the "your picks leaned toward" line are short fixed sentences chosen by the rules from the round's data. Reason: the brief gives one line each and no further rules.

## Out of Scope

- Real leaderboards or percentiles from other players' data.
- Accounts, email capture and lead forms.
- Sound, complex animation and a level editor.
- The "big model" toggle and the retry-for-half-points idea.
- Saving a best score in the browser. [scope document, Q8]
- A reduced-motion setting and screen reader announcements for battle updates. [mockups Q2]

## Open Questions

- The tier names and the tier band limits: names are for the person to choose later; bands come from the simulation and need approval [Q1].
- The exact wording of the result hint and the "picks leaned toward" lines.
- The round 3 job card wording for 500 devices and the $2,000 total.
- The exact clock time of today's deadline is still not recorded.
- Whether the simulation targets in the brief still hold under the total-dollars bonus has not been checked; the simulation answers it (scope document).
- Review findings from Rough Mockups carried as accepted risk: the sample numbers in the wireframes (for example the final score and the battle log) do not all add up, and landscape phone layouts are not yet sketched; the build must follow the rules in this document, not the sample numbers.
