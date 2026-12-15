# User Stories: Chip Quest

Built from the approved requirements (`inception/requirements-analysis/requirements.md`) and the approved team practices (`inception/practices-discovery/team-practices.md`). The one persona is Priya, the device-maker leader (`personas.md`). Stories follow your choices: cut by the player's journey [Q2], small [Q3]. Priorities follow the Must, Should and Could split in the scope document. Every number is illustrative.

Each story names the requirements it comes from in "Covers". The minimum viable boundary is decided later in delivery planning; priorities here only inform it.

## Story Map

```
Open      Learn       Pick         Battle       Result       Finish          Whole game
US1.1     US2.1       US3.1        US4.1        US5.1        US6.1           US7.1 phone
                      US3.2        US4.2        US5.2        US6.2 share     US7.2 accessibility
                      US3.3        US4.3                     US6.3 Halden    US7.3 privacy and labels
                                   US4.4                     US6.4 again     US7.4 lesson and time
```

<!-- Text fallback: the journey runs Open, Learn, Pick, Battle, Result, Finish, with four stories covering the whole game (phone, accessibility, privacy and labels, lesson and time). -->

## Group 1: Open the Game

### US1.1: Open the game with no sign-up
**Priority:** Must Have
As Priya, I want to open a link and reach a title screen with one button, so that I can start playing without signing up or giving anything away.
**Covers:** FR9, FR21, NFR3
**Depends on:** none

- **AC1.1.1** Given I open the live link, When the page loads on an ordinary home connection, Then the Title screen is playable within 3 seconds.
- **AC1.1.2** Given the Title screen is shown, When I read it, Then I see the game name, the hook line, a Play button and the words "No sign-up. Nothing saved."
- **AC1.1.3** Given the game's own files are measured, When their sizes are added (not counting fonts), Then the total is under 500 KB.
- **AC1.1.4** Given the Title screen, When I press Play, Then the How-to-play screen appears.

## Group 2: Learn the Rules

### US2.1: Learn the game in under 30 seconds, or skip it
**Priority:** Should Have
As Priya, I want a short explanation I can skip, so that I understand what to do without a manual and without being forced to read.
**Covers:** FR10, NFR2
**Depends on:** US1.1

- **AC2.1.1** Given the How-to-play screen, When I read it, Then I see three numbered steps, one line each for speed, accuracy, power and cost, and the score rule.
- **AC2.1.2** Given the How-to-play screen, When I press Skip, Then the Pick screen for round 1 appears after one click.
- **AC2.1.3** Given the How-to-play screen, When I press Start round 1, Then the Pick screen for round 1 appears.
- **AC2.1.4** Given a first-time player who has not seen the game, When timed from opening the link, Then they reach round 1 in under 30 seconds.

## Group 3: Pick a Chip

### US3.1: See what the job needs
**Priority:** Must Have
As Priya, I want to see the job's limits before I choose, so that I can pick a chip for the job instead of guessing.
**Covers:** FR2.1, FR2.2, FR2.3, FR11
**Depends on:** US2.1

- **AC3.1.1** Given round 1, When the Pick screen shows, Then the job card shows battery 30, budget $10 per device, threat speed 4 and 5 catches to win.
- **AC3.1.2** Given round 2, When the Pick screen shows, Then the job card shows battery 80, budget $10 per device, threat speed 8 and 6 catches to win.
- **AC3.1.3** Given round 3, When the Pick screen shows, Then the job card shows battery 40, budget $4 per device, 500 devices with the $2,000 total, threat speed 2 and 10 catches to win.
- **AC3.1.4** Given any round, When the job card shows, Then the bonus rule reads "50 points per $1 saved in total, only if you win".

### US3.2: Compare the three chips
**Priority:** Must Have
As Priya, I want to see each chip's speed, accuracy, power and cost side by side, so that I can see the trade-offs and choose.
**Covers:** FR1.1, FR11, FR17, FR18
**Depends on:** US3.1

- **AC3.2.1** Given the Pick screen, When it shows, Then Pebble B1 (3, 60%, 3, $1), Halden H2 (5, 80%, 2, $3) and Blazer X (9, 90%, 7, $8) each show four stats as bars with their numbers written as text.
- **AC3.2.2** Given the chips, When I look at them, Then each is a plain block in its own colour (purple, teal, orange-red) and no existing character or brand appears.
- **AC3.2.3** Given the screen uses the brief's dark colours, When the fonts cannot load, Then the browser's own fonts are used and every screen still works.

