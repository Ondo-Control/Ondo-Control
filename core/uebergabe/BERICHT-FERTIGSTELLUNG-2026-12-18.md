# ONDO CORE – Bericht zur Fertigstellung (Claude Code, 18.12.2026)

Grundlage: Übergabe-Branch `uebergabe/claude-code-2026-12-18` (Commit `7a5ff83`) und `main` (Commit `2163e0f`, automatischer Tageslauf).
Dieser Bericht ist für Ondo (Teil A) und für die unabhängige Prüfung durch ChatGPT (Teil B).
Projektdokumente (STAND, Backlog, Blueprint, Architektur) sind **nicht** nachgeführt – das geschieht erst nach Ondos Freigabe.

---

## Teil A – für Ondo

### 1. Kurzfassung

Der Lernkreis des Core läuft technisch vollständig: tippen, Fehler auswerten, Hypothesen bilden, prüfen, bestätigen, speichern, Wirkung kontrollieren.

Gemessen über neun historische Jahre (37.631 Spiele) ist der Core etwas besser als das rohe Grundmodell und als das nur kalibrierte Grundmodell. Beides ist statistisch belegt.

Der Core hat in diesen neun Jahren **keine einzige eigene Erkenntnis** gefunden, die einer unabhängigen Bestätigung standhält. Er hat auch keine neue Datenquelle aufgenommen. Das ist das ehrliche Ergebnis, kein Fehler der Messung.

Den Buchmacher schlägt der Core nicht. Auf 565 versiegelten Spielen liegt er bei 1,0019, Pinnacle bei 0,969 (kleiner ist besser).

Vier Dinge habe ich gebaut oder behoben. Sie sind unten einzeln beschrieben, jedes mit Test und Gegenprobe.

### 2. Was ich zuerst geprüft habe

Alle 110 vorhandenen Tests des Übergabestands bestehen. Nach meinen Änderungen bestehen alle 113 Tests, einschließlich der drei neuen. `python3 pruefe.py` meldet ALLES SAUBER. Die Selbstprüfung meldet „alles belegt“.

`main` hat sich seit der Übergabe nur in den automatisch erzeugten Daten verändert, nicht im Code. Deshalb ließ sich alles ohne Konflikt zusammenführen.

### 3. Was ich geändert habe

**3.1 Training rund sechsmal schneller, mit exakt demselben Ergebnis.**
Das Training rechnete jede Runde mehrfach dasselbe. Ich habe die doppelten Rechenschritte entfernt.
Das Ergebnis ist bis auf die letzte Stelle gleich: Gewichte, jede Runde, jeder Fehlerwert. Ein neuer Test vergleicht den schnellen mit dem alten Weg auf künstlichen und echten Spielen.
Eine Trainingsaufgabe dauert jetzt 3 bis 6 Sekunden statt 16 bis 27. Der ganze Lernverlauf über neun Jahre braucht 30 Minuten. Vorher brauchte allein das Jahr 2025 rund 55 Minuten.

**3.2 Fehler W1 behoben: Hypothesen aus dem Tageslauf gehen nicht mehr ungeprüft in die Tipps.**
Bisher wurde eine Hypothese, die im Tageslauf ihre Prüfung bestand, sofort in die Tipps übernommen.
Das Problem: Sie wurde aus denselben Spielen gebildet, an denen sie danach geprüft wurde. Das ist eine Auswahl, keine Bestätigung.
Jetzt wird sie nur als Kandidat vermerkt. In die Tipps kommt nur, was an Spielen bestätigt wurde, die beim Bilden und Auswählen unbekannt waren. Diese Bestätigung leistet der Lernverlauf.
Der Schritt im täglichen Ablauf, der das Tippmodell dafür neu trainierte, ist entfernt. Die Selbstprüfung meldet einen Fehler, falls je ein Kandidat im Tippmodell steht.

