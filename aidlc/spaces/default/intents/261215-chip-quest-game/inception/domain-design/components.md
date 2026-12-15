# Components: Chip Quest

The building blocks of the game: the pieces of code we write, and who owns which piece of game information. It is built from the approved requirements (`requirements.md`, in `inception/requirements-analysis/`), the approved user stories (`stories.md`, in `inception/user-stories/`), the approved team practices (`team-practices.md`, in `inception/practices-discovery/`) and your answers in `domain-design-questions.md` (cited as [Q1] to [Q5]). Where a requirement or story is the reason for a choice, its ID is given in brackets. The game has no existing code (greenfield), so there is nothing to integrate with. Every number is illustrative.

How these blocks are grouped into things that can be built and tested one at a time is decided in the next stage (Units Generation). This stage does not choose a technology, a file format or how files load; those come later.

## Component Catalogue

```yaml
components:
  - name: GameData
    summary: The single home of every tunable number and every fixed piece of wording in the game.
    behaviour: >
      Holds the three chips, the three jobs, the scoring numbers, the four tier bands, the hand-written
      hint lines and the other fixed wording. It has no logic of its own and never changes while the game
      runs. Changing a number here changes the screens, the rules and the simulation with no other file
      edited (FR1.2). Every number it holds is labelled illustrative wherever it is shown (FR15).
      No chip speed may equal any job's threat speed, so ties never happen (corner sweep, NFR8).
    responsibilities:
      - Own the chip stats, job limits, scoring numbers, tier bands and wording.
      - Be the only place a number or a game sentence is written down.
      - Be swappable for another client by editing this one file (NFR9).
    depends_on: []
    dependents:
      - component: ScreenLayer
        interaction: Reads chips, jobs, tiers and wording to show them, and hands them to the rules.
      - component: BalanceSimulation
        interaction: Reads chips, jobs and tier bands to run the balance check.
    external_dependencies: []
    entities:
      - name: Chip
        identifier: chipId
        attributes: [chipId, name, speed, accuracy, power, cost, colour]
      - name: Job
        identifier: jobNumber
        attributes: [jobNumber, name, battery, budgetPerDevice, devices, threatName, threatSpeed, catchesToWin]
      - name: TierBand
        identifier: tierNumber
        attributes: [tierNumber, name, lowestScore, highestScore]
      - name: HintLine
        identifier: hintKey
        attributes: [hintKey, jobNumber, chipId, text]
        references:
          - entity: Job
            owned_by: GameData
            relationship: each HintLine is written for one Job
          - entity: Chip
            owned_by: GameData
            relationship: each HintLine is written for one Chip
      - name: TextLine
        identifier: textKey
        attributes: [textKey, text]
      - name: Settings
        identifier: settingsId
        attributes: [settingsId, winPoints, pointsPerDollarSaved, startingHearts, lowBatteryScans]

  - name: RulesEngine
    summary: All the game's rules as pure functions, with no access to the page.
    behaviour: >
      Takes the current state and an action and returns the new state. It resolves each scan in the fixed
      order speed, accuracy, power, then the win and lose check, and decides the win first when a scan
      reaches both (FR4.1 to FR4.6). It refuses a chip that costs more than the job's budget (FR3). It
      scores a round (500 for a win, 50 per dollar saved in total, only on a win, 0 on a loss; FR6),
      chooses the tier from the bands it is given (FR7), chooses the result hint, the "picks leaned toward"
      line and the share text (FR12, FR13, FR13.1), and says whether one screen may follow another (FR8)
      [Q1, Q2]. It is handed the chips, jobs, bands and wording each time it is called and never loads them
      itself [Q3]. The random roll comes from a function passed in, so a seeded generator makes a round
      repeatable (FR4.8). It keeps no state between calls, stores nothing and makes no network call (NFR7).
    responsibilities:
      - Resolve a scan and decide the win or lose check.
      - Apply the budget gate.
      - Score rounds and the whole run, and pick the tier.
      - Choose the hint, the leaned-toward line and the share text from the data it is handed.
      - Say which screen moves are allowed and refuse the rest.
      - Define the shape of a run, a battle, a round result and the final summary.
    depends_on: []
    dependents:
      - component: ScreenLayer
        interaction: Every player action is passed to the rules and the new state is shown.
      - component: BalanceSimulation
        interaction: Plays thousands of runs through the same rules the game uses.
    external_dependencies: []
    entities:
      - name: Run
        identifier: runId
        attributes: [runId, currentScreen, roundNumber, picks, roundResults, totalScore]
        references:
          - entity: Chip
            owned_by: GameData
            relationship: each pick in a Run is one Chip
          - entity: Job
            owned_by: GameData
            relationship: each Run plays the three Jobs in order
      - name: Battle
        identifier: battleId
        attributes: [battleId, hearts, battery, catches, scans, log, outcome]
        references:
          - entity: Chip
            owned_by: GameData
            relationship: each Battle is fought with one Chip
          - entity: Job
            owned_by: GameData
            relationship: each Battle is played for one Job
      - name: RoundResult
        identifier: roundNumber
        attributes: [roundNumber, outcome, reason, scans, catches, batteryUsed, dollarsSavedTotal, score]
        references:
          - entity: Job
            owned_by: GameData
            relationship: each RoundResult is for one Job
          - entity: HintLine
            owned_by: GameData
            relationship: each RoundResult shows one HintLine
      - name: FinalSummary
        identifier: runId
        attributes: [runId, jobsDone, totalScore, tierNumber, leanedToward, shareText]
        references:
          - entity: TierBand
            owned_by: GameData
            relationship: each FinalSummary lands in one TierBand
          - entity: TextLine
            owned_by: GameData
            relationship: each FinalSummary shows one leaned-toward TextLine

  - name: ScreenLayer
    summary: Everything the player sees and touches: the six screens, the keyboard, the layout and the browser-only helpers.
    behaviour: >
      Draws the six screens from small shared pieces (button, chip card, stat bar, hearts meter, battery
      bar, catch progress, job card, result comparison, tier bar, share control; see the interaction spec)
      with one routine per screen, and keeps the one current run, handing every action to the RulesEngine
      and showing what comes back [Q4]. It never decides a rule itself. It places keyboard focus where the
      interaction spec lists on each screen change, makes Space scan only on the battle screen, and keeps
      the battle state when a phone is turned (FR14, NFR5, NFR11). It holds the tracking stub, which only
      writes to the browser console (FR19), and the share copy, which falls back to a text box when the
      clipboard is refused (FR13.2) [Q5]. It stores nothing in the browser and collects nothing (NFR7).
    responsibilities:
      - Draw the Title, How to play, Pick, Battle, Result and Final screens.
      - Keep the one current run and pass every action to the rules.
      - Handle keyboard, focus, layout changes and the accessibility behaviour in the checklist.
      - Provide the tracking stub and the clipboard copy with its fallback.
      - Show the "illustrative" note and the Halden footer in the allowed places only (FR15, FR16).
    depends_on:
      - component: RulesEngine
        interaction: Passes each action (pick, scan, next round, move to a screen) and shows the new state.
        style: sync
      - component: GameData
        interaction: Reads the chips, jobs, tiers and wording, and hands the numbers to the rules.
        style: sync
    dependents: []
    external_dependencies:
      - name: Browser page, keyboard, clipboard and console
        kind: other
        purpose: Showing the screens, reading input, copying the share text, and writing the tracking stub's console lines.
      - name: Google Fonts
        kind: third-party-api
        purpose: Space Grotesk and Inter; the only outside request the game makes, with browser fonts as the fallback (FR18, NFR7).
    entities:
      - name: ViewState
        identifier: viewId
        attributes: [viewId, selectedChipId, shareStatus, layoutMode]
        references:
          - entity: Chip
            owned_by: GameData
            relationship: the selected chip on the Pick screen is one Chip

  - name: BalanceSimulation
    summary: A tool that plays the real rules thousands of times without a page and reports whether the game is balanced.
    behaviour: >
      Plays at least 10,000 runs for each chip in each round through the same RulesEngine the game uses,
      with a seeded generator so two runs of the tool give identical tables (FR20). Prints the win-rate
      table, checks it against the targets, prints the score spread for four player strategies (always
      fastest, always cheapest, random, best match), proposes tier bands and, when a target fails, proposes
      changed numbers for GameData without applying them (FR20.1 to FR20.5). It changes no rule and no
      number on its own. It makes no network call and collects nothing.
    responsibilities:
      - Play the rounds through the real rules for every chip and job.
      - Check the win rates against the targets and report failures with proposed changes.
      - Propose the tier bands from the score spread, for the person to approve.
      - Save the table for docs/balance.md.
    depends_on:
      - component: RulesEngine
        interaction: Calls the rules to play every simulated scan, round and run.
        style: sync
      - component: GameData
        interaction: Reads the chips, jobs and bands so a changed number is picked up with no other edit.
        style: sync
    dependents: []
    external_dependencies:
      - name: Node.js on the developer's machine
        kind: other
        purpose: Runs the tool and the tests locally; there is no automated build or CI (practices, Deployment).
    entities:
      - name: PlayerStrategy
        identifier: strategyName
        attributes: [strategyName, description]
      - name: BalanceReport
        identifier: reportId
        attributes: [reportId, winRates, scoreSpread, targetChecks, proposedBands]
        references:
          - entity: Chip
            owned_by: GameData
            relationship: each win rate is for one Chip
          - entity: Job
            owned_by: GameData
            relationship: each win rate is for one Job
          - entity: TierBand
            owned_by: GameData
            relationship: each proposed band becomes one TierBand once approved
```

