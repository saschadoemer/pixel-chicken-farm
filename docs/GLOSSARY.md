# Glossary

The binding terms of Pixel Chicken Farm. Use the English term in documents, identifiers, comments and the English language file, and the German term in the German language file. When a new domain term appears, add it here in the same change.

What the terms mean in detail is defined in the [design document](superpowers/specs/2026-12-02-pixel-chicken-farm-design.md); the section is given in the last column.

## Game

| English | German | Meaning | Design |
|---|---|---|---|
| promises | Versprechen | the seven sentences every decision is measured against | README, 1 |
| feel-good limits | Feel-Good-Grenzen | the fixed upper bounds on what an event may do | 5.3 |
| Happy Farm | Happy Farm | the look and character of the farm | README |
| farm day | Farm-Tag | 5:00 a.m. to 4:59 a.m. in the player's local time | 2.1 |
| visit | Besuch | what the player calls a session; use in player-facing text | README |
| session | Session | morning, midday or evening; the technical term | 2.1 |
| routine task | Routine-Aufgabe | one of the three fixed tasks of a session | 2.2 |
| mood | Laune | five steps, see below | 2.3 |
| egg, nest | Ei, Nest | laid eggs wait in the nest until collected | 2.4 |
| level, level bar | Level, Level-Balken | collected eggs fill the level bar | 2.5 |
| level-up | Level-Aufstieg | choose one of three chickens, gain a farm detail | 2.5 |
| weather | Wetter | sunny, cloudy, rain, heat, wind | 2.6 |
| absence | Abwesenheit | missed farm days and how they are caught up | 2.8 |

## Chickens

| English | German | Meaning | Design |
|---|---|---|---|
| chicken | Huhn | an individual with name, breed, quirk, mood and story | 3.1 |
| rooster | Hahn | one per farm; greets, warns, delivers postcards | 3.5 |
| breed | Rasse | look, egg color and a special trait | 3.2 |
| special trait | Besonderheit | the small extra of a breed | 3.2 |
| quirk | Eigenheit | character trait with visible behavior and a small rule | 3.3 |
| rule type | Regelart | the kinds of rule a quirk can use | 3.3 |
| story | Geschichte | move-in day, eggs laid, last events | 3.1 |
| flock | Herde | the active chickens on the farm | 3.4 |
| flock slots | Herdenplätze | how many chickens the flock can hold | 2.5 |
| holiday meadow | Ferienwiese | where all other chickens are on vacation; `meadow` in code | 3.4 |
| album | Album | all chickens, discovered breeds and badges | 3.4 |

Mood steps:

| Step | English | German |
|---|---|---|
| 1 | grumpy | mürrisch |
| 2 | okay | okay |
| 3 | content | zufrieden |
| 4 | cheerful | fröhlich |
| 5 | blissful | selig |

Quirks of the base game:

| English | German |
|---|---|
| sleepy | verschlafen |
| early bird | Frühaufsteher |
| brave | mutig |
| greedy | verfressen |
| cuddly | verschmust |
| laid-back | gelassen |
| happy-go-lucky | Frohnatur |
| curious | neugierig |
| dreamy | verträumt |
| adventurous | abenteuerlustig |

Breeds whose names differ between the languages: Silkie (Seidenhuhn), Padovana (Paduaner). Sussex, Leghorn, Orpington, Marans, Araucana and Brahma are the same in both.

## Events and content

| English | German | Meaning | Design |
|---|---|---|---|
| event | Ereignis | a card with two answers | 2.7 |
| pleasant | schön | the kind of event that is simply nice | 2.7 |
| hardship | Belastung | the kind of event that costs a little | 2.7 |
| theme | Thema | rain, heat, wind or predator; what a hardship is about | 2.7 |
| advance warning | Vorwarnung | the rooster announces a hardship one session ahead | 2.7 |
| day of rest | Ruhetag | a farm day on which no hardship begins; after an absence the rest lasts until two sessions are completed | 2.7 |
| mild default | milder Standard | the answer that applies when the player does not answer | 2.7 |
| event deck | Ereignis-Stapel | all events an occurrence is drawn from | 2.7 |
| effect | Wirkung | mood, eggs, hiding or moment | 5.2 |
| hiding | Verstecken | a chicken is away for at most three sessions | 5.2, 5.3 |
| moment | Moment | a small scene without game effect | 5.2 |
| found egg | Fund-Ei | the egg an adventurous chicken brings back | 3.3 |
| discovery | Entdeckung | a rare moment in the picture without game effect | 4.3 |
| challenge | Challenge | a small voluntary goal without a deadline | 5.5 |
| goal type | Zielart | the kinds of goal a challenge can use | 5.5 |
| badge | Abzeichen | the reward for a challenge | 5.5 |
| content pack | Inhaltspaket | a folder of content, graphics, sound and texts | 5.1 |
| theme pack | Themen-Paket | a content pack released after the base game | 5.4 |
| base game | Grundspiel | the first content pack | 5.1 |
| manifest | Steckbrief | identifier, version and activation date of a pack | 5.1 |
| text key | Textschlüssel | what content uses instead of visible text | 5.1 |
| postcard | Postkarte | how the rooster announces a pack | 5.4 |

## Farm

| English | German | Meaning | Design |
|---|---|---|---|
| farm generator | Farm-Generator | turns random number and version into the picture | 4.1 |
| building block | Baustein | coop, run, vegetable patch, pond, tree, bus, fence | 4.1 |
| farm detail | Farm-Detail | a decoration that appears with a level or a challenge | 4.2 |
| blossoming | Aufblühen | the farm gaining details as the level rises | 4.2 |
| diorama | Diorama | the whole farm on one screen | 4.4 |
| pixel grid | Pixel-Raster | the fixed logical size of the scene | 4.4 |
| farm letter | Farm-Brief | downloadable sheet with the access details | 6.7 |

## Project

| English | German | Meaning | Design |
|---|---|---|---|
| milestone | Meilenstein | a step of the roadmap, described for players | Roadmap |
| stage | Etappe | the technical implementation of a milestone | 9 |
| slice | Abschnitt | a part of a stage that lands on `main` as one unit | Harness |
| approval path | Freigabeweg | landing by a pull request that the user merges | Harness |
| direct path | Direktweg | landing by the landing script after a green check run, without a pull request | Harness |
| protected class | Schutzklasse | a kind of change that always takes the approval path | Harness |
| landing script | Lande-Skript | the only way a session advances `main`; follows with stage 1 | Harness |
| landing audit | Nachkontrolle | the check at the close of a stage that every protected change came from a pull request the user merged; follows with stage 1 | Harness |
| rules module | Regel-Modul | `packages/rules`, pure functions | 6.1, 6.2 |
| validator | Prüfprogramm | checks every pack against limits, texts and assets; the format check of the content building block and the limit check of the rules module together | 5.3 |
| long-run simulation | Langzeit-Simulation | one year of play for several player types | 8 |
| look probe | Look-Probe | the early experiment on the visual style | 9 |
| happening | Happening | what the rules report so the web app can animate it | 6.2 |