**3.3 Zeitpunkttreue auf echten Daten geprüft, eine Lücke geschlossen.**
Ein neuer Test entfernt auf echten Daten alles, was erst ab einem bestimmten Tag bekannt war: spätere Spiele, Pokal- und Europapokaltermine, Nachrichten, Trainerwechsel. Die Merkmale aller Spiele bis zu diesem Tag dürfen sich dabei nicht ändern.
Das gilt an fünf Stichtagen für alle Merkmale. Einzige Ausnahme ist das Tageswetter. Es ist bewusst als „vor dem Spiel nicht bekannt“ markiert und wird nie für Tipps benutzt.
Der Test erkennt absichtlich eingebaute Fehler (Nachrichten vom Spieltag, Trainerwechsel am Spieltag).
Gefunden und behoben: Bei Bzzoiro-Aufstellungen wurde nicht geprüft, ob die „vorab“ vorausgesagte Elf wirklich vor dem Anstoß abgerufen wurde. Jetzt zählt sie nur, wenn der Abruf vor dem Anstoß lag. Bzzoiro wirkt derzeit nicht auf die Tipps (abgelehnt, z 0,15), deshalb hat sich an den Tipps nichts geändert.

**3.4 Sprech-Seite und Berichte korrigiert.**
Der Core spricht auf seiner Seite jetzt durchgehend in Ich-Form, zum Beispiel „allein bin ich schlechter als der Markt“ statt „allein ist der Core schlechter“.
Die historische Simulation heißt nicht mehr „unabhängig gemessen“. Sie wird als historische Simulation bezeichnet, mit dem Hinweis, dass sie kein unberührter Endtest ist.

### 4. Messergebnis des Lernverlaufs 2017–2025

Je Jahr lernt der Core nur mit Spielen vor dem 1. Juli und tippt dann die zwölf folgenden Monate, ohne sie zu kennen. Zahl = Fehlerwert je Spiel (Log-Loss), kleiner ist besser.

| Jahr | Spiele | roh | kalibriert | alte Regel | neuer Core |
|---|---|---|---|---|---|
| 2017 | 3.816 | 1,0079 | 1,0078 | 1,0078 | 1,0078 |
| 2018 | 5.964 | 1,0265 | 1,0260 | 1,0260 | 1,0260 |
| 2019 | 3.410 | 1,0400 | 1,0402 | 1,0402 | 1,0402 |
| 2020 | 6.424 | 1,0361 | 1,0359 | 1,0359 | 1,0359 |
| 2021 | 3.296 | 1,0043 | 1,0033 | 1,0033 | 1,0033 |
| 2022 | 3.296 | 0,9918 | 0,9907 | 0,9907 | 0,9907 |
| 2023 | 3.222 | 0,9837 | 0,9821 | 0,9815 | 0,9821 |
| 2024 | 5.462 | 1,0226 | 1,0207 | 1,0203 | 1,0203 |
| 2025 | 2.741 | 0,9791 | 0,9798 | 0,9798 | 0,9781 |

Über alle 37.631 Spiele (z ab 1,645 gilt als einseitig belegt):

- neuer Core gegen rohes Grundmodell: Vorsprung 0,00084, z 3,8 – **belegt**
- neuer Core gegen kalibriertes Grundmodell: Vorsprung 0,00018, z 3,46 – **belegt**
- neue Auswahlregel gegen alte Auswahlregel: Vorsprung 0,00007, z 1,37 – **nicht belegt**
- Beitrag eigener Erkenntnisse: 0 (es gibt keine)

Hypothesen: 90 gebildet, 85 geprüft, keine hat die Prüfung bestanden. Von den 85 abgelehnten lagen 4 an den Folgemonaten zufällig über z 1,645. Das entspricht ziemlich genau dem, was der Zufall allein erwarten lässt (5 % von 85 sind etwa 4).

Datensuche: In jedem Jahr fand der Core Quellen, die seine Fehlerstellen verkleinern (Reise, Trainer, Europapokal-Termine). Keine bestand die Prüfung über drei Zeitfenster.

Brier-Wert und Kalibrierfehler je Jahr stehen in `core/model/generated/lernverlauf.json`.

### 5. Ehrliche Bewertung

**Technisch funktioniert:** der ganze Kreislauf, das Gedächtnis zwischen den Jahren (Champion, Hypothesen-Register, Erkenntnisse), die Wirkungskontrolle, die Versiegelung, die Zeitpunkttreue, das Fehlerbudget, die Fortsetzung nach Abbruch.

