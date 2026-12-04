# Pixel Chicken Farm – Design

Stand: 2026-12-02 · Status: Entwurf zur Durchsicht

Dieses Dokument beschreibt, was gebaut wird und warum. Die Vision in Kurzform steht in der [README](../../../README.md), der fachliche Ausblick für Spieler in der [Roadmap](../../ROADMAP.md). Wie die Meilensteine der Roadmap technisch umgesetzt werden, steht in Abschnitt 9.

Alle Zahlenwerte in Abschnitt 2 sind Startwerte. Sie werden in Etappe 1 mit der Langzeit-Simulation überprüft und bei Bedarf angepasst; die Feel-Good-Grenzen aus Abschnitt 5.3 sind dagegen fest.

## 1. Ziel und Leitplanken

Pixel Chicken Farm ist ein rundenbasiertes Feel-Good-Spiel für den Browser. Der Spieler kümmert sich um eine kleine, bunte Hühnerfarm mit Hippie-Charakter. Das Spiel ist endlos spielbar und wächst über kostenlose Themen-Pakete.

Leitplanken, an denen jede spätere Entscheidung gemessen wird:

1. **Höchstens drei Sessions pro Tag.** Morgen, Mittag, Abend, jede ein bis drei Minuten lang.
2. **Nichts geht dauerhaft verloren.** Kein Huhn, kein Level, kein Farm-Detail, kein Abzeichen.
3. **Abwesenheit ist erlaubt.** Wer pausiert, findet eine etwas verschlafene, aber intakte Farm vor und ist nach ein bis zwei Sessions wieder auf dem alten Stand.
4. **Kein Mangel, kein Zeitdruck.** Kein Shop, keine Währung, keine ablaufenden Inhalte, keine Serien-Boni.
5. **Einfache Zahlen.** Der Spieler sieht genau zwei Größen: die Laune der Hühner und die gesammelten Eier.
6. **Abgeschlossene Welt.** Es gibt nur die eigene Farm. Sie wird zufällig erzeugt und verändert sich nur durch die Auswahl der Hühner und durch das Aufblühen mit dem Level.
7. **Freude am Detail.** Das Bild der Farm ist der Star: viele kleine, liebevolle Einzelheiten zum Entdecken.

## 2. Spielschleife

### 2.1 Farm-Tag und Sessions

Ein Farm-Tag beginnt um 5:00 Uhr Ortszeit des Spielers und endet um 4:59 Uhr des Folgetags.

| Session | Schaltet frei ab | Spielbar bis |
|---|---|---|
| Morgen | 5:00 Uhr | Ende des Farm-Tags |
| Mittag | 11:00 Uhr | Ende des Farm-Tags |
| Abend | 17:00 Uhr | Ende des Farm-Tags |

Freigeschaltete Sessions werden in ihrer Reihenfolge gespielt. Wer erst um 20 Uhr kommt, spielt Morgen, Mittag und Abend nacheinander. Eine Session gilt als erledigt, wenn ihre drei Routine-Aufgaben getan sind und ein eventuell gezeigtes Ereignis beantwortet ist. Jede Session kann pro Farm-Tag nur einmal gespielt werden.

### 2.2 Routine-Aufgaben

Jede Aufgabe ist ein Tipp auf die passende Stelle im Bild und wird mit einer kleinen Animation quittiert. Alle Aufgaben lassen sich immer erledigen; es gibt keinen Vorrat, der ausgehen könnte.

| Session | Aufgaben |
|---|---|
| Morgen | Stall öffnen · füttern · Eier sammeln |
| Mittag | Wasser auffüllen · ein Huhn besuchen · Eier sammeln |
| Abend | Eier sammeln · Hühner hereinrufen · Stall schließen |

### 2.3 Laune

Jedes Huhn hat eine von fünf Launen. Sie wird als Symbol mit Textbezeichnung gezeigt, nie als Zahl.

| Stufe | Laune |
|---|---|
| 1 | mürrisch |
| 2 | okay |
| 3 | zufrieden |
| 4 | fröhlich |
| 5 | selig |

Regeln:

- **Erledigte Session:** Jedes aktive Huhn steigt um eine Stufe, höchstens bis „fröhlich".
- **Besuch am Mittag:** Das besuchte Huhn steigt um eine Stufe, bis „selig".
- **Neuer Farm-Tag:** „selig" fällt auf „fröhlich" zurück, „mürrisch" steigt auf „okay". Beide Extreme halten also höchstens einen Tag.
- **Verpasster Farm-Tag** (keine einzige Aufgabe erledigt): Jedes Huhn sinkt um eine Stufe, aber nie unter „okay".
- **Ereignisse:** können die Laune um eine Stufe heben oder senken. Nur ein Ereignis kann ein Huhn „mürrisch" machen.

Ein neues Huhn zieht mit „zufrieden" ein, ein von der Ferienwiese zurückgeholtes mit „okay".

### 2.4 Eier und Nest

Beim Freischalten jeder Session legt jedes aktive, nicht versteckte Huhn Eier ins Nest:

| Laune | Eier pro Session |
|---|---|
| mürrisch | 1 Ei mit 50 % Wahrscheinlichkeit |
| okay, zufrieden | 1 Ei |
| fröhlich | 1 Ei, mit 20 % ein zweites |
| selig | 1 Ei, mit 40 % ein zweites |

Das Nest fasst 6 Eier pro aktivem Huhn (zwei Tage Vorrat). Ist es voll, wird nichts mehr gelegt; es geht also nichts „kaputt". Die Aufgabe „Eier sammeln" überführt alle Nest-Eier in den Level-Balken.

### 2.5 Level

