# ONDO CORE – Bericht zu Ondos Entscheidungen E1–E5 und zum Verfahrensvergleich (Claude Code, 20.12.2026)

Grundlage: Ondos Entscheidungen vom 20.12.2026 und sein Zusatzauftrag.
Teil A ist für Ondo. Teil B ist für die unabhängige Prüfung durch ChatGPT.
Die Projektdokumente (STAND, Backlog, Blueprint, Architektur) habe ich **nicht** nachgeführt. Das geschieht erst nach Ondos Freigabe.

**Der Core ist nicht fertig.** Ein Nutzen seiner selbstständigen Lernfähigkeit ist nach seinen eigenen Regeln nicht belegt. Begründung in A4.

---

## Teil A – für Ondo

### A1. Kurzfassung

E1 bis E5 sind umgesetzt, soweit Ondo es erlaubt hat. E4 ist bewusst nicht umgesetzt.

Den Zusatzauftrag habe ich mit echten historischen Daten gemessen. Ich habe sieben Verfahren und drei Arten der Hypothesenbildung verglichen, jeweils unter gleichen Bedingungen.

Ein Verfahren schnitt in den Jahren 2017 bis 2025 messbar besser ab als der heutige Core. Ich habe es danach an den Jahren 2012 bis 2016 geprüft. Diese Prüfung hatte ich vorher im Prüfbuch festgelegt. Dort hat sich der Vorsprung **nicht** bestätigt.

Kombinationen von Merkmalen, nichtlineare Modelle und neue Arten der Fehlersuche haben nichts Belastbares gefunden. Eine sich selbst anpassende Lernstrategie war schlechter als eine feste.

Neu gebaut ist eine Bestätigung mit Zwischenblicken. Sie ersetzt die pauschale Wartezeit von zwölf Monaten. Die Fehlerquote bleibt dabei unter 5 %.

An den Tipps habe ich nichts geändert. Kein Verfahren hat seinen Nutzen belegt.

### A2. Ondos Entscheidungen

**E1 – Push auf den Prüf-Branch: erledigt.**
- Branch: `pruefung/claude-code-2026-12-19`
- Vollständiger Commit-Hash für ChatGPT: `0c1d404a07442b05cb7054fad1a8a73092da2717`
- Vorher geprüft: Es lief kein Core-Lauf. Main hatte sich seit dem letzten Abgleich nur in Daten geändert. Der Push war ein reiner Vorlauf ohne Konflikt.

**E2 – Lernfreigabe ab 21.12.2026: umgesetzt.**
- In `versiegelt.json` steht die Freigabe mit Ondos Zustimmung.
- Alle Spiele vom 01.08.2026 bis einschließlich 20.12.2026 bleiben dauerhaft versiegelt. Das gilt auch dann, wenn für sie eine Vorhersage archiviert ist.
- Ein Spiel ab dem 21.12.2026 darf erst zum Lernen dienen, wenn zwei Dinge belegt sind:
  - Seine Vorhersage wurde vor dem Spieltag archiviert.
  - Das Ergebnis ist eingetragen.
- Fehlt eines davon, ist das Spiel gesperrt. Der Code bricht dann ab, statt das Spiel zu benutzen.
- Neues Modul: `lernfreigabe.js`. Test: `t116` (20 Prüfungen, mit Gegenproben).

Ein offener Punkt: Die Produktion lernt ihre Gewichte weiter nur aus Spielen vor dem 01.08.2026. Freie neue Spiele nutzt bisher nur der Bestätigungsweg. Ob die Produktion ihre Gewichte regelmäßig mit freien neuen Spielen nachlernen soll, ist eine eigene Entscheidung. Siehe A7.

**E3 – Testzahlen nachzählen: erledigt.**
Ich habe nur gezählt, was in alten Commits belegt ist. Ich habe nichts geschätzt.

