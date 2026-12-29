# Cembalistin-Portfolio

Statische Website mit Veranstaltungskalender aus Google Calendar.

## Wie es funktioniert

1. Eine GitHub Action (`.github/workflows/deploy.yml`) läuft bei jedem Push, einmal täglich (frühmorgens) und auf Knopfdruck.
2. `scripts/build.mjs` lädt den iCal-Feed des Google-Kalenders, löst Serientermine auf,
   geokodiert die Orte über Nominatim (OpenStreetMap) und schreibt `site/data/events.json`.
3. Der Build kopiert `site/` nach `dist/` und trägt dort die Termine sowie strukturierte Daten
   (schema.org) fest in `index.html` ein (`scripts/render.mjs`). So sehen Suchmaschinen sie ohne JavaScript.
   Die Platzhalter `<!-- build:… -->` in `site/index.html` müssen dafür stehen bleiben.
   CSS und JavaScript bekommen dabei eine Prüfsumme in die Adresse (`style.css?v=…`), damit Browser nach Änderungen keine alten Dateien verwenden.
4. Der Ordner `dist/` wird auf GitHub Pages veröffentlicht. Im Browser aktualisiert `site/assets/app.js`
   die Terminliste (kommend/vergangen) und zeichnet nach Klick auf „Karte laden“ die Leaflet-Karte. `dist/` nie von Hand bearbeiten.

## Einrichtung

- **Google Kalender:** Einstellungen → Kalender → „Zugriffsberechtigungen für Termine“ →
  „Öffentlich freigeben“ mit **„Alle Termindetails anzeigen“** (nicht „Nur Verfügbarkeit“,
  sonst heißen alle Termine „Busy“ und haben keinen Ort).
- **Kalender-URL:** steht in `site.config.json`. Alternativ die „Geheime Adresse im iCal-Format“
  als Repository-Secret `GCAL_ICS_URL` hinterlegen – dann muss der Kalender nicht öffentlich sein.
- **GitHub Pages:** Repository → Settings → Pages → Source: „GitHub Actions“.

## Termine pflegen

Im Kalender eintragen: Titel, Zeit, **Ort** (am besten „Saal, Straße, PLZ Stadt“) und optional
eine Beschreibung. Der erste Link in der Beschreibung wird als „Karten & Infos“ verlinkt.

Vergangene Termine bleiben noch 90 Tage sichtbar (`daysPast` in `site.config.json`, im Browser
zusätzlich in `site/assets/app.js`). Sie stehen unter „Vergangene Konzerte“, neueste zuerst, mit
Label „Vergangen“, ohne Ticket-Link und mit grauem, gestricheltem Marker auf der Karte.

## Lokal ansehen

```sh
npm install
npm run build          # echter Kalender
npm run build:sample   # Beispieldaten aus sample/sample.ics
npm run serve          # http://localhost:8080
```

## Anpassen

- Texte: `site/index.html` (Deutsch) und `site/en/index.html` (Englisch). Änderungen immer in beiden Dateien eintragen.
- Texte bei Terminen, Karte und Bildansicht: `T` in `site/assets/app.js` und `TEXT` in `scripts/render.mjs`, jeweils für beide Sprachen
- Impressum und Datenschutz: `site/impressum.html`, `site/datenschutz.html`
- Aufnahmen: Links zu YouTube im Abschnitt `#aufnahmen` beider Startseiten (nicht eingebettet, daher ohne Einwilligung)
- Galerie: Bilder in `site/assets/galerie/` (je `name.jpg` und `name-klein.jpg`), Einträge in `site/index.html` und `site/en/index.html` im Abschnitt `#galerie`, Quellen in `site/assets/galerie/QUELLEN.md`
- Logo: `site/assets/logo/` (transparente Variante oben links, dunkle Kachel als Favicon/App-Symbol)
- Hero-Bild: `site/assets/hero.svg` ersetzen (oder `hero.jpg` und `src` in `index.html` ändern)
- Farben: CSS-Variablen oben in `site/assets/style.css`
