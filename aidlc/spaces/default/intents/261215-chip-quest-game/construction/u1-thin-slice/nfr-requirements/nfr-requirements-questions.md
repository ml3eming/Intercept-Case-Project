# NFR Requirements Questions: u1-thin-slice

These questions fix the quality targets for the thin slice. They are built from the functional spec (`functional-spec.md`), the requirements (`requirements.md`) and the contracts (`contract-summary.md`). Most targets are already set by the requirements and are carried over without asking: the page is playable within 3 seconds and the game's own files are under 500 KB (NFR3); it works in the latest two versions of Chrome and Safari (NFR4); text contrast is 4.5 to 1 and targets are 44 pixels (NFR6, finished in U5); nothing is collected, stored or sent apart from the font request (NFR7); the stack is plain HTML, CSS and JavaScript (NFR12). Scalability, reliability and observability need no targets: this is a static page with no server, no data and no users to scale for. Every number is illustrative.

## Question 1: Locking the "no other network calls" rule into the page

The project rule is that Google Fonts is the only outside request. The page can enforce this itself with a content security meta tag, which makes the browser refuse any other request even if a mistake slips into the code later.

A. Add the tag: scripts only from the game's own files, no inline scripts, fonts and styles only from the game and Google Fonts, and every other connection blocked. Costs a few lines and a rule that no inline script or style is used.
B. No tag. The rule is checked by watching the network once in U7 only.
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Question 2: How the load-time and size targets are checked

The targets are playable within 3 seconds on about 10 megabits per second, and own files under 500 KB.

A. Size by a command that adds up the game's own files, run in this unit and again in U7; load time by one throttled run in the browser's developer tools (a 10 megabit setting), written down in the unit summary and repeated in U7 on the live link.
B. Size only now; both checked together in U7.
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Question 3: Fonts

The brief asks for Space Grotesk and Inter from Google Fonts, with the browser's own fonts if they fail.

A. Load them from Google Fonts with "swap" (text shows at once in the fallback font and switches when the fonts arrive) and an early connection hint to the font host.
B. Skip Google Fonts and use only the browser's own fonts. Fastest and no outside request at all, but it drops the brief's look.
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

Options: Looks correct / Request changes

[Answer]: Looks correct
