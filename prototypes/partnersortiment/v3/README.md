# PORTER Home · Partnersortiment (Prototyp)

Klickbarer UX-Prototyp zu POR-15147, Stand 17.12.2026, Fassung mit Einstiegsauswahl.
Zum Start wählt man zwischen „Angebot eines Partners ansehen“ und „Inspiration sammeln“
(Grundsortiment ohne Preise). Beim Partnerangebot gibt man direkt im zentralen Bereich die PLZ des
Bauorts ein und wählt einen der angezeigten Standorte (Variante C). Danach öffnet sich der Katalog
des Standorts mit geschlossener Seitenleiste und Hinweisbanner. Ab dort ist alles wie in v2:
Partnerstandorte werden über die Seitenleiste gewählt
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

- Testdaten (Standort, Favoriten, Bauort, Einstieg erledigt) liegen im `localStorage` unter
  `PORTER-Home-Sortimentseinstieg-v2-auswahl-C`, getrennt von v2. Im Projektmenü (☰) kommt man
  zurück zur Einstiegsauswahl, kann ein Beispiel laden und den Test zurücksetzen.
- Die Terminanfrage ist eine Simulation: kein Versand, keine Speicherung von Kontaktdaten.
  Einen Versandfehler kann man unter „Demo-Einstellungen“ in der Übersicht auslösen.
- Gesteuert über `<html data-einstieg="auswahl" data-variante="C">` in `index.html`. Ohne
  `data-variante` erscheint Variante B (Auswahl, danach Standortwahl in der Seitenleiste), ohne
  beide Attribute startet der Prototyp direkt im Katalog (wie v2). Zum Vergleich ist Variante B
  über `#variante-b` erreichbar.
- Die PLZ ist im Prototyp vorbelegt, im echten Produkt muss sie eingegeben werden.
- Produkte, Preise, Entfernungen und Partnerkontakte sind Beispieldaten. Die Logos von TWG, PRÜM
  und GHZ stammen aus einem Figma-Screenshot in einfacher Auflösung.