**Statistisch nachgewiesen:** nur der kleine Vorsprung durch Kalibrierung und das Merkmal Stärke (Elo) in den letzten Jahren.

**Nicht nachgewiesen:** dass der Core aus eigenen Fehlern lernt, dass er neue Quellen gewinnbringend findet, dass die neue Auswahlregel besser ist als die alte, dass er den Buchmacher schlägt.

**Datenlage:** Die Nachrichtenquelle deckt nur 30 Vereine ab und liefert praktisch nie einen Wert für beide Mannschaften (0,0 % der Spiele). Pokaltermine wirken bei 2,9 % der Spiele, Trainerdaten bei 38 %. Das Aufstellungsmodell kam bei allen 69 heutigen Tipps nicht zum Zug, weil keine vorab bekannte Aufstellung vorlag.

### 6. Was ich bewusst nicht geändert habe

Das Fehlerbudget von 5 % und seine Regeln sind unverändert. Keine Hürde wurde gesenkt. Keine Umstellung auf e-Werte.

Der deaktivierte Lernverlauf-Workflow bleibt deaktiviert.

Die automatisch erzeugten Dateien stammen von `main`. Neu sind nur `lernverlauf.json`, `nachweis.json` und `erkenntnisse.json` aus dem neuen Lauf. Das Prüfbuch hat dadurch keinen neuen Versuch bekommen.

### 7. Kosten

Keine Geldkosten. Der Lernverlauf braucht rund 30 Minuten Rechenzeit, der tägliche Lauf wird durch das schnellere Training kürzer.

### 8. Entscheidungen, die bei dir liegen

**E1 – Freigabe zum Übertragen auf `main`.** Der fertige Stand liegt lokal bereit, als ein Schritt direkt auf dem aktuellen `main` (ohne Merge, ohne Umschreiben). Ich übertrage erst nach deinem ausdrücklichen Ja und erst, wenn kein Core-Lauf aktiv ist. Davor sollte ChatGPT den Code prüfen.

**E2 – Wann werden neue Spiele lernbar?** Alle Spiele ab dem 1. August 2026 sind versiegelt. Solange das so bleibt, bekommt der Core im Tagesbetrieb keine neuen Spiele zum Lernen. Ein Kandidat aus dem Tageslauf kann dann nie unabhängig bestätigt werden. Möglich wäre zum Beispiel, dass jeweils Spiele, die älter als eine feste Frist sind, frei werden und nur ein neuerer Block versiegelt bleibt. Das ist eine grundlegende Entscheidung über den Endtest, deshalb frage ich.

**E3 – Doppelte Hürde bei Hypothesen.** Eine Hypothese muss heute zweimal bestehen: zuerst die Auswahl mit einer Hürde aus dem 5-%-Budget (zuletzt z 4,9), danach die Bestätigung an unbekannten Monaten mit eigener Fehlerkontrolle. Die Fehlerkontrolle für falsche Erkenntnisse leistet schon die Bestätigung allein. Die Auswahl könnte deshalb ein reiner Filter sein, ohne das Fehlerrisiko zu erhöhen. Ich habe das nicht geändert, weil es eine Änderung der statistischen Regeln ist und weil ich die Ergebnisse schon kenne. Eine solche Änderung dürfte nur für künftige Läufe gelten.

**E4 – Lernverlauf-Workflow wieder einschalten?** Er braucht jetzt 30 Minuten statt mehrerer Stunden. Er ist der einzige Weg, auf dem bestätigte Erkenntnisse in die Tipps kommen. Ich schalte ihn nur auf dein Wort ein.

---

## Teil B – für die Prüfung durch ChatGPT

### B1. Geänderte Dateien (gegenüber `7a5ff83`)

