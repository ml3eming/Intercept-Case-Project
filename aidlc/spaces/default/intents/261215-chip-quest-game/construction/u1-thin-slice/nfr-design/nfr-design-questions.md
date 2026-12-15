# NFR Design Questions: u1-thin-slice

These questions settle two design points the last review raised about the thin slice's quality targets. They are built from the quality targets (`performance-requirements.md`, `security-requirements.md`, `tech-stack-decisions.md`), the functional spec (`functional-spec.md`) and the contracts (`contract-summary.md`). Everything else is settled by the targets and needs no choice: the page has no server, so there is nothing to scale, no resilience pattern beyond the font fallback and the failure message, and no monitoring beyond the console. Every number is illustrative.

## Question 1: How the failure message appears when a script is missing

The content security tag forbids inline code, so if `ui.js` is missing nothing can run to show "Something went wrong". The message has to be in the page itself.

A. The page holds a plain message ("Loading the game... If this stays on screen, reload the page.") that `ui.js` removes the moment it starts. If the file is missing or broken, the message simply stays. A moment of this text may show on a slow connection. The "This game needs JavaScript" note stays for browsers with scripts off.
B. No message in the page: a missing script gives a blank page, and only the console explains why. No flash of text, but a bad publish is easy to miss.
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Question 2: If the content security tag blocks opening the page from a folder

You asked for a tag that blocks every outside request except Google Fonts. Some browsers may treat a page opened straight from a folder differently, so it might refuse the game's own files there. This is tested in the build in Chrome and Safari.

A. Keep the tag. If a browser blocks opening from a folder, play it through a small local server for checking (the live GitHub Pages link is unaffected) and record that in the README.
B. Drop the tag if it breaks opening from a folder in either browser, and rely on the code search and the network check in U7 instead.
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

Options: Looks correct / Request changes

[Answer]: Looks correct