| Versuch | Art | angemeldet | tatsächlich gezählt | Beleg |
|---|---|---|---|---|
| 2 | Merkmalswahl | 192 | 82 | Commit f6cec58, `lagen.json` |
| 4 | Aufnahme Bzzoiro | 2 | 2 | Commit 2163e0f, `bsd_merkmale.json` |
| 5 | Aufnahme Wikipedia | 2 | 2 | Commit 2163e0f, `wiki_aufmerksamkeit.json` |
| 6 | Fehlerlogik | 26 | 25 | Commit 2163e0f, `fehlerlogik.json` |

In keinem Versuch liefen mehr Tests als angemeldet. Die Hürden waren also gültig. Die Selbstprüfung meldet jetzt „alles belegt“.

**E4 – Lernworkflow: nicht aktiviert.** So wie Ondo entschieden hat.

**E5 – Kostenlose Quellen: recherchiert, nichts zugelassen.**

| Quelle | Kosten | Aufstellungen vor dem Spiel | Ausfälle | Lizenz |
|---|---|---|---|---|
| Bzzoiro (schon zugelassen) | 0 € | ja, voraussichtlich 48–76 Stunden vorher, offiziell etwa 1 Stunde vorher | ja, mit Grund | interne Nutzung und Training erlaubt; Rohdaten dürfen nicht weitergegeben werden |
| football-data.org | 0 € | nein (erst ab 29 €/Monat) | nein | Bedingungsseite war nicht erreichbar |
| OpenLigaDB | 0 € | nicht gefunden | nicht gefunden | ODbL 1.0, Namensnennung |
| StatsBomb Open Data | 0 € | nur nach dem Spiel | nein | Quellenangabe nötig, nur wenige Wettbewerbe |
| TheSportsDB | 0 € | nicht gefunden | nicht gefunden | Veröffentlichung nur mit Premium |
| API-Football | – | nicht prüfbar (Seiten gesperrt) | – | ungeprüft |

Mein Vorschlag: Ausfälle und voraussichtliche Aufstellungen aus Bzzoiro vorab erfassen. Gespeichert werden nur abgeleitete Zahlen, keine Rohdaten. Eine Probe vom 18.12. zeigt: Bei 47 von 50 Spielen lagen beide Aufstellungen vorab vor.
Eine Historie dafür gibt es nicht. Nutzbar wird es erst über die Lernfreigabe ab dem 21.12.
Die Zulassung dieser neuen Nutzung entscheidet Ondo.

### A3. Was ich verglichen habe und was herauskam

Alle Messungen nutzen die gleichen Bedingungen wie der Lernverlauf.
- Es gibt neun Zyklen mit Stichtag am 1. Juli 2017 bis 2025.
- Gelernt wird nur aus Spielen vor dem Stichtag.
- Getippt werden die zwölf Monate danach. Das sind zusammen 37.631 Spiele.

Gemessen wird der Log-Loss. Das ist der durchschnittliche Strafwert für falsche Wahrscheinlichkeiten. Kleiner ist besser.
Der „Vorsprung“ ist die Verbesserung je Spiel gegenüber dem heutigen Core.
Der Wert z sagt, wie sicher ein Vorsprung ist. Ab etwa 2 ist ein Vorsprung auffällig. Für eine Entscheidung verlangt das Prüfbuch mehr.

**1. Kombinationen und Wechselwirkungen mehrerer Merkmale.**
- Verfahren B: Jedes Merkmal wird mit dem Stärkeabstand und dem Saisonfortschritt kombiniert. Vorsprung +0,0002, z 0,7. Kein Beleg.
- Bildner G1: Hypothesen aus Paaren von Merkmalen. Siehe Punkt 3.

**2. Nichtlineare Zusammenhänge.**
- Verfahren C, ein kleines neuronales Netz: z 0,7. Kein Beleg.
- Verfahren D, Entscheidungsbäume auf dem Grundmodell: z 1,3. Kein Beleg.
- Verfahren E, Entscheidungsbäume auf dem linearen Modell mit allen Merkmalen: z 2,65. Fast der ganze Gewinn stammt aber vom linearen Teil (Punkt 5). Die Bäume stoppen früh, weil sie kaum etwas finden.

