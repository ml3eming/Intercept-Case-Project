# Security Design: u5-responsive-accessibility

How unit 5 keeps the existing promises. Built from `security-requirements.md`, `performance-requirements.md`, `tech-stack-decisions.md`, `functional-spec.md` and `contract-summary.md`. Every number is illustrative.

## Approach

| Fence | Design | Requirements |
|---|---|---|
| Text only, nothing outside | The action bar and labels are made with the existing element helper (`textContent`); no new element type, address, storage or request | NFR7.1 to NFR7.4 |
| Existing searches | `tests/checks.test.js` already searches `ui.js` for forms, inputs other than radio, network, storage, markup from strings, loading elements and style attributes; no new pattern is needed | NFR7.1 to NFR7.4 |
| Page file untouched | `index.html` and its security policy are not edited | NFR7.5 |
| Notice never covered | The bar is inside `main`, before the footer, so it cannot sit over it | NFR7.6 |

## What Is Not Needed

No authentication, encryption or input validation: no accounts, stored data or text input.

## Open Points

- That the bar never covers the footer is confirmed by hand in unit 7.
