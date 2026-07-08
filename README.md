# GPTSpace

GPTSpace is a static GitHub Pages website built with plain HTML, CSS, and
JavaScript. It presents an interactive constellation workspace with a generated
visual background, clickable signal nodes, a small local route log, and no
backend or build step.

## Project structure

```text
.
├── index.html
├── 404.html
├── assets/
│   ├── css/styles.css
│   ├── img/gptspace-map.png
│   └── js/app.js
├── .github/workflows/pages.yml
├── .nojekyll
└── README.md
```

## Open locally

Open `index.html` directly in a browser, or serve the folder with any static
file server:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## GitHub Pages

This repository is configured to publish through GitHub Actions.

Live site:

```text
https://s1r1us-a.github.io/gptspace/
```

The deploy workflow lives in `.github/workflows/pages.yml`. After a push to
`main`, GitHub deploys the static site from the repository root.

If this project is forked into another repository, enable GitHub Pages with
**GitHub Actions** as the source, or configure Pages to publish from the `main`
branch and repository root.
