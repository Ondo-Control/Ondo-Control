# ONDO CORE – Bericht „Lernkreis vollständig schließen“ (Claude Code, 19.12.2026)

Grundlage: Prüf-Branch `pruefung/claude-code-2026-12-19`, Commit `0f94328`, und ChatGPTs Prüfbericht dazu.
Teil A ist für Ondo. Teil B ist für die unabhängige Prüfung durch ChatGPT.
Die Projektdokumente (STAND, Backlog, Blueprint, Architektur) habe ich **nicht** nachgeführt. Das geschieht erst nach Ondos Freigabe.

**Der Core ist nicht fertig.** Das Ziel des Auftrags ist nicht erreicht: Ein messbarer Gewinn durch eigene Erkenntnisse oder neue Quellen ist nicht belegt. Begründung in A4 und A5.

---

## Teil A – für Ondo

### A1. Kurzfassung

Alle acht Fehler aus ChatGPTs Prüfung habe ich behoben. Jeder Fix hat einen Test und eine Gegenprobe. Eine Gegenprobe heißt: Ich baue den Fehler absichtlich wieder ein, und der Test muss dann scheitern.

Den Lernverlauf über neun Jahre (2017–2025, 37.631 Spiele) habe ich mit dem neuen Code komplett neu gerechnet. Das Ergebnis ist Zahl für Zahl dasselbe wie vorher.

Der Core lernt technisch im vollen Kreis. Er findet aber in neun Jahren keine eigene Erkenntnis, die einer unabhängigen Bestätigung standhält.

Den Grund habe ich untersucht. Der Engpass sind nicht die Hürden und nicht das Rechenverfahren. Dem Core fehlen Informationen, die vor dem Spiel bekannt sind: Aufstellungen, Ausfälle, Torchancen-Werte. Der Buchmacher hat diese Informationen, der Core nicht.

### A2. Die acht Fehler und was ich geändert habe

**1. Aufstellungen ohne Abrufzeit.**
Eine Aufstellung zählt jetzt nur, wenn belegt ist, wann sie abgerufen wurde, und dieser Zeitpunkt vor dem Anstoß liegt. Ohne Abrufzeit wird sie nicht verwendet.

**2. Das Aufstellungsmodell bekam keine Aufstellungen.**
Der Datenweg ist jetzt gebaut. Die Prognose liest vorab erfasste Aufstellungen und gibt sie an das Aufstellungsmodell weiter. Im Tipp steht, ob eine Aufstellung verwendet wurde und warum nicht.
Wichtig: Für kommende Spiele gibt es heute **keine zugelassene kostenlose Quelle**, die diese Datei füllt. Der Weg ist geprüft, aber leer. Siehe Entscheidung E5.

**3. Kein Bestätigungsweg für Tageshypothesen.**
Neu ist ein eigener Schritt `bestaetigung.js`. Eine Hypothese aus dem Tageslauf wird an den zwölf Monaten danach geprüft. Diese Spiele kannte sie beim Bilden nicht. Erst wenn alle zwölf Monate vorliegen, wird genau einmal geprüft, mit Eintrag im Prüfbuch und der üblichen Hürde. Versiegelte Spiele werden nie benutzt.

**4. Neue Daten konnten gelernte Erkenntnisse überschreiben.**
Ein Modell aus einer neuen Datenquelle wird jetzt nur benutzt, wenn es alle Merkmale enthält, die das gerade benutzte Tippmodell verwendet. Sonst bleibt der bisherige Tipp stehen, und der Grund wird vermerkt.

**5. Selbst gefundene Quellen gingen sofort in die Tipps.**
Eine neue Quelle gilt jetzt zuerst nur als Kandidat. In die Tipps kommt sie erst nach der unabhängigen Bestätigung aus Punkt 3.

**6. Fehlende Testanzahlen blieben unbemerkt.**
Das Prüfbuch nimmt keinen neuen Versuch mehr an, wenn die Zahl der Tests fehlt. Die Selbstprüfung meldet alte Einträge ohne Zahl als Fehler.
Dabei kam heraus: Vier alte Einträge (Versuche 2, 4, 5, 6) haben keine gezählte Zahl. Ich habe keine Zahl nachträglich erfunden. Siehe Entscheidung E3.

**7. Die Wahl des Grundmodells stand außerhalb des Fehlerbudgets.**
Die Wahl der Grundeinstellung steht jetzt im Konzept des Prüfbuchs. Sie gilt als Schätzung und nicht als Test. Deshalb verbraucht sie kein Budget.
Damit das ehrlich bleibt, prüft die Selbstprüfung vier Bedingungen:
- Die Kandidatenliste steht vorher fest.
- Es werden keine versiegelten Spiele benutzt.
- Jede Wahl steht mit Fingerabdruck im Prüfbuch.
- Das Tippmodell rechnet wirklich mit der Wahl.

