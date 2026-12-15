# Scope Definition & Prioritization: Questions

The approved intent statement fixes the problem, audience and exclusions. The feasibility work found that the deadline is today and that you said nothing can be cut. These questions set the minimum scope and priorities, and raise the four open questions from section 13 of your brief.

## Q1. [Product] What is the minimum version that still teaches the lesson?

The brief describes three rounds (doorbell camera, warehouse robot, shelf sensors), three chips, a battle where you press Scan until you catch the threat, a result after each round, and a final summary with a tier. If something had to be the smallest playable version, which description fits?

- A. The full brief: all three rounds, all three chips, the six screens, scoring and tiers
- B. Three rounds and three chips, but only the screens needed to play them (pick a chip, battle, result, final summary)
- C. A single round only, to prove the idea
- D. Not yet defined
- X. Other (please specify)

[Answer]: A. The full brief: all three rounds, all three chips, the six screens, scoring and tiers

## Q2. [Product] Which capabilities are must-have, should-have or could-have?

Here is a proposed split drawn from the brief. Must-have: the battle rules with three chips and three rounds; the pick, battle, result and final screens plus the title screen; scoring and tiers; the "illustrative" labels; no personal data collected; a live link on GitHub Pages. Should-have: the balance simulation and its saved results; the phone layout; accessibility basics (real buttons, visible focus, readable contrast); the share text; the Halden "See chips" card on the final screen; `DECISIONS.md`; and the README. Could-have: saving a best score; the playtest log. You also said nothing can be cut if time runs short, which makes everything a must-have.

- A. Accept the proposed split
- B. Everything is a must-have, as you said nothing can be cut
- C. A different split (say which items move)
- D. Not yet defined
- X. Other (please specify)

[Answer]: A. Accept the proposed split

## Q3. [Delivery] In what order should the work be sequenced?

The brief lists six units: rules engine, simulation, screens, phone and accessibility pass, end-of-game, and shipping. The screens need the rules engine, and the simulation needs it too. Which ordering rule do you prefer?

- A. Risk first: rules engine and simulation first, so a balance problem shows up early
- B. Value first: get a playable game on screen end to end as early as possible, then add the simulation and polish
- C. Follow the brief's listed order as written
- D. Not yet defined
- X. Other (please specify)

[Answer]: B. Value first: get a playable game on screen end to end as early as possible, then add the simulation and polish

## Q4. [Delivery] Is any capability tied to a deadline of its own?

Today is the deadline for the link to Ben Chan. Are there other dates, for example for the playtests, the real-device test, or when you need the link live earlier than the final send?

- A. No: only the one deadline for the link
- B. Yes, there are other dates (say which capability and when)
- C. Not yet defined
- X. Other (please specify)

[Answer]: A. No: only the one deadline for the link

## Q5. [Product] Should the cost bonus use dollars saved per device or total dollars saved?

This is the brief's first open question. The feasibility work found that with the per-device bonus a perfect run scores exactly 2,000, which is the Top 1% cut-off. A total-dollars bonus would make the 500-device shelf sensors round dwarf the others and the tier bands would need to be reset.

- A. Per device, as the brief's locked rules state: 50 points per $1 per device left over
- B. Total dollars saved across all devices (the tier bands will be reset later)
- C. Not yet defined
- X. Other (please specify)

[Answer]: B. Total dollars saved across all devices (the tier bands will be reset later)

## Q6. [Product] Should the first version include the How-to-play screen?

This is the brief's second open question. The brief lists the screen as locked and skippable in one click, but also asks whether first-time hints during play could replace it, and asks that it be tested with and without. The brief wants a first-time player to start round 1 in under 30 seconds.

- A. Keep the How-to-play screen, skippable in one click
- B. Replace it with first-time hints during play
- C. Build neither yet: decide after playtests
- D. Not yet defined
- X. Other (please specify)

[Answer]: A. Keep the How-to-play screen, skippable in one click

## Q7. [Product] Should the tiers have names, or just percentages?

This is the brief's third open question. The brief gives the tiers as Top 1% (perfect run), Top 20%, Top 50% and Rest, and suggests a name such as "Chip Architect" for a perfect run.

- A. Percentages only, as in the brief's table
- B. Add names to the tiers (you will choose the names later)
- C. Not yet defined
- X. Other (please specify)

[Answer]: B. Add names to the tiers (you will choose the names later)

## Q8. [Product] Should the game save a best score in the browser?

This is the brief's fourth open question. The brief says saving a best score locally is optional and the game must not store personal data.

- A. No: nothing is saved
- B. Yes: save only a best score in the browser
- C. Not yet defined
- X. Other (please specify)

[Answer]: A. No: nothing is saved

## Q9. [Product] How should the bonus be scaled now that it uses total dollars saved?

Follow-up to Q5. The brief's rate is 50 points per $1, designed for the per-device amount. With total dollars, the doorbell round (best chip, $7 saved) gives 350 points and the robot round ($2 saved) gives 100, but the shelf sensors round (500 devices, $1 saved on each, $500 in total) would give 25,000 points. That is about 50 times a round win, so it would decide almost every final score and the Top 1% cut-off of 2,000 would be meaningless. The tier bands will be reset later (Q5), but the rate needs a direction first.

- A. Keep 50 points per $1 of total saved, and reset the tier bands to match the much larger scores
- B. Lower the rate so the sensors bonus is of similar size to the other rounds; the exact rate is set later and checked in the simulation
- C. Score the bonus as a share of the round's total budget left over, so all three rounds are on the same scale
- D. Go back to the per-device bonus from the brief (this reverses your Q5 answer)
- X. Other (please specify)

[Answer]: A. Keep 50 points per $1 of total saved, and reset the tier bands to match the much larger scores

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
