# Performance Requirements: u6-end-of-game

Targets for the Final screen, from `requirements.md` and this unit's `functional-spec.md`. The boundary with `game.js` and `data.js` is the one in `contract-summary.md`.

| ID | Target | How checked |
|---|---|---|
| NFR2.1 | Nothing added before round 1 starts | Code review |
| NFR3.1 | Playable within 3 seconds on a 10 megabit link | Unit 7, by hand |
| NFR3.2 | The five page files stay under 500 KB | Size count in the code summary |
| NFR4.1 | Works in Chrome and Safari, laptop and iPhone | Unit 7, by hand |
| NFR5.1 | One column under 700 wide or 500 tall; at most 1100 wide | Unit 7, by hand |
| NFR6.1 | Keyboard reachable, outline visible and not hidden by the bar | Unit 7, by hand |
| NFR6.2 | Controls at least 44 by 44 | Unit 7, by hand |
| NFR6.3 | Text contrast at least 4.5 to 1 with existing colours | Code review; unit 7 |
| NFR6.4 | The player's tier is shown in words, never by colour alone | Code review |
| NFR11.1 | A refused copy shows the text to copy by hand; the run is kept | Unit 7, by hand; code review |

## Handover to Unit 7

Press Share score in each browser (and once with copying blocked); check the text pasted; layout of the round list on a phone; See chips; Play again.