Ein Fingerabdruck ist eine kurze Kennung, die sich ändert, sobald sich die Grundlage ändert.
Jeder spätere Test läuft gegen genau dieses Grundmodell.

**8. Kleine unvollständige Trainer-Lieferungen.**
Fehlt eine Trainer-Amtszeit in einer Lieferung, wird sie nicht sofort gelöscht. Erst wenn sie in zwei Abrufen hintereinander fehlt, gilt das als echte Korrektur. Neue Amtszeiten gelten sofort. Die bisherigen Sperren für große Ausfälle bleiben.

### A3. Warum der Core nichts Eigenes findet (Untersuchung)

In neun Jahren hat der Core 90 Hypothesen gebildet. Eine Hypothese ist eine Vermutung, zum Beispiel: „Heimteams mit wenig Ruhezeit verlieren öfter.“

**Die Hypothesen sind einseitig.**
Alle sind einfache Schnitte der Form „Merkmal in Stufe X führt zu Ergebnis Y“. 26 der 29 benutzten Merkmale stehen schon im Modell. Der Core prüft also meist, was er schon weiß.

**Die Hürden sind nicht das Problem.**
13 Hypothesen sahen bei der Auswahl auffällig aus. Nur eine davon war es in den folgenden Monaten auch noch. So viel ist bei reinem Zufall zu erwarten. Mit niedrigeren Hürden kämen nur Falschfunde dazu.

**Aus Ablehnungen lernt der Core nur wenig.**
Nach einer Ablehnung gewichtet er das Merkmal schwächer. Die Art der Hypothesen ändert sich aber nicht.

**Die eigentliche Lücke ist die Information.**
Der Abstand zum Buchmacher ist rund 40-mal größer als alles, was zusätzliche Merkmale bisher gebracht haben (0,033 gegen 0,0008 im Log-Loss).
Die vorhandenen kostenlosen Quellen decken zu wenig ab:
- Nachrichten: 0 %
- Pokal: 3 %
- Trainer: 38 %
- Spieltermine: 66 %

Meine Folgerung: Ein besseres Rechenverfahren würde wenig ändern. Einen Gewinn bringt nur eine neue, erlaubte Informationsquelle vor dem Spiel. Das ist eine Entscheidung über Quellen und Lizenzen (E5).

### A4. Leistungsnachweis mit echten Daten

Verglichen wurde über neun Jahre, jedes Jahr an Spielen, die der Core vorher nicht kannte. Kleiner ist besser.

| Stand | Log-Loss | Brier | Kalibrierungsfehler |
|---|---|---|---|
| Rohes Grundmodell | 1,0148 | 0,6077 | 0,0115 |
| Nur kalibriert | 1,0142 | 0,6074 | 0,0084 |
| Bisheriger Core | 1,0140 | 0,6073 | 0,0084 |
| Neuer Core | 1,0140 | 0,6072 | 0,0084 |

Log-Loss und Brier messen, wie gut die Wahrscheinlichkeiten passen. Der Kalibrierungsfehler misst, ob „60 %“ auch in etwa 60 % der Fälle eintritt.

Was belegt ist:
- Neuer Core besser als rohes Grundmodell: ja, deutlich über dem Zufall (z = 3,8).
- Neuer Core besser als nur kalibriert: ja (z = 3,46).

Was nicht belegt ist:
- Neuer Core besser als bisheriger Core: nein (z = 1,37, zu schwach).
- Gewinn durch eigene Erkenntnisse: null. Es gab keine.
- Gewinn durch neue Quellen: null. Es wurde keine aufgenommen.

**Gedächtnis.** Der Core führt alles über die Jahre mit: das Register aller 90 Hypothesen, das Gewicht je Merkmal nach Ablehnungen, das Prüfbuch mit wachsender Hürde (3,65 auf 4,94) und das beste Modell. Das beste Modell wurde einmal ersetzt (2024) und sonst behalten.

**Gegen den Buchmacher.** Auf den versiegelten Spielen ab 1.8.2026 liegt der Core bei 1,0019, Pinnacle beim Schlusskurs bei 0,969. Diese Spiele habe ich nur gemessen, nicht zum Lernen benutzt. Die historische Simulation ist **kein** unberührter Endtest.

**Rechenzeit.** Der ganze Lauf über neun Jahre dauerte 37 Minuten, mit höchstens 4 GB Arbeitsspeicher. Kosten: 0 €.