Jedes gesammelte Ei zählt einen Punkt für den Level-Balken. Gesammelte Eier gehen nie wieder verloren.

- **Bedarf:** Für den Aufstieg von Level L braucht es `min(12 + 10 · (L − 1), 200)` Eier. Ab Level 20 bleibt der Bedarf bei 200.
- **Tempo:** Wer alle Sessions spielt, steigt anfangs alle ein bis zwei Tage auf, im Endlosspiel alle vier bis fünf Tage.
- **Herdenplätze:** `min(3 + ⌊L / 2⌋, 12)`. Die Herde startet mit 3 Plätzen und erreicht mit Level 18 das Maximum von 12.

Ablauf eines Aufstiegs:

1. Der Spieler wählt eines von drei angebotenen Hühnern. Rasse und Eigenheit sind gewürfelt, der Name ist ein Vorschlag.
2. Ist kein Platz frei, zieht entweder ein Huhn der Herde auf die Ferienwiese oder das neue Huhn geht direkt dorthin.
3. Ein neues Farm-Detail erscheint (Abschnitt 4.2).
4. Erreicht der Spieler ein Freischalt-Level, kommt eine neue Rasse in den Topf (Abschnitt 3.2).

Eine offene Auswahl verfällt nie. Mehrere Aufstiege auf einmal werden nacheinander abgearbeitet.

### 2.6 Wetter

Jeder Farm-Tag hat ein Wetter: sonnig, wolkig, Regen, Hitze oder Wind. Der Server würfelt es zu Tagesbeginn. Das Wetter färbt die Szene und ist Bedingung für Ereignisse; eine eigene Spielwirkung hat es nicht.

### 2.7 Ereignisse

- **Häufigkeit:** Beim Öffnen einer Session tritt mit einem Drittel Wahrscheinlichkeit ein Ereignis ein, höchstens eines pro Session. Für Sessions an verpassten Tagen wird nichts gewürfelt.
- **Arten:** „schön" (Regenbogen, Schmetterlingsschwarm, Wanderzirkus) und „Belastung" (Fuchs, Kojote, Hitzewelle, Tornado). Mindestens die Hälfte des Gewichts im Ereignis-Stapel ist „schön".
- **Form:** Jedes Ereignis ist eine Karte mit zwei Antworten. Beide sind in Ordnung und unterscheiden sich nur leicht. Eine der beiden ist als milder Standard markiert.
- **Thema:** Jede Belastung trägt ein Thema – Regen, Hitze, Wind oder Raubtier. Darauf beziehen sich die Besonderheiten der Rassen und Eigenheiten (Abschnitte 3.2 und 3.3).
- **Belastungen kommen mit Vorwarnung:** Der Hahn kündigt sie in einer Session an, die Entscheidung folgt in der nächsten Session desselben Farm-Tags und gilt als deren Ereignis. Belastungen beginnen deshalb nur morgens oder mittags. Pro Farm-Tag gibt es höchstens eine.
- **Unbeantwortet:** Wird ein Ereignis bis zum Ende des Farm-Tags nicht beantwortet oder die Session mit der Entscheidung nicht mehr geöffnet, greift der milde Standard.
- **Schlimmster Ausgang:** siehe Feel-Good-Grenzen in Abschnitt 5.3.

### 2.8 Abwesenheit

Während der Spieler weg ist, rechnet der Server nichts. Beim nächsten Besuch wird nachgeholt:

- Pro vollständig verpasstem Farm-Tag sinkt die Laune um eine Stufe, nie unter „okay".
- Eier werden nachgelegt, bis das Nest voll ist.
- Nach drei oder mehr verpassten Tagen begrüßt der Hahn den Spieler mit einer herzlichen Willkommens-Karte.

Ausgehend von „okay" bringen zwei erledigte Sessions die Herde wieder auf „fröhlich".

## 3. Hühner

### 3.1 Merkmale

| Merkmal | Beschreibung |
|---|---|
| Name | Vorschlag aus der Namensliste der Spielsprache, jederzeit änderbar |
| Rasse | Aussehen, Eierfarbe und eine kleine Besonderheit |
| Eigenheit | Charakterzug mit sichtbarem Verhalten und einer kleinen Regel |
| Laune | fünf Stufen (Abschnitt 2.3) |
| Geschichte | Einzugstag, Zahl der gelegten Eier, die letzten 30 erlebten Ereignisse |

### 3.2 Rassen im Grundspiel

| Rasse | Verfügbar ab | Eierfarbe | Besonderheit |
|---|---|---|---|
| Sussex | Start | cremefarben | Regen-Ereignisse senken ihre Laune nicht |
| Leghorn | Start | weiß | Hitze-Ereignisse senken ihre Laune nicht |
| Orpington | Start | hellbraun | Wind-Ereignisse senken ihre Laune nicht |
| Marans | Level 3 | dunkelbraun | „Schokoladen-Eier" im Nest sichtbar |
| Seidenhuhn | Level 6 | cremefarben | Flauschgefieder, eigene Streichel-Animation |
| Araucana | Level 9 | grünblau | farbige Eier im Nest sichtbar |
| Brahma | Level 12 | braun | Raubtier-Ereignisse senken ihre Laune nicht |
| Paduaner | Level 15 | weiß | Federhaube, eigene Animationen |

Die Dreier-Auswahl beim Aufstieg wird aus allen freigeschalteten Rassen gezogen. Rassen aus Paketen bringen ihr eigenes Freischalt-Level mit.

### 3.3 Eigenheiten im Grundspiel

Alle Eigenheiten wirken neutral oder positiv.

