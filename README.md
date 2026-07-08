# GPTSpace

GPTSpace ist eine statische GitHub-Pages-Website aus plain HTML, CSS und
JavaScript. Die Seite zeigt eine interaktive Konstellationskarte mit
deutschsprachiger Oberfläche, klickbaren Signalknoten, lokaler Routenfolge und
einem kleinen Logbuch, das direkt im Browser gespeichert wird.

## Funktionen

- interaktive Signalkarte mit Canvas-Bewegung
- Routenfolge der besuchten Signale
- Kopieren der aktuellen Route in die Zwischenablage
- lokale Routennotizen pro Signal
- Entfernen einzelner Notizen oder Leeren des Logbuchs
- responsive Oberfläche für Desktop und Smartphone
- statischer Betrieb ohne Backend und ohne Build-Schritt

## Projektstruktur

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

## Lokal öffnen

`index.html` kann direkt im Browser geöffnet werden. Alternativ lässt sich der
Ordner mit einem einfachen statischen Server starten:

```bash
python -m http.server 8000
```

Danach ist die Seite unter `http://localhost:8000` erreichbar.

## GitHub Pages

Dieses Repository ist für die Veröffentlichung über GitHub Actions eingerichtet.

Live-Seite:

```text
https://s1r1us-a.github.io/gptspace/
```

Der Deploy-Workflow liegt in `.github/workflows/pages.yml`. Nach einem Push auf
`main` veröffentlicht GitHub die statische Seite aus dem Repository-Root.

Wenn das Projekt in ein anderes Repository kopiert oder geforkt wird, sollte
GitHub Pages mit **GitHub Actions** als Quelle aktiviert werden. Alternativ kann
Pages auch aus dem `main`-Branch und dem Repository-Root veröffentlichen.