### A5. Konzept für fortlaufendes Lernen ab jetzt

Der Kreislauf soll so laufen:
1. Vor dem Spiel wird der Tipp gespeichert und kann danach nicht mehr geändert werden. Die Zeit belegt der Commit im Repository.
2. Nach dem Spiel kommt das Ergebnis dazu.
3. Der Core sucht Fehler und bildet daraus Hypothesen.
4. Er sucht passende Daten.
5. Er prüft jede Hypothese an zwölf Monaten Spielen, die er beim Bilden nicht kannte.
6. Was besteht, wird gespeichert und angewendet.
7. Die Wirkung wird weiter gemessen. Was schadet, fliegt wieder raus.

Heute fehlt dafür eine Regel: Alle Spiele ab dem 1.8.2026 sind versiegelt. Damit hat der Core nie neue Spiele zum Lernen.

Mein Vorschlag:
- Du legst ein Freigabedatum F fest.
- Die Spiele vom 1.8.2026 bis F bleiben für immer versiegelt. Sie sind der unberührte Endtest.
- Spiele ab F werden nach ihrer Auswertung lernbar.
- Die gespeicherten Tipps ab F sind zusätzlich ein echter, vorausschauender Leistungsnachweis.

Die Technik dafür ist vorbereitet: ein Feld `lernfreigabe` in `versiegelt.json`. Gesetzt ist es nicht. Ohne deine Zustimmung ändert sich an der Versiegelung nichts (E2).

### A6. Prüfungen

- Alle 115 Tests bestehen, darunter drei neue (t113 erweitert, t114, t115).
- Der Mutationstest baut 54 Fehler absichtlich ein und erkennt alle; zehn davon sind neu.
- `python3 pruefe.py` meldet ALLES SAUBER.
- Die Selbstprüfung auf echten Daten meldet **einen** Fehler: die vier alten Prüfbuch-Einträge ohne Testzahl (E3). Das ist absichtlich nicht versteckt.

### A7. Was ich nicht getan habe

- Nichts gepusht, nichts gemergt, keinen Pull Request erstellt.
- Den Lernworkflow nicht eingeschaltet.
- Versiegelte Spiele nicht zum Lernen benutzt, `versiegelt.json` nicht verändert.
- Keine Hürde gesenkt, keine e-Werte eingeführt.
- Keine neue Datenquelle und keinen kostenpflichtigen Dienst verwendet.
- Keine Bzzoiro-Rohdaten und keine Schlüssel ins Repository geschrieben.

### A8. Entscheidungen, die bei dir liegen

- **E1 – Push:** Darf ich diesen Stand als neuen Commit auf den Prüf-Branch `pruefung/claude-code-2026-12-19` pushen? Danach bekommt ChatGPT den vollständigen Commit-Hash.
- **E2 – Lernfreigabe:** Soll es ein Freigabedatum F geben, ab dem neue Spiele lernbar werden (A5)? Wenn ja: welches Datum?
- **E3 – Alte Einträge ohne Testzahl:** Für die Versuche 2, 4, 5 und 6 fehlt die Zahl. Möglichkeiten:
  - Ich rechne nach, wo das bei gleichem Fingerabdruck möglich ist.
  - Oder die Einträge bleiben als ehrlicher Altbestand stehen, und die Selbstprüfung meldet sie weiter.
- **E4 – Workflow:** Soll der tägliche Lernworkflow mit dem neuen Bestätigungsschritt eingeschaltet werden?
- **E5 – Neue Quellen:** Soll ich kostenlose Quellen für Aufstellungen und Ausfälle vor dem Spiel suchen und ihre Lizenzen prüfen, damit du sie zulassen kannst? Ohne neue Information erwarte ich keinen nennenswerten Gewinn.

---

## Teil B – für die Prüfung durch ChatGPT

### B1. Geänderte Dateien (gegenüber `0f94328`)

