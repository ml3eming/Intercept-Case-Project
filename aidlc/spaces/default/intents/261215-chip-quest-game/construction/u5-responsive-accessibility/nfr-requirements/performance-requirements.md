# Performance Requirements: u5-responsive-accessibility

Speed, layout, accessibility and failure targets for unit 5. They come from the functional spec (`functional-spec.md`), the requirements (`requirements.md`), the contracts (`contract-summary.md`) and your answer in `nfr-requirements-questions.md` ([Q1]). Every number is illustrative.

| ID | Target | How it is checked |
|---|---|---|
| NFR2.1 | No new screen or step: a first-time player still reaches round 1 in under 30 seconds | Play-through |
| NFR3.1 | The game is playable within 3 seconds on a 10 megabit connection; no new request and no image file | Throttled load (yours) |
| NFR3.2 | The five page files total under 500 KB | Sizes added by command at the unit check |
| NFR4.1 | Every screen works in the latest two major versions of Chrome and Safari on a laptop and Safari on an iPhone | By hand (yours) |
| NFR5.1 | Under 700 pixels wide, or under 500 tall at any width: one column, log and points panel hidden, compact stat bars | By hand |
| NFR5.2 | 1024 wide or more (500 tall or more): multi-column, content at most 1100 pixels | By hand |
| NFR5.3 | Resizing or turning a phone changes only the layout; no screen is redrawn and no state is lost | Read the code (no resize handler); by hand |
| NFR6.1 | Every control is a real button or native radio with a visible 3-pixel focus outline, never hidden behind the bottom bar | Read the code; keyboard play |
| NFR6.2 | Every control is at least 44 by 44 pixels, 8 apart; the main button at least 48 tall in the one-column layout | Measure (yours) |
| NFR6.3 | Text contrast at least 4.5 to 1; graphics and control edges at least 3 to 1, for every pair in the functional spec's list | Measure (yours); ratios worked out from the colour values as a guide |
| NFR6.4 | Meaning is never carried by colour alone; nothing flashes more than 3 times a second | By hand, greyscale |
| NFR6.5 | Keyboard play from Title to the end; one press gives one scan; one h1 per screen then h2; works at 200% zoom | By hand |
| NFR11.1 | A font failure, a turned phone or a resize never stops the game or loses the run | By hand |

## When the Hand Checks Happen

You chose that the checks only you can do (contrast, sizes, phone and browser play) may wait for the final checks before shipping [Q1]. Unit 5 can therefore be accepted with NFR3.1, NFR4.1, NFR6.2 and NFR6.3 and the by-hand parts of the others listed as **not yet verified**; unit 7 must complete them before the link is sent. This also means the team Code Style rule on 44-pixel targets and 4.5 to 1 contrast is built in unit 5 but not confirmed until then.

## Also Checked

| ID | Target | How it is checked |
|---|---|---|
| NFR6.6 | All four stats of all three chips are visible on a phone without selecting one; the chip blocks stay hidden from assistive tools; screen readers hear the full stat names; every bar keeps its written value | By hand; read the code |
| NFR5.4 | 700 to 1023 wide and 500 tall or more: the multi-column layout with narrower gaps | By hand |
| NFR9.2 | No colour value is written in `ui.js` | Read the code |

## Handover List for Unit 7

Unit 7's description does not list these, so they are recorded here and in unit 5's code summary, and unit 7's plan must include them before the link is sent: load time (NFR3.1); Chrome and Safari on laptop and iPhone (NFR4.1); layouts at each size and a turned phone mid-battle (NFR5.1 to 5.4, NFR11.1); keyboard-only play, 200% zoom and greyscale (NFR6.1, 6.4, 6.5, 6.6); target sizes (NFR6.2); contrast (NFR6.3); the footer note visible (NFR7.6); and unit 4's screen play-through.

## Not Applicable

No server, so no response-time percentiles, throughput or scaling targets.
