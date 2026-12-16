# Security Requirements: u7-ship

Source: `requirements.md` (NFR7) and `contract-summary.md`. This unit writes documents and publishes; it adds no feature. All numbers are illustrative.

| ID | Requirement | How checked |
|---|---|---|
| NFR7.1 | The live page makes no request other than its own files and Google Fonts | The person, in the browser's network tool on the live link |
| NFR7.2 | Published documents hold no personal details of players or testers; playtest notes name testers as Tester 1, 2 and 3 | Code review |
| NFR7.3 | No secret or machine-local settings file is committed (`.claude/settings.local.json` stays out) | Review of the file list before committing |
| NFR7.4 | `main` is changed only when the person says so, because merging publishes | Process |

## Publishing risk

Publishing from `main` puts the whole repository content on a public page or repository view, including planning notes and the work record. The person decides to publish knowing this.