| Datei | Änderung |
|---|---|
| `core/model/lagen.js` | `rechner()`: Wahrscheinlichkeiten je Lernstand einmal, Verlust des angenommenen Schritts = Lernverlust der nächsten Runde; `wahrsch` ohne Zwischenarrays; alte `runde()` entfernt. Gleiche Rechenschritte in gleicher Reihenfolge (bitgleich). |
| `core/model/erkenntnisse_uebergabe.js` | `ausTageslauf` schreibt nur `kandidatenTageslauf` (`uebernommen:false`), stuft Altbestände (`ausTageslauf`, `aktiv` mit `herkunft:'tageslauf'`) zurück; Hauptteil führt Kandidaten mit, nie in `aktiv`. |
| `core/model/lagen_produktion.js` | nimmt aus `aktiv` nie `herkunft:'tageslauf'` oder `uebernommen:false`. |
| `core/model/hypothesen_lauf.js`, `core/model/pruefbuch.js` | Text/Konzept: bestandene Tages-Hypothesen = Kandidaten. |
| `core/model/selbstpruefung.js` | neue Prüfung: kein Kandidat in `aktiv` oder in einem Produktionsmodell. |
| `core/model/bsd_merkmale.js` | Vorab-Elf nur bei `geholt < anstoss` (ohne Anstoß: vor 00:00 UTC des Spieltags). |
| `core/model/sprache.js`, `nachweis.js`, `sprechen_daten.js` | Ich-Form; historische Simulation ≠ unberührter Endtest. |
| `.github/workflows/core-daten.yml` | Schritt „Produktionspfad neu, falls heute eine Erkenntnis dazukam“ entfernt. |
| `tests/t111_training_rechengleich.js` (neu) | wörtliche Kopie des alten Trainings; Vergleich bitgleich (künstlich, echte Teilmenge); Gegenprobe Schrittwachstum 1,49. |
| `tests/t112_zeitpunkt_gesamt.js` (neu) | Abschneide-Test auf echten Daten, 3 feste + 2 automatisch gesuchte Stichtage (Nachrichten bzw. Trainer-Amtsbeginn am Spieltag); Wetter als sichtbare Gegenprobe. |
| `tests/t92_bsd.js`, `t110_uebernahme_budget.js`, `t50_sprache.js` | neue Prüfungen mit Gegenproben. |
| `tests/t113_trainer_teilausfall.js` (neu, 19.12.) | echtes `trainer_bauen.js` in einer Ordnerkopie mit echtem Katalog und echtem `trainer.json`; Wikidata-Antworten der Tagesläufe 18.12. und 19.12. Land für Land nachgestellt; Gegenprobe ohne Absicherung. |
| `tests/t107_mutationen.js` | 7 neue Mutationen (Training ×2, Bzzoiro-Abrufzeit, Nachrichten Spieltag, Trainer Spieltag, W1 ×2); alte W1-Mutation umbenannt. |
| `core/model/generated/lernverlauf.json`, `nachweis.json`, `erkenntnisse.json` | neuer Lauf, Codestand `6e12199d`. |

### B2. Nachweise

