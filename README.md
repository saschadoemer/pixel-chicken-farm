# Pixel Chicken Farm

Ein Feel-Good-Spiel für den Browser: deine eigene kleine, bunte Hühnerfarm, drei kurze Besuche am Tag, endlos spielbar.

> **Stand:** Die Vision und das Design stehen. Die Umsetzung hat noch nicht begonnen – siehe [Roadmap](docs/ROADMAP.md).

## Die Vision

Irgendwo zwischen Sonnenblumen und einem bunt bemalten Bus liegt eine kleine Farm, die nur dir gehört. Morgens öffnest du den Stall, mittags schaust du bei deinen Hühnern vorbei, abends rufst du sie herein. Jeder Besuch dauert ein, zwei Minuten und lässt dich mit einem Lächeln zurück.

Pixel Chicken Farm ist eine **Happy Farm**: Hippie-Charakter, kräftige Farben, Wimpelketten, Windspiele, Traumfänger an der Stalltür. Das Bild der Farm ist voller kleiner Details, die man erst nach und nach entdeckt – ein Igel, der abends vorbeischaut, ein Huhn, das im Staub badet, ein Marienkäfer auf dem Zaun. Dazu gackert es leise, der Hahn kräht zur Begrüßung, und eine ruhige Melodie begleitet den Tag.

Es gibt nichts zu gewinnen und nichts zu verlieren. Es gibt nur deine Farm, deine Hühner und einen Hahn, der sich freut, wenn du kommst.

## Unsere Versprechen an die Spieler

An diesen sieben Sätzen wird jede Entscheidung im Projekt gemessen:

1. **Drei Besuche am Tag reichen.** Morgen, Mittag, Abend. Mehr gibt es nicht zu tun, und das Spiel will auch nicht mehr von dir.
2. **Nichts geht dauerhaft verloren.** Kein Huhn stirbt oder verschwindet. Kein Level, kein Detail, kein Abzeichen wird dir je wieder genommen.
3. **Pausen sind erlaubt.** Nach einer Woche Urlaub sind deine Hühner etwas verschlafen, mehr nicht. Ein, zwei Besuche, und alles ist wie vorher.
4. **Kein Mangel, kein Zeitdruck.** Kein Shop, keine Währung, keine ablaufenden Angebote, keine Serien, die reißen können.
5. **Zwei Zahlen genügen.** Die Laune deiner Hühner und die Eier, die du sammelst.
6. **Deine Farm ist deine Welt.** Keine Ranglisten, keine Nachbarn, kein Vergleich.
7. **Das Auge spielt mit.** Jedes neue Level lässt die Farm ein Stück weiter aufblühen.

## Ein Tag auf der Farm

Der Farm-Tag richtet sich nach deiner Uhrzeit. Verpasste Besuche holst du am selben Tag einfach nach.

| Besuch | Ab | Was du tust |
|---|---|---|
| Morgen | 5 Uhr | Stall öffnen, füttern, Eier sammeln |
| Mittag | 11 Uhr | Wasser auffüllen, ein Huhn besuchen, Eier sammeln |
| Abend | 17 Uhr | Eier sammeln, Hühner hereinrufen, Stall schließen |

Zur Routine kommt ab und zu ein **Ereignis**: ein Regenbogen über dem Stall, ein Wanderzirkus am Zaun – oder Fuchsspuren, vor denen der Hahn dich rechtzeitig warnt. Jedes Ereignis stellt dich vor eine kleine Entscheidung mit zwei Antworten, von denen keine falsch ist. Auch Fuchs, Kojote, Hitze und Tornado bleiben mild: Schlimmstenfalls versteckt sich ein Huhn für einen Tag oder ein paar Eier fehlen im Nest.

## Die Hühner

Jedes Huhn ist ein Individuum. Es hat