### US3.3: Be stopped from picking a chip I cannot afford
**Priority:** Must Have
As Priya, I want chips over budget to be clearly unavailable, so that I understand the cost limit instead of hitting an error.
**Covers:** FR3.1, FR3.2
**Depends on:** US3.2

- **AC3.3.1** Given round 3 (budget $4), When the Pick screen shows, Then Blazer X cannot be selected and shows the reason in words, such as "Over budget: $4 allowed".
- **AC3.3.2** Given round 1 (budget $10), When the Pick screen shows, Then all three chips can be selected.
- **AC3.3.3** Given no chip is selected, When I look at Deploy, Then it is disabled and says "Pick a chip first".
- **AC3.3.4** Given I select an affordable chip, When I press Deploy, Then the Battle screen appears.

## Group 4: Battle

### US4.1: Scan and see the consequences
**Priority:** Must Have
As Priya, I want each Scan to play out in a fixed, visible order, so that I can see why my chip wins or loses.
**Covers:** FR4.1, FR4.2, FR4.3, FR4.5, FR4.7
**Depends on:** US3.3

- **AC4.1.1** Given Doorbell with Halden H2 (speed 5 against 4), When I press Scan, Then I lose no heart, the accuracy roll is made, and battery falls by 2.
- **AC4.1.2** Given Doorbell with Pebble B1 (speed 3 against 4), When I press Scan, Then I lose 1 heart before the accuracy roll.
- **AC4.1.3** Given any round starts, When the Battle screen shows, Then I have 3 hearts.
- **AC4.1.4** Given a miss, When the scan ends, Then no catch is added and the scan is still spent.
- **AC4.1.5** Given the round has ended, When I press Scan again or hold Space, Then nothing changes.

### US4.2: Know where I stand at a glance
**Priority:** Must Have
As Priya, I want to see the threat, my hearts and my battery at all times, so that I can judge how the fight is going.
**Covers:** FR5
**Depends on:** US4.1

- **AC4.2.1** Given the Battle screen, When it shows, Then I see the catch progress in words (for example "Caught: 2 of 5"), who acts first (for example "You act first: speed 5 vs 4"), hearts as text, and battery as a bar plus text.
- **AC4.2.2** Given the battery is low, When the screen updates, Then the words "Battery low" appear with the bar, so colour is never the only signal.
- **AC4.2.3** Given scans have been made, When I read the short log, Then each log line and the catch count agree.
- **AC4.2.4** Given a laptop-width screen, When the Battle screen shows, Then a live "If you win this round" points panel is shown.

### US4.3: Understand why I lost a round
**Priority:** Must Have
As Priya, I want a loss to be decided by clear rules, so that I can learn what the job needed.
**Covers:** FR4.4, FR4.6
**Depends on:** US4.1

- **AC4.3.1** Given my hearts reach 0, When the check runs, Then the round is lost with "Too many threats got through".
- **AC4.3.2** Given my battery is below my chip's power draw after a scan and I have not won, When the check runs, Then the round is lost with "Battery died".
- **AC4.3.3** Given catches reach the target, When the check runs, Then the round is won.
- **AC4.3.4** Given one scan reaches the target and also empties my hearts or battery, When the check runs, Then the win is decided first.

### US4.4: Scan with the keyboard
**Priority:** Must Have
As Priya, I want to press Space to scan, so that I can play quickly without the mouse.
**Covers:** FR14
**Depends on:** US4.1

- **AC4.4.1** Given the Battle screen is active, When I press Space, Then one scan is made.
- **AC4.4.2** Given any other screen is active, When I press Space, Then it only activates the control in focus and no scan is made.
- **AC4.4.3** Given I use only the keyboard, When I play from the Title screen to the end, Then every step can be done.

## Group 5: Result

### US5.1: See what the job needed against what I brought
**Priority:** Must Have
As Priya, I want a clear comparison after each round, so that I learn the lesson by seeing the fit.
**Covers:** FR12, FR8
**Depends on:** US4.3

- **AC5.1.1** Given a round has ended, When the Result screen shows, Then I see a win or loss headline, my scans, catches and battery used.
- **AC5.1.2** Given a loss, When the headline shows, Then it names the reason ("Too many threats got through" or "Battery died").
- **AC5.1.3** Given the comparison bars, When I read the screen, Then the same comparison is written as text, so it works without seeing the bars.
- **AC5.1.4** Given round 1 or 2, When I press Next round, Then the Pick screen for the next round appears.
- **AC5.1.5** Given round 3, When the Result screen shows, Then the button reads "See your result" and leads to the Final screen.

