# Chip Quest balance report

Seed: 1
Runs for each chip in each round: 10000
Runs for each strategy: 10000

All chips and numbers are illustrative.

## Win-rate table

| Round | Pebble B1 | Halden H2 | Blazer X |
|---|---|---|---|
| 1. Doorbell camera | 0.0% - met, target about 0% (at most 5%) | 100.0% - met, target at least 90% | 0.0% - met, target at most 0% |
| 2. Warehouse robot | 0.0% - met, target about 0% (at most 5%) | 0.0% - met, target about 0% (at most 5%) | 100.0% - met, target at least 90% |
| 3. Shelf sensors | 16.9% - met, target at most 25% | 100.0% - met, target at least 85% | not allowed (Over budget: $4 allowed) - met, target not allowed |

Result: all 9 targets are met. No changes proposed.

## Score spread

| Strategy | Runs | Average | Lowest | 25th | Median | 75th | 90th | Highest | Wins mix (0 / 1 / 2 / 3 wins) |
|---|---|---|---|---|---|---|---|---|---|
| always fastest | 10000 | 26077 | 600 | 26100 | 26100 | 26100 | 26100 | 26100 | 0.0% / 0.1% / 99.9% / 0.0% |
| always cheapest | 10000 | 12586 | 0 | 0 | 0 | 0 | 75500 | 75500 | 83.3% / 16.7% / 0.0% / 0.0% |
| random | 10000 | 19340 | 0 | 600 | 25500 | 26100 | 26950 | 76950 | 18.8% / 44.8% / 30.0% / 6.4% |
| best match | 10000 | 26940 | 1450 | 26950 | 26950 | 26950 | 26950 | 26950 | 0.0% / 0.0% / 0.1% / 99.9% |

## Proposed tier bands

The scores of the four strategies are pooled with equal weight. Tier names are placeholders (names to be chosen). Nothing is applied to the game until you approve it.

| Tier | Name | Lowest score | Highest score | Share of runs | Wins mix (0 / 1 / 2 / 3 wins) |
|---|---|---|---|---|---|
| 1 | Tier 1 (name to be chosen) | 0 | 25499 | 31.3% | 81.7% / 14.9% / 3.4% / 0.0% |
| 2 | Tier 2 (name to be chosen) | 25500 | 26349 | 33.5% | 0.0% / 17.3% / 82.7% / 0.0% |
| 3 | Tier 3 (name to be chosen) | 26350 | 26949 | 2.8% | 0.0% / 0.0% / 100.0% / 0.0% |
| 4 | Tier 4 (name to be chosen) | 26950 | 76950 | 32.5% | 0.0% / 15.3% / 3.0% / 81.7% |

Top-band runs with fewer than 3 wins: 18.3% of 13009 runs.