**3. Andere Arten, Fehler zu erkennen und Hypothesen zu bilden.**
Ich habe drei Bildner verglichen. Jeder liefert je Zyklus seine 10 stärksten Hypothesen aus den Fehlern des Vorjahrs. Geprüft wird jede an den zwölf Monaten danach.

| Bildner | Hypothesen | mittleres z danach | z über 1,645 | Zusammenhang zwischen Stärke beim Bilden und Bewährung danach |
|---|---|---|---|---|
| G0 eindimensional (heutiges Verfahren) | 90 | +0,02 | 9 | 0,02 |
| G1 Paare von Merkmalen | 90 | −0,17 | 8 | −0,16 |
| G2 Blätter von Fehlerbäumen | 40 | −0,25 | 6 | −0,05 |

Bei reinem Zufall stünde das mittlere z bei 0. Wie stark eine Hypothese beim Bilden aussieht, sagt nichts darüber, ob sie später hält. Die gefundenen Muster in den Fehlern sind also Zufall. Das gilt für alle drei Arten der Fehlersuche.

**4. Selbstständige Weiterentwicklung der Lernstrategie.**
Ich habe simuliert, wie ein Core seine Strategie selbst anpasst. Er gibt dem Bildner mehr Plätze, der bisher öfter recht hatte. Das Verfahren heißt Thompson-Ziehung; es verteilt Versuche nach bisherigem Erfolg.
- angepasste Strategie: 7,1 Treffer
- gleiche Verteilung auf alle Bildner: 10 Treffer
- fester Bildner G0: 9 Treffer
- Jeweils gemittelt über 200 Wiederholungen.

Die angepasste Strategie ist schlechter. Der Grund: Kein Bildner ist wirklich besser. Die Strategie läuft deshalb zufälligen Treffern hinterher.
Selbstanpassung kann erst etwas bringen, wenn es etwas Echtes zu finden gibt.

**5. Leistungsfähigere und effizientere Modellarchitekturen.**

| Verfahren | Vorsprung gegen heutigen Core | z | nach Holm-Korrektur signifikant |
|---|---|---|---|
| A: lineares Modell mit **allen** bekannten Merkmalen, ohne Auswahl | +0,00079 | 2,69 | ja |
| A2: wie A, zusätzlich die Archivquellen | −0,00031 | −0,85 | nein |
| B: Wechselwirkungen | +0,00021 | 0,73 | nein |
| C: neuronales Netz | +0,00027 | 0,74 | nein |
| D: Bäume auf dem Grundmodell | +0,00030 | 1,34 | nein |
| E: Bäume auf A | +0,00084 | 2,65 | ja |
| F: Mittel aus A und E | +0,00086 | 2,87 | ja |

Die Holm-Korrektur ist eine Absicherung, weil ich sieben Verfahren gleichzeitig geprüft habe.

Der wichtigste Befund: Der Gewinn entsteht vor allem, wenn alle Merkmale gemeinsam geschätzt werden. Der heutige Core lässt dagegen jede Gruppe einzeln eine Hürde nehmen. A war in 8 von 9 Zyklen besser als der heutige Core.

Rechenzeit je Zyklus: lineares Modell 2–9 Sekunden, Bäume 1–6 Sekunden, Netz bis 33 Sekunden.

**Die Bestätigung an anderen Jahren.**
Diese Verfahren habe ich an den Jahren 2017 bis 2025 entworfen und ausgewählt. Ein Vorsprung dort ist deshalb nur ein Hinweis.
Die Jahre 2012 bis 2016 hatte noch keine Bewertung benutzt. Bevor ich dort gerechnet habe, habe ich den Test im Prüfbuch angemeldet und lokal committet. Festgehalten wurden:
- die Frage
- die Hürde z 3,12
- die 22.582 Spiele
- der Code-Stand

Ergebnis für F: Vorsprung +0,00008, z 0,3. **Nicht bestanden.**
Auch A und E allein zeigen dort nichts (z 0,1).