| Datei | Änderung |
|---|---|
| `core/model/bsd_merkmale.js` | `vorAnstoss`: ohne `geholt` → false. Aufgenommene Modelle `status:'kandidat'`, `unbekanntAb`. |
| `core/model/prognose.js` | liest `generated/aufstellung_vorab.json` (`spiele[datum|hk|gk]`), setzt aufst-Merkmale, ruft `LA.vorhersageMitFallback(..., {aufstellungVorab, spielId})`; `eintrag.aufstellung`; aufgenommene Daten mit `benutzteNamen`; `eintrag.aufgenommenNichtBenutzt`. |
| `core/model/aufnahme.js` | `vorhersageErweitert(..., benutzteNamen)`: nur `status==='bestaetigt'`, nur bei Merkmals-Obermenge; Rückgabe `{nichtBenutzt:grund}`. `testsTatsaechlich` beim Eintrag. |
| `core/model/aufnahme_lauf.js`, `wiki_aufmerksamkeit.js` | neue Modelle als Kandidat. |
| `core/model/bestaetigung.js` (neu) | 12-Monats-Fenster ab `unbekanntAb`, nur freie Spiele (`frei()` gegen `versiegelt.json`), genau ein Prüfbuch-Versuch der Art `bestaetigung` je Fenster, Hürde nach Prüfbuch. Schreibt `generated/bestaetigung.json`. |
| `core/model/erkenntnisse_uebergabe.js` | übernimmt `herkunft:'tageslauf-bestaetigt'`; `testsTatsaechlich`. |
| `core/model/pruefbuch.js` | `eintragen` wirft ohne numerisches `testsTatsaechlich`; KONZEPT: Art `bestaetigung`, Abschnitt `auswahlen`; neu `auswahlKennung`, `auswahlEintragen`. |
| `core/model/hypothesen_lauf.js`, `lernverlauf.js`, `spielfehler_lauf.js` | Eintrag mit gezählter Testzahl (Codestand Lernverlauf jetzt `dc4145ed`). |
| `core/model/lauf.js` | `bericht.wahl.pruefbuch` (Kandidaten, Wahl, Spiele, letzte, `versiegeltBenutzt`, Stichtag, Fingerabdruck); Eintrag in `pruefbuch.auswahlen`. |
| `core/model/selbstpruefung.js` | Prüfung Testzahl; Block Grundmodell (4 Prüfungen). |
| `core/data/trainer_bauen.js` | `zusammenfuehren(altTeams, altOffen, neuTeams)`, `entfernungOffen` in `trainer.json`. |
| `.github/workflows/core-daten.yml` | Schritt „Kandidaten an unbekannten freien Spielen bestaetigen“; t113–t115 in der Testliste. Workflow-Aktivierung unverändert. |
| Tests | t89, t91, t92, t104, t107, t108, t113 angepasst/erweitert; t114, t115 neu. |
| Erzeugt | `lernverlauf.json`, `nachweis.json`, `bericht.json`, `pruefbuch.json` (nur Konzept + `auswahlen`; `modell.json` und `raum.json` unverändert). |

### B2. Fix → Test → Mutation

| Fix | Test | Mutation in t107 |
|---|---|---|
| 1 Abrufzeit | t92 | „Bzzoiro-Elf ohne Abrufzeit gilt wieder als vorab“ |
| 2 Datenfluss Aufstellung | t114 (End-to-End mit temporärem Datenordner) | „Prognose gibt dem Aufstellungsmodell wieder keine Aufstellung“ |
| 3 Bestätigungspfad | t114 | „Bestaetigung an versiegelten Spielen“, „Bestaetigung ohne Huerde“ |
| 4 Überschreiben | t114 | „Aufgenommene Daten ueberschreiben gelernte Erkenntnisse wieder“ |
| 5 Quelle als Kandidat | t114, t92, t89, t91 | „Selbst gefundene Quelle wieder ohne Bestaetigung produktiv“ |
| 6 Testzahl | t108 | „Pruefbuch nimmt Versuch ohne Testzahl“, „Selbstpruefung uebersieht fehlende Testzahl“ |
| 7 Grundmodell im Budget | t115, t13 | „Selbstpruefung uebersieht Grundmodell-Wahl mit versiegelten Spielen“ |
| 8 Trainer-Teilverlust | t113 | „Trainer: kleiner Teilverlust entfernt Amtszeiten sofort“ |

t107: 54/54 Mutationen erkannt.

### B3. Messungen (echte Daten)

- Lernverlauf 2017–2025, 9 Zyklen, 37.631 Prüfspiele, vollständig neu gerechnet (`fortgesetztZyklen: 0`), Codestand `dc4145ed`.
- Laufzeit 2.232 s Wanduhr, 2.280 s CPU, höchstens 3.974 MB Arbeitsspeicher (gemessen mit `process.resourceUsage`).
- Gesamt: neu gegen roh +0,00084 (SE 0,00022, z 3,8); neu gegen kalibriert +0,00018 (z 3,46); neu gegen alt +0,00007 (z 1,37); Beitrag der Erkenntnisse 0.
- Identisch mit dem Lauf vor diesen Änderungen (Vergleich mit gesichertem `lernverlauf.json`).
- Mittelwerte über die Zyklen, gewichtet nach Spielen: siehe Tabelle A4.

Je Zyklus:

