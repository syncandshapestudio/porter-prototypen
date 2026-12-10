# porter-prototypen

Sammlung der PORTER Prototypen. Statische Seite im Stil der POR Design Library, ohne Build-Schritt.

## Aufbau

- `index.html`, `assets/`: die Seite selbst (Übersicht, Detailansicht mit Versionen)
- `data/prototypes.js`: Liste aller Prototypen mit Titel, Beschreibung und Versionen
- `prototypes/<slug>/<version>/`: der Frontend-Code eines Prototyps, Einstieg ist `index.html`
- `prototypes/<slug>/thumb.webp`: Vorschaubild für die Kachel (ca. 800 x 500)

## Neuen Prototyp oder neue Version hinzufügen

1. Ordner `prototypes/<slug>/<version>/` anlegen (z. B. `prototypes/partnersortiment/v2/`) und den Prototyp hineinkopieren. Pfade im Prototyp müssen relativ sein, und die `index.html` braucht `<meta charset="utf-8">`.
2. In `data/prototypes.js` einen Eintrag ergänzen oder bei einem bestehenden Prototyp eine Version anhängen.
3. Vorschaubild ablegen.

Lokal ansehen: `python3 -m http.server` im Repo-Ordner starten und `http://localhost:8000` öffnen.

## Hinweis zur Sichtbarkeit

GitHub Pages ist auch bei privatem Repo für jeden mit dem Link erreichbar (außer mit GitHub Enterprise Cloud). Die Seite setzt `noindex`, das ist aber kein Zugriffsschutz.
