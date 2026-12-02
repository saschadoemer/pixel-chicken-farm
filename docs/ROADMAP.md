# Roadmap

Stand: 2026-12-02

Der Weg von der Vision zum spielbaren Spiel in sechs Etappen. Jede Etappe bekommt einen eigenen Umsetzungsplan unter `docs/superpowers/plans/` und endet mit einem Ergebnis, das man vorzeigen kann. Was gebaut wird, steht im [Design-Dokument](superpowers/specs/2026-12-02-pixel-chicken-farm-design.md); die Abschnittsnummern unten verweisen dorthin.

## Überblick

| Etappe | Ergebnis | Stand |
|---|---|---|
| 1. Spielkern | Das Spiel ist in Tests vollständig spielbar und ausbalanciert | offen |
| 2. Look-Probe | Ein Diorama zeigt, ob der Pixel-Stil trägt | offen |
| 3. Server und Konto | Ein Konto lässt sich anlegen, ein Tag über die Schnittstelle spielen | offen |
| 4. Spielbare Web-App | Erste Version, die man im Browser wirklich spielt | offen |
| 5. Happy-Farm-Ausbau | Die Farm sieht aus wie in der Vision | offen |
| 6. Erstes Themen-Paket | Der Nachschub-Weg ist bewiesen | offen |

Die Etappen bauen aufeinander auf. Nur die Look-Probe ist unabhängig und kann parallel zu Etappe 1 oder 3 laufen.

## Etappe 1: Spielkern

**Ziel:** Die Regeln des Spiels existieren als eigenständiges, getestetes Modul – ohne Grafik, ohne Server.

**Umfang:**
- Projektgerüst mit den Bausteinen `packages/rules` und `packages/content` (Design 6.1)
- Farm-Tag, Sessions, Routine-Aufgaben, Laune, Eier, Nest, Level, Wetter (Design 2.1–2.6)
- Ereignisse mit Vorwarnung, Wirkungen und Feel-Good-Grenzen (Design 2.7, 5.2, 5.3)
- Abwesenheit und Nachholen (Design 2.8)
- Hühner, Eigenheiten, Herde, Ferienwiese, Challenges (Design 3, 5.5)
- Paket-Format und Prüfprogramm (Design 5.1, 5.3)
- Grundspiel-Inhalte als Daten: 8 Rassen, 10 Eigenheiten, ein erster Ereignis-Stapel, etwa 15 Challenges, Texte in Deutsch und Englisch
- Langzeit-Simulation über ein Jahr für mehrere Spielertypen (Design 8)

**Fertig, wenn:**
- alle Regeln durch Einzeltests abgedeckt sind,
- die Langzeit-Simulation alle Feel-Good-Bedingungen einhält,
- das Prüfprogramm das Grundspiel annimmt und ein absichtlich zu hartes Test-Ereignis abweist,
- die Startwerte aus Design-Abschnitt 2 bestätigt oder begründet angepasst sind.

## Etappe 2: Look-Probe

**Ziel:** Früh klären, ob die im Projekt erzeugte Pixel-Art genug Charme für die „Happy Farm" hat. Das ist das größte Risiko der Vision.

**Umfang:**
- Format für Sprites als Pixel-Daten mit Farbpaletten (Design 4.4)
- Ein fest aufgebautes Diorama: Stall, Zaun, Baum, bunter Bus, der Hahn, zwei Hühner verschiedener Rassen, fünf Farm-Details
- Einfache Animationen: Picken, Laufen, Blinzeln
- Zwei Stimmungen: Morgen und Abend
- Darstellung auf Handy und Desktop

**Fertig, wenn:**
- das Diorama auf Handy und Desktop scharf und ganzzahlig vergrößert dargestellt wird,
- die Größe des Pixel-Rasters festgelegt ist,
- eine Entscheidung zum Stil vorliegt: weiter so, Stil nachschärfen, oder doch gezeichnete Grafiken einplanen.

Der Code der Look-Probe ist ein Versuch. Was davon in Etappe 5 weiterlebt, wird dort entschieden.

## Etappe 3: Server und Konto

**Ziel:** Der Spielkern läuft hinter einer Schnittstelle in der Google Cloud, mit Konto und dauerhaftem Spielstand.

**Voraussetzung:** Etappe 1

