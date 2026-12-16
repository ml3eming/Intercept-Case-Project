# Security Requirements: u6-end-of-game

Source: `requirements.md` (NFR7), `functional-spec.md`, `contract-summary.md`. The game holds no accounts, personal data or secrets.

| ID | Requirement | How checked |
|---|---|---|
| NFR7.1 | Sharing only writes the share text to the clipboard on the player's press, or shows it. Nothing is sent anywhere | Existing network search test; code review |
| NFR7.2 | The share text holds only the score, tier name, round outcomes and fixed round names | Existing tests of the summary |
| NFR7.3 | The clipboard is written, never read | A new search test for clipboard reading in `ui.js` |
| NFR7.4 | Nothing stored in the browser | Existing storage search test |
| NFR7.5 | No form field is added; the fallback is a non-form text block | Existing form-field search test, unchanged |
| NFR7.6 | Text is set as text only; no markup from strings, no inline style; page security policy unchanged | Existing search tests |
| NFR7.7 | No outside link; See chips opens content already on the page | Existing link search test |

## Threats considered

| Threat | Answer |
|---|---|
| Clipboard refused or missing | Fallback text block; the failure is stated, never silent |
| Markup injected through shared text | All text comes from `data.js` and fixed words and is set as text |
