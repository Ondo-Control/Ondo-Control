# Ondo Core — Orientierung (16.11.2026, Stand 31.12.2026)

Diese Datei ist eine Orientierung, keine Regel. Sie sagt, in welcher Reihenfolge am Core
weitergearbeitet wird und was dafür schon klar ist. Gebaut wird erst nach Ondos Ja (Artikel 8).
Zahlen stehen nicht hier, sondern in `core/model/generated/bericht.json`. Status: Backlog-Punkt 94.

**Stand 31.12.2026:** Der Core ist technisch abgenommen (Ondo, 31.12.2026). Er arbeitet täglich selbstständig: Er tippt, wertet aus, lernt aus freigegebenen neuen Spielen, prüft neue Erkenntnisse und misst seine Prognosen und die simulierte Wirtschaftlichkeit. Die bisherige Entwicklungsphase ist abgeschlossen, grundlegende Umbauten sind nicht vorgesehen. Die Abnahme ist keine Freigabe für echte Geldeinsätze. Ein wirtschaftlicher Nutzen ist nicht belegt. Messstand: `STAND.md`, „Versionen"; offen: Backlog-Punkt 94.

> **Ergänzt 3.12.2026:** Der Abschnitt „Was heute steht“, die Reihenfolge und „Nicht vor dem jeweiligen Schritt“ sind unten nachgeführt. Die Tabelle K1–K5 und die Forderungen vom 14.11. bleiben als Geschichte stehen; Forderung 3 (Beförderung) ist seit 16.11. erledigt. Maßgeblich für den Stand: `STAND.md` (Abschnitt „Versionen“), Backlog-Punkt 94, `core/model/generated/bericht.json`.

## Was Ondo will (seine Forderungen vom 14.11.2026)
1. Der Core ist nicht nur für Fußball gedacht. Die drei Märkte der Messreihe sind keine Grenze.
2. Die Regeln des Core stehen als Text da, und Ondo ändert sie selbst.
3. Die Beta wird mit der stabilen Version zusammengeführt (Beförderung), damit Ondo die App
   wieder direkt auf dem iPhone bedient.
4. Der Core lernt, wie man eine Lage bewertet. Er lernt keine Mannschaften und keine Ergebnisse
   auswendig.
5. Der Core wählt selbst, welche Merkmale für welche Wette zählen, auch unbekannte.
6. Der Core trainiert in Runden: tippen, lernen, mit dem neuen Lernstand ohne Erinnerung an die
   Spiele wieder tippen. Jeder Lernstand ist eine Version.
7. Die Quoten kommen in die eigene App. Ein Weg wird gefunden.
8. Kein echtes Geld ohne belegten Vorteil. Bis dahin nur virtuelle Probeeinsätze. *(Stand 14.11.; seit 3.12.2026 entscheidet Ondo selbst, ob und wann, siehe unten.)*

## Was heute steht
- `core/data/`: geprüfter Spielbestand, täglicher Bau.
- `core/model/`: Hauptmodell (Spielstärke) und Aufstellungsmodell, dazu Alternativen, die nur mittippen. Das Grundmodell mit Angriff und Abwehr je Mannschaft bleibt die Messlatte.
- Der Lernkreis läuft täglich (`core-daten.yml`). Aufbau: `Ondo-Core-Architektur.md`, Abschnitt 1f.
- Der Abstand zu den Buchmachern wird mit Quoten gemessen, die nur verschlüsselt gespeichert werden. Wetten werden nur simuliert.
- Der Core ist nicht an die App angebunden. Seine Regeln stehen in `core/REGELN.md`, sein Trainingsraum in `raum.json`.

## Klar und ohne neue Entscheidung umsetzbar
| Nr. | Schritt | Berührt die App? | Kosten |
|---|---|---|---|
| K1 | Dokumente berichtigen (erledigt 15.11.2026) | nein | keine |
| K2 | Regeln des Core als Textdatei `core/REGELN.md`, vom Core gelesen und durchgesetzt (erledigt 16.11.2026) | nein | keine |
| K3 | Trainingsraum in Runden mit Lernstand-Versionen und Zähler aller geprüften Ideen (erledigt 16.11.2026) | nein | keine |
| K4 | Beförderung vorbereiten: Kriterien prüfen, Fallen auflösen, Probelauf ohne Veröffentlichung | nur Probe | keine |
| K5 | Kleine Gerätetests (Kurzbefehl mit Rückgabe, Shell, Scriptable) | nein | keine |

## Erst überlegen, dann entscheiden
- Wie der Core Lagen statt Mannschaften lernt (Entwurf vor dem Bau).
- Welche Quotenquelle und welcher Weg in die App (Odds API, eigenes Archiv, Browser-Weg).
- Ob Sprachmodelle dem Core Ideen für neue Merkmale liefern (Kostenrechnung vorher).
- Repo öffentlich oder privat, Cloudflare als privater Ort.
- Form der Anbindung an die App, Oberfläche, Kombiwetten und Foto-Import.
- Einsatzregeln, Recht, später Finanzen.

