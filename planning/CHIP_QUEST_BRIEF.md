# Chip Quest: Project Brief for AI-DLC

This is the single source of truth for building **Chip Quest**, a browser mini-game made for the Intercept co-op case interview.
It is written to be the starting intent for an AI-DLC workflow in Claude Code.

> **For the AI agent:** Read this whole file before planning. Treat everything in "Locked decisions" as fixed requirements. Anything under "Open questions" must be raised with the human at the matching approval gate, not decided silently.

---

## 0. How to use this file with AI-DLC

1. Put this file in the project root.
2. Set up AI-DLC for Claude Code by following the official AI-DLC Getting Started guide (`aidlc config --harness claude`, then `aidlc doctor`).
3. Start the workflow with an intent like:
   > *Build the game described in CHIP_QUEST_BRIEF.md. Follow the AI-DLC workflow and stop at every approval gate.*
4. AI-DLC keeps its progress in `aidlc-docs/`. To resume in a new session, tell Claude to continue from the AI-DLC state file.
5. Keep `DECISIONS.md` updated (see section 11). The interview tests whether **I** can explain every decision, including what I rejected from AI suggestions.

---

## 1. Intent (one paragraph)

Build a 3–6 minute browser game that teaches an engineering buyer one idea about the fictional chip company **Halden Microsystems**: **on a device, speed, power use, cost and accuracy trade off against each other, so the fastest chip isn't the best chip. The right chip is the one that fits the job.** The player learns this by picking chips for three jobs and watching the consequences, not by reading text.

## 2. Context from the case brief

- **Client (fictional):** Halden Microsystems. Product: H-Series low-power chips that run AI on devices (factory cameras, retail sensors).
- **Audience:** engineering and product leaders at device makers who are *not* buying right now. The goal is memory ("mental availability"), not lead capture.
- **Misconception we target:** buyers compare chips by raw speed or performance.
- **Deliverable:** a playable link sent to Ben Chan by **noon on the business day before the interview**.
- **They assess:** what it teaches, how the mechanic teaches it, the experience, and *why* each decision was made. Reasoning beats polish.

## 3. Hard constraints (from the brief, non-negotiable)

- [ ] Playable start to finish in **3–6 minutes**.
- [ ] Learnable in **under 30 seconds** without a manual.
- [ ] Teaches **one idea through the mechanic**: no quiz, and no walls of text between levels.
- [ ] Worth finishing even for someone who isn't shopping.
- [ ] Works in a browser on **laptop (main target) and phone**.
- [ ] **Collects no personal information.** No forms, no logins, no analytics network calls in the prototype.
- [ ] All chips and numbers are **fictional or illustrative and labelled as such** on screen.

---

## 4. Locked decisions: game rules

### 4.1 Core loop
1. **Pick a chip** for the job. A chip that costs more than the budget can't be picked.
2. **Battle:** click **Scan** (or press **Space**) until you catch the threat.
3. **Result:** see what happened and what the job needed.
4. Repeat for 3 rounds, then see the **final summary**.

### 4.2 Chips (illustrative)

| Chip | Speed | Accuracy | Power draw (battery per scan) | Cost per device |
|---|---|---|---|---|
| Pebble B1 | 3 | 60% | 3 | $1 |
| Halden H2 | 5 | 80% | 2 | $3 |
| Blazer X | 9 | 90% | 7 | $8 |

