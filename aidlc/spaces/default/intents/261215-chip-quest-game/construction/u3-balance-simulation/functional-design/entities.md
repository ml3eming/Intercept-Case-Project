# Entities: u3-balance-simulation

The data shapes the balance simulation works with and reports. It is built from the unit definition (`unit-of-work.md`), the story map (`unit-of-work-story-map.md`), the stories (`stories.md`, US6.1), the requirements (`requirements.md`, FR20 to FR20.5), the component catalogue (`components.md`) and the contracts (`contract-summary.md`, C3 and C6), with your answers in `functional-design-questions.md` ([Q1] to [Q4]). Every number is illustrative.

The simulation is a local Node tool and is never shipped to players. It reads the data file and the rules and changes neither. Its entities live only in the memory of one run of the tool, except the one saved report (`docs/balance.md`), which holds only game numbers and no personal information (NFR7).

```yaml
entities:
  - name: SimSettings
    description: What one run of the tool was asked to do.
    attributes:
      - { name: seed, type: whole number, required: true, default: 1, note: "the same seed always gives the same report" }
      - { name: runsPerCell, type: whole number, required: true, default: 10000, min: 10000, note: "runs for each chip in each round; the command line refuses less (FR20)" }
      - { name: runsPerStrategy, type: whole number, required: true, default: 10000, note: "full three-round runs for each strategy; set to the same number as runsPerCell" }
      - { name: save, type: yes or no, required: true, default: "no", note: "yes only when the command line has --save [Q4]" }
    constraints:
      - "The seed and run counts are printed at the top of the report so a reader can repeat it."
  - name: Target
    description: One row of the win-rate targets (FR20.1). Held in the simulation tool, not in the game data file.
    attributes:
      - { name: roundNumber, type: whole number, required: true, min: 1, max: 3 }
      - { name: chipId, type: text, required: true, references: Chip.chipId }
      - { name: kind, type: text, required: true, allowed: [atLeast, atMost, aboutZero, notAllowed] }
      - { name: limit, type: whole percent, required: false, note: "atLeast 90, 90, 85; atMost 25 (Pebble B1 in Sensors) and atMost 0 (Blazer X in Doorbell); aboutZero uses 5 [Q2]; notAllowed has none" }
    constraints:
      - "Nine rows: three chips in each of three rounds."
  - name: WinRateCell
    description: The result for one chip in one round.
    attributes:
      - { name: roundNumber, type: whole number, required: true }
      - { name: chipId, type: text, required: true }
      - { name: allowed, type: yes or no, required: true, note: "no when the rules' budget gate refuses the chip in that round" }
      - { name: runs, type: whole number, required: true, note: "0 when not allowed" }
      - { name: wins, type: whole number, required: true }
      - { name: winRate, type: percent with one decimal, required: false, note: "empty when not allowed" }
      - { name: met, type: yes or no, required: true, note: "whether the cell meets its Target" }
    relationships:
      - { to: Target, cardinality: "1", direction: checked against }
  - name: Strategy
    description: A rule for choosing a chip in every round [Q1].
    attributes:
      - { name: name, type: text, required: true, allowed: [always fastest, always cheapest, random, best match] }
    constraints:
      - "A strategy only ever picks among the chips the budget gate allows in that round."
  - name: ScoreSpread
    description: What one strategy's full runs scored.
    attributes:
      - { name: strategy, type: text, required: true, references: Strategy.name }
      - { name: runs, type: whole number, required: true }
      - { name: average, type: whole number, required: true }
      - { name: lowest, type: whole number, required: true }
      - { name: p25, type: whole number, required: true }
      - { name: median, type: whole number, required: true }
      - { name: p75, type: whole number, required: true }
      - { name: p90, type: whole number, required: true }
      - { name: highest, type: whole number, required: true }
      - { name: winsMix, type: list of 4 percents, required: true, note: "share of runs with 0, 1, 2 and 3 wins" }
  - name: TierProposal
    description: One proposed tier band, for your approval (FR20.5). Never written to the data file by this unit [Q3].
    attributes:
      - { name: tierNumber, type: whole number, required: true, min: 1, max: 4 }
      - { name: name, type: text, required: true, note: "placeholder 'Tier 1' to 'Tier 4'; names are chosen by you later" }
      - { name: lowestScore, type: whole number, required: true, note: "tier 1 is always 0; the others are the 33rd, 66th and 90th percentiles of all four strategies' scores together" }
      - { name: highestScore, type: whole number, required: true }
      - { name: shareOfRuns, type: percent, required: true }
      - { name: winsMix, type: list of 4 percents, required: true, note: "share of the band's runs with 0, 1, 2 and 3 wins, so the overlap is visible" }
    constraints:
      - "The four bands cover every score from 0 up with no gap and no overlap (the same test as the data check)."
  - name: NumberProposal
    description: One proposed change to a number in the game data file, listed only when a target fails (FR20.4). Never applied.
    attributes:
      - { name: description, type: text, required: true, note: "for example: Halden H2 accuracy from 80 to 85" }
      - { name: path, type: text, required: true, note: "which number in the data file" }
      - { name: from, type: whole number, required: true }
      - { name: to, type: whole number, required: true }
      - { name: result, type: text, required: true, note: "which failed targets it fixes and that no other target breaks, checked at the full run count" }
  - name: BalanceReport
    description: The whole output of one run, printed and, with --save, written to `docs/balance.md`.
    attributes:
      - { name: settings, type: SimSettings, required: true }
      - { name: cells, type: list of WinRateCell, required: true }
      - { name: targetsMet, type: yes or no, required: true }
      - { name: spreads, type: list of ScoreSpread, required: true }
      - { name: tierProposals, type: list of TierProposal, required: true }
      - { name: numberProposals, type: list of NumberProposal, required: true, note: "empty when every target is met" }
    constraints:
      - "No date, time, name or machine detail is in the report, so two runs with the same seed give the same text [C6]."
      - "The report says in words that every number and chip is illustrative (project rule)."
```