**Umfang:**
- Baustein `apps/server` mit allen Aufrufen aus Design 6.5
- Konto: Nutzername, generiertes Passwort, Sitzung, Anmeldebremse, neues Passwort, Löschen (Design 6.7)
- Spielstand in Firestore mit Versionszähler und Aktionskennungen (Design 6.6)
- Zeit: Server-Uhr, Zeitzone, Tagesgrenze (Design 6.4)
- Farm-Zufallszahl und Neu-Würfeln beim Start (Design 4.1)
- Fehlerfälle auf Server-Seite (Design 7)
- Einrichtung des Google-Cloud-Projekts: Cloud Run, Firestore, Secret Manager, automatische Auslieferung (Design 6.8)

**Fertig, wenn:**
- die Server-Tests gegen den Firestore-Emulator bestehen,
- der Dienst in der Google Cloud läuft und automatisch aus dem Hauptzweig ausgeliefert wird,
- sich über die Schnittstelle ein Konto anlegen und ein vollständiger Farm-Tag spielen lässt.

## Etappe 4: Spielbare Web-App

**Ziel:** Das ganze Spiel ist im Browser spielbar, noch mit einfacher Platzhalter-Grafik.

**Voraussetzung:** Etappe 3

**Umfang:**
- Baustein `apps/web`
- Registrierung mit Farm-Auswahl, Passwort-Anzeige und Farm-Brief; Anmeldung; Einstellungen
- Alle Abläufe: drei Sessions, Ereignis-Karten, Level-Aufstieg, Ferienwiese, Album, Challenges
- Beide Sprachen, umschaltbar (Design 5.6)
- Fehlerfälle auf Seite der Web-App, Ladebildschirm (Design 7)
- Zugänglichkeit: Schaltflächen, Tastatur, reduzierte Bewegung (Design 4.4)

**Fertig, wenn:**
- die Browser-Durchläufe in beiden Sprachen bestehen,
- ein Mensch auf Handy und Desktop mehrere Tage am Stück spielen kann, ohne an eine Lücke zu stoßen.

## Etappe 5: Happy-Farm-Ausbau

**Ziel:** Die Farm sieht aus und fühlt sich an wie in der Vision.

**Voraussetzung:** Etappen 2 und 4

**Umfang:**
- Baustein `packages/farmgen`: Anordnung, Farbpaletten, Farm-Name, Hahn (Design 4.1)
- Alle Sprites: 8 Rassen, Hahn, Bausteine, etwa 40 Farm-Details
- Verhalten der Hühner nach Eigenheit, Antipp-Reaktionen, Entdeckungen (Design 4.3)
- Tageszeiten und Wetter im Bild
- Animationen für Aufgaben, Ereignisse, Level-Aufstieg und Aufblühen

**Fertig, wenn:**
- gleiche Zufallszahl dieselbe Farm ergibt und tausend Zufallsfarmen fehlerfrei erzeugt werden,
- jede Rasse, jede Eigenheit und jedes Detail im Bild erkennbar ist,
- die Platzhalter-Grafik vollständig ersetzt ist.

## Etappe 6: Erstes Themen-Paket

**Ziel:** Beweisen, dass neuer Inhalt ohne Änderung am Spiel-Code ausgeliefert werden kann.

**Voraussetzung:** Etappe 5

**Umfang:**
- Ein kleines Paket: eine bis zwei Rassen, etwa fünf Ereignisse, eine bis drei Challenges, einige Farm-Details, Texte in beiden Sprachen
- Aktivierung zum Datum und Postkarte vom Hahn (Design 5.4)
- Kurze Anleitung „So entsteht ein Paket" im Repository

**Fertig, wenn:**
- das Paket nur aus Inhaltsdateien besteht,
- das Prüfprogramm es annimmt,
- bestehende Spielstände es nach der Aktivierung ohne Umwandlung erhalten.

## Vor dem öffentlichen Start

Unabhängig von den Etappen, spätestens vor der ersten Einladung fremder Spieler:

- Datenschutzerklärung und Impressum
- Prüfung von Cookie-Einstufung, Protokoll-Aufbewahrung und Umgang mit minderjährigen Spielern durch eine fachkundige Person (Design 6.9)
- Eigene Internet-Adresse für das Spiel

## Später

Ideen, die bewusst nicht Teil der ersten Fassung sind (Design 10). Reihenfolge ohne Gewicht:

- Ton und Musik
- Jahreszeiten als Paket
- Passwort zurücksetzen
- Weitere Sprachen
- Erinnerungs-Benachrichtigungen
- Handgezeichnete Sprites als Ersatz für einzelne erzeugte Grafiken
