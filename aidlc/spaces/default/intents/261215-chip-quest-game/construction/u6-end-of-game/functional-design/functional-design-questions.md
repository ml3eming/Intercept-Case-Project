# Functional Design Questions: u6-end-of-game

## Q1. What are the four tier names, lowest to highest?

A. Chip Rookie, Chip Picker, Systems Thinker, Chip Architect (Recommended)
B. Spark, Circuit, Processor, Chip Architect
C. Plain names: Tier 1, Tier 2, Tier 3, Top tier
X. Other (please specify)

[Answer]: A

## Q2. A lucky Pebble B1 win can score over 75,000 without finishing all three jobs. Who gets the top tier?

A. Only a run with all 3 jobs done, as the requirement says (a small change to the tier rule in game.js) (Recommended)
B. Anyone who scores 26,950 or more, lucky or not (no rule change)
X. Other (please specify)

[Answer]: B

## Q3. Do you approve the score bands from the simulation?

A. Yes: tiers start at 0, 25,500, 26,350 and 26,950 (Recommended)
B. No, I want different limits
X. Other (please specify)

[Answer]: A

## Q4. What does "See chips" on the Halden card do?

A. Opens the three chips with their numbers on the same screen, no outside link (Recommended)
B. Shows only a short line about the Halden H2
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

- Tier names, lowest to highest: Chip Rookie (from 0), Chip Picker (from 25,500), Systems Thinker (from 26,350), Chip Architect (from 26,950). The limits are approved.
- The tier depends on the score only, with no rule change. So a lucky run that did not finish all three jobs can be Chip Architect. This departs from the requirement that the top tier is a perfect run.
- "See chips" opens the three chips and their numbers on the Final screen, with no outside link.
- The Final screen also shows jobs done, the score, a tier bar, the round-by-round list, the "leaned toward" line, Share score (copy, with a text box if copying fails), and Play again.

Options: Looks correct / Request changes

[Answer]: Looks correct