### US5.2: Earn points that reward a good fit
**Priority:** Must Have
As Priya, I want a win to score points and a cheaper good fit to score more, so that I am rewarded for picking well and not only for winning.
**Covers:** FR6.1, FR6.2, FR6.3, FR6.4
**Depends on:** US4.3

- **AC5.2.1** Given Doorbell won with Halden H2 ($7 saved), When the round scores, Then it scores 500 + 350 = 850.
- **AC5.2.2** Given Robot won with Blazer X ($2 saved), When the round scores, Then it scores 500 + 100 = 600.
- **AC5.2.3** Given Sensors won with Halden H2 ($1 saved on each of 500 devices, $500 in total), When the round scores, Then it scores 25,500, made of the 500 win score plus a 25,000 bonus.
- **AC5.2.4** Given a round is lost, When it scores, Then it scores 0 with no bonus.
- **AC5.2.5** Given a run, When I want to retry a round, Then no in-run retry exists; only Play again starts a new run.

## Group 6: Finish

### US6.1: See my final score and tier
**Priority:** Must Have
As Priya, I want a final summary with a score and tier, so that I know how well my picks fit.
**Covers:** FR7, FR13
**Depends on:** US5.1, US5.2

- **AC6.1.1** Given the run is over, When the Final screen shows, Then I see "X of 3 jobs done", my score with thousands separators, a tier badge with its name, and a tier bar.
- **AC6.1.2** Given the Final screen, When I read the round list, Then each round shows the chip, what the job needed, dollars saved and points, and the points add up to my total.
- **AC6.1.3** Given zero wins, When the Final screen shows, Then score 0 and the lowest tier are shown.
- **AC6.1.4** Given the Final screen, When I read it, Then a line says which stat my picks leaned toward.

### US6.2: Share my score
**Priority:** Should Have
As Priya, I want to copy my result as plain text, so that I can show a colleague without anything being collected about me.
**Covers:** FR13.1, FR13.2
**Depends on:** US6.1

- **AC6.2.1** Given the Final screen, When I press Share score, Then plain text in the form "Chip Quest 🔋 <score> pts (<tier>)" followed by a line of one square per round is copied, and the button shows "Copied".
- **AC6.2.2** Given Doorbell lost and Robot and Sensors won, When I share, Then the second line shows red, green, green for those rounds.
- **AC6.2.3** Given the browser refuses the copy, When I press Share score, Then a text box with the share text appears so I can copy it by hand.

### US6.3: Meet Halden at the end
**Priority:** Should Have
As Priya, I want to meet Halden's chips only once I have finished, so that the game feels like a game and not a sales pitch.
**Covers:** FR16
**Depends on:** US6.1

- **AC6.3.1** Given I play rounds 1 to 3, When I look for brand content during play, Then I see only the small "Presented by Halden Microsystems" footer and the Halden H2 chip.
- **AC6.3.2** Given the Final screen, When it shows, Then a Halden card with a See chips control appears.
- **AC6.3.3** Given any screen during play, When it shows, Then no pop-up and no sales copy appears.

### US6.4: Play again
**Priority:** Must Have
As Priya, I want to start another run, so that I can try a different set of picks.
**Covers:** FR8
**Depends on:** US6.1

- **AC6.4.1** Given the Final screen, When I press Play again, Then the Title screen appears and the whole run resets.
- **AC6.4.2** Given a new run, When round 1 begins, Then I have 3 hearts and full battery and no earlier score is carried over.
- **AC6.4.3** Given I use the page controls during a battle, When I try to move to a screen the rules do not allow, Then the screen does not change.

## Group 7: The Whole Game

### US7.1: Play on a phone in either orientation
**Priority:** Should Have
As Priya, I want the game to work on my phone, so that I can play wherever I opened the link.
**Covers:** NFR4, NFR5, NFR11
**Depends on:** US1.1

- **AC7.1.1** Given a screen narrower than about 700 pixels, When any screen shows, Then the game is one column and the log and points panel are hidden.
- **AC7.1.2** Given a screen 1024 pixels wide or more, When any screen shows, Then the multi-column layout is used.
- **AC7.1.3** Given a phone turned from portrait to landscape during a battle, When the layout changes, Then the battle state is kept and nothing resets.
- **AC7.1.4** Given the latest two major versions of Chrome and Safari on a laptop and an iPhone, When I play a full run, Then every screen works.