- einen **Namen**, den du ihm gibst,
- eine **Rasse** mit eigenem Aussehen und eigener Eierfarbe – vom Sussex über das flauschige Seidenhuhn bis zum Araucana mit grünblauen Eiern,
- eine **Eigenheit** wie verschlafen, mutig, verfressen oder verträumt, die man an seinem Verhalten erkennt,
- eine **Laune** von mürrisch bis selig,
- eine **Geschichte**, die im Album nachzulesen ist.

Gut gelaunte Hühner legen mehr Eier. Mehr musst du über das Spielsystem nicht wissen.

## Die Farm

Jede Farm wird beim Start **per Zufall erzeugt**: Wo Stall, Teich, Gemüsebeet und der bunte Bus stehen, welche Farben sie tragen, wie die Farm heißt und welcher Hahn dort wohnt. Keine zwei Farmen sind gleich.

Umbauen kannst du sie nicht. Sie verändert sich auf zwei Wegen: durch die **Hühner, die du auswählst**, und dadurch, dass sie mit jedem Level **von selbst aufblüht** – hier eine Hängematte, dort ein paar Lampions.

## Wachsen ohne Ende

- **Level:** Gesammelte Eier füllen den Level-Balken. Bei jedem Aufstieg wählst du eines von drei neuen Hühnern, und die Farm bekommt ein neues Detail.
- **Rassen:** Mit den Leveln kommen nach und nach neue Rassen in die Auswahl.
- **Ferienwiese:** Die Herde auf der Farm bleibt überschaubar, höchstens zwölf Hühner. Alle anderen machen Urlaub auf der Ferienwiese und lassen sich jederzeit zurücktauschen. So wächst deine Sammlung endlos.
- **Challenges:** Kleine freiwillige Ziele ohne Frist, etwa „Erlebe drei Regenbogen". Als Lohn gibt es ein Abzeichen und ein besonderes Farm-Detail.
- **Themen-Pakete:** Regelmäßig kommen kostenlose Pakete mit neuen Rassen, Ereignissen, Details und Challenges dazu. Sie bleiben für immer; niemand verpasst etwas.

## Für Spieler in aller Welt

Das Spiel startet auf Deutsch und Englisch und ist so gebaut, dass jede weitere Sprache nur eine Übersetzung ist. Der Farm-Tag folgt der Ortszeit jedes Spielers.

Zum Spielen braucht es nur einen Nutzernamen. Das Passwort erzeugt das Spiel selbst und zeigt es einmal an; eine E-Mail-Adresse wird nicht verlangt.

## Was das Spiel bewusst nicht ist

- kein Aufbauspiel – es wird nichts gebaut, gekauft oder umgestellt
- kein Wirtschaftsspiel – es gibt keine Währung und keinen Handel
- kein Wettbewerb – es gibt keine anderen Spieler
- kein Zeitfresser – nach drei Besuchen ist der Tag getan

## Technik in Kürze

| Bereich | Entscheidung |
|---|---|
| Sprache | TypeScript, durchgängig |
| Spielregeln | eigenes, reines Modul; der Server führt es verbindlich aus |
| Darstellung | Pixel-Art-Diorama auf Canvas, Texte und Bedienung als HTML |
| Grafik | im Projekt als Pixel-Daten erzeugt, einzeln austauschbar |
| Ton und Musik | im Projekt erzeugt und im Browser gespielt, einzeln austauschbar |
| Inhalte | Rassen, Ereignisse, Details und Texte als Datenpakete |
| Server | ein Dienst auf Google Cloud Run |
| Daten | Firestore, EU-Region |

Ein Prüfprogramm stellt sicher, dass kein Paket die Feel-Good-Versprechen bricht: Ereignisse, die zu hart wären, werden gar nicht erst angenommen.

## Dokumente

- [Roadmap](docs/ROADMAP.md) – was geplant ist: sieben Meilensteine vom Regelwerk bis zum ersten Themen-Paket
- [Design-Dokument](docs/superpowers/specs/2026-12-02-pixel-chicken-farm-design.md) – Regeln, Inhalte, Architektur, Tests und technische Etappen im Einzelnen