## Component Diagram

```mermaid
graph TD
  ScreenLayer -->|"passes every action, shows new state"| RulesEngine
  ScreenLayer -->|"reads chips, jobs, tiers, wording"| GameData
  BalanceSimulation -->|"plays thousands of runs"| RulesEngine
  BalanceSimulation -->|"reads chips, jobs, bands"| GameData
```

<!-- Text fallback: ScreenLayer and BalanceSimulation each call RulesEngine and read GameData. RulesEngine and GameData depend on nothing. -->

## Component Summary

| Component | Purpose | Depends On | Dependents | Entities Owned |
|---|---|---|---|---|
| GameData | Every tunable number and fixed sentence | none | ScreenLayer, BalanceSimulation | Chip, Job, TierBand, HintLine, TextLine, Settings |
| RulesEngine | The pure game rules | none | ScreenLayer, BalanceSimulation | Run, Battle, RoundResult, FinalSummary |
| ScreenLayer | The six screens, keyboard, layout, browser helpers | RulesEngine, GameData | none | ViewState |
| BalanceSimulation | Balance check without a page | RulesEngine, GameData | none | PlayerStrategy, BalanceReport |

## Entity Ownership

| Entity | Owning Component | Identifier | Attributes | References |
|---|---|---|---|---|
| Chip | GameData | chipId | name, speed, accuracy, power, cost, colour | none |
| Job | GameData | jobNumber | name, battery, budgetPerDevice, devices, threatName, threatSpeed, catchesToWin | none |
| TierBand | GameData | tierNumber | name, lowestScore, highestScore | none |
| HintLine | GameData | hintKey | jobNumber, chipId, text | Job, Chip |
| TextLine | GameData | textKey | text | none |
| Settings | GameData | settingsId | winPoints, pointsPerDollarSaved, startingHearts, lowBatteryScans | none |
| Run | RulesEngine | runId | currentScreen, roundNumber, picks, roundResults, totalScore | Chip, Job |
| Battle | RulesEngine | battleId | hearts, battery, catches, scans, log, outcome | Chip, Job |
| RoundResult | RulesEngine | roundNumber | outcome, reason, scans, catches, batteryUsed, dollarsSavedTotal, score | Job, HintLine |
| FinalSummary | RulesEngine | runId | jobsDone, totalScore, tierNumber, leanedToward, shareText | TierBand, TextLine |
| ViewState | ScreenLayer | viewId | selectedChipId, shareStatus, layoutMode | Chip |
| PlayerStrategy | BalanceSimulation | strategyName | description | none |
| BalanceReport | BalanceSimulation | reportId | winRates, scoreSpread, targetChecks, proposedBands | Chip, Job, TierBand |

