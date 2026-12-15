# Entities: u2-rules-engine

The data shapes the full rules read, hold and return. It is built from the unit definition (`unit-of-work.md`), the story map (`unit-of-work-story-map.md`), the stories (`stories.md`), the requirements (`requirements.md`), the component catalogue (`components.md`) and the contracts (`contract-summary.md`), with your answers in `functional-design-questions.md` ([Q1] to [Q4]). Every number is illustrative.

The shapes of Chip, Job, Settings and TextLine are owned by unit 1 and are not changed here (contract C2). This unit adds only what the full rules hold or return: a score and a few fields on the round result, and the final summary. Nothing here is saved anywhere: every entity lives only in the one live Run in the browser or in a test (NFR7).

```yaml
entities:
  - name: Run
    description: The one live play-through, replaced (never edited) by every rules call. Owned by RulesEngine.
    attributes:
      - { name: currentScreen, type: text, required: true, allowed: [title, howto, pick, battle, result, final] }
      - { name: roundNumber, type: whole number, required: true, min: 1, max: 3, default: 1 }
      - { name: picks, type: list of chipId, required: true, default: [] }
      - { name: roundResults, type: list of RoundResult, required: true, default: [] }
      - { name: battle, type: Battle or empty, required: false, default: empty }
    constraints:
      - "Unchanged from unit 1: no runId, no score field. The total score is always added up from roundResults, so it cannot disagree with the round list."
    relationships:
      - { to: Battle, cardinality: "0..1", direction: owns }
      - { to: RoundResult, cardinality: "0..3", direction: owns }
  - name: Battle
    description: The live round. Empty outside the Battle and Result screens.
    attributes:
      - { name: hearts, type: whole number, required: true, min: 0, max: 3 }
      - { name: battery, type: whole number, required: true }
      - { name: catches, type: whole number, required: true, default: 0 }
      - { name: scans, type: whole number, required: true, default: 0 }
      - { name: log, type: list of text, required: true, default: [] }
      - { name: outcome, type: text, required: true, allowed: [playing, won, lost], default: playing }
      - { name: reason, type: text key or empty, required: true, allowed: ["", loss-hearts, loss-battery] }
    constraints:
      - "Unchanged from unit 1."
  - name: RoundResult
    description: What one finished round produced. Stored in Run.roundResults by nextRound, the one place a result is stored.
    attributes:
      - { name: roundNumber, type: whole number, required: true, min: 1, max: 3 }
      - { name: chipId, type: text, required: true, references: Chip.chipId, note: "new in this unit; the chip picked for this round" }
      - { name: outcome, type: text, required: true, allowed: [won, lost] }
      - { name: reason, type: text key or empty, required: true }
      - { name: scans, type: whole number, required: true }
      - { name: catches, type: whole number, required: true }
      - { name: batteryUsed, type: whole number, required: true }
      - { name: dollarsSaved, type: whole number of dollars, required: true, min: 0, note: "new; (budget per device minus chip cost) times devices, worked out for every round" }
      - { name: bonus, type: whole number, required: true, min: 0, note: "new; pointsPerDollarSaved times dollarsSaved on a win, 0 on a loss" }
      - { name: score, type: whole number, required: true, min: 0, note: "new; winPoints plus bonus on a win, 0 on a loss" }
      - { name: hint, type: text, required: true, note: "new; one line from the data file, or empty when the data file has none" }
    constraints:
      - "score equals winPoints plus bonus on a win, and 0 on a loss."
      - "dollarsSaved is never negative, because an over-budget chip cannot be picked."
    relationships:
      - { to: Chip, cardinality: "1", direction: references }
  - name: FinalSummary
    description: What the rules return for the Final screen and the share text. Worked out on request, never stored.
    attributes:
      - { name: jobsDone, type: whole number, required: true, min: 0, max: 3 }
      - { name: totalScore, type: whole number, required: true, min: 0, note: "sum of the round scores" }
      - { name: scoreText, type: text, required: true, note: "the total with thousands separators, for example 25,500" }
      - { name: tier, type: TierBand or empty, required: true, note: "empty while the data file holds no tier bands [Q1]" }
      - { name: leanedToward, type: text, required: true, allowed: [speed, accuracy, power, cost, balanced, none] }
      - { name: leanedLine, type: text, required: true, note: "the sentence from the data file for leanedToward, or empty when the data file has none" }
      - { name: shareText, type: text, required: true }
      - { name: rounds, type: list of RoundResult, required: true }
    constraints:
      - "Only produced when every round has a stored result."
  - name: TierBand
    description: One of up to four score bands. Held in the data file; added by unit 6 once you approve the bands [Q1].
    attributes:
      - { name: tierNumber, type: whole number, required: true, unique: true }
      - { name: name, type: text, required: true }
      - { name: lowestScore, type: whole number, required: true, min: 0 }
      - { name: highestScore, type: whole number or empty, required: false, note: "used only to check bands do not overlap; the top band may have none" }
    constraints:
      - "Bands are listed lowest first, and no two bands overlap."
      - "The band with the highest lowestScore that is at or below the score is the tier."
  - name: HintLine
    description: One short sentence for a job and chip pair. Held in the data file; the wording is written by unit 4.
    attributes:
      - { name: hintKey, type: text, required: true, unique: true, note: "job number, a dash and the chip identifier, for example 1-pebble" }
      - { name: jobNumber, type: whole number, required: true, references: Job.jobNumber }
      - { name: chipId, type: text, required: true, references: Chip.chipId }
      - { name: text, type: text, required: true }
  - name: TextLine
    description: A fixed sentence in the data file, unchanged in shape. This unit reads the keys hint-fallback, leaned-speed, leaned-accuracy, leaned-power, leaned-cost and leaned-balanced when they exist; units 4 and 6 add them.
    attributes:
      - { name: textKey, type: text, required: true, unique: true }
      - { name: text, type: text, required: true }
```

## Summary

Seven entities are used. Run, Battle, Chip, Job, Settings and TextLine keep their unit 1 shapes. This unit adds five fields to the round result (`chipId`, `dollarsSaved`, `bonus`, `score`, `hint`) and the FinalSummary, and reads TierBand and HintLine from the data file when they are there. No field is added to the data file by this unit: tier bands, hint lines and the sentences for the "leaned toward" line are written by units 4 and 6, so the rules work, and are tested, without them.

## Assumptions & Open Questions

- The round result keeps `dollarsSaved` for a lost round too, so the Final screen's round list (unit 6) can show it; `bonus` and `score` are 0 for a loss. Whether to show it for a lost round is unit 6's choice.
- The wording of the hints and the "leaned toward" sentences is open (requirements, Open Questions) and is written by units 4 and 6.
