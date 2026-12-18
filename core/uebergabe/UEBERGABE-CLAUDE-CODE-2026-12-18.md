# Übergabe an Claude Code – Core von Ondo Control (18.12.2026)

Verfasst von Claude (Chat-Sitzung), auf Ondos Auftrag vom 18.12.2026, 19:21.
Rollen ab jetzt: **Claude Code entwickelt, ChatGPT prüft unabhängig, Ondo entscheidet und gibt frei.**

Dieser Bericht beschreibt den Stand. Er ist kein Auftrag. Aufträge kommen nur von Ondo.

---

## 0. Wo was liegt

| Was | Wo |
|---|---|
| Übergabe-Branch | `uebergabe/claude-code-2026-12-18` (Basis: `0302296` auf main, darauf `0d86090` und der Commit mit diesem Bericht) |
| Letzter Code-Commit (nur auf dem Branch, **nicht** auf main) | `0d86090` „Zeitpunkt-Treue im ganzen Datenfluss, Fehlerbudget als Gesamtkonzept …" |
| Dieser Bericht | `core/uebergabe/UEBERGABE-CLAUDE-CODE-2026-12-18.md` |
| Messergebnis Lernverlauf (lokal, echte Daten, Code 0d86090) | `core/uebergabe/lernverlauf_lokal_2024-2025_0d86090.json` |
| main heute Abend | `2163e0f` = automatischer Tageslauf (Code `0302296`) vom 18.12., 15:44 UTC |

**Wichtig für das Zusammenführen:** Der Branch zweigt bei `0302296` ab. main ist seitdem nur um automatische Daten-Commits weitergelaufen (`core/*/generated/*`). Beim Zusammenführen gelten für `generated`-Dateien die Stände von main (z. B. hat `pruefbuch.json` auf main 6 Versuche, auf dem Branch 3). Code-Konflikte sind nicht zu erwarten, aber nicht geprüft.

**Zustand der Workflows (Stand 18.12. abends):**
- `core-lernverlauf.yml` ist in GitHub **deaktiviert** (von Claude, 18.12. mittags, damit kein Lauf mit altem Code Erkenntnisse automatisch übernimmt). Er bleibt aus, bis Ondo etwas anderes entscheidet.
- `core-daten.yml` (Tageslauf, täglich 09:10 UTC) läuft weiter auf main mit Code `0302296`. Das kostet nichts (öffentliches Repo, Gratis-Kontingente); manuelle Läufe nur ohne `mit_quoten`.
- Der Push dieses Branches löst keinen Workflow aus (kein Workflow hat einen `push`-Auslöser).

---

## 1. Projektregeln, die für den Core gelten

Vollständig: `CLAUDE.md` und die vier Pflichtdokumente (`STAND.md`, `Ondo-Control-Backlog.md`, `Blueprint.md`, `Ondo-Core-Architektur.md`). Diese vier sind **nicht** auf den Core-Stand vom 18.12. nachgeführt; Ondo hat festgelegt: Dokumente erst, wenn er den Bau für fertig erklärt.

