# Frontend Components: u5-responsive-accessibility

The screen pieces this unit adds or changes. Behaviour is in `functional-spec.md`. It builds on the unit definition (`unit-of-work.md`), the story map (`unit-of-work-story-map.md`), the stories (`stories.md`), the requirements (`requirements.md`), the components (`components.md`) and the contracts (`contract-summary.md`). Every number is illustrative.

## Component Changes

| Component | Change | Used by |
|---|---|---|
| Action bar (new) | A container stuck to the bottom of the window (the last child of `main`, made sticky by the style sheet) that holds the screen's controls, hint, reason and refusal text; built by one helper in `ui.js`, added last in each screen's content | Title, How to play, Pick, Battle, Result, Final |
| Stat bar | Carries a full label and a short label; the style sheet shows one of the two, and the hidden one is not read out | Chip cards |
| Chip card | Gets an h2 with the chip name, hidden from sight, before the card's existing full-card label (the label is unchanged, so the whole card still selects and the radio still reads the stats). Focusing its radio scrolls the card into view; Enter selects it. Its edge uses the muted grey | Pick |
| Section headings | An h2 for the threat and for your chip on Battle, where one is missing | Battle |
| Style sheet | Action bar, reserved space and scroll clearance, compact bars, target sizes, any colour adjusted for contrast | All screens |

## State

No new game state. The action bar and labels are built with each screen and hold nothing. Layout is chosen by the style sheet alone, so there is no resize handling.

## Interactions

| Action | Result |
|---|---|
| Resize or turn the phone | Layout changes only |
| Tab to a control behind the bar | The page scrolls so the control is clear of the bar |
| Press the main button in the bar | The same action as before |

## API Integration

None. No new call to the rules, no network and no storage.