The current screen is part of the Run, owned by the RulesEngine, so the screen-move rule can be tested without a page. The ScreenLayer holds the one live copy of the Run and replaces it with what the rules return; it does not own the Run's shape. Data types, allowed values and how many of each there are belong to Functional Design (`entities.md`), not here.

## External Dependencies

| Component | Dependency | Kind | Purpose |
|---|---|---|---|
| ScreenLayer | Browser page, keyboard, clipboard and console | other | Show screens, read input, copy share text, write the tracking stub's console lines |
| ScreenLayer | Google Fonts | third-party-api | Space Grotesk and Inter; the only outside request, with browser fonts as the fallback |
| BalanceSimulation | Node.js on the developer's machine | other | Run the simulation and the tests locally |

GitHub Pages hosts the finished files but the code does not call it, so it is a place the game is published, not a dependency of a component.

## Rationale

| Component | Why it is a separate building block |
|---|---|
| GameData | Changes for a different reason than the rest (a number or a sentence is edited, not behaviour) and changes most often during balancing. Keeping it alone means one file edit reskins or rebalances the game (FR1.2, NFR9). |
| RulesEngine | A distinct concern (what is allowed and what it scores) that must work with no page, so tests and the simulation can use it (NFR8). It changes when the rules change, not when the look changes. |
| ScreenLayer | A distinct concern (showing and touching) with the browser as its dependency. It changes with the design and the accessibility work, and is checked by hand (practices, Testing Posture). |
| BalanceSimulation | A tool, not part of the game the player sees: it runs in Node, has a different lifecycle, and must never change a rule or number on its own (FR20.4). |

