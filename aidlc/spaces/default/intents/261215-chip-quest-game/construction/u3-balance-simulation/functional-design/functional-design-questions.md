# Functional Design Questions: u3-balance-simulation

Unit 3 is the balance check: a Node tool, `sim/sim.js`, that plays the real rules thousands of times with a seeded random function, prints the win-rate table, checks it against the targets, shows the score spread for four player strategies, and proposes the tier bands and (only if a target fails) number changes. It changes no rule and no number. It is built from the unit definition (`unit-of-work.md`), the story map (`unit-of-work-story-map.md`), the stories (`stories.md`, US6.1), the requirements (`requirements.md`, FR20 to FR20.5), the component catalogue (`components.md`) and the contracts (`contract-summary.md`, C3 and C6). These four questions are what those documents leave open. Every number is illustrative.

## Question 1: How should the four player strategies choose a chip?

FR20.2 names them: always fastest, always cheapest, random, and best match. Only the chips a job's budget allows can be picked (Blazer X is not allowed in the Sensors round).

A. The first three are plain rules (fastest: the highest speed among the allowed chips; cheapest: the lowest cost; random: each allowed chip equally likely). Best match is the chip with the highest win rate in that round's table, with ties going to the lower cost. The simulation finds it, so it is not typed in by hand.
B. The same, but best match is written down as a fixed list from the brief's intended lessons: Halden H2 in Doorbell, Blazer X in Robot, Halden H2 in Sensors.
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Question 2: What does "about 0%" mean for a win-rate target?

FR20.1 says Pebble B1 in Doorbell and Robot, and Halden H2 in Robot, should be "about 0%". With the current numbers these cannot win at all, but the check needs a stated limit so it stays honest if a number is changed later.

A. At most 1%.
B. At most 5%.
C. Not yet defined
X. Other (please specify)

[Answer]: B

## Question 3: How should the four tier bands be proposed?

The tier bands are chosen from the simulated scores and you approve them before unit 6 uses them. A lucky Pebble B1 win in the Sensors round scores 75,500 because it saves so many dollars, which is more than three good wins in a row, so score bands and "number of wins" do not line up. The simulation can only propose; it cannot change a rule.

A. Spread of the crowd: take the final scores of all four strategies together (equal weight) and put the bands at the 33rd, 66th and 90th percentiles, with the lowest band starting at 0. The report also lists how many wins each band's players had, so you can see the overlap.
B. Meaning first: place the bands between the score ranges of runs that had 0, 1, 2 and 3 wins when played by best match, with the top band for a perfect run. The report shows where lucky low-cost wins land and flags it.
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Question 4: Where does the saved table go?

FR20.3 says the table is saved to `docs/balance.md`. Unit 7 writes the rest of the documents.

A. The tool writes `docs/balance.md` itself when run with a `--save` option (and only then), and also prints it. Running it again with the same seed gives the same file.
B. The tool only prints; the table is copied into `docs/balance.md` by hand in unit 7.
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

Options: Looks correct / Request changes

[Answer]: Looks correct