Ehrlich gesagt: Die Chance, einen echten Vorsprung dieser Größe dort zu erkennen, lag schon vorher nur bei etwa 18 %. Das hatte ich vor dem Rechnen festgehalten. Ein „nicht bestanden“ beweist also nicht, dass F nutzlos ist. Es heißt: F ist nicht belegt.

Mir fällt auf, dass A vor allem in den späten Zyklen gewinnt. Dort gibt es mehr Lerndaten. Das ist eine Vermutung, die ich erst nach Ansicht der Zahlen hatte. Sie ist nicht belegt.

**6. Bestätigung nach Datenmenge statt pauschaler Wartezeit.**
Neu in `bestaetigung.js`:
- Alle 500 freien Spiele gibt es einen Zwischenblick, höchstens 8 Blicke.
- Ab dem vierten Blick darf ein aussichtsloser Kandidat verworfen werden.
- Die Grenzen sind genau berechnet. Dadurch bleibt die Fehlerquote über alle Blicke unter dem erlaubten Wert. Das Verfahren heißt gruppensequenzieller Test.
- Es sind ausdrücklich **keine** e-Werte.

Geprüft an 7.200 echten Spielfolgen ohne echten Effekt:

| Plan | fälschlich bestätigt | erlaubt |
|---|---|---|
| eine feste Prüfung am Ende | 4,9 % | 5 % |
| Zwischenblicke (neu) | 3,4 % | 5 % |

Damit wird ein starker Effekt früher bestätigt als nach zwölf Monaten.

Die harte Grenze ist die Datenmenge:
- Die Streuung je Spiel ist groß (0,059).
- Mit 4.000 Spielen lässt sich ein Vorsprung erst ab etwa 0,0037 erkennen. Mit 37.631 Spielen ab etwa 0,0012.
- Die gefundenen Vorsprünge liegen bei etwa 0,0008.
- Dafür bräuchte man 60.000 bis 100.000 neue Spiele. Das Archiv sammelt etwa 3.000 je Jahr.

### A4. Was das bedeutet

Ondo hat meine frühere Schlussfolgerung nicht akzeptiert und Messungen verlangt. Die Messungen liegen jetzt vor.

Mit den Merkmalen, die der Core heute hat, finden weder Kombinationen noch nichtlineare Modelle noch andere Arten der Fehlersuche etwas Belastbares.
Das einzige auffällige Ergebnis ist das Schätzen aller Merkmale zugleich. Es hat die vorab festgelegte Bestätigung nicht bestanden.

Der Core verbessert technisch seine Gewichte, seine Auswahl und seine Hypothesen. Er prüft sich selbst nach festen Regeln. Ein Nutzen dieser Lernfähigkeit ist aber nicht belegt. Deshalb nenne ich den Core nicht fertig.

Eine größere Verbesserung ist aus meiner Sicht nur mit neuen Informationen vor dem Spiel zu erwarten, etwa Ausfällen und Aufstellungen. Diese Aussage beruht jetzt auf Messungen und nicht mehr auf einer Vermutung.

### A5. Was eingebaut ist und was nicht

Eingebaut, ohne Wirkung auf die Tipps:
- Lernfreigabe ab 21.12.2026 mit Sperre (`lernfreigabe.js`)
- belegte Testzahlen der alten Versuche (`pruefbuch_nachzaehlen.js`)
- Bestätigung mit Zwischenblicken (`bestaetigung.js`)
- neue Prüfbuch-Art „verfahren“: Ein neues Lernverfahren muss vorab angemeldet und an unbenutzten Zyklen bestätigt werden (`forschung/vv_bestaetigung.js`)
- Entscheidungsbäume als Forschungsbaustein (`baeume.js`)
- Forschungsskripte und ihre zusammengefassten Ergebnisse (`core/model/forschung/`, `core/model/generated/forschung/`)
- ein behobener Absturz im Lernverlauf für frühe Jahre

Nicht eingebaut: ein Wechsel des Lernverfahrens. Dafür fehlt der Beleg.

Bestehende Komponenten sind erhalten. Keine Kosten. Keine versiegelten Spiele benutzt. Keine Hürde gesenkt.

