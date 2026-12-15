# Units Generation: Questions

A "unit" is a slice of the game that can be built, tested and approved on its own. Your practices already say each unit ends with passing tests, a short summary and your approval before the next starts, that a thin end-to-end slice is built first, and that the game goes live from `main`. The brief lists six units: rules engine, simulation, screens, responsive pass, end-of-game, ship. These questions cover only what that leaves open. The order the units are built in is decided in the next planning stage; here we only decide what the units are and what each needs from the others.

## Q1. [Boundaries] What should the first unit be?

Your practices say the first piece is a thin slice: the six screens wired to a minimal rules engine, proven by playing one round to the result screen. The brief's first unit is the full rules engine, which cannot be played on its own.

- A. A separate first unit for the thin slice (the six screens as plain shells, the data file, and just enough rules to play one round), then the full rules engine as its own unit after it
- B. Follow the brief's order, with the full rules engine first and the thin slice proven inside the screens unit
- C. Not yet defined
- X. Other (please specify)

[Answer]: A. A separate first unit for the thin slice (the six screens as plain shells, the data file, and just enough rules to play one round), then the full rules engine as its own unit after it

## Q2. [Granularity] How finely should the game be split?

- A. Seven units: the thin slice, the full rules with their tests, the balance simulation, the real screen content (pick, battle, result), the phone and accessibility pass, the end of the game (final screen, share, Halden card), and shipping (documents, publish, send the link)
- B. Four larger units: the thin slice, the rules plus the simulation, all the screens including phone and accessibility and the end of the game, and shipping
- C. Not yet defined
- X. Other (please specify)

[Answer]: A. Seven units: the thin slice, the full rules with their tests, the balance simulation, the real screen content (pick, battle, result), the phone and accessibility pass, the end of the game (final screen, share, Halden card), and shipping (documents, publish, send the link)

## Q3. [Dependencies] Should the units depend only on what they really need?

The balance simulation only needs the rules, and the phone pass only needs the screens. Recording only the real needs leaves the order open, so the next stage can choose it for value and risk. A strict line would force every unit to wait for the one before it.

- A. Record only real dependencies, so units with no real need of each other (for example the simulation and the real screen content) are not forced into a line
- B. Make a strict line, each unit depending on the one before it
- C. Not yet defined
- X. Other (please specify)

[Answer]: A. Record only real dependencies, so units with no real need of each other (for example the simulation and the real screen content) are not forced into a line

## Q4. [Deployment] When does a unit go live?

Your practices say the game is published from `main` and each step is merged into `main` when you approve it, and that the live link is played once after each publish.

- A. Every approved unit is merged into `main` and so goes live; the last unit adds the documents, the final check on real devices and sending the link
- B. Nothing goes live until the last unit
- C. Not yet defined
- X. Other (please specify)

[Answer]: A. Every approved unit is merged into `main` and so goes live; the last unit adds the documents, the final check on real devices and sending the link

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
