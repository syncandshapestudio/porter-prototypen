# PORTER Home · Partnersortiment (Prototyp)

Klickbarer UX-Prototyp zu POR-15147, Stand 16.12.2026.
Der Katalog startet direkt im Grundsortiment. Partnerstandorte werden über die Seitenleiste gewählt
(Bauort, Standortkarten, Wechseln und Aufheben mit Rückfrage). Favoriten bleiben je Sortiment getrennt
und zeigen ihre Herkunft. Über „Beratung anfragen“ und das Kalender-Symbol auf den Standortkarten
lässt sich eine unverbindliche Terminanfrage durchspielen.

## Starten

Statische Seite ohne Build-Schritt und ohne Abhängigkeiten. Den Ordner auf einem beliebigen
Webserver oder Static Hosting ablegen (z. B. GitHub Pages) und `index.html` aufrufen.
Alle Pfade sind relativ, der Ordner kann also auch in einem Unterverzeichnis liegen.

Lokal zum Beispiel: `python3 -m http.server 8000` im Ordner, dann http://localhost:8000 öffnen.

## Dateien

- `index.html` – Seitengerüst, Kopfzeile, Dialoge
- `app.js` – Katalog, Seitenleiste, Standortwahl, Favoriten, Banner, Ladezustand
- `beratung.js` – Terminanfrage (aus dem B1-Klickdummy übernommen und angepasst)
- `daten.js` – Beispielprodukte und Icon-Pfade
- `style.css` – Gestaltung nach Figma
- `assets/` – Bilder, Icons, Logos, Schrift (Source Sans 3)

## Hinweise

- Testdaten (Standort, Favoriten, Bauort) liegen im `localStorage` unter
  `PORTER-Home-Sortimentseinstieg-v2`. Im Projektmenü (☰) lassen sich ein Beispiel laden
  und der Test zurücksetzen.
- Die Terminanfrage ist eine Simulation: kein Versand, keine Speicherung von Kontaktdaten.
  Einen Versandfehler kann man unter „Demo-Einstellungen“ in der Übersicht auslösen.
- Die frühere Einstiegsauswahl (Variante B und C) ist im Code enthalten, aber abgeschaltet
  (`entryScreen` in `app.js`).
- Produkte, Preise, Entfernungen und Partnerkontakte sind Beispieldaten. Die Logos von TWG, PRÜM
  und GHZ stammen aus einem Figma-Screenshot in einfacher Auflösung.