### US7.2: Play with a keyboard, clear focus and readable text
**Priority:** Should Have
As Priya, I want every control to be reachable and readable, so that I can play whatever way I interact with a computer.
**Covers:** NFR6
**Depends on:** US1.1

- **AC7.2.1** Given any screen, When I tab through it, Then each control is a real button with a visible focus outline.
- **AC7.2.2** Given any control on a phone, When I measure it, Then it is at least 44 pixels in each direction.
- **AC7.2.3** Given any text, When contrast is measured, Then it is at least 4.5 to 1 against its background.
- **AC7.2.4** Given a state shown by colour (over budget, low battery, win or loss), When I look at it, Then it is also shown in words or symbols.
- **AC7.2.5** Given the low-battery bar flashes, When it flashes, Then it flashes no more than 3 times a second.

### US7.3: Trust that nothing about me is collected, and know the numbers are not real
**Priority:** Must Have
As Priya, I want no data taken and no real claims made, so that I can play and share the link without worry.
**Covers:** FR15, FR19, NFR7
**Depends on:** none

- **AC7.3.1** Given I play a full run with the network watched, When the requests are listed, Then the only outside requests are for Google Fonts.
- **AC7.3.2** Given the game, When I look for forms, logins or saved data, Then none exist and nothing is stored in my browser.
- **AC7.3.3** Given any screen showing numbers or chips, When I read it, Then it carries a visible note that they are illustrative.
- **AC7.3.4** Given an event happens (for example a scan), When the tracking call runs, Then it only writes to the browser console and sends nothing.

### US7.4: Finish in a few minutes and remember the lesson
**Priority:** Should Have
As Priya, I want a short game that leaves me with one clear idea, so that I remember it later even though I am not buying now.
**Covers:** NFR1, NFR10
**Depends on:** US6.1

- **AC7.4.1** Given a timed playtest, When a first-time player plays a full run, Then it takes 3 to 6 minutes.
- **AC7.4.2** Given 3 playtesters who have not seen the game, When asked afterwards, Then at least 2 state the lesson in their own words, and the same testers each finished in 3 to 6 minutes.
- **AC7.4.3** Given the playtest is run with and without the How-to-play screen, When the results are compared, Then the screen is cut if players did not need it.

## Dependencies

```
US1.1 -> US2.1 -> US3.1 -> US3.2 -> US3.3 -> US4.1 -> US4.2
                                              US4.1 -> US4.3 -> US5.1 -> US6.1 -> US6.2
                                              US4.1 -> US4.4   US4.3 -> US5.2 -> US6.1 -> US6.3
                                                                                 US6.1 -> US6.4
                                              US1.1 -> US7.1, US7.2    US6.1 -> US7.4
```

<!-- Text fallback: stories follow the player's journey in order from US1.1 to US6.4; US7.1 and US7.2 depend on US1.1, US7.3 stands alone, and US7.4 depends on US6.1. -->

## INVEST Notes

- **Independent:** within the journey, each story needs the one before it to be played end to end, but each can be built and tested alone with the rules engine in place, so the order of dependencies above is for play, not for building.
- **Negotiable:** screen wording and layout come from the wireframes and can change.
- **Valuable:** each story names the player's benefit.
- **Estimable and small:** 19 stories with 3 to 5 checks each (a few have more or fewer), as you chose [Q3].
- **Testable:** each check is written as Given, When, Then with a pass or fail result.

## Not Written as Stories

The simulation (FR20), documents (FR22), the deadline delivery (FR23), the single data file (FR1.2), the random function passed to the rules (FR4.8), testability (NFR8), reskinning (NFR9) and the plain stack (NFR12) are not player behaviour [Q4]. They are covered by the requirements and recorded as not applicable in `traceability.json`.

## Assumptions & Open Questions

- The final tier names and band limits are still open (requirements, Q1), so tier checks use "its name" rather than a name.
- The "your picks leaned toward" line and the result hint lines have no fixed wording yet.
- AC5.2.3 states the Sensors round as a 500 base plus a 25,000 bonus, which is 25,500 in total; this matches FR6.
- A lucky Pebble B1 win in Sensors scores 75,500, so tier checks must wait for the simulation and your approval of the bands (review finding R-01 from Requirements Analysis).
