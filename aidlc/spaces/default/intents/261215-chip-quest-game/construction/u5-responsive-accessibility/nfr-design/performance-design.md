# Performance Design: u5-responsive-accessibility

How the layout, accessibility and failure targets in `performance-requirements.md` are met. Built from those targets, the security requirements (`security-requirements.md`), the tech stack decisions (`tech-stack-decisions.md`), the functional spec (`functional-spec.md`) and the contracts (`contract-summary.md`). Every number is illustrative.

## Approach

| Concern | Design | Targets |
|---|---|---|
| Speed and size | Style rules and a few lines of script; no new file, request or image | NFR2.1, NFR3.1, NFR3.2 |
| Layout by size | The existing breakpoints (700 wide, 500 tall, 1024 wide) with the style sheet alone; compact stat bars under the one-column conditions; the main button is full width only under 700 wide (not on a sideways phone) | NFR5.1, NFR5.2, NFR5.4 |
| Nothing lost on resize | No resize handler and no redraw | NFR5.3, NFR11.1 |
| Bottom bar | `main` is a column; the bar is its last child, pushed to the bottom and sticky, with a solid background and grey top edge; the footer follows `main` | NFR6.1, NFR6.2 |
| Focus never hidden | One scroll padding of 160 pixels at the bottom of the page (a working number for the bar with a wrapped reason line). On a new screen the order is: draw, place focus without scrolling (`preventScroll`), then scroll the window to the top. The card-scroll listener is attached after that first focus, so only the player's own focus moves scroll a card into view | NFR6.1 |
| Targets and spacing | Every control at least 44 by 44, 8 apart; only the main button is at least 48 tall in one column; the whole chip card is its radio's target | NFR6.2 |
| Contrast | The chip card edge moves to the muted grey, including the disabled card's hover state; other pairs are built as they are, ratios worked out as a guide, measured by hand later | NFR6.3 |
| Meaning and keyboard | Words or symbols for every state; steady low-battery bar; h1 then h2; Enter selects a chip; short labels hidden from screen readers with full words kept | NFR6.4, NFR6.5, NFR6.6 |
| Browsers | Only long-standing features (flex, sticky, media queries) | NFR4.1 |
| Reskinning | No colour or data value in the script | NFR9.2 |

## Cost and Capacity

Nothing to scale; no new work happens per scan.

## Open Points

- The bar clearance value is a working number, confirmed by hand in unit 7.
