# Core Stufe 7: Fachgebiet Finanzen (vorbereitet, NICHT eingeschaltet)

Stand 3.12.2026. Auf Ondos Wunsch (3.12.): zweites Fachgebiet ist Finanzen, nicht Strompreis. Ausgebaut wird es spaeter nach den Erkenntnissen aus dem Fussball.

## Ziel (Ondo)
Der Core soll den Markt erkennen, analysieren, prognostizieren und einen Finanztipp geben (wo anlegen, wann kaufen, wann verkaufen). Automatisches Handeln mit einem festen Betrag ist ein SPAETERER, eigener Schritt (siehe unten).

## Was gleich bleibt (Kern, nichts neu)
Prognose als Wahrscheinlichkeit fuer jeden Fall, Messung vorwaerts (erst vorhersagen, dann messen), Beweismaschine mit Huerde, Versiegelung, Fehlersuche, Luecken, Wissen holen mit Lizenzpruefung, Sprache. Das Fachmodul liefert nur Faelle (`id, zeit, bereich, zeitgruppe, rolle, x, y`), die Grundvorhersage, Merkmalsgruppen und die Zahl der Klassen.

## Vorschlag fuer die erste Frage (noch nicht entschieden)
Drei Klassen wie beim Fussball: Kurs in 20 Handelstagen faellt deutlich / seitwaerts / steigt deutlich. Grundvorhersage: Haeufigkeit der Klassen in der Vergangenheit. Vergleich: "Kaufen und halten" und die Grundquote. Bereich = Anlageart (Aktienindex, Waehrung, Rohstoff, Anleihe), Zeitgruppe = Jahr.

## Ehrliche Grenzen (belegt, nicht gewuenscht)
- Finanzmaerkte sind viel schwerer zu schlagen als Spielergebnisse. Der Core misst zuerst, ob er ueberhaupt besser ist als "kaufen und halten". "Kein Vorteil" ist ein gueltiges Ergebnis.
- Aus der Fachliteratur uebertragbar ist die Pruefdisziplin (Vorwaerts-Messung, Mehrfachtest-Korrektur, Marktvergleich), NICHT die gelernten Inhalte (claude/ondo-core-umsetzung-und-zukunft.md, Abschnitt Finanzen).
- Ein Finanztipp ist eine Wahrscheinlichkeit, keine Zusage.

## Daten: noch nichts freigegeben
Gesucht wird nur, was kostenlos ist UND dessen Lizenz auf der Positivliste steht (CC0, CC BY 4.0, ODC-By, PDDL, Public Domain).
- Kurse einzelner Aktien: freie Datensaetze im Netz haben meist unklare Lizenz ("other", "nur nicht-kommerziell"). Nicht verwendbar, bis die Lizenz auf der Seite selbst belegt ist.
- EZB-Referenzkurse (Waehrungen, taeglich ab 1999): Weiterverwendung erlaubt mit Quellenangabe, Daten duerfen nicht veraendert werden (ESCB-Regel). Ob die Berechnung eigener Merkmale daraus als "nicht veraendert" gilt, ist VOR dem Bau zu klaeren.
- Weitere Kandidaten (Eurostat, Weltbank, Bundesbank): Lizenz je Reihe zu pruefen.
- Jede Quelle kommt erst nach Ondos Ja und mit belegter Lizenz in den Bestand.

## Sicherheit und Recht (aus der Recherche vom 14.11.)
- Nur eigenes Geld. Entscheidet der Core fuer andere (Familie, Freunde, Kunden), ist das moeglicherweise erlaubnispflichtige Anlageberatung. Vorher mit BaFin oder Anwalt klaeren.
- Kein Zugriff mit Passwort oder PIN durch den Core. Schluessel und Finanzdaten gehoeren nie ins oeffentliche Repo (privates Backend).
- Konto-Zugriff in Deutschland nur ueber den zugelassenen Weg (PSD2-Drittdienst, Zustimmung je Zahlung).

## Reihenfolge danach (Vorschlag, noch nicht beschlossen)
- Stufe 7: Finanzen als Fachmodul bauen (nur Prognose und Tipp, kein Geld).
- Stufe 8: Anbindung des Core an die App (nach abgeschlossenem Training, Ondos Entscheidung).
- Stufe 9: Handeln mit festem Betrag. **Ondo hat das am 3.12.2026 als Option freigegeben und entscheidet selbst, ob und wann er sie nutzt** (Blueprint Abschnitt 7/10; nicht auf Finanzen beschränkt, keine Vorbedingung von anderen). Nicht gebaut, nicht eingeschaltet. Was beim Bau sinnvoll ist (Vorschlag, keine Bedingung): harte Betragsgrenze im Code, Bestätigung je Aktion, Protokoll jeder Aktion, Notaus; nur Ondos eigenes Geld, Einzahlen und Auszahlen macht Ondo selbst; belegter Vorteil gegen „kaufen und halten“ als Information, nicht als Sperre.

## Vorbereitet am 6.12.2026 (alles ausgeschaltet, nur mit erfundenen Testkursen geprüft)
- `core/model/fachmodul_finanzen.js`: Fall-Bau (drei Klassen, 20 Handelstage, Schwelle ±3 % als Vorschlag), Grundquote ohne Blick in die Zukunft, Merkmalsgruppen trend/schwankung/hoch. `bereit:false`, nicht im Fachmodul-Verzeichnis. Es fehlen echte Kurse mit belegter Lizenz.
- `core/model/handeln.js` (Stufe 9): Rahmen ohne Ausführer. Handeln nur mit erteilter, noch nicht verbrauchter Freigabe, eingeschaltetem Schalter (Präferenz „handeln“ = ein, „aus“ = Notaus) und angeschlossenem Ausführer. Protokoll zuerst „begonnen“, dann Ergebnis. Es gibt keinen Ausführer, keine Schlüssel, kein Netz.
- `core/model/anbindung.js` (Stufe 8): Nachrichtenform App ↔ Core, nicht angeschlossen.
- `core/model/sync.js`: Abgleich des Gedächtnisses mit einem fernen Speicher über einen Adapter, nur anhängend; kein Anbieter gewählt.
- Test: `tests/t63_punkt7_vorbereitung.js`.
