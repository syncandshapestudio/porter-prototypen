// Alle Prototypen der Seite. Neueste zuerst ist egal, die Seite sortiert nach dem Datum der letzten Version.
//
// Pro Prototyp:
//   slug         Ordnername unter prototypes/ (nur Kleinbuchstaben, Ziffern, Bindestriche)
//   title        Name auf Kachel und in der Detailansicht
//   description  optional, ein bis zwei Sätze, worum es geht
//   thumb        optional, Pfad zum Vorschaubild (Standard: prototypes/<slug>/thumb.png)
//   versions     Liste, die älteste zuerst. Jede Version liegt in prototypes/<slug>/<id>/index.html
//     id         z. B. "v1"
//     date       JJJJ-MM-TT
//     note       optional, was sich in dieser Version geändert hat

window.PROTOTYPES = [
  {
    slug: 'partnersortiment',
    title: 'Partnersortiment',
    thumb: 'prototypes/partnersortiment/thumb.webp',
    description: 'Katalog mit Sortimentsauswahl nach Standort. Partner sehen ihr eigenes Sortiment samt Eigenmarken und Preisen.',
    versions: [
      { id: 'v1', date: '2026-11-26', note: 'Erster Stand mit Katalog, Standortwahl und Favoriten.' },
      { id: 'v2', date: '2026-12-16', note: 'Direkter Einstieg im Grundsortiment, Partnerstandorte frei über die Seitenleiste wählbar, Terminanfrage beim Partner, Abgleich mit Figma.' },
      { id: 'v3', date: '2026-12-17', note: 'Wie v2, aber mit Einstiegsauswahl: Inspiration im Grundsortiment sammeln oder per PLZ direkt im Einstieg einen Partnerstandort wählen.' }
    ]
  },
  {
    slug: 'standortverwaltung',
    title: 'Standortverwaltung',
    thumb: 'prototypes/standortverwaltung/thumb.webp',
    description: 'Konzept zur Verwaltung von Standorten: Standortdaten, Kontozuweisung und Absprung zum Sortiment des Standorts.',
    versions: [
      { id: 'v19', date: '2026-11-17', note: 'Standortverwaltung als Startscreen, Kontozuweisung als Tabelle mit Aktionsmenü.' }
    ]
  }
];
