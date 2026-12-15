# Design System Mapping: Chip Quest

There is no existing design system or component library, so this document defines the small set the game uses, taken from the brief's visual style (`planning/CHIP_QUEST_BRIEF.md`, section 5.1) and the requirements (`inception/requirements-analysis/requirements.md`, FR17 and FR18). It also draws on the mockups (`mockups.md` in this folder), the stories (`inception/user-stories/stories.md`), the rough wireframes (`ideation/rough-mockups/wireframes.md`) and the user flow (`ideation/rough-mockups/user-flow.md`). The team practices (`inception/practices-discovery/team-practices.md`) say plain HTML, CSS and JavaScript, so the tokens become CSS variables in `style.css`. Every number is illustrative.

## Colours

| Token | Value | Used for | Contrast against its usual background (approximate) |
|---|---|---|---|
| background | `#12161F` | Page | not applicable |
| panel | `#1C2230` | Cards and panels | not applicable |
| line | `#2C3446` | Decorative borders only | about 1.4 to 1: never the only edge of a control |
| text | `#F2F4F8` | Main text | about 15 to 1 on background, about 13 to 1 on panel |
| muted | `#9AA3B5` | Secondary text | about 7 to 1 on background, about 6 to 1 on panel |
| accent | `#C6F432` | Actions, wins, good bars | about 14 to 1 on background |
| warning | `#FF8A3D` | Costs, low battery, "keep low" bars | about 6.8 to 1 on panel |
| heart | `#FF5C7A` | Hearts | about 5 to 1 on panel |
| Pebble | `#A78BFA` | Pebble B1 block and border | about 5.6 to 1 on panel |
| Halden | `#4FD1C5` | Halden H2 block and border | about 8.6 to 1 on panel |
| Blazer | `#FF6B4A` | Blazer X block and border | about 5.8 to 1 on panel |

Text pairs that Construction must also check, beyond the table above: dark text (`#12161F`) on the accent button, text on the disabled button, warning orange on the page background, the accent on panel colour, muted text on the panel colour, and each chip colour on the page background. The heart colour on the panel is closer to 5.3 to 1 than the 5 listed.

The ratios are worked out by hand and must be re-checked with a contrast checker in Construction, because the requirement is at least 4.5 to 1 for text and 3 to 1 for controls and graphics [NFR6]. A control's boundary uses the muted or chip colour, never the line colour, so it stays above 3 to 1.

## Type

| Role | Font | Size and weight |
|---|---|---|
| Headings and numbers | Space Grotesk | h1 32 pixels on a laptop and 26 on a phone, bold; h2 22 and 20, bold |
| Body | Inter | 16 pixels, regular; never below 14 for any text |
| Small notes ("illustrative") | Inter | 14 pixels, muted colour |

If the fonts fail to load the browser's own sans-serif fonts are used [FR18]. The only outside request is the one for the fonts [NFR7].

## Spacing and Sizing

- Spacing scale: 4, 8, 16, 24, 32, 48 pixels.
- Touch targets: at least 44 by 44 pixels, 48 for the main button on a phone, with at least 8 pixels between neighbours [NFR6].
- Corner radius: 12 pixels on cards, 8 on buttons, full round on the chip blocks' eyes if added later.
- Widest content: 1100 pixels, centred.

## Breakpoints

| Condition | Layout |
|---|---|
| 1024 wide or more | Full multi-column |
| 700 to 1023 wide, 500 tall or more | The same layout with narrower gaps |
| Under 700 wide, or under 500 tall | One column; log and points panel hidden; main action fixed at the bottom [Q1; NFR5] |

## Components

| Component | Source | Notes |
|---|---|---|
| Button | New | Real `<button>`; see `interaction-spec.md` |
| Chip card | New | Radio group |
| Stat bar | New | Text always written beside it |
| Scan button | The Button | Larger, with battery cost in the label |
| Hearts meter | New | Symbols plus text |
| Battery bar | New | Plus "Battery low" words |
| Catch progress | New | Plus text |
| Job card | New | Values from the data file |
| Log | New | Laptop only |
| Points panel | New | Laptop only |
| Result comparison | New | Bars plus one written sentence |
| Tier badge and bar | New | Names come later |
| Share control | New | Copied and fallback states |
| Footer | New | "Numbers and chips are illustrative" and, on Title and Final, "Presented by Halden Microsystems" |

## Chip Artwork

For this first version each chip is a plain block in its chip colour, with its name written beside it [mockups Q4 of rough mockups; FR17]. No existing character or brand is used. The blocks have empty alt text because the chip name beside them carries the meaning.

## Reskinning

Another client could be swapped in by editing the data file (names, numbers, colours) and replacing the blocks with art [NFR9]. The colour tokens live in one place in the style file so a reskin changes one block.

## Assumptions & Open Questions

- Contrast ratios above are approximate and unverified until Construction.
- No design tokens file is produced: the tokens are CSS variables written during Construction.
- The tier badge's look depends on the tier names, which are not chosen.