Prüfbuch: 7 Versuche, verbraucht 0,04375 von 0,05.

### A6. Ist der Core fertig?

Nein. Ondos Bedingung lautet: Die selbstständige Lernfähigkeit und ihr Nutzen müssen an echten Daten nachgewiesen sein. Der Nutzen ist nicht nachgewiesen.

### A7. Entscheidungen für Ondo

**F1. Push-Freigabe.** Die neuen Commits liegen nur lokal. Darf ich sie auf `pruefung/claude-code-2026-12-19` übertragen, damit ChatGPT sie prüft? Nicht auf main.

**F2. Herausforderer mitlaufen lassen.**
Der Core könnte ab dem 21.12. zusätzlich die Vorhersagen von Verfahren A archivieren. Die Tipps bleiben dabei gleich. Die Bestätigung mit Zwischenblicken vergleicht dann A mit dem Core an wirklich neuen Spielen.
- Kosten: 0 €.
- Ehrlich: Bei der erwarteten Effektgröße dauert eine Entscheidung viele Jahre.
- Mein Vorschlag: ja, weil es der einzige Weg zu einem unabhängigen Beleg ist. Gebaut habe ich das noch nicht.

**F3. Bzzoiro-Ausfälle und -Aufstellungen (zu E5).** Soll ich diese Nutzung der schon zugelassenen Quelle vorbereiten? Gespeichert würden nur abgeleitete Zahlen.

**F4. Nachlernen der Produktion mit freien neuen Spielen (zu E2).** Soll die Produktion ihre Gewichte regelmäßig mit freien Spielen ab dem 21.12. nachlernen? Die Auswahl von Merkmalen würde dabei nicht neu getroffen. Sonst entstünde täglich ein neuer Prüfbuch-Versuch.

**F5. Regelfrage.** Die Wahl des Grundmodells gilt heute als Schätzung ohne Fehlerbudget. Man könnte einen Verfahrenswechsel genauso behandeln. Ich empfehle das nicht. Es würde die statistischen Anforderungen nachträglich senken. Ich habe die Regel nicht geändert.

**F6. Lernworkflow (E4).** Bleibt aus, bis ChatGPT geprüft hat und Ondo freigibt.

---

## Teil B – für die unabhängige Prüfung (ChatGPT)

### B1. Stand

- Schon auf dem Prüf-Branch (E1): `0c1d404a07442b05cb7054fad1a8a73092da2717`
- Lokal darauf, noch nicht übertragen:
  - `17c8cd5`: Anmeldung von Versuch 7 und Zwischenstand von E2, E3 und der Sequenzbestätigung
  - `a392957`: Auswertung von Versuch 7, Absturzschutz im Lernverlauf, t114 angepasst
  - ein Abschluss-Commit mit diesem Bericht, t117, Mutationen, Testliste und Forschungsergebnissen
- Zielbranch nach Freigabe: `pruefung/claude-code-2026-12-19`

### B2. Geänderte und neue Dateien

