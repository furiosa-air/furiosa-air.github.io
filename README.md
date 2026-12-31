# furiosa-air.github.io

Static site for FuriosaAI AI Research (AIR) project pages (no build step).

## Layout
- `index.html` — redirects to https://furiosa.ai/research (the official publication list)
- `_templates/project-page/` — starter template for new project pages (not published)
- `shared/notice-banner.js` — site-wide notice banner (e.g. hiring) loaded by every project page;
  edit its `NOTICE` text/link once to update all pages
- `<project>/` — one self-contained project page per folder:
  - `metacurate/` → https://furiosa-air.github.io/metacurate/
  - `elicitation-or-expansion/` → https://furiosa-air.github.io/elicitation-or-expansion/
  - `jumpspec/` → https://furiosa-air.github.io/jumpspec/
  - `parallelbench/` → https://furiosa-air.github.io/parallelbench/ (imported from
    `parallelbench/parallelbench.github.io` at commit `7b93009`; root-absolute links and
    `<base href>` were rewritten to `/parallelbench/`)

## Adding a project
Start from the project page template (see `_templates/README.md`):

    ./_templates/new-project.sh my-project
    grep -n '{{' my-project/index.html

Each project folder is self-contained with its own `static/` assets (except the shared notice
banner, included right after `</header>` via `<script src="/shared/notice-banner.js"></script>`), and its header logo
links to https://furiosa.ai/research.

## Restoring the hub page
The root used to be a hub listing project pages. To bring it back:

    git checkout 4bb1c8e -- index.html static

## Deploy
Push to `main`; GitHub Pages builds the repo root with Jekyll (Settings → Pages → `main` / root).
There is deliberately no `.nojekyll`: Jekyll skips `_`-prefixed folders such as `_templates/`,
and `_config.yml` excludes the README files.
Pages are plain HTML without front matter, so Jekyll copies them unchanged; do not add
front matter (`---`) to them.

## SEO maintenance

When adding a project, add its canonical URL to `sitemap.xml`. The root redirect is
intentionally excluded. Run `python3 -m unittest discover -s tests` after changing
ParallelBench results to check the HTML summaries against the leaderboard data.

The official research listing is managed separately at https://furiosa.ai/research.
Add entries linking to these project pages there:

- MetaCurate: https://furiosa-air.github.io/metacurate/
- Elicitation or Expansion: https://furiosa-air.github.io/elicitation-or-expansion/