Not building blocks: `index.html` and `style.css` are static files with no logic (the structure and look the ScreenLayer fills in). The tests in `tests/` verify the RulesEngine and are not part of the game. GitHub Pages and Google Fonts are places and services, not code we write.

### Component-boundary options

- **Option A, four blocks (chosen).** GameData, RulesEngine, ScreenLayer, BalanceSimulation. Pros: matches the files in the brief and your practices (`data.js`, `game.js`, `ui.js`, `sim/sim.js`), so nothing new to explain; each block has one reason to change. Cons: the ScreenLayer is the largest block. Reversibility: easy, a block can be split later without changing the others.
- **Option B, seven blocks.** The same four plus separate FlowRules, TextRules and BrowserServices (tracking, clipboard). Pros: each block is smaller and could be tested alone. Cons: three more files than the brief lists, more wiring for one person working against a deadline today, and FlowRules and TextRules are small enough to sit inside the RulesEngine. Reversibility: easy.
- **Recommendation: Option A**, because the brief's file list already draws these boundaries and the schedule is the main risk (requirements, Constraints). Your answers Q1, Q2 and Q5 chose the folded-in placement, which is Option A.

Alternatives rejected: Option B for the reasons above, and a single combined file (one block), which would break the rule that `game.js` is pure and testable on its own.

## Assumptions & Open Questions

- How `game.js` and `data.js` are loaded by both the browser and Node, with no build step, is not decided here. It is a technology question for Functional Design or Code Generation, and the RulesEngine's "handed the data" shape [Q3] keeps either choice open.
- The ScreenLayer is the largest block. If it grows too big during the build, it can be split along the screens without changing any other block (ADR-001, ADR-005).
- Entity attribute names are shape only. Their types and allowed values are for Functional Design.
- The tier names and band limits, the hint wording and the leaned-toward wording are still open (requirements, Open Questions); GameData holds them once chosen.
- No operational monitoring is designed: the game makes no network calls of its own, so there is nothing to monitor beyond the live-link check after each publish (practices, Deployment).
