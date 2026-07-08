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

The repository includes a GitHub Actions workflow in
`.github/workflows/pages.yml`. In the repository settings, enable GitHub Pages
with **GitHub Actions** as the source. After a push to `main`, GitHub will deploy
the static site.

If Pages is configured to deploy from a branch instead, choose the `main` branch
and the repository root. The `index.html` file is ready to serve from there.