| Datei | Inhalt |
|---|---|
| `core/model/versiegelt.json` | Feld `lernfreigabe` (ab 2026-12-21, versiegeltBis 2026-12-20, zustimmung, bedingung) |
| `core/model/lernfreigabe.js` | `pruefen`, `archivIndex` (nur Einträge mit `ergebnis` und `erstelltAm < datum`), `zustand` frei/versiegelt/gesperrt, `sperre` |
| `core/model/pruefbuch_nachzaehlen.js` | Belege (Commit, Datei, Rechnung) für die Versuche 2, 4, 5 und 6; schreibt nur, wenn die Zahl fehlt und ≤ angemeldet ist |
| `core/model/bestaetigung.js` | gruppensequenziell: SCHRITT 500, BLICKE 8, ABBRUCH_AB 4, Lan-DeMets-Ausgabe (O'Brien-Fleming-artig), exakte Grenzen (Armitage-McPherson-Rowe, Gitter 0,01), fehlende Blicke werden in Reihenfolge nachgeholt, je ab-Gruppe genau ein Prüfbuch-Versuch, Kennung mit mv `sequenziell-v1` |
| `core/model/pruefbuch.js` | KONZEPT-Art `verfahren` |
| `core/model/baeume.js` | Gradient Boosting (Histogramm, Newton-Blätter, Tiefe 3, Schritt 0,05, λ 5, frühes Stoppen, deterministischer Zufall) |
| `core/model/forschung/vv_daten.js` | Fallmatrizen je Grundmodell außerhalb des Repos (`--ab/--bis`) |
| `core/model/forschung/vv_lauf.js` | Verfahren A, A2, B, C, D, E, F gegen kal und neu, Holm-Korrektur (`--lernverlauf` für die Kopie 2012–2016) |
| `core/model/forschung/vv_hypothesen.js` | Bildner G0, G1, G2 und die Thompson-Simulation |
| `core/model/forschung/vv_sequenziell.js` | Fehlerquote an zentrierten, je Spieltag vorzeichengewürfelten echten Strömen; Entscheidungszeit; Mindesteffekt |
| `core/model/forschung/vv_bestaetigung.js` | Anmelden und Auswerten von Versuch 7 (Fingerabdruck der getippten Spiele, Code-Stand von baeume, lagen, lagen_lauf und vv_lauf in der Kennung) |
| `core/model/lernverlauf.js` | Absturzschutz: ohne zwei Jahresfolgen kein Champion-Objekt |
| `core/model/generated/pruefbuch.json` | E3-Belege für die Versuche 2, 4, 5 und 6; Versuch 7 |
| `core/model/generated/forschung/*.json` | zusammengefasste Ergebnisse (keine Rohdaten, keine Spielmerkmale) |
| `tests/t114`, `t116`, `t117`, `t107` | siehe B5 |
| `.github/workflows/core-daten.yml` | nur die Testliste um t116 und t117 ergänzt; kein Workflow eingeschaltet |

### B3. Versuch 7 – Ablauf und Nachprüfbarkeit

1. `vv_daten.js --ab 2012 --bis 2016` hat die Fälle gebaut. Das Grundmodell je Zyklus wurde nur aus Spielen vor dem Stichtag gewählt.
2. `vv_bestaetigung.js --anmelden --schreiben` hat Versuch 7 eingetragen: Kennung `verfahren|22582-30eb7de7|verfahren-F-v1:4b24552b236c`, 1 Test, α = 0,05/56, Hürde 3,12, vorab geschätzte Macht 0,18. Lokaler Commit `17c8cd5`.
3. Erst danach lief der Lernverlauf 2012–2016 ohne Hypothesen, in einer Kopie des Worktrees. Er lieferte „neu“ je Zyklus.
   - Dabei stürzte er zweimal ab, weil `waehle` ohne zwei Jahresfolgen kein `champion` liefert. Die Korrektur steht nur in `lernverlauf.js`. Diese Datei gehört nicht zum Code-Stand der Kennung.
   - Die Zyklen 2017–2025 betrifft die Korrektur nicht, dort ist `champion` immer gesetzt.
   - In allen fünf Zyklen wählte der heutige Core keine Gruppe. Damit gilt neu = kal.
4. `vv_lauf.js --daten ../vv12 --zyklen 2012,…,2016 --nur A,E,F --lernverlauf <Kopie>`.
   - Kontrolle: Der Verlust von neu stimmt in jedem Zyklus mit dem Lernverlauf überein.
5. `vv_bestaetigung.js --auswerten …`:
   - prüft, dass es eine Wiederholung derselben Kennung ist (gleiche Daten, gleicher Code)
   - prüft, dass Spielzahl und Zyklen zum Plan passen
   - Ergebnis: Vorsprung +0,00008, SE 0,00026, z 0,30 < 3,12, nicht bestanden.

Einschränkung: 2012–2016 ist nicht unberührt im strengen Sinn. Diese Spiele sind Lerndaten des heutigen Grundmodells. Zur Bewertung oder zum Entwurf von Verfahren wurden sie aber nie benutzt. Das steht auch im Plan.

### B4. Bekannte Grenzen der Messungen

- **Verfahrensvergleich:** Er wurde vorab festgelegt. Ein Ergebnis an denselben neun Zyklen bleibt aber Entwurf und kein Beleg. Deshalb gab es Versuch 7.
- **Hypothesen-Nachprüfung:**
  - Das z der Nachprüfung ist nicht auf eine Nullverteilung kalibriert. Es ist der gepaarte Vergleich A gegen A+Anzeiger.
  - Die 10 Hypothesen eines Bildners sind korreliert.
  - Die Zahl „z > 1,645“ ist deshalb nur beschreibend. Aussagekräftig sind das mittlere z und der Zusammenhang zwischen Stärke beim Bilden und Bewährung danach.
  - G2 lieferte in 5 von 9 Zyklen keine Hypothese: Die Bäume stoppten nach 0 Runden.
- **Thompson-Simulation:**
  - Ein Treffer ist z > 1,645 in der Nachprüfung.
  - Es gibt 10 Plätze je Zyklus.
  - Ein Bildner ohne verbleibende Kandidaten bekommt keinen Platz.
  - Die Gleichverteilung rotiert 4/3/3 Plätze.
- **Fehlerquote der Sequenzbestätigung:**
  - Gemessen an zentrierten, je Spieltag vorzeichengewürfelten echten Verlustdifferenzen. Abhängigkeiten innerhalb eines Spieltags bleiben dabei erhalten.
  - Die feste Prüfung trifft 4,9 % (Soll 5 %), die sequenzielle 3,4 %.
- **Mindesteffekt:** Er gilt für z ≈ 2,0 bei 80 % Macht und einer Streuung je Spiel von 0,059. Die Abhängigkeit über Spieltage ist dabei vernachlässigt.

### B5. Tests

- `t116`: Lernfreigabe und Nachzählen, 20 Prüfungen.
- `t117`: Bäume und Prüfbuch-Art „verfahren“, 16 Prüfungen.
  - Die Bäume lernen ein XOR-Muster; bei reinem Rauschen stoppen sie früh; das Ergebnis ist wiederholbar.
  - Eine Auswertung ohne Anmeldung wird gesperrt, ebenso nach Datenänderung.
  - Die angemeldete Hürde wird nicht gesenkt.
  - Eine zweite Auswertung ändert nichts.
- `t114 (d)`: auf das Nachholen aller Blicke angepasst, 23 Prüfungen.
- `t107`: 60 Prüfungen, alle grün. Neue Mutationen:
  - Auswertung ohne Anmeldung
  - nachträglich gesenkte Hürde
  - Bäume ohne frühes Stoppen
  - Lernfreigabe ohne archivierte Vorhersage
- Volle Testreihe und `python3 pruefe.py`: Ergebnis im Abschnitt B6.

### B6. Abschlussprüfung

- Volle Testreihe: 116 von 116 Testdateien grün (alle `tests/t*.js` außer t107).
- `t107_mutationen.js`: 60 Prüfungen bestanden, 0 fehlgeschlagen.
- `python3 pruefe.py`: ERGEBNIS: ALLES SAUBER.
- `node core/model/selbstpruefung.js`: SELBSTPRUEFUNG: alles belegt.
- Es lief kein Core-Lauf. Es gab keinen Push.

### B7. Reproduktion

```
node core/model/forschung/vv_daten.js --ziel <ordner> [--ab J --bis J]
node core/model/forschung/vv_lauf.js --daten <ordner> [--nur A,E,F] [--zyklen …] [--lernverlauf <datei>]
node core/model/forschung/vv_hypothesen.js --daten <ordner>
node core/model/forschung/vv_sequenziell.js --daten <ordner>
node core/model/lernverlauf.js --ab 2012 --bis 2016 --ohne-hypothesen   (in einer Kopie; schreibt generated/lernverlauf.json)
node core/model/forschung/vv_bestaetigung.js --daten <ordner> --auswerten <vv_ergebnis_AEF.json>
```
