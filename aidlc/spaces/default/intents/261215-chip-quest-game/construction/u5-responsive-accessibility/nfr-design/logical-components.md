# Logical Components: u5-responsive-accessibility

The parts this unit adds or changes, for the designs in `performance-design.md` and `security-design.md`. Built from the functional spec (`functional-spec.md`), the tech stack decisions (`tech-stack-decisions.md`) and the contracts (`contract-summary.md`).

## Components

| Component | What it does | Uses |
|---|---|---|
| Action bar helper | Makes the bottom action bar and adds it last in a screen; named `actionBar`, apart from the stat bar builder `bar` | Element helper |
| Screens | Put their controls, hint, reason and refusal slot in the bar | Action bar helper |
| Bar builder | Adds the short label beside the full one | Element helper |
| Pick screen | Adds the hidden h2 per chip, scrolls the focused card, selects on Enter (a script change fires no change event, so the handler sets the chosen chip and refreshes the screen itself) | Element helper |
| Screen change | Scrolls the window to the top | Page |
| Style sheet | Sticky bar, clearance, compact bars, targets, card edge | None |

## Dependencies

The screens use the action bar helper and the element helper; the style sheet decides all layout; nothing new calls the rules.

<!-- Text fallback: screens -> action bar helper -> element helper; style sheet applies to all. -->

## Technology and Quality Controls

| Control | Where | Requirement |
|---|---|---|
| Layout and resize | Style sheet | NFR5.1 to NFR5.4, NFR11.1 |
| Targets, focus, contrast | Style sheet, Pick screen | NFR6.1 to NFR6.3 |
| Labels, headings, keys | Bar builder, Pick screen | NFR6.4 to NFR6.6 |
| Fences | Existing searches | NFR7.1 to NFR7.4 |