Für den Core zusätzlich (Ondos Vorgaben aus den Sitzungen 14.–18.12.):
1. **Push nur mit Ondos ausdrücklichem Ja.** Normal auf `main`, `--ff-only`; bei Konflikt anhalten und fragen. Vor jedem Push `git fetch` / origin mergen, `python3 pruefe.py` = ALLES SAUBER, alle Tests grün. Nie pushen, während ein `core-daten`- oder `core-lernverlauf`-Lauf aktiv ist.
2. Commit-Zeilen enden mit `Co-Authored-By` (und bisher `Claude-Session`).
3. **Keine kostenpflichtigen Dienste.** Schlüssel nie in Chat oder Repo.
4. **Nur kostenlose Quellen mit belegter Lizenz** (Abschnitt 5). Bzzoiro-Rohdaten nie ins Repo (nur Zählwerte).
5. **Versiegelte Spiele** (ab Stichtag 2026-08-01, `core/model/versiegelt.json`) nie zum Lernen oder Auswählen verwenden.
6. **Nur Information, die zum Prognosezeitpunkt bekannt war** (Zeitpunkttreue), direkt und indirekt.
7. **Keine künstlichen Sperren ohne Grund** (Ondo 6.12.: „keine Grenzen, wenn es keinen Grund dafür gibt"). Die 18.000-Spiele-Regel und die 10-%-Regel wurden am 18.12. deshalb entfernt.
8. **Statistische Anforderungen nie nachträglich senken.** Keine grundlegenden Methodenwechsel ohne Ondos Zustimmung und ohne nachgewiesene Notwendigkeit. **e-Werte sind NICHT freigegeben** (nur zweiter Bericht).
9. Ehrlich sagen, was nicht belegt ist. Ein bestandener Test zählt erst, wenn er gegen den fehlerhaften Vorzustand durchfällt (Gegenprobe).
10. Sprache in Berichten an Ondo: kurzes, einfaches Deutsch, ein Gedanke je Absatz, keine bildlichen Vergleiche, Entscheidung zuletzt; „der Core" in der dritten Person.

---

## 2. Aufbau des Lernkreises (Dateien und Rollen)

Alle Pfade unter `core/model/`, außer anders genannt.

| Baustein | Datei | Rolle |
|---|---|---|
| Grundmodell | `lauf.js`, `kandidaten.json` | Elo-/Form-Modell, Kandidaten K1–K6, Wahl nach Log-Loss |
| Merkmale (Lagen) | `lagen.js`, `fachmodul.js` | Merkmalsgruppen (staerke, form, ort, ruhe, termin, pokal, trainer, wetter, reise, nachrichten, aufst …), Training (`trainieren`, softmax), `vergleich` (gepaart, Block nach Spieltag/Woche) |
| Merkmalswahl | `lagen_lauf.js` | Vorwärtswahl über 3 Zeitfenster zu 12 Monaten, Champion/Challenger, nichtlineares Netz; Prüfbuch-Versuch je neuem Stand; `TRAINING` (400 Runden, Geduld 100), `MODELLSTAND '2026-12-18-voll'` |
| Produktion | `lagen_produktion.js` | trainiert täglich die Modelle `alle` und `mitAufstellung` auf allen Spielen vor dem Stichtag (Rolle lernen/pruefen) |
| Prognose | `prognose.js` | Tipps je Spiel; Rückfall ohne Aufstellung |
| Prüfbuch | `pruefbuch.js`, `generated/pruefbuch.json` | ein Fehlerbudget von 5 % für alle Entscheidungen |
| Fehleranalyse | `fehleranalyse.js` | Auffälligkeiten je Lage (nur Suche, keine Entscheidung) |
| Hypothesen | `hypothesen.js`, `hypothesen_lauf.js` | aus Fehlern gebildete Lage-Hypothesen, Prüfung über 3 Fenster |
| Erkenntnisse | `erkenntnisse.js`, `erkenntnisse_uebergabe.js`, `generated/erkenntnisse.json` | gespeichertes Wissen, Übergabe in die Produktion |
| Lernverlauf | `lernverlauf.js`, Workflow `core-lernverlauf.yml` | historische Simulation, Zyklen 1.7.2017–1.7.2025 |
| Datensuche historisch | `quellenarchiv.js` | Archivquellen nur nach Selbstfund über Lücken |
| Datenaufnahme | `aufnahme.js`, `aufnahme_lauf.js`, `bsd_merkmale.js`, `wiki_aufmerksamkeit.js` | neue Quellen prüfen |
| Fehler-Logik | `spielfehler_lauf.js`, `fehlerlogik.js`, `durchgaenge.js` | Korrekturen/Lehren aus Fehlern |
| Zwischenspeicher | `modellcache.js` | trainierte Modelle nach Schlüssel (Zeilen, Gruppen, Einstellungen, Modellstand) |
| Selbstprüfung | `selbstpruefung.js`, `generated/selbstpruefung.json` | prüft Einbindung, Versiegelung, Wirkung, Statistik, Übernahme, Berichte |
| Nachweis | `nachweis.js` | Zahlen aus dem Lernverlauf |

---

## 3. Statistische Verfahren

**Prüfbuch (seit 18.12.):** Versuch j erhält α_j = 0,05/(j(j+1)) (Summe ≤ 5 %), gleich verteilt auf die vorab angemeldete Testzahl (Bonferroni). Kennung = Art + Fingerabdruck (Spiel-IDs, Ergebnisse, Merkmalswerte) + Modellversion. Gleicher Stand = Wiederholung ohne Kosten.

Gesamtkonzept: `KONZEPT` in `pruefbuch.js` (auf dem Branch). Entscheidungen = alles, was einen Tipp ändern kann: `merkmalswahl`, `hypothesen`, `aufnahme:*`, `fehlerlogik`, `uebernahme-erkenntnisse`. Keine Entscheidungen: Fehleranalyse/Uneinigkeit/Fehlerkarte (Suche), Messungen an versiegelten Spielen, Lernverlauf-Simulation (eigenes Buch), Spielfehler-Hinweise, e-Werte.

**Prüfbuch auf main (Stand 2163e0f):** verbraucht 4,29 %.
| Nr | Art | Tests | Hürde z | Gültigkeit |
|---|---|---|---|---|
| 1 | Vorlauf 14.–17.12. (alte Regeln, zusammengefasst) | 825 | 4,01 | nachgetragen – stützt keine geltende Entscheidung |
| 2 | Merkmalswahl 18.12. | 192 | 3,92 | vorab geplant – Champion stützt sich darauf (staerke z 5,37; mitAufstellung aufst z 6,1) |
| 3 | übrige Tests 18.12. (alte Regeln) | 28 | 3,62 | nachgetragen |
| 4 | aufnahme:bzzoiro | 2 | 3,02 | – |
| 5 | aufnahme:wikipedia | 2 | 3,14 | – |
| 6 | fehlerlogik | 26 | 3,91 | – |

Nicht gezählt: 5.193 Diagnose-Tests der Fehleranalyse (mit ihnen wäre die Hürde von Versuch 1 4,46).
Folge: Das Restbudget ist klein; Versuch 7 hat α = 0,05/56. Jeder neue Stand kostet.

**Weitere Verfahren:**
- Merkmalswahl: Vorsprung in jedem der 3 Fenster positiv und z über die Hürde.
- Vergleich: gepaarte Verlustdifferenz, Standardfehler mit Blöcken (Spieltag bzw. ISO-Woche).
- Lernverlauf: Bestätigung bestandener Hypothesen an den Folgemonaten mit α/(k(k+1)) (eigene Folge der Simulation); Wirkungskontrolle verwirft eine Erkenntnis bei z ≤ −1,645.
- Übergabe Lernverlauf → Produktion: ein Versuch `uebernahme-erkenntnisse` im echten Prüfbuch, je Erkenntnis ein letzter Beleg.
- Testgrenze (Branch): Die Merkmalswahl zählt jeden Test (Schritte, Champion-Vergleiche, Netz) und führt keinen Test über der angemeldeten Zahl aus.

---

## 4. Änderungen am 18.12.2026 (chronologisch)

1. `f00ab28` (gepusht): Training Geduld 100 statt 15 (Ursache: Stopp bei Runde 0); Produktion nur vor Stichtag; Merkmalsgewinn korrigiert; Lernkreis; `budget.js`; Bzzoiro Sicherung je Tag.
2. `fbd4ba9` (gepusht): `pruefbuch.js` ersetzt `budget.js`; Zeitpunkttreue im Lernverlauf (Grundmodell je Zyklus nur aus Vorjahr); Übergabe; Selbstprüfung; Tests t107 (Mutationen), t108; `nachweis.js`.
3. `0302296` (gepusht): `quellenarchiv.js` + historische Datensuche; Prüfbuch aus Git nachgezählt mit Feld `gueltigkeit`; automatische Lehren nicht dauerhaft „gilt"; Wetter im Lernverlauf ausgeschlossen; t109.
4. `0d86090` (**nur Branch**), Antwort auf ChatGPTs drei Befunde zu 0302296:
   - **Zeitpunkttreue:** Lernverlauf mit „bekannter Sicht" (Basisgruppen + selbst gefundene Quellen) für Fehleranalyse, Lage-Schnitte, Hypothesen, Erkenntnisse, Wahl; „Archiv-Sicht" nur für Datensuche und alte Vergleichsregel; Wetter des Spieltags und Aufstellung werden entfernt (`quellenarchiv.ohneNichtVorab`). Im Tageslauf: `aufnahme_lauf.kontextLaden`, Fehleranalyse-CLI und Spielfehler ohne diese Spalten; Wetter nicht mehr in der Merkmalswahl der Produktion (`lagen_lauf.gruppenZurWahl`); Trainerwechsel erst ab Vortag (`lagen.js`); Bzzoiro für das Spiel selbst nur vorab vorausgesagte Elf (`bsd_merkmale.js`); Erkenntnisse über verbotene Spalten nie in die Produktion.
   - **Fehlerbudget:** `KONZEPT`; Testzähler mit harter Grenze; Selbstprüfung prüft Deckung (tatsächlich ≤ angemeldet), Zugehörigkeit zum Konzept und Gültigkeit der Grundlage; Berichte (`berichte_core`, `lagen_bericht`, `vorbereitung`, `fremdvorhersage`, `einstellungen_lernen`) ohne alte feste Hürde 3,47.
   - **Übernahme:** Lagen UND Quellen gehen unabhängig von der Merkmalswahl in beide Produktionsmodelle (`uebernahmeNachweis` je Erkenntnis); Prognose nutzt das Produktionsmodell `mitAufstellung` und rechnet je Tipp die Verschiebung jeder Erkenntnis (`erkenntnisseImTipp`); **bestandene Tages-Hypothesen werden sofort Erkenntnis** (`erkenntnisse_uebergabe.ausTageslauf`) und die Produktion wird im selben Lauf neu trainiert (neuer Schritt in `core-daten.yml`) → siehe Widerspruch W1.
   - **Lernverlauf:** Zwischenstand je Zyklus, Zeitgrenze `--minuten 270`, Workflow startet sich selbst neu (`actions: write`); Übergabe nur bei gleichem Codestand und vollständigem Lauf.
   - **Trainer:** Teil-Ausfall von Wikidata oder Schrumpfen um mehr als 2 % lässt `trainer.json` unverändert.
   - Tests: t110 (neu), t104, t109, t107, t92 erweitert.

---

## 5. Datenquellen und Lizenzen

Erlaubt (belegt): OpenFootball / Wikidata / Wikipedia-Aufrufe (CC0), TipsAudit (CC BY 4.0, Anstoß erst ab Juni 2026 → keine historische Abdeckung), Transfermarkt (CC0, Aufstellungen enden Juli 2026), NASA POWER (Wetter), Football Analytics (CC BY 4.0), Bzzoiro (Data licence 4.0, Speichern und KI-Training erlaubt, Rohdaten nie ins Repo, Rohdaten nur im Actions-Cache), GDELT (Nachrichten; Zeitplan aus). Odds API nur mit `mit_quoten` (500 Abrufe/Monat gratis).
**Nicht nutzbar:** football-data.co.uk (nur Privatpersonen, kein KI-Training).
Historische Quoten: keine erlaubte Quelle → kein Buchmacher-Vergleich für die Vergangenheit.

---

## 6. Prüfungen und Messergebnisse

### 6.1 Tests (Code 0d86090, lokal, 18.12.)
- Alle Tests `tests/t*.js` exit 0 (110 Testdateien + t110). t104 21/21, t109 11/11 (Kontrolltest: Fehleranalyse/Hypothesen sahen rund 51.000 Zeilen, 0 mit Wetterspalten), t110 22/22, t92 25/25.
- t107: 31 von 31 absichtlich eingebauten Fehlern werden erkannt.
- `python3 pruefe.py`: ALLES SAUBER.
- Selbstprüfung an den echten Dateien: „alles belegt" (Tipps = Produktionsmodell, größte Abweichung 0,0006).
- Hinweis: Der Testläufer bricht t104 bei 25 min ab, wenn die Wiederholung im echten Lauf nicht greift (Fingerabdruck); t109 dauert rund 14 min.

### 6.2 Lernverlauf auf echten Daten, Code 0d86090 (lokal, Zyklen 2024 und 2025, 8.203 Spiele)
Datei: `core/uebergabe/lernverlauf_lokal_2024-2025_0d86090.json`.
| Vergleich (Verlust je Spiel, positiv = besser) | Vorsprung | Standardfehler | z |
|---|---|---|---|
| neuer Core gegen rohes altes Modell | +0,00195 | 0,0005 | 3,89 |
| neuer Core gegen dasselbe Modell kalibriert | +0,00084 | 0,00024 | 3,47 |
| neue Regel gegen alte Regel | +0,00058 | 0,00022 | 2,64 |
- Beide Zyklen wählen `staerke`. 20 Hypothesen, 0 bestanden. Datensuche: `reise` verkleinerte die Lücke leicht (2025: 0,00018), Prüfung z 0,53 bei Hürde 3,04 → nicht aufgenommen. 0 Erkenntnisse.
- Rechenzeit: Zyklus 2024 ohne Zwischenspeicher 3.297 s, mit Zwischenspeicher 42 s; Zyklus 2025 3.328 s.
- Die Zyklen 2017–2023 mit neuem Code wurden **nicht** gerechnet.

### 6.3 Tageslauf in GitHub
- 50245806740 (18.12. früh, f00ab28): Erfolg; Lagen lernen 2.412 s; staerke z 5,37; Produktion 64.897 Spiele.
- 50287314939 (18.12., 0302296): **Fehlschlag** an t38 – Wikidata it 502 / pt 429 → unvollständige `trainer.json` → Werte alter Spiele geändert → Merkmalswahl als neuer Versuch (Hürde 4,21, 51 min). Nichts committet.
- 50329877811 (18.12. 15:44 UTC, 0302296, geplanter Lauf): Erfolg, Commit 2163e0f; Lagen lernen 8 s (Wiederholung greift); Bzzoiro 7.170 Spiele mit Werten, beide Merkmale abgelehnt (z 0,15 / 0, Hürde 3,02); Fehler-Logik: Korrektur gilt nicht, keine Lehre; Selbstprüfung ok.

### 6.4 Lernverlauf in GitHub
Mit neuem Code (fbd4ba9/0302296) nie vollständig gelaufen: 50245826600 und 50287338434 wurden abgebrochen. Letzter vollständiger Lauf: 17.12. mit altem Code (Geduld 15), `generated/lernverlauf.json` (ohne Codestand → wird von der neuen Übergabe gesperrt).

---

## 7. Bekannte Fehler und Widersprüche

**W1 – Sofortige Übernahme bestandener Tages-Hypothesen (von Ondo ausdrücklich zur Untersuchung beauftragt).**
In `0d86090` wird eine Hypothese, die im Tageslauf die Hürde ihres Prüfbuch-Versuchs in allen drei Zeitfenstern besteht, sofort zur Erkenntnis und geht in die Tipps (`erkenntnisse_uebergabe.ausTageslauf`, Aufruf in `hypothesen_lauf.js`, Neutraining in `core-daten.yml`). Das widerspricht:
- dem eigenen Lernverlauf: Dort wird eine bestandene Hypothese erst nach Bestätigung an späteren, unabhängigen Monaten gespeichert. Ein synthetischer Test vom 18.12. zeigte, dass eine falsche Hypothese die Prüfung über drei Fenster bestand (z 3,69) und erst die Bestätigung sie abfing;
- dem Hinweistext in `hypothesen.json` („Bestehen heißt: Kandidat …, keine Übernahme");
- ChatGPTs Forderung vom 15.12.: aus Fehlern gebildete Hypothesen nur an getrennten, späteren Daten bestätigen;
- der Datenherkunft: Die Hypothesen entstehen aus Fehlern auf denselben Daten (Prüf-Spiele vor dem Stichtag), auf denen sie anschließend geprüft werden. Die Bonferroni-Hürde deckt die Mehrfachprüfung ab, nicht aber die Auswahl der Hypothese aus denselben Daten.
Folge: Ohne unabhängige Bestätigung dürfen diese Hypothesen nicht als gesichertes Wissen gelten. Bisher hat keine Tages-Hypothese bestanden; die Regel hat also noch keinen Tipp verändert. Auf main (0302296) ist sie nicht enthalten.

**W2 – Fingerabdruck reagiert auf Datenauffrischung.** Jede Änderung der Werte alter Spiele (Wikidata, Wikipedia, Nachrichten) erzeugt einen neuen Merkmalswahl-Versuch (Kosten im Budget, rund 50 min). Nur der Trainer-Teilausfall ist abgefangen; Pokal und andere Quellen nicht. Ursache je Gruppe wird ab 0d86090 mitgeschrieben (`fpGruppen`, `geaendertSeit`), ist aber noch nie gelaufen.

**W3 – Restbudget.** 4,29 % von 5 % verbraucht, davon 3,75 % durch nachgetragene Versuche ohne gültige Grundlage. Jeder weitere Versuch erhöht die Hürde deutlich.

**W4 – Testgrenze reihenfolgeabhängig.** Wird die angemeldete Testzahl erreicht, werden die übrigen Tests ausgelassen; welche das sind, hängt von der Reihenfolge ab. Bisher lagen die tatsächlichen Tests weit darunter (Lernverlauf 27 von 192). Nicht erfasst: tatsächliche Testzahl von Versuch 2 auf main.

**W5 – Folgen der Zeitpunkt-Änderungen nicht gemessen:** Wirkung der Vorab-Elf auf die Bzzoiro-Abdeckung (Spiele ohne vorausgesagte Elf im Verlauf fallen weg), Wirkung des Trainer-Vortags (48 Spielseiten), Wegfall von Wetter in Hypothesen.

**W6 – Aufstellungspfad prüfen:** Das Produktionsmodell `mitAufstellung` lernt mit bestätigten Elfen (rund 1 h vor Anstoß bekannt). Die Prognose benutzt es nur, wenn Aufstellungsspalten vorliegen, sonst Rückfall (heute 69 von 69 Tipps Rückfall). Ob jede Aufstellung zum Tippzeitpunkt wirklich vorlag, ist nicht eigens geprüft.

**W7 – Codestand sehr streng:** `lernverlauf.codestand()` umfasst alle `.js` in `core/model` und `core/data`. Jede Codeänderung macht Zwischenstand und Übernahme eines Lernverlaufs ungültig (so gewollt, aber teuer).

**W8 – Ungetestet in GitHub:** Selbstneustart des Lernverlauf-Workflows (`gh workflow run`, Rechte `actions: write`), neuer Schritt „Produktionspfad neu, falls heute eine Erkenntnis dazukam", Testgrenze und `fpGruppen` im echten Tageslauf.

**W9 – Tipp-Nachweis für Quellen:** `prognose.erkenntnisImTipp` setzt die Spalten einer Quelle auf den Mittelwert der Standardisierung, um ihren Beitrag zu entfernen. Nur synthetisch geprüft.

**W10 – Quellenarchiv „nachrichten"** hat im Vorjahr nur 4 Spiele mit Wert → praktisch nie verfügbar.

---

## 8. Noch nicht nachgewiesene Funktionen

1. Gedächtnis über Zyklen an echten Daten (Erkenntnis gespeichert → angewandt → Wirkungskontrolle). Bisher nur synthetisch (t104, t106, t109).
2. Übernahme einer Erkenntnis oder selbst gefundenen Quelle in echte Tipps. Bisher nur synthetisch (t110).
3. Historische Datensuche, die eine Quelle wirklich aufnimmt. An echten Daten bisher keine.
4. Vollständiger Lernverlauf 2017–2025 mit neuem Code; Fortsetzen über mehrere Workflow-Läufe.
5. Vorsprung gegen Buchmacher oder Fremdmodelle in der Vergangenheit (keine erlaubte Quelle). Laufend nur ab Stichtag: Markt 565 versiegelte Spiele (Core 1,0019, Pinnacle Schluss 0,969, Kombination 0,9696).
6. Dass der Core Buchmacher schlägt: **nicht erreicht**.

---

## 9. Ursachen bisheriger Fehlschläge (14.–18.12.)

1. Lern- und Prüfdaten endeten Mai 2024; 9.324 Spiele Jul 2024–Jul 2026 waren gesperrt (behoben 14.12.).
2. Geduld 15 stoppte das Training bei Runde 0 (Produktion und Messpfad) → gelernte Merkmale ohne Wirkung; „neu < alt" im Lernverlauf (behoben f00ab28, Geduld 100).
3. Fehlerbudget erst 7,5 %, mehrere Regeln nebeneinander, Tests nicht vollständig erfasst (ersetzt durch Prüfbuch, fbd4ba9).
4. Künstliche Sperren (18.000 Spiele, 10 %) ohne Begründung (entfernt).
5. Zählung der alten Tests zuerst falsch geschätzt (301/29 statt 825/28).
6. Zeitpunkttreue lückenhaft: Grundmodell, Wetter, Aufstellung, Trainer am Spieltag, Bzzoiro-Elf (schrittweise behoben bis 0d86090).
7. Erkenntnisse und Quellen erreichten die Tipps nur über die normale Merkmalswahl (0d86090).
8. Berichte nannten Hürden, die die Implementierung nicht mehr benutzte (0d86090).
9. Bzzoiro-Sammler lief in den 45-min-Timeout und verlor alles (Sicherung je Tag seit f00ab28).
10. Datenqualität: Wikidata-Teilausfall am 18.12. veränderte alte Spiele.
11. Arbeitsweise Claude (Chat): mehrfach „fertig" gemeldet, bevor Prüfer Fehler fanden; Änderungen ohne Messung an echten Daten; Text und Code widersprachen sich.

---

## 10. Wie man den Stand prüft

```
git fetch origin
git checkout uebergabe/claude-code-2026-12-18
for f in $(ls tests/t*.js | sort -V); do node "$f" >/dev/null 2>&1 || echo "FEHL $f"; done   # t104 ~25 min, t109 ~14 min
node tests/t107_mutationen.js        # 31 eingebaute Fehler, alle müssen erkannt werden
python3 pruefe.py                    # muss ALLES SAUBER sagen
node core/model/selbstpruefung.js    # an den echten Dateien
```

Lokaler Lernverlauf (rund 1 h je Zyklus auf 2 Kernen, fortsetzbar):
```
node --max-old-space-size=6000 core/model/lernverlauf.js --ab 2024 --bis 2025 --cache /tmp/lvcache
```
Achtung: Skripte in `core/model/` laufen beim Aufruf ohne `require.main`-Schutz teils sofort und schreiben `generated/`-Dateien. `generated/` vor einem Commit prüfen und gegebenenfalls zurücksetzen.

---

## 11. Offene Entscheidungen bei Ondo

- Umgang mit W1 (Bestätigung vor Übernahme).
- Ob und wann `core-lernverlauf.yml` wieder eingeschaltet wird.
- Ob 0d86090 (ganz oder teilweise) auf main kommt.
- Umgang mit dem Restbudget (W3).
- Dokumente erst nach „Bau fertig".
