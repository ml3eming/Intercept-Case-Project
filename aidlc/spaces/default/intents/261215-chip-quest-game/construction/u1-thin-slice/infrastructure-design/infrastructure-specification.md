# Infrastructure Specification: u1-thin-slice

What the thin slice runs on. It is built from the quality designs (`performance-design.md`, `security-design.md`, `logical-components.md`), the component catalogue (`components.md`), the functional spec (`functional-spec.md`) and the contracts (`contract-summary.md`), with your answers in `infrastructure-design-questions.md` ([Q1], [Q2]) and the team practices (Deployment). The game is static files, so there are no cloud resources to create: nothing to provision, size, secure with accounts or pay for. Every number is illustrative.

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Compute model | None. The browser runs the game; there is no server code | The game is plain HTML, CSS and JavaScript with no backend (NFR12.1) |
| Hosting | GitHub Pages, served from the `main` branch and the repository root | Free, needs no build step, and `index.html` sits at the root (team practices, Deployment) |
| Networking | Players' browsers fetch the five own files from the Pages address over HTTPS; the browser also fetches the font style file and font files from Google Fonts. Nothing else is contacted (the content security tag blocks it) | The only outside request allowed (NFR7.2) |
| Storage | None on the server and none in the browser | Nothing is saved (NFR7.1, NFR11.3) |
| Environments | One: the live Pages site. No staging tier | Your practices; each step is checked locally before it merges to `main` |
| Infrastructure as code | None. The only setting is the Pages source on GitHub, a one-time step | No resource exists to describe in code |
| Sizing | Not applicable. The own files stay under 500 KB (NFR3.2) and Pages serves them from its own network | Nothing to size |
| Domain and certificate | The default GitHub Pages address; GitHub provides the certificate | No custom domain was asked for |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| GitHub Pages | Static hosting and delivery | Source: branch `main`, folder root; the repository is public [Q2]; Pages was switched on by you [Q1] | The files go live a minute or two after each merge to `main` |
| Google Fonts | Font delivery | Linked from the last element of the page, with connection hints in the head | The only outside host; fallback fonts if it is slow or unavailable (NFR3.3, NFR11.1) |

No database, cache, queue, search service, load balancer, CDN configuration or secret store exists or is needed. Pages' own network delivers the files and no key or password is used anywhere.

## Shared Infrastructure

None. This is the only unit built so far and no resource is shared; later units add files to the same site and nothing else.

## The One-Time Pages Check

Because you turned Pages on just now [Q1], the first publish confirms it:

| Step | What to see |
|---|---|
| In the repository on GitHub, open Settings, then Pages | "Build and deployment" shows Source: "Deploy from a branch", Branch: `main`, folder `/ (root)` |
| After the first merge to `main`, wait a minute or two | The Pages section shows the live address; opening it shows the Title screen |

If it shows a different branch or folder, set it to `main` and `/ (root)` and save. Nothing in the repository's files needs to change.

## Cost

| Item | Cost |
|---|---|
| GitHub Pages on a public repository | No charge |
| Google Fonts | No charge |
| Anything else | None |

## Assumptions & Open Questions

- The repository stays public while the game is live; making it private would take the site down on a free account [Q2].
- The Pages address is the link sent to Ben Chan; it is not known until Pages shows it after the first publish.
