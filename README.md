# broaderthings.org

**the broader things**: the writing of David L. Dotson.

Personal site: short build logs in `/notes`, longer pieces in `/essays`. Static Hugo site with a small custom theme, deployed to GitHub Pages by GitHub Actions. New posts reach email subscribers through Buttondown's RSS-to-email.

Publishing is `make publish` on a draft branch: it squash-merges into `main` and pushes, and the push deploys.

## Requirements

| Tool | Version | Notes |
| --- | --- | --- |
| [Hugo](https://github.com/gohugoio/hugo/releases) **extended** | **0.169.0** (pinned) | CI installs exactly this; see "Upgrading Hugo" |
| [lychee](https://github.com/lycheeverse/lychee/releases) | 0.24.2 | link checker used by `make check` |
| git, make, bash | any recent | |

No Node, npm, or JS framework. Don't add a `package.json`.

On Linux, both binaries can go in `~/.local/bin` straight from their release tarballs; check them against the published checksums the way `.github/workflows/deploy.yml` does.

## Commands

| Command | Does |
| --- | --- |
| `make note T="Title"` | Creates branch `draft/<slug>` and `content/notes/YYYY-MM-DD-<slug>/index.md`, commits it, opens `$EDITOR` |
| `make essay T="Title"` | Same for `content/essays/<slug>/index.md` |
| `make serve` | `hugo server -D`: drafts and live reload on the current branch |
| `make drafts` | Lists `draft/*` branches with age in days and title |
| `make publish` | On a draft branch: commits pending edits, sets `draft: false` and `date` to now, checks the build, squash-merges into `main`, pushes, deletes the branch |
| `make check` | Production build (warnings fail it) + offline internal link check + a warning listing any `TODO(David)` left |
| `make` | Lists all commands |

## Writing workflow

The repo is public, so unfinished posts never sit on `main`. Each draft lives on its own `draft/<slug>` branch; `main` holds only published posts.

1. `make note T="Linear as an agent interface"` → you're on `draft/linear-as-an-agent-interface` with the file open.
2. Write. Commit whenever you like; pushing the branch runs the build checks in CI but deploys nothing.
3. `make publish` → live after the Action finishes (about a minute).

Front matter (both sections):

```yaml
title: "Linear as an agent interface"
date: 2026-11-10T09:00:00-08:00   # set to "now" by make publish
draft: true                         # set to false by make publish
tags: [agents, linear]
summary: ""        # required for essays; notes fall back to their first paragraph
math: false        # true adds a "Best read on the site" line to the feed item
canonical: ""      # set only if the post originated elsewhere
syndication: []    # URLs of cross-posts, shown as "Also on" links
```

Essays also take `series: [name]` for multi-part pieces. Images go in the post's folder next to `index.md` and are referenced by file name: `![alt](diagram.png)`.

Math: `\( … \)` inline, `$$ … $$` or `\[ … \]` for display. It is rendered to MathML at build time; no math JavaScript loads.

Diagrams: a fenced ```` ```mermaid ```` block is drawn with [Mermaid](https://mermaid.js.org) in the browser, in the site's colors, and redrawn when the light/dark theme changes. Pages without one load no diagram code. Feed readers and visitors without JavaScript see the diagram source as a code block, and the feed item opens with a "Best read on the site" line. Don't set a Mermaid `theme` in a diagram's own config; it would override the site colors.

**URLs are frozen.** Permalinks are `/notes/<slug>/` and `/essays/<slug>/`, and feed item IDs are those permalinks. Changing a slug after publishing breaks inbound links and makes Buttondown send the post again.

## Deployment

`.github/workflows/deploy.yml`:

- Every push to `main` or `draft/**`, and every pull request: install pinned Hugo and lychee (checksums verified), then `make check`.
- Pushes to `main` only: upload `public/` and deploy it to GitHub Pages.

The deploy uses the built-in `GITHUB_TOKEN`; no secrets are needed.

### Upgrading Hugo

Change `HUGO_VERSION` in the workflow, install the same version locally, run `make check`, and say so in the PR description. Hugo deprecates config keys and template functions regularly. 0.169.0 already required `locale` instead of `languageCode` and `hugo.Data` instead of `.Site.Data`, and `--panicOnWarning` turns any new deprecation into a failed build.

## One-time setup (David)

These happen outside the repo. Do them in this order.

### 1. Domain and DNS

- [x] Confirm the registrar for `broaderthings.org` and that you can edit its DNS.
- [x] Apex records pointing at GitHub Pages ([GitHub's docs](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)):

  | Type | Name | Value |
  | --- | --- | --- |
  | A | `@` | `185.199.108.153` |
  | A | `@` | `185.199.109.153` |
  | A | `@` | `185.199.110.153` |
  | A | `@` | `185.199.111.153` |
  | AAAA | `@` | `2606:50c0:8000::153` |
  | AAAA | `@` | `2606:50c0:8001::153` |
  | AAAA | `@` | `2606:50c0:8002::153` |
  | AAAA | `@` | `2606:50c0:8003::153` |
  | CNAME | `www` | `dotsdl.github.io` |

- [x] Verify the domain for your GitHub account (Settings → Pages → Add a domain). This adds a `_github-pages-challenge-dotsdl` TXT record and stops anyone else's repo from claiming the domain. Both `broaderthings.org` and `dotsdl.com` are verified.

### 2. GitHub repository

- [x] Public repo `dotsdl/broaderthings.org` (renamed from `dotsdl/dotsdl.com`; the 2025 site is archived as `dotsdl/broaderthings-2025`).
- [x] Settings → Pages → Build and deployment → Source: **GitHub Actions**.
- [x] Settings → Pages → Custom domain: `broaderthings.org`. With Actions deployments this setting is what counts; `static/CNAME` is kept as a record of the domain but GitHub ignores it here.
- [x] Tick **Enforce HTTPS** once the certificate is issued (can take up to a day after DNS resolves).
- [x] Optional: protect `main` so that PRs must pass the "Build and deploy / build" check. If you do, let yourself bypass it, or `make publish`'s direct push to `main` will be rejected. Done with the `main` ruleset (Settings → Rules → Rulesets): required check `build` (GitHub Actions), no deletion, no force push, and repository admins can always bypass.

### 2b. dotsdl.com

`dotsdl.com` was this site's first domain. It is now served by `dotsdl/dotsdl.com-redirect` (HTTPS enforced), whose 404 page sends every path to the same path on `broaderthings.org`. Its DNS stays as it is.

### 3. Buttondown (email)

Set this up only after `https://broaderthings.org/index.xml` is live on the real domain, so the feed item IDs Buttondown records are the final permalinks.

- [ ] Create the account and newsletter.
- [ ] Add a custom sending domain and the SPF and DKIM DNS records Buttondown gives you.
- [ ] Set up RSS-to-email on **`https://broaderthings.org/index.xml`** (the combined feed: every note and essay, full content).
- [ ] Start in **draft** mode: each new post becomes a draft email you review. Switch to auto-send once a few look right.
- [ ] Send yourself a test of the sample math essay and check that it reads acceptably. The post opens with a "Best read on the site" link because many email clients don't render MathML.
- [ ] If Buttondown offers subscribers a digest (batched) delivery option, turn it on so readers can choose it. The site sends every post by default and needs no scheduled job either way.
- [ ] Put your Buttondown username in `hugo.toml` → `params.buttondown`. The subscribe form appears on the home page and under every post once it is set. Compare the form's `action` URL in `layouts/_partials/subscribe.html` with the embed code Buttondown shows you, and update it if it differs.

### 4. GoatCounter (analytics)

- [ ] Create a GoatCounter account and site.
- [ ] Put the site code (the `code` in `code.goatcounter.com`) in `hugo.toml` → `params.goatcounter`. Leave it empty to turn analytics off. No cookies are set, so no consent banner is needed.

### 5. Content before launch

- [ ] Replace every `TODO(David)`: `make check` lists them (home thesis and intro, contact, now, project descriptions and roles, the two `hugo.toml` params).
- [ ] Have two or three real posts ready, then delete the three sample posts (`content/notes/*sample*`, `content/essays/sample-essay`).

## Theme notes

- The mark (a stag on a triangular lattice) lives in `brand/`; see `brand/README.md` for which file is used where.
- Colors are custom properties at the top of `assets/css/main.css`: mint is the primary accent, gold a sparse one. Text colors meet WCAG AA in light and dark mode; keep that when changing them.
- Type rule: Source Serif 4 for prose body text, system sans for everything else. The fonts are self-hosted in `static/fonts/` (SIL Open Font License, see `static/fonts/OFL-source-serif-4.txt`).
- The glow at the top of each page is tinted by the reader's local hour (`assets/js/glow.js`). Preview any hour with `?hour=19`.
- A faint triangular lattice (56px edge, the same tile as datryllic.com) shows only inside the glow and takes its tint. It is `body::before` in `main.css`; `--lattice-a` sets its strength per theme.
- The header switch flips between light and dark (`assets/js/theme.js`). With no saved choice the site follows the system setting. Choosing the theme that matches the system clears the saved choice, so the site goes back to following the system. Dark tokens appear twice in `main.css`, once for the system setting and once for the switch; keep the two blocks identical.
- Both scripts are bundled into one file loaded in `<head>`, so a saved theme applies before the first paint. It's a file rather than inline because an inline script stops lychee from reading the rest of the page.
- Syntax highlighting colors are in `assets/css/chroma.css` and use the same custom properties.

## Mermaid

Mermaid's ESM build is vendored in `static/vendor/mermaid-<version>/`. It is the minified entry point plus its chunks, so a page fetches only the diagram types it uses (about 240 KB gzipped for flowcharts plus state diagrams). `SOURCE` in that directory records the npm tarball and its checksum. To upgrade, run `scripts/vendor-mermaid.sh <version>`, which checks the tarball against the npm registry's sha512. Then change the version in `assets/js/diagrams.js`, delete the old directory, and look at a page with diagrams in both themes.

The diagram code is `layouts/_markup/render-codeblock-mermaid.html` (marks the page), `layouts/_partials/diagrams.html` (loaded from `baseof.html` only on marked pages), and `assets/js/diagrams.js` (theme colors, redraw on theme change, and a 75% floor on scaling so labels stay readable; past that the diagram scrolls sideways).

## Licenses

Code and templates: MIT (`LICENSE`). Posts and other writing in `content/`: CC BY 4.0 (`LICENSE-content`). Source Serif 4: SIL OFL 1.1. Mermaid: MIT (`static/vendor/mermaid-*/LICENSE`, with its third-party notices alongside).
