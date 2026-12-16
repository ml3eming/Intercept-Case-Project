# NFR Design Questions: u6-end-of-game

No new questions: the design follows the answers already given.

## Consolidated Summary Confirmation

- The Final screen is built once from the game's summary. Share, See chips and the copied message change only their own part of the screen.
- Copying uses the browser's clipboard; if that fails, the text appears on screen already selected.
- Two extra automatic checks: nothing reads the clipboard, and nothing adds a link.

Options: Looks correct / Request changes

[Answer]: Looks correct
