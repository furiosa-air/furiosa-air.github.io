# JumpSpec project page

Static project page served at https://furiosa-air.github.io/jumpspec/ (no build step). Preview from the repository
root with `python3 -m http.server 8000` and open http://localhost:8000/jumpspec/.

```text
index.html                 # Page text and layout
static/css/jumpspec.css    # Styles
static/js/app.js           # Charts, tables, the method diagram and the demo
static/data/results.js     # Every number on the page
static/data/prompts.js     # Sample texts of the demo
static/fonts/              # ABC Favorit, as on the other project pages
static/images/             # Header logo and social preview
```

The page keeps its own dark header and footer. It does not load `/shared/notice-banner.js`.

## At release

- In `index.html`, remove the `robots` meta tag and the `hidden` attribute of the citation section, and fill in the
  authors and the arXiv ID.
- In `static/data/results.js`, remove `preview: true`.
- Point the GitHub links to the released repository.
- Add https://furiosa-air.github.io/jumpspec/ to `/sitemap.xml`.