## Reihenfolge
1. K2 und K3 im Core (erledigt 16.11.2026).
2. K4 und K5 mit Ondo am iPhone.
3. Quotenbasis und erster Test gegen den Markt.
4. Entwurf für das Lernen von Lagen, danach Bau im Trainingsraum.
5. Anbindung an die App, Regeln auch in der App.
6. Kombis, Einsatz, Recht, Finanzen.

## Nicht vor dem jeweiligen Schritt
- Keine freie Merkmalswahl vor K3. Ohne Zähler und versiegelten Endtest ist ein Fund oft Zufall.
- Keine Anbindung an die App vor der Beförderung. Sonst vermischen sich zwei Umbauten.
- Kein Einsatz mit echtem Geld vor einem belegten Vorteil gegen die Quote.
- Fremde Quoten-Rohdaten nie ins öffentliche Repo.

## Nachgeführt am 3.12.2026: was seit dem 16.11. gebaut ist
Zahlen stehen in `STAND.md` und in den Berichtsdateien, nicht hier. Alle Tests t12–t53 waren am 3.12. grün.
- **Kern und Fachmodul sind getrennt.** Der Kern kennt keinen Fußball. Fußball ist das erste Fachmodul (`fachmodul_fussball.js`, Verzeichnis `fachmodul.js`), der Markt ist dort ein optionaler Zusatz.
- **Der Core denkt selbst, Stufen 0 bis 6 sind gebaut** (Plan in `claude/ondo-core-denken-konzept.md`): Prüfstand mit bekannter Wahrheit (0), Merkmalsbau ohne Sprachmodell (1), Lernen aus Versuchen (2), Lücken erkennen (3), Unsicherheit mit Warnlampe (4), Wissen holen mit Lizenzprüfung (5, mit Sparregeln 5b/5c), Sprachmodell nur als Vorschlagsgeber (6).
- **Sprache:** Stufe 1 ohne Sprachmodell (feste Fragearten, Tippfehler, Rückfrage), Seite `core/sprechen.html` mit Daten aus dem Repo. Stufe 2 mit Übersetzerkette Google Gemini, Groq, OpenRouter (GitHub Models ist seit 30.7.2026 eingestellt), danach Stufe 1; die KIs der App sind noch nicht angebunden. Der Core antwortet nur mit eigenen Zahlen.
- **Stufe 7 Finanzen ist nur angelegt** (`core/FINANZEN.md`, `fachmodul_finanzen.js`, bewusst nicht im Verzeichnis). Voller Ausbau erst nach den Fußball-Erkenntnissen, Datenquelle mit belegter Lizenz fehlt.
- **Stufe 9, Handeln mit festem Betrag:** Ondo hat es am 3.12.2026 als Option freigegeben und entscheidet selbst, ob und wann er sie nutzt. Nicht auf Finanzen beschränkt, keine Vorbedingung von anderen. Nichts gebaut, nichts eingeschaltet. Die Sicherheitsvorschläge in `core/FINANZEN.md` sind Vorschläge für den Bau. Nur Ondos eigenes Geld; Einzahlen und Auszahlen macht Ondo selbst, nie der Core.
- **Nicht belegt:** echter Aufruf von Groq und OpenRouter (Google seit 3.12. live belegt, Browser-Zugriff aller drei bestätigt), Anbindung der KIs der App, Google-Abruf (nur Attrappen), Finanzdaten.

## Reihenfolge heute (ersetzt die Reihenfolge von oben)
1. Der Core sammelt selbstständig neue Spiele. Der erste Vergleich der Verfahren kommt bei 500 Spielen, die erste Prüfung der Wirtschaftlichkeit bei 500 simulierten Wetten. Die Anforderungen werden nicht gesenkt.
2. Stufe 8: Anbindung des Core an die App, als separater nächster Auftrag (Ondo, 31.12.2026).
3. Stufe 7 Finanzen ausbauen, sobald eine Datenquelle mit belegter Lizenz da ist.
4. Stufe 9: Handeln mit festem Betrag, nur mit Ondos eigener Freigabe.
5. Offen daneben: Aufstellungsmodell mit neuen Spielen, Nachrichten-Aufbau (anderer Weg als GDELT-DOC), echte Tests der Sprach-Kette.

## Weiterhin nicht vor dem jeweiligen Schritt
- Keine Anbindung an die App ohne eigenen Auftrag von Ondo.
- Kein Wechsel eines Verfahrens mit Kaderwerten in die Tipps ohne Ondos Freigabe.
- Echtes Geld: ausgeschlossen, bis ein wirtschaftlicher Nutzen belegt ist (Ondo, 29.12.2026). Danach entscheidet allein Ondo.
- Fremde Quoten-Rohdaten nie ins öffentliche Repo.