- Endstand (lokal, zwei Commits direkt auf `main` `2163e0f`; der zweite enthält diesen Bericht): alle 112 Tests der vollen Testreihe bestehen (Lauf vom 18.12.), dazu `t113` (19.12., einzeln); t107 41 von 41 Mutationen erkannt, `python3 pruefe.py` ALLES SAUBER, Selbstprüfung „alles belegt“. Die Testreihe hat keine Datei im Repository verändert.
- Training bitgleich: Referenz-Hashes (SHA-256 über das ganze Trainingsergebnis) für vier Gruppenwahlen auf echten Daten vor/nach identisch, z. B. `[]` → Prüfsumme `f67652b8`, Verlust 0.9904159322764837; Zeit 16,4 s → 2,8 s.
- Lernverlauf 2024/2025 identisch mit dem lokalen Lauf `0d86090` des Übergabeberichts (2024 neu 1,0203; 2025 neu 0,9781).
- Datenauffrischung (W2), **berichtigt am 19.12.**: Meine Messung über sechs gespeicherte Stände von `trainer.json` (14.–18.12.) fand keine Änderung an Merkmalen freier Spiele. Sie konnte aber nur gespeicherte Stände sehen. Der Tageslauf auf `main` ist am 18.12. (Run 50287314939) und am 19.12. (Run 50501843138) gescheitert, weil Wikidata die Trainerdaten nur teilweise lieferte: am 18.12. `it` 502 und `pt` 429, am 19.12. `de` 502, `en` 502 und `fr` 429. Der damalige Code von `trainer_bauen.js` schrieb dennoch ein neues `trainer.json` mit 257 bzw. 159 von 428 Mannschaften. Dadurch änderten sich Werte alter Spiele, die Merkmalswahl lief als neuer Prüfbuch-Versuch (18.12.: Versuch 4, Hürde 4,21; 19.12.: Versuch 7, Hürde 4,43), und `t38` (mehr als 300 Mannschaften) schlug fehl. Beide Läufe haben nichts gespeichert; das Prüfbuch im Repository blieb bei 6 Versuchen.
- Absicherung in `core/data/trainer_bauen.js` (aus `0d86090`), belegt mit `tests/t113_trainer_teilausfall.js`: Fehlt ein Land, bleibt `trainer.json` bytegleich (Fall 18.12.: Meldung „fehlt: it, pt“; Fall 19.12.: „fehlt: de, fr“). Im Fall 19.12. gilt `en` als geliefert, weil die Wales-Datei `en2` ankam und unter `en` zählt; das ist hier unschädlich, weil `de` und `fr` fehlen. Fällt nur England aus, greift die zweite Stufe: weniger als 98 % der bisher zugeordneten Mannschaften → `trainer.json` bleibt unverändert (im Test geprüft). Gegenprobe: Dieselben Eingaben gegen das Skript ohne die Absicherung überschreiben `trainer.json` mit 257 (18.12., gleich wie im echten Lauf) bzw. 158 (19.12.; echter Lauf 159, der Unterschied kommt von den nachgestellten Wales-Daten) Mannschaften. Ein vollständiger Abruf wird weiterhin geschrieben.
- Grenze der Absicherung: Ein Land, das gültige, aber nur leicht unvollständige Daten liefert (Verlust unter 2 % der Zuordnungen), wird nicht erkannt und kann Werte alter Spiele weiter verändern. Die Absicherung ist erst wirksam, wenn dieser Stand auf `main` liegt; `main` (`3f908b6`) enthält sie noch nicht.
- Prüfbuch real: unverändert 6 Versuche, 4,29 % verbraucht (davon 3,75 % durch nachgetragene Versuche 1 und 3).

### B3. Bekannte Grenzen (aus dem Übergabebericht, Stand jetzt)

- W1: behoben (siehe 3.2).
- W2: eingetreten in den gescheiterten Tagesläufen vom 18.12. und 19.12. (siehe B2). Den gemessenen Fall (Teil-Ausfall von Wikidata) fängt die Absicherung in `trainer_bauen.js` ab, belegt mit `t113`; leichte Teilverluste unter 2 % nicht. Grundsätzlich bleibt: geänderte Quelldaten verändern Werte alter Spiele und erzeugen einen neuen Prüfbuch-Versuch; keine Regeländerung ohne Ondo.
- W3: unverändert (Budget ist Regel, nachgetragene Versuche bleiben gezählt).
- W4: Testgrenze ist reihenfolgeabhängig; statistisch gültig (Bonferroni mit vorab fester Zahl), kann aber späte Kandidaten auslassen.
- W5: jetzt gemessen – voller Lernverlauf mit allen Zeitpunkt-Änderungen (Ergebnis Abschnitt 4).
- W6: unverändert – das Aufstellungsmodell lernt mit bestätigten Elfen, Tipps fallen ohne Vorab-Elf auf das Modell ohne Aufstellung zurück (69/69).
- W7: unverändert (Codestand streng); neuer Lauf passt zum Code dieses Stands.
- W8: der Workflow-Schritt aus W8 ist entfernt; Selbstneustart weiter ungetestet, aber bei 30 Minuten Laufzeit kaum noch nötig.
- W9: unverändert (Tipp-Nachweis für Quellen nur synthetisch; derzeit keine Quelle aktiv).
- W10: bestätigt – Nachrichten wirken bei 0,0 % der freien Spiele.
- Entwurfs-Leck: Merkmalskatalog, Trainingseinstellungen und die Kandidaten des Grundmodells sind auf denselben Jahren entstanden. Die Historie ist kein unberührter Test.
