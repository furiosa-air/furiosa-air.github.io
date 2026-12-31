# JumpSpec project page

Static project page served at https://furiosa-air.github.io/jumpspec/ (no build step). Preview from the repository
root with `python3 -m http.server 8000` and open http://localhost:8000/jumpspec/.

```text
index.html                 # Page text and layout
static/css/jumpspec.css    # Styles
static/js/app.js           # Charts, tables, the method diagram and the demo
static/data/results.js     # Every number on the page
static/data/prompts.js     # Sample texts of the demo
static/images/             # Header logo and social preview
```

The page keeps its own dark header and footer. It does not load `/shared/notice-banner.js`.