| Eigenheit | Verhalten im Bild | Regel |
|---|---|---|
| verschlafen | döst, kommt morgens als Letzte | Zweites Ei: morgens nie, abends doppelte Chance |
| Frühaufsteher | steht schon am Tor | Zweites Ei: morgens doppelte Chance, abends nie |
| mutig | stellt sich vor die anderen | versteckt sich nie |
| verfressen | steht zuerst am Trog | Füttern hebt die Laune sofort um eine Stufe (bis „fröhlich") |
| verschmust | läuft dem Spieler entgegen | Ein Besuch hebt die Laune um zwei Stufen |
| gelassen | bleibt bei Wetter einfach sitzen | Wetter-Ereignisse senken die Laune nicht |
| Frohnatur | hüpft gelegentlich | wird nie „mürrisch" |
| neugierig | untersucht jedes neue Detail | löst häufiger Entdeckungen im Bild aus (ohne Spielwirkung) |
| verträumt | schaut den Wolken nach | bleibt über den Tageswechsel „selig" |
| abenteuerlustig | streift am Zaun entlang | bringt mittags mit 10 % ein Fund-Ei mit |

Die Regelarten (Ei-Chance, Versteck-Schutz, Laune-Bonus, Laune-Schutz, Fund-Ei, rein kosmetisch) sind im Regel-Modul fest eingebaut. Welche Eigenheit welche Regelart nutzt, steht im Inhalt.

### 3.4 Herde, Ferienwiese und Album

- **Herde:** die aktiven Hühner auf der Farm, höchstens so viele wie Herdenplätze.
- **Ferienwiese:** fasst beliebig viele Hühner. Sie legen dort keine Eier und haben keine Laune. Tauschen ist jederzeit und kostenlos möglich.
- **Album:** zeigt alle Hühner mit ihrer Geschichte, alle entdeckten Rassen und alle Abzeichen.

### 3.5 Der Hahn

Jede Farm hat einen eigenen, zufällig erzeugten Hahn. Er zählt nicht zur Herde, legt nichts und hat keine Laune. Er begrüßt den Spieler, überbringt Vorwarnungen und Paket-Postkarten und ist das Gesicht des Ladebildschirms.

## 4. Farm

### 4.1 Erzeugung

Bei der Kontoerstellung zieht der Server eine Zufallszahl. Aus ihr und der Versionsnummer des Generators entsteht die ganze Farm; gespeichert werden nur diese beiden Werte. Dadurch sieht die Farm auf jedem Gerät gleich aus, und spätere Generator-Versionen verändern bestehende Farmen nicht.

Was variiert:

- **Anordnung** der festen Bausteine: Stall, Auslauf, Gemüsebeet, Teich oder Bach, Baum, bunter Bus oder Bauwagen, Zaun.
- **Farben:** Farbpalette der Farm, Anstrich des Stalls, Muster auf dem Bus.
- **Start-Details:** drei bis fünf aus dem Detail-Vorrat.
- **Farm-Name:** aus zwei Wortlisten zusammengesetzt (zum Beispiel „Sonnenblumenhof"). Gespeichert werden die beiden Wortschlüssel, damit der Name in jeder Sprache passt.
- **Hahn und Starthühner:** ein Hahn und drei Hühner aus den Start-Rassen.

Die Arbeit teilt sich auf: Das Regel-Modul erzeugt aus der Zufallszahl den Anfangszustand (Starthühner, Hahn, Start-Details, Farm-Name). Der Farm-Generator macht aus Zufallszahl und Zustand das Bild.

Beim Start darf der Spieler bis zu dreimal eine andere Farm ansehen. Mit der Bestätigung steht die Farm fest.

### 4.2 Aufblühen

Jeder Level-Aufstieg setzt ein Detail aus dem Vorrat an eine vom Generator gewählte, passende Stelle. Das Grundspiel bringt etwa 40 Details mit: Wimpelketten, Windspiel, Traumfänger, bemalte Steine, Lampions, Hängematte, Vogelhäuschen, Blumenbeete, Peace-Zeichen an der Stalltür, Regenbogenfahne und weitere. Pakete und Challenges füllen den Vorrat nach. Ist er einmal leer, bringt ein Aufstieg nur das neue Huhn, bis das nächste Paket Details liefert.

### 4.3 Leben im Bild

- **Hühner:** picken, scharren, baden im Staub, sitzen abends auf der Stange und zeigen ihre Eigenheit.
- **Antippen:** Ein angetipptes Huhn gackert und zeigt Name und Laune.
- **Entdeckungen:** seltene Momente ohne Spielwirkung, etwa ein Igel am Abend oder ein Marienkäfer auf dem Zaun.
- **Stimmung:** Tageszeit und Wetter färben die Szene.

### 4.4 Darstellung

- **Diorama:** Die ganze Farm passt auf einen Bildschirm, leicht schräg von oben gesehen.
- **Pixel-Raster:** Die Szene hat eine feste logische Größe (Startwert 256 × 192 Pixel, wird in der Look-Probe bestätigt) und wird ganzzahlig vergrößert.
- **Layout:** Auf dem Handy liegt die Bedienung unter dem Bild, auf breiten Bildschirmen daneben.
- **Sprites:** liegen als Pixel-Daten mit Farbnummern im Projekt. Farbpaletten und Aufsätze (Kamm, Haube, Federfüße) machen daraus Rassen und Varianten. Jedes Sprite lässt sich später einzeln durch eine gezeichnete Fassung ersetzen.
- **Zugänglichkeit:** Jede Aufgabe ist zusätzlich als normale Schaltfläche erreichbar und per Tastatur bedienbar. Laune wird nie nur über Farbe gezeigt. Wer im System reduzierte Bewegung eingestellt hat, bekommt ruhigere Animationen.

### 4.5 Ton und Musik

Ton gehört zur ersten runden Fassung des Spiels. Er macht die Farm lebendiger, ist aber nie nötig, um zu spielen.

- **Musik:** ruhige, fröhliche Stücke in Endlosschleife, je eines für Morgen, Mittag und Abend. Beim Wechsel der Session blendet die Musik über.
- **Hühner und Hahn:** Gackern beim Antippen und zwischendurch, der Hahn kräht zur Begrüßung.
- **Aufgaben:** ein eigenes Geräusch für jede Routine-Aufgabe, etwa Stalltür, Futter, Wasser und das Ei im Korb.
- **Umgebung:** Vogelgezwitscher am Morgen, Grillen am Abend, Regen und Wind passend zum Wetter.
- **Signale:** kurze Melodien für Ereignis-Karten, Level-Aufstieg, geschaffte Challenge und Paket-Postkarte.

Regeln:

- **Start:** Ton beginnt erst nach dem ersten Tipp des Spielers, weil Browser es vorher nicht erlauben. Musik und Geräusche sind dann eingeschaltet.
- **Regler:** Musik und Geräusche sind getrennt in der Lautstärke regelbar und abschaltbar. Die Einstellung wird pro Gerät im Browser gespeichert, nicht im Konto.
- **Hintergrund:** Ist der Tab nicht sichtbar, pausiert der Ton.
- **Keine Information nur über Ton:** Alles, was ein Geräusch mitteilt, ist auch im Bild oder als Text zu sehen.
- **Herkunft:** Musik und Geräusche entstehen im Projekt und werden im Browser erzeugt: Musik als Notenfolgen im Chiptune-Stil, Geräusche als kurze Klangbeschreibungen. Wie bei den Sprites lässt sich jedes Stück später einzeln durch eine aufgenommene Datei ersetzen.

## 5. Inhalte

### 5.1 Paket-Format

Rassen, Eigenheiten, Ereignisse, Farm-Details, Challenges und Namenslisten sind Daten, kein Code. Das Grundspiel ist selbst das erste Paket.

Ein Paket ist ein Ordner mit:

- **Steckbrief:** Kennung, Version, Aktivierungsdatum.
- **Inhalte:** Datendateien für Rassen, Eigenheiten, Ereignisse, Details und Challenges.
- **Grafik:** Pixel-Daten und Farbpaletten.
- **Ton:** Notenfolgen und Klangbeschreibungen; optional, ein Paket ohne eigenen Ton nutzt den des Grundspiels.
- **Texte:** eine Datei pro Sprache. Inhalte verweisen nur auf Textschlüssel und enthalten selbst keinen sichtbaren Text.

### 5.2 Wirkungen

Ereignis-Antworten setzen sich aus einem festen Vorrat von Wirkungen zusammen:

| Wirkung | Bedeutung |
|---|---|
| Laune | ein Huhn oder alle Hühner eine Stufe rauf oder runter |
| Eier | bis zu 3 Eier ins Nest oder bis zu 3 Eier aus dem Nest |
| Verstecken | ein Huhn versteckt sich für höchstens drei Sessions |
| Moment | eine kleine Szene im Bild ohne Spielwirkung |

Ein neues Ereignis braucht keinen Code. Nur eine neue Wirkungsart bräuchte eine Erweiterung des Regel-Moduls.

### 5.3 Feel-Good-Grenzen

Diese Grenzen stehen an einer Stelle im Regel-Modul. Das Prüfprogramm weist jedes Paket ab, das sie verletzt, und das Regel-Modul erzwingt sie zusätzlich zur Laufzeit.

- Ein Ereignis senkt die Laune eines Huhns um höchstens eine Stufe.
- Höchstens ein Huhn versteckt sich, und höchstens für drei Sessions. Ein verstecktes Huhn legt keine Eier und kann nicht besucht werden. Seine Laune ändert sich in dieser Zeit nicht; es kehrt mit seiner alten Laune zurück.
- Ein Ereignis nimmt höchstens 3 Eier aus dem Nest. Bereits gesammelte Eier sind unantastbar.
- Kein Ereignis entfernt Hühner, Level, Details oder Abzeichen.
- Das Gewicht der schönen Ereignisse im Stapel beträgt mindestens 50 %.

Das Prüfprogramm kontrolliert außerdem, dass jeder Textschlüssel in allen Sprachen vorhanden ist und jede referenzierte Grafik und jeder referenzierte Ton existiert.

### 5.4 Auslieferung von Paketen

Ein Paket wird mit einer Auslieferung des Spiels bereitgestellt und ab seinem Aktivierungsdatum für alle Spieler aktiv. Es bleibt für immer; Pakete entfernen nie Inhalte. Beim ersten Besuch nach der Aktivierung überbringt der Hahn eine Postkarte. Die Inhalte fließen in die vorhandenen Töpfe: Rassen in die Level-Auswahl, Details in den Aufblüh-Vorrat, Ereignisse in den Ereignis-Stapel, Challenges in den Challenge-Vorrat.

### 5.5 Challenges

Challenges sind kleine freiwillige Ziele über mehrere Tage, zum Beispiel „Sammle 30 Eier", „Erlebe drei Regenbogen" oder „Habe fünf Hühner gleichzeitig selig".

- **Eine zur Zeit:** Es ist immer genau eine Challenge aktiv. Ist sie geschafft, wählt der Spieler die nächste aus zwei Vorschlägen.
- **Keine Frist:** Challenges laufen nie ab, Fortschritt geht nie verloren.
- **Lohn:** ein Abzeichen im Album und ein besonderes Farm-Detail.
- **Einmalig:** Jede Challenge wird einmal geschafft. Sind alle erledigt, ruht die Anzeige bis zum nächsten Paket.
- **Menge:** Das Grundspiel bringt etwa 15 mit, jedes Paket ein bis drei.

### 5.6 Sprachen

- **Start:** Deutsch und Englisch.
- **Auswahl:** wird aus dem Browser erkannt, ist umschaltbar und im Konto gespeichert. Fehlt ein Text, greift Englisch.
- **Formate:** Texte nutzen das ICU-Nachrichtenformat für Mehrzahlformen; Zahlen und Datum formatiert der Browser passend zur Sprache.
- **Layout:** verträgt Texte, die ein Drittel länger sind als die englische Fassung.
- **Erweiterung:** Eine neue Sprache bedeutet neue Textdateien und neue Namenslisten, keinen Code.

## 6. Architektur

### 6.1 Bausteine

Ein Repository, durchgängig TypeScript.

| Baustein | Ort | Aufgabe | Hängt ab von |
|---|---|---|---|
| Regeln | `packages/rules` | Berechnet aus Zustand, Aktion und Zeitpunkt den neuen Zustand. Kennt weder Netzwerk noch Datenbank noch Uhr. | Inhalte |
| Inhalte | `packages/content` | Pakete, Sprachdateien, Prüfprogramm | – |
| Farm-Generator | `packages/farmgen` | Macht aus Zufallszahl und Generator-Version Anordnung, Farben und Details | Inhalte |
| Server | `apps/server` | Konto, Spielstand, führt die Regeln aus, speichert, liefert die Website aus | Regeln, Inhalte |
| Web-App | `apps/web` | Zeichnet das Diorama auf Canvas, zeigt Texte und Bedienung als HTML, spielt Ton und Musik, spricht mit dem Server | Regeln, Farm-Generator, Inhalte |

Werkzeuge: Vite für die Web-App, Hono auf Node für den Server, Vitest für Tests, Playwright für Browser-Durchläufe. Ton entsteht über die Web-Audio-Schnittstelle des Browsers, ohne zusätzliche Bibliothek.

### 6.2 Schnittstelle der Regeln

Das Regel-Modul bietet drei reine Funktionen:

```ts
// Erzeugt den Anfangszustand einer neuen Farm.
createFarm(seed: number, context: RuleContext): FarmState

// Holt nach, was seit dem letzten Besuch geschehen ist.
advance(state: FarmState, context: RuleContext): RuleResult

// Führt eine Aktion des Spielers aus.
apply(state: FarmState, action: Action, context: RuleContext): RuleResult

type RuleContext = { now: Date; timeZone: string; content: Content }
type RuleResult = { state: FarmState; happenings: Happening[] }
```

Der Stand des Zufallsgenerators ist Teil von `FarmState`. Gleiche Eingaben ergeben damit immer gleiche Ausgaben. `happenings` beschreibt, was passiert ist (Ei gelegt, Laune gestiegen, Ereignis erschienen), damit die Web-App es animieren kann.

Aktionen: Stall öffnen, füttern, Eier sammeln, Wasser auffüllen, Huhn besuchen, hereinrufen, Stall schließen, Ereignis beantworten, Huhn wählen, Hühner tauschen, Huhn umbenennen, Challenge wählen.

### 6.3 Ablauf einer Aktion

1. Der Spieler tippt auf eine Aufgabe. Die Web-App spielt sofort die Animation.
2. Die Web-App schickt die Aktion mit einer eindeutigen Kennung an den Server.
3. Der Server lädt die Farm, ruft `advance` und dann `apply` mit seiner eigenen Uhrzeit auf und speichert.
4. Der Server antwortet mit neuem Zustand und `happenings`. Die Web-App gleicht ab; der Server-Zustand gilt.

Jede Aufgabe ist eine eigene Anfrage. Ein geschlossener Tab kostet nie Fortschritt.

### 6.4 Zeit

- **Server-Uhr:** Sie allein bestimmt Farm-Tag und Session-Fenster.
- **Zeitzone:** Der Browser meldet sie als IANA-Namen, sie wird im Konto gespeichert.
- **Wechsel der Zeitzone:** wird vorgemerkt und gilt ab dem nächsten Farm-Tag.
- **Nur vorwärts:** Ein neuer Farm-Tag beginnt nur, wenn sein Datum nach dem des laufenden liegt. So lässt sich keine Session doppelt spielen.
- **Zufall:** Der Server würfelt; Neuladen würfelt nichts neu.

### 6.5 Schnittstelle des Servers

| Aufruf | Zweck |
|---|---|
| `POST /api/accounts` | Konto anlegen; liefert das Passwort einmalig |
| `POST /api/session` | Anmelden |
| `DELETE /api/session` | Abmelden |
| `GET /api/farm` | Farm laden (holt vorher nach) |
| `POST /api/farm/reroll` | Beim Start eine andere Farm ansehen |
| `POST /api/farm/confirm` | Farm bestätigen |
| `POST /api/farm/actions` | Aktion ausführen |
| `PATCH /api/account` | Sprache oder Zeitzone ändern |
| `POST /api/account/password` | Neues Passwort erzeugen (nur angemeldet) |
| `DELETE /api/account` | Konto und Farm löschen |
| `GET /api/health` | Betriebsprüfung |

Alle übrigen Pfade liefern die Web-App aus.

### 6.6 Daten in Firestore

| Sammlung | Inhalt |
|---|---|
| `usernames/{nutzername}` | Verweis auf das Konto; sichert die Eindeutigkeit des Nutzernamens |
| `accounts/{kontoId}` | Nutzername, Passwort-Hash, Sprache, Zeitzone, vorgemerkte Zeitzone, Sitzungsversion, Anlagedatum |
| `farms/{kontoId}` | Formatnummer, Versionszähler, Zufallszahl, Generator-Version, Level, Eier, Nest, Herde, Details, freigeschaltete Rassen, Wetter, Farm-Tag, Stand der Sessions, offene Ereignisse und Auswahlen, Challenge, Abzeichen, Zufallsstand, die letzten 20 Aktionskennungen |
| `farms/{kontoId}/meadow/{huhnId}` | Hühner auf der Ferienwiese |

Jede Speicherung der Farm läuft in einer Transaktion und prüft den Versionszähler. Die Ferienwiese ist eine eigene Sammlung, weil sie endlos wächst.

### 6.7 Konto

- **Nutzername:** 3 bis 20 Zeichen aus Buchstaben, Ziffern, Binde- und Unterstrich; eindeutig ohne Beachtung von Groß- und Kleinschreibung. Bei der Registrierung steht der Hinweis, keinen echten Namen zu verwenden.
- **Passwort:** Der Server erzeugt 16 Zeichen aus einem Alphabet ohne verwechselbare Zeichen, in vier Blöcken dargestellt. Es wird genau einmal angezeigt und nur als Argon2id-Hash gespeichert.
- **Sitzung:** ein signiertes Cookie (HttpOnly, Secure, SameSite=Lax), 180 Tage gültig und bei Nutzung verlängert. Es enthält Konto und Sitzungsversion.
- **Schutz:** Fehlgeschlagene Anmeldungen werden pro Nutzername gezählt und mit wachsender Wartezeit gebremst.
- **Absicherung gegen Passwortverlust:** Das Anmeldeformular ist passwortmanager-tauglich. Nach der Registrierung kann der Spieler einen „Farm-Brief" mit seinen Zugangsdaten herunterladen; er entsteht im Browser. Wer angemeldet ist, kann ein neues Passwort erzeugen; das erhöht die Sitzungsversion und meldet alle anderen Geräte ab.
- **Kein Zurücksetzen:** Ohne Passwort und ohne angemeldetes Gerät ist die Farm in der ersten Fassung nicht wiederherstellbar. Das ist bewusst so entschieden und wird bei der Registrierung klar gesagt.
- **Löschen:** „Farm und Konto löschen" entfernt alle Daten des Kontos.

### 6.8 Betrieb

- **Google Cloud:** ein eigenes Projekt mit einem Cloud-Run-Dienst und Firestore, beide in der Region `europe-west3` (Frankfurt).
- **Ein Dienst:** Der Server liefert Schnittstelle und Web-App vom selben Ursprung aus.
- **Geheimnisse:** Der Signierschlüssel für Cookies liegt im Secret Manager.
- **Auslieferung:** automatisch aus dem Hauptzweig über Cloud Build, nachdem alle Tests bestanden sind.
- **Kosten ohne Spieler:** Der Dienst fährt auf null herunter. Die erste Anfrage nach einer Pause kann ein bis zwei Sekunden dauern; die Web-App zeigt so lange den Ladebildschirm mit dem Hahn.
- **Lokal:** Entwicklung und Tests laufen gegen den Firestore-Emulator.

### 6.9 Datenschutz

- **Gespeichert werden:** Nutzername, Passwort-Hash, Sprache, Zeitzone, Spielstand und Zeitstempel. Dazu kommen technische Protokolle der Plattform, die IP-Adressen enthalten können.
- **Nicht enthalten:** E-Mail-Adressen, Analyse-Werkzeuge, Werbung, Skripte oder Schriften von Drittanbietern.
- **Rechtliche Prüfung:** Auch Nutzernamen und Protokolle sind personenbezogene Daten im Sinne der DSGVO. Vor dem öffentlichen Start müssen Datenschutzerklärung, Impressum, die Einstufung des Cookies, Protokoll-Aufbewahrung und der Umgang mit minderjährigen Spielern von einer fachkundigen Person geprüft werden. Dieses Dokument ersetzt diese Prüfung nicht.

## 7. Fehlerfälle

Grundsatz: Gespeichert wird nur bei Erfolg.

| Fall | Verhalten |
|---|---|
| Netz weg | Freundlicher Hinweis („Der Hahn erreicht den Hof gerade nicht"), automatischer neuer Versuch. Die Aktionskennung verhindert, dass eine wiederholte Aktion doppelt zählt. |
| Zwei Geräte gleichzeitig | Der Versionszähler passt nicht; das zweite Gerät lädt still den aktuellen Stand und zeigt ihn an. |
| Tab über die Tagesgrenze offen | Der Server meldet den neuen Farm-Tag; die Web-App wechselt mit einer kurzen Morgen-Animation hinüber. |
| Aktion passt nicht zum Zustand | Der Server lehnt ab und schickt den aktuellen Zustand; die Web-App zeigt ihn ohne Fehlermeldung. |
| Nutzername vergeben | Hinweis mit zwei freien Vorschlägen. |
| Anmeldung falsch oder gebremst | Klare, freundliche Meldung mit Wartezeit. |
| Serverfehler | Allgemeiner Hinweis, nichts geht verloren, neuer Versuch möglich. |
| Älterer Spielstand | Die Formatnummer löst beim Laden eine schrittweise Umwandlung aus. |

## 8. Tests

- **Regeln:** schnelle Einzeltests für jede Regel; der größte Teil der Tests.
- **Langzeit-Simulation:** ein Jahr Spielzeit für mehrere Spielertypen (täglich alle Sessions, nur abends, nur am Wochenende, zwei Wochen Pause). Harte Bedingungen:
  - Kein Huhn geht verloren, gesammelte Eier und Level sinken nie.
  - Abwesenheit drückt die Laune nie unter „okay".
  - Nach einer Pause genügen zwei erledigte Sessions bis „fröhlich".
  - Das Level-Tempo des täglichen Spielers liegt im Endlosspiel bei vier bis fünf Tagen.
  - Höchstens eine Belastung pro Farm-Tag, höchstens ein Ereignis pro Session.
- **Inhalte:** Das Prüfprogramm läuft in den Tests über alle Pakete.
- **Farm-Generator:** Gleiche Zufallszahl und Version ergeben dieselbe Farm; tausend Zufallsfarmen ohne Überlappungen und ohne Bausteine außerhalb des Bildes.
- **Server:** Abläufe gegen den Firestore-Emulator: Registrierung, Anmeldung, Bremse, Aktion, doppelt gesendete Aktion, Versionskonflikt, Tagesgrenze, Zeitzonenwechsel, neues Passwort, Löschen.
- **Web-App:** wenige Durchläufe im echten Browser in beiden Sprachen, etwa Registrierung bis zur ersten erledigten Morgen-Session.
- **Ton:** Jeder im Inhalt referenzierte Ton lässt sich erzeugen. Ein Browser-Durchlauf mit abgeschaltetem Ton besteht unverändert, und die Regler-Einstellung bleibt nach dem Neuladen erhalten. Ob Musik und Geräusche gut klingen, entscheidet ein Mensch beim Probehören.

## 9. Etappen

Das Projekt wird in sieben Etappen umgesetzt. Jede entspricht einem Meilenstein der [Roadmap](../../ROADMAP.md), bekommt einen eigenen Umsetzungsplan unter `docs/superpowers/plans/` und endet mit einem vorzeigbaren Ergebnis. Die Etappen bauen aufeinander auf; nur die Look-Probe ist unabhängig und kann parallel zu Etappe 1 oder 3 laufen.

### Etappe 1: Spielkern

Roadmap-Meilenstein „Die Spielregeln stehen".

**Umfang:**
- Projektgerüst mit `packages/rules` und `packages/content` (6.1)
- Farm-Tag, Sessions, Routine-Aufgaben, Laune, Eier, Nest, Level, Wetter (2.1–2.6)
- Ereignisse mit Vorwarnung, Wirkungen und Feel-Good-Grenzen (2.7, 5.2, 5.3)
- Abwesenheit und Nachholen (2.8)
- Hühner, Eigenheiten, Herde, Ferienwiese, Challenges (3, 5.5)
- Paket-Format und Prüfprogramm (5.1, 5.3)
- Grundspiel-Inhalte als Daten: 8 Rassen, 10 Eigenheiten, ein erster Ereignis-Stapel, etwa 15 Challenges, Texte in Deutsch und Englisch
- Langzeit-Simulation (8)

**Fertig, wenn:**
- alle Regeln durch Einzeltests abgedeckt sind,
- die Langzeit-Simulation alle Bedingungen aus Abschnitt 8 einhält,
- das Prüfprogramm das Grundspiel annimmt und ein absichtlich zu hartes Test-Ereignis abweist,
- die Startwerte aus Abschnitt 2 bestätigt oder begründet angepasst sind.

### Etappe 2: Look-Probe

Roadmap-Meilenstein „Ein erster Blick auf die Farm". Sie klärt früh das größte Risiko der Vision: ob die im Projekt erzeugte Pixel-Art genug Charme hat.

**Umfang:**
- Format für Sprites als Pixel-Daten mit Farbpaletten (4.4)
- ein fest aufgebautes Diorama: Stall, Zaun, Baum, bunter Bus, Hahn, zwei Hühner verschiedener Rassen, fünf Farm-Details
- einfache Animationen: Picken, Laufen, Blinzeln
- zwei Stimmungen: Morgen und Abend

**Fertig, wenn:**
- das Diorama auf Handy und Desktop scharf und ganzzahlig vergrößert dargestellt wird,
- die Größe des Pixel-Rasters festgelegt ist,
- eine Entscheidung zum Stil vorliegt: weiter so, nachschärfen oder gezeichnete Grafiken einplanen.

Der Code der Look-Probe ist ein Versuch. Was davon in Etappe 5 weiterlebt, wird dort entschieden.

### Etappe 3: Server und Konto

Roadmap-Meilenstein „Deine Farm gehört dir". Voraussetzung: Etappe 1.

**Umfang:**
- `apps/server` mit allen Aufrufen aus 6.5
- Konto: Nutzername, generiertes Passwort, Sitzung, Anmeldebremse, neues Passwort, Löschen (6.7)
- Spielstand in Firestore mit Versionszähler und Aktionskennungen (6.6)
- Zeit: Server-Uhr, Zeitzone, Tagesgrenze (6.4)
- Farm-Zufallszahl und Neu-Würfeln beim Start (4.1)
- Fehlerfälle auf Server-Seite (7)
- Google-Cloud-Projekt: Cloud Run, Firestore, Secret Manager, automatische Auslieferung (6.8)

**Fertig, wenn:**
- die Server-Tests gegen den Firestore-Emulator bestehen,
- der Dienst in der Google Cloud läuft und automatisch aus dem Hauptzweig ausgeliefert wird,
- sich über die Schnittstelle ein Konto anlegen und ein vollständiger Farm-Tag spielen lässt.

### Etappe 4: Spielbare Web-App

Roadmap-Meilenstein „Die erste spielbare Farm". Voraussetzung: Etappe 3.

**Umfang:**
- `apps/web` mit Platzhalter-Grafik
- Registrierung mit Farm-Auswahl, Passwort-Anzeige und Farm-Brief; Anmeldung; Einstellungen
- alle Abläufe: drei Sessions, Ereignis-Karten, Level-Aufstieg, Ferienwiese, Album, Challenges
- beide Sprachen, umschaltbar (5.6)
- Fehlerfälle auf Seite der Web-App, Ladebildschirm (7)
- Zugänglichkeit: Schaltflächen, Tastatur, reduzierte Bewegung (4.4)

**Fertig, wenn:**
- die Browser-Durchläufe in beiden Sprachen bestehen,
- ein Mensch auf Handy und Desktop mehrere Tage am Stück spielen kann, ohne an eine Lücke zu stoßen.

### Etappe 5: Happy-Farm-Ausbau

Roadmap-Meilenstein „Die Happy Farm blüht auf". Voraussetzung: Etappen 2 und 4.

**Umfang:**
- `packages/farmgen`: Anordnung, Farbpaletten, Darstellung von Farm-Name und Hahn (4.1)
- alle Sprites: 8 Rassen, Hahn, Bausteine, etwa 40 Farm-Details
- Verhalten der Hühner nach Eigenheit, Antipp-Reaktionen, Entdeckungen (4.3)
- Tageszeiten und Wetter im Bild
- Animationen für Aufgaben, Ereignisse, Level-Aufstieg und Aufblühen

**Fertig, wenn:**
- gleiche Zufallszahl dieselbe Farm ergibt und tausend Zufallsfarmen fehlerfrei erzeugt werden,
- jede Rasse, jede Eigenheit und jedes Detail im Bild erkennbar ist,
- die Platzhalter-Grafik vollständig ersetzt ist.

### Etappe 6: Ton und Musik

Roadmap-Meilenstein „Ton und Musik". Voraussetzung: Etappe 5. Mit dieser Etappe ist die erste runde Fassung fertig.

**Umfang:**
- Klangerzeugung im Browser für Notenfolgen und Klangbeschreibungen (4.5)
- Format für Ton im Paket, Prüfung durch das Prüfprogramm (5.1, 5.3)
- drei Musikstücke für Morgen, Mittag und Abend mit Überblendung
- Geräusche für Hühner, Hahn, alle Routine-Aufgaben, Umgebung und Signale
- Regler für Musik und Geräusche, Speicherung pro Gerät, Pause im Hintergrund

**Fertig, wenn:**
- jede Aufgabe, jedes Ereignis und jeder Level-Aufstieg hörbar ist,
- das Spiel mit abgeschaltetem Ton unverändert spielbar ist,
- eine Entscheidung zum Klang vorliegt: weiter so, nachschärfen oder aufgenommene Stücke einplanen.

### Etappe 7: Erstes Themen-Paket

Roadmap-Meilenstein „Das erste Themen-Paket". Voraussetzung: Etappe 6.

**Umfang:**
- ein kleines Paket: eine bis zwei Rassen, etwa fünf Ereignisse, eine bis drei Challenges, einige Farm-Details, Texte in beiden Sprachen
- Aktivierung zum Datum und Postkarte vom Hahn (5.4)
- kurze Anleitung „So entsteht ein Paket" im Repository

**Fertig, wenn:**
- das Paket nur aus Inhaltsdateien besteht,
- das Prüfprogramm es annimmt,
- bestehende Spielstände es nach der Aktivierung ohne Umwandlung erhalten.

## 10. Nicht in der ersten Fassung

- Jahreszeiten
- Passwort zurücksetzen
- Weitere Sprachen und Schriften mit anderer Schreibrichtung
- Kostenpflichtige Pakete
- Erinnerungs-Benachrichtigungen
- Andere Spieler, Ranglisten, Besuche fremder Farmen
- Bauen, Dekorieren oder Umstellen durch den Spieler

## 11. Entscheidungen

| Thema | Entscheidung | Grund |
|---|---|---|
| Rundentakt | Sessions schalten nach Ortszeit frei, bleiben bis Tagesende nachholbar | Tagesrhythmus ohne Strafe für den Alltag |
| Session | Routine ohne Mangel plus höchstens eine Entscheidung | entspannt, aber nie reines Abklicken |
| Zahlen | Laune und Eier, kein Shop | einfache Statistiken, nichts kann „pleitegehen" |
| Level-Lohn | Rassen, Herdenplätze, Aufblühen | Fortschritt ohne Bauen |
| Hühner | Individuen mit Namen und Charakter | Bindung und Detailfreude |
| Verluste | nie dauerhaft | Feel-Good |
| Volle Herde | Tausch mit der Ferienwiese | kleine Herde, endlose Sammlung |
| Abwesenheit | sanftes Absinken mit Boden | spürbar, nie bestrafend |
| Pakete | kostenlos, dauerhaft, reine Inhalte | kein Bezahlsystem, kein Verpassensdruck |
| Spielstand | Konto und Server von Anfang an | geräteübergreifend, verlässliche Serverzeit |
| Anmeldung | Nutzername und einmal angezeigtes generiertes Passwort, kein Zurücksetzen | keine E-Mail-Adresse nötig |
| Sprachen | Deutsch und Englisch | selbst prüfbar, erweiterbar |
| Darstellung | Pixel-Art-Diorama auf einem Bildschirm | funktioniert auf Handy und Desktop |
| Grafik | im Projekt erzeugt, einzeln austauschbar | keine Lizenzfragen, ideal für Zufallsfarmen |
| Ton und Musik | Teil der ersten runden Fassung; im Projekt erzeugt, einzeln austauschbar | gehört zum Spielgefühl; gleicher Weg wie bei der Grafik |
| Hosting | Google Cloud, eigenes Projekt, EU-Region | Vorgabe; Datenstandort EU |
| Architektur | TypeScript durchgängig, Server führt die Regeln aus | Regeln nur einmal vorhanden und gut testbar |
