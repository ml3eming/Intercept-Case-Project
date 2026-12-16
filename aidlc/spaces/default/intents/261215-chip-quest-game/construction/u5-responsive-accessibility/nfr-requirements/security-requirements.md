# Security Requirements: u5-responsive-accessibility

Unit 5 changes only layout, labels and focus behaviour, so these requirements keep the existing promises true. They come from the functional spec (`functional-spec.md`), the requirements (`requirements.md`) and the contracts (`contract-summary.md`). There are no accounts, server or stored data, so authentication, encryption and regulatory frameworks do not apply. Every number is illustrative.

| ID | Requirement | How it is checked |
|---|---|---|
| NFR7.1 | No personal information, forms or text inputs are added | Existing searches in `tests/checks.test.js` |
| NFR7.2 | No network request beyond the fonts, and no new element that loads one | Existing searches |
| NFR7.3 | Nothing is saved in the browser | Existing search |
| NFR7.4 | Text reaches the page only as text; no markup or code from strings; no style attributes | Existing searches |
| NFR7.5 | The page's security policy in `index.html` is unchanged, and `index.html` is not edited | Read the change list |
| NFR7.6 | The "illustrative" footer is on every screen, can always be scrolled into view and is never covered by the bottom bar | By hand |

## Threats Considered

| Threat | Answer |
|---|---|
| A layout change hides the illustrative notice or the Halden footer | The bar sits inside the main area, before the footer (NFR7.6) |
| A new script behaviour (scrolling, Enter) introduces markup or network use | The existing searches cover `ui.js` (NFR7.1 to NFR7.4) |
