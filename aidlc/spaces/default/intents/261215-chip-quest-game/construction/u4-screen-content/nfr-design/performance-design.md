# Performance Design: u4-screen-content

How the real Pick, Battle and Result screens meet the speed, size, feedback and failure targets in `performance-requirements.md`. It is built from those targets, the security requirements (`security-requirements.md`), the tech stack decisions (`tech-stack-decisions.md`), the functional spec (`functional-spec.md`), the contracts (`contract-summary.md`) and your answer in `nfr-design-questions.md` ([Q1]). It describes decisions, not code. Every number is illustrative.

## Approach

| Concern | Design | Targets it meets |
|---|---|---|
| Quick, gentle Battle feedback | **Build once, change only what moved [Q1].** When the Battle screen opens it is built a single time and its changing parts (catch bar and words, hearts, battery bar and words, the "Battery low" word, the log, the Scan button) are kept in one record. After each scan a single update step reads the run and changes only those parts: a bar's width, a heart symbol, a line of text. Nothing is rebuilt, so the style file can animate the bars and keyboard focus never leaves the Scan button | NFR6.1, NFR11.4 |
| Under 0.3 seconds | The style file animates only a bar's width and colour, over 0.2 seconds, so every change finishes inside the 0.3-second limit. Hearts change symbol at once. There is no other animation | NFR6.1 |
| No flashing | The low-battery state is a steady orange bar plus the words "Battery low". It does not blink or pulse, so it can never flash more than 3 times a second | NFR6.1 |
| Meaning never rests on colour | The label and number sit beside every bar; hearts are symbols with lost ones as outlines; "Battery low", "Over budget: $N allowed" and "Selected" are words | NFR6.2 |
| Accessibility basics kept | The screens use real `<button>`s and a native radio group with labels, and every control keeps the unit 1 focus outline. The larger targets and contrast checks are not designed here: they are unit 5's by your choice, recorded as the deferral NFR6.4 and repeated in the code summary | NFR6.3, NFR6.4 |
| Fast load | No image files and no new request. Chip blocks, bars and hearts are plain page elements and text symbols. The script grows but stays far under the 500 KB limit; the sizes are added up by command at the unit check | NFR3.1, NFR3.2, NFR3.3 |
| Short path to the fight | No screen is added. Title, How to play and Pick are unchanged in count; Deploy is one press | NFR2.1 |
| Narrow and wide windows | Layout is decided by the style file alone, with media rules at 700 pixels wide and 500 pixels tall (one column, log and points panel hidden) and a multi-column grid from 1024 pixels wide, content centred, widest block 1100 pixels. No resize handler exists, so a resize or a turned phone cannot redraw a screen or lose state | NFR5.1, NFR5.2, NFR11.5 |
| Visible refusals | A refused move shows its reason as text next to the control, never a pop-up; the state is unchanged | NFR11.1 |
| Visible code failure | Every action runs inside the existing guard; a throw shows "Something went wrong. Reload the page." and writes the error to the console | NFR11.2 |
| Font failure | Fonts load with "swap" from the existing link; if they fail the browser's own fonts show with the same layout | NFR11.3 |
| Double or held input | One scan per press. A key press aimed at a button is left to that button; a held key counts once; after the round ends, Scan is marked `aria-disabled` and ignores presses for the 1-second pause. The pause timer is held by the app and cleared whenever the screen changes | NFR11.4 |

## Update Flow on the Battle Screen

1. The player presses Scan or Space.
2. The screen asks the rules for one scan with the browser's random function and replaces the live run with the answer. A refusal shows its reason beside the button and changes nothing.
3. The single update step sets the parts from the new run: catch words and bar width, heart symbols and words, battery words and bar width, "Battery low" shown or hidden, the newest log line (also read out by the polite announcement [Q2 of the earlier stage]), and the points panel is left as it was.
4. If the round has ended, Scan is marked `aria-disabled`, focus stays on it, and after 1 second the Result screen replaces the Battle screen.

## Cost and Capacity

There is nothing to scale. One scan changes about ten small page elements, far less than the 0.3-second budget on any supported device. The check is a throttled run and the by-hand play-through, not a load test.

## Open Points

- The 0.2-second animation time is a working value inside the interaction spec's 0.3-second limit.
- The timing is checked by playing and watching, because no browser test is used (team practices); unit 5 re-checks the feel on a phone.