### 4.3 Battle: each Scan, in order
1. **Speed:** if the threat's speed is higher than the chip's, the threat hits first: **−1 heart**. (Speeds are chosen so ties never happen.)
2. **Accuracy:** roll against accuracy. Hit = +1 catch. A miss does nothing extra; it just wastes the scan.
3. **Power:** battery −= power draw.
4. **Check:**
   - catches ≥ target → **win**
   - hearts = 0 → **lose** ("Too many threats got through")
   - battery < power draw (can't afford the next scan) → **lose** ("Battery died")

The player starts every round with **3 hearts**.

### 4.4 Rounds

| # | Job | Battery | Budget per device | Devices | Threat | Threat speed | Catches to win | Intended lesson |
|---|---|---|---|---|---|---|---|---|
| 1 | Doorbell camera | 30 | $10 | 1 | Package thief | 4 | 5 | Power draw matters (Blazer runs out of battery) |
| 2 | Warehouse robot | 80 | $10 | 1 | Falling boxes | 8 | 6 | Sometimes speed *is* the need (Blazer is right) |
| 3 | Shelf sensors | 40 | $4 ($2,000 total) | 500 | Empty shelf | 2 | 10 | Cost matters, and cheapest ≠ best (Pebble misses too often) |

### 4.5 Scoring
- Win = **500**
- Under-budget bonus = **+50 per $1 per device left over**, **only on a win**
- Loss = **0**
- No in-run retries. "Play again" is the retry.

### 4.6 Final tiers (fixed score bands, not based on other players)

| Score | Tier |
|---|---|
| 2,000+ | Top 1%: perfect run |
| 1,400+ | Top 20% |
| 1,000+ | Top 50% |
| < 1,000 | Rest |

Tier cut-offs must be checked against the simulation (section 7).

---

## 5. Locked decisions: screens and UX

Six screens, matching the design mockups (Chip Quest screen mockups canvas):

1. **Title:** game name, a one-line hook ("Your doorbell camera runs on one small battery…"), Play button, "No sign-up. Nothing saved."
2. **How to play:** 3 numbered steps, a 4-stat explainer (one line each), the score rule, and "Start round 1". Must be skippable in one click.
3. **Pick a chip:** job card (battery, budget, threat, threat speed, catches to win, bonus rule) and three chip cards with 4 stat bars each. Over-budget chips are greyed out with the reason. Deploy button.
4. **Battle:** threat with a catch-progress bar, the "You act first: speed X vs Y" line, the chip with 3 hearts and a battery bar (flashes orange when low), a short log, a big Scan button showing its battery cost, and a live "If you win this round" points panel (laptop only).
5. **Round result:** win or loss headline, scans / catches / battery used, a **"what this job needed vs. what you brought"** bar comparison, round score, one hint line, Next round.
6. **Final summary:** "X of 3 jobs done", score, tier badge, tier bar, a per-round list (chip, what the job needed, $ left, points), "your picks leaned toward" a stat, Share score, Play again, and the Halden card ("See chips").

**Brand rules:** Halden appears as a small "Presented by" footer, as the H2 chip, and on the final screen only. No pop-ups, no sales copy mid-game.

**Share:** copies plain text only, e.g.
```
Chip Quest 🔋 1,150 pts (Top 50%)
🟥 Doorbell  🟩 Robot  🟩 Sensors
```

### 5.1 Visual style
- Dark game UI. Background `#12161F`, panels `#1C2230`, lines `#2C3446`, text `#F2F4F8`, muted `#9AA3B5`
- Accent (actions, wins) `#C6F432`; warnings and costs `#FF8A3D`; hearts `#FF5C7A`
- Chip colours: Pebble `#A78BFA`, Halden `#4FD1C5`, Blazer `#FF6B4A`
- Fonts: **Space Grotesk** (headings, numbers), **Inter** (body)
- Chip characters are original rounded-square "chip critters". **No Pokémon or other existing IP.**

### 5.2 Accessibility
- Real `<button>` elements; visible focus states; touch targets ≥ 44px
- Never colour alone: pair it with text or icons ("Battery low", "over")
- Text contrast ≥ 4.5:1

---

## 6. Technical requirements

- **Stack:** plain HTML, CSS and vanilla JavaScript. **No framework, no build step, no backend.**
- **Hosting:** GitHub Pages (static). `index.html` at the repo root.
- **Suggested structure:**
  ```
  index.html
  style.css
  data.js      ← chips, rounds, scoring, tiers (ALL tunable numbers live here)
  game.js      ← pure rule functions: no DOM access
  ui.js        ← rendering + input
  sim/sim.js   ← balance simulation (Node)
  tests/       ← rule tests
  ```
- **Separation:** `game.js` must be pure (state in → state out) so it can be tested and simulated without a browser.
- **Randomness:** inject the random function (e.g. `rng = Math.random`) so tests and the simulation can use a seeded generator.
- **State machine:** `screen` ∈ `title | rules | pick | battle | result | summary`; only valid transitions allowed.
- **Responsive:** design for laptop first (≥ 1024px: multi-column). Below ~700px, stack into a single column and hide the secondary panels (log, points preview). Include the viewport meta tag.
- **Keyboard:** Space triggers Scan **only while the battle screen is active**.
- **Analytics:** a `track(event, details)` stub that only `console.log`s. Document the real-launch events in `README.md`; do not send data anywhere.
- **No storage of personal data.** `localStorage` is optional and only for a best score.
- **Reskinnable:** another client could be swapped in by editing `data.js` plus the art. Note this in the README (it's a Solutions Engineering talking point).

---

## 7. Balance simulation (required)

`sim/sim.js` runs ≥ 10,000 simulated runs per chip per round and prints a win-rate table. **Targets:**

| Round | Halden H2 | Blazer X | Pebble B1 |
|---|---|---|---|
| Doorbell | ≥ 90% | 0% (battery) | ≈ 0% (hearts) |
| Robot | ≈ 0% | ≥ 90% | ≈ 0% |
| Sensors | ≥ 85% | not allowed (budget) | ≤ 25% |

Also print the distribution of final scores for a few player strategies (always fastest, always cheapest, random, best match). Use it to confirm the tier cut-offs. If targets fail, propose changes to `data.js` numbers. **Don't change rules without asking.**

Save the output table to `docs/balance.md`; it's interview evidence that the game isn't rigged.

---

## 8. Suggested units of work (for the construction phase)

1. **Rules engine:** `data.js` + `game.js` + unit tests (turn order, win/lose checks, scoring, budget gate)
2. **Simulation:** `sim/sim.js` + `docs/balance.md`
3. **Screens:** all six screens wired to the state machine (laptop layout)
4. **Responsive + accessibility pass:** phone layout, focus states, contrast
5. **End-of-game:** tiers, share text (clipboard), Halden card
6. **Ship:** README, GitHub Pages deploy, test on a real phone and a real laptop

Each unit ends with: tests passing → a short summary of what changed → **human approval** before the next unit.

---

## 9. Definition of done

- [ ] A full run takes 3–6 minutes in a timed playtest
- [ ] A first-time player starts round 1 in < 30 seconds
- [ ] Simulation targets in section 7 are met and saved
- [ ] Works in Chrome and Safari, on laptop and phone
- [ ] No network requests besides Google Fonts
- [ ] Every number shown on screen is labelled illustrative
- [ ] `README.md` explains how to run, test, simulate, deploy and reskin
- [ ] Live GitHub Pages link tested and sent to Ben Chan before the deadline

---

## 10. Out of scope (don't build)

- Real leaderboards or percentiles from other players' data
- Accounts, email capture, lead forms
- Sound, complex animation, a level editor
- The "big model" toggle and retry-for-half-points ideas (cut to keep rules simple; mention them as "with another week")

## 11. Ownership log: `DECISIONS.md`

Keep a running log with one line per decision:

```
| Date | Decision | Options considered | Why | Source (me / AI / playtest) | Accepted or rejected |
```

Seed it with the decisions already made: creature-battler genre, per-round chip picks, cost as a budget gate plus bonus, fixed-band tiers with Top 1% for a perfect run, rule simplification (no model toggle, no misses-cost-hearts, no retries), laptop-first but responsive.

## 12. Playtest plan

- 2–3 people who haven't seen it. Say nothing while they play.
- Note where they hesitate, misread or want to quit, and whether they can say the lesson in one sentence afterwards.
- Log findings and the changes made in `docs/playtests.md` (the interview asks directly about this).
- Test the game **with and without** the How-to-play screen; cut it if players don't need it.

## 13. Open questions (raise at approval gates)

1. Should the cost bonus use **total dollars saved** (makes the 500-sensor round count more) instead of per-device dollars?
2. Keep the How-to-play screen, or replace it with first-time hints during play?
3. Tier names: keep percentages only, or add names (e.g. "Chip Architect" for a perfect run)?
4. Best score saved in `localStorage`: yes or no?