| Stichtag | Spiele | Grundmodell | Hürde | Champion | Log-Loss neu | Brier neu | ECE neu |
|---|---|---|---|---|---|---|---|
| 2017-07-01 | 3816 | K6 | 3,65 | erstes | 1,0078 | 0,6031 | 0,0063 |
| 2018-07-01 | 5964 | K6 | 4,21 | bleibt | 1,0260 | 0,6160 | 0,0060 |
| 2019-07-01 | 3410 | K6 | 4,43 | bleibt | 1,0402 | 0,6260 | 0,0149 |
| 2020-07-01 | 6424 | K5 | 4,58 | bleibt | 1,0359 | 0,6222 | 0,0073 |
| 2021-07-01 | 3296 | K5 | 4,68 | bleibt | 1,0033 | 0,5992 | 0,0040 |
| 2022-07-01 | 3296 | K5 | 4,76 | bleibt | 0,9907 | 0,5905 | 0,0091 |
| 2023-07-01 | 3222 | K1 | 4,83 | bleibt | 0,9821 | 0,5856 | 0,0091 |
| 2024-07-01 | 5462 | K5 | 4,89 | ersetzt (+staerke) | 1,0203 | 0,6122 | 0,0041 |
| 2025-07-01 | 2741 | K6 | 4,94 | bleibt | 0,9781 | 0,5810 | 0,0226 |

- Hypothesen: 90 gebildet, 85 geprüft, 0 bestanden; 4 nominal über z 1,645 an den Folgemonaten, 0 über Bonferroni (3,24).
- Grundmodell-Wahl im Tageslauf (`lauf.js`, echte Daten): K2 aus K1–K8, 5.677 Prüfspiele bis 2026-05-24, keine versiegelten Spiele, Fingerabdruck in `pruefbuch.auswahlen`.
- `nachweis.json` (versiegelte Spiele, nur Messung): Core 1,0019; Pinnacle-Schluss 0,969; Pinnacle-Eröffnung 0,9745; Kombination 0,9696.

### B4. Untersuchung der Lernfähigkeit – Kennzahlen

- 80 verschiedene Hypothesen in 9 Zyklen (10 je Zyklus, 9 Wiederholungen), alle eindimensional.
- 26 von 29 Dimensionen sind bereits Modellmerkmale (Ausnahmen: liga, land, monat).
- z bei der Auswahl: Mittel 0,19, Median 0,39, Maximum 2,48, 45 % negativ.
- 13 von 90 bei der Auswahl über 1,645, davon 1 auch an den Folgemonaten. Korrelation Auswahl-z/Folge-z 0,163, mittleres Folge-z −0,19.
- Lernstrategie: Gewichte der Dimensionen sinken nach Ablehnungen (z. B. 0,67 → 0,33), der Hypothesenraum bleibt gleich.
- Quellensuche: Alle Archivquellen verkleinern die Fehlerlücke nicht (Vorzeichen negativ).
- Abdeckung: Nachrichten 0 %, Pokal 2,9 %, Trainer 38 %, Termin 66 %.

Mögliche Verbesserungen, bewusst **nicht** umgesetzt, weil sie unter gleichen Bedingungen erst gegen den jetzigen Stand gemessen werden müssen und jeder Lauf einen neuen Prüfbuch-Versuch kostet:
- Hypothesen über Merkmalskombinationen und Interaktionen.
- Hypothesen aus Residuen statt aus Merkmalsstufen.
- Ausschluss von Dimensionen, die schon im Modell stehen.

Ich erwarte davon wenig, solange die Information vor dem Spiel fehlt (A3).

### B5. Bekannte Grenzen

1. Fix 2 hat keine produktive Datenquelle. Die aufst-Merkmale im Training stammen aus Transfermarkt (CC0, Stand 6.7.2026, nicht gepflegt, tatsächliche Startelf). Für kommende Spiele gibt es keine vorab erfasste Elf mit Marktwerten; Bzzoiro liefert nur Spieler-IDs.
2. Die Selbstprüfung meldet FEHL für die Prüfbuch-Versuche 2, 4, 5, 6 ohne gezählte Testzahl (Altbestand, E3).
3. Eine bestätigte Quelle (`status:'bestaetigt'`) geht über `aufnahme.vorhersageErweitert` in die Tipps. Ein Neutraining des Tippmodells mit der Quelle ist noch nicht automatisiert.
4. Der Bestätigungsschritt im Workflow ist eingebaut, der Workflow selbst bleibt in seinem bisherigen Zustand (E4).
5. Fortlaufendes Lernen an neuen Spielen ist ohne Lernfreigabe (E2) nicht möglich; bis dahin sind alle Spiele ab 1.8.2026 versiegelt.
