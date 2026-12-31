# ONDO CONTROL — BLUEPRINT-PROTOKOLL
*Das Entscheidungs-Protokoll und die alten Fassungsnotizen des Blueprints.*
*Getrennt vom Blueprint am 15. August 2026, 12:31 Uhr (Punkt 18, zweiter Teil).*
*Wird beim Start eines Chats **nicht** gelesen, sondern nur auf Zuruf.*
*Verfassung, Arbeitsregeln und offene Fragen stehen in `Blueprint.md` und bleiben Pflichtlektuere.*

---
> **Was Fassung 0.127 ändert (14.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war
> Ondos Auftrag „football-data.org-Platz von Live-Aufruf auf Archivdatei-Lesen umstellen"
> (Backlog-Punkt 81, `beta.html` v19.13.3): Neue Funktion `footballDataArchivLesen(ziel)`
> ersetzt `footballDataLauf()` als Strukturweg, liest die vom täglichen GitHub-Actions-Lauf
> gesammelten Monatsdateien statt eines durch CORS blockierten Live-Aufrufs. Ein eigener
> Fehler im ersten Entwurf (unbedingter `einAnbieter`-Ausfall) im eigenen Trockentest
> gefunden und vor der Auslieferung behoben. Kein Verfassungsartikel geändert, keine neue
> Arbeitsregel. Blueprint auf 0.127 gehoben.

> **Was Fassung 0.126 ändert (14.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war
> Ondos dringender Auftrag „API-Football aus dem automatischen GitHub-Actions-Lauf entfernen"
> (Backlog-Punkt 9): Der Anbieter sperrt Ondos Konto wegen Anfragen über geteilte
> Cloud-Infrastruktur, unabhängig vom Volumen (Support-Bestätigung vom selben Tag).
> `apiFootballHolen()`-Aufruf aus `hauptlauf()` in `skripte/schiri-ergebnisse-holen.js`
> entfernt, Funktion und Liga-Liste bewusst als „NICHT AUFGERUFEN" stehen gelassen.
> `beta.html` und der Workflow-Zeitplan unangetastet. Kein Verfassungsartikel geändert,
> keine neue Arbeitsregel. Blueprint auf 0.126 gehoben.

> **Was Fassung 0.125 ändert (14.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war
> Ondos Auftrag „Tägliche Automatik auf zwei Läufe pro Tag umstellen" (Backlog-Punkt 9):
> zweiter Cron-Eintrag (23:30 UTC neben 08:00 UTC) in `.github/workflows/schiri-ergebnisse.yml`,
> `skripte/schiri-ergebnisse-holen.js` nur im Kopfkommentar berichtigt. `beta.html`
> ausdrücklich nicht angefasst. Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
> Blueprint auf 0.125 gehoben.

> **Was Fassung 0.124 ändert (13.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war
> eine reine Diagnose (Backlog-Punkt 81, kein Codeaufwand): Echte Testabrufe belegen, dass
> football-data.org Browser-Zugriffe (CORS) nur von `http://localhost` erlaubt, nicht von
> Ondos echter Adresse — das erklärt, warum diese Quelle nie als Treffer erscheint, unabhängig
> von Kontogültigkeit oder Ligen-Abdeckung. API-Football erlaubt dagegen jeden Ursprung (`*`),
> dort bleibt die bekannte Kontosperre die Ursache. Kein Fix, kein Vorschlag zum Bau (Art. 8).
> Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.124 gehoben.

> **Was Fassung 0.123 ändert (13.9.2026):** Abschnitt 10 ergänzt — Ondo hat entschieden, dass
> die App keinen Schreibzugriff aufs Repo bekommt (Backlog-Punkt 81, Wege-Neuzusammensetzung
> beim Schiedsrichter, `beta.html` v19.13.2): Die strukturell nie erreichbare Drei-Läufe-
> Schwelle (API-Football und football-data.org belegten seit dem 11.9. zwei von drei Plätzen
> in jeder Prüfrunde, unabhängig vom Treffer) wird stattdessen über eine zweiphasige
> Wege-Zusammensetzung gelöst — erst beide Strukturquellen für den ganzen Spiele-Stapel
> abwarten, dann je nach 0/1/2 Strukturtreffern so viele KI-Läufe zusätzlich starten, wie das
> schlechteste Spiel im Stapel braucht. `pruefAuswerten()`/`refEinigkeit()` unverändert. Ein
> im eigenen Trockentest gefundener und vor der Auslieferung behobener Fehler (Kappen statt
> Auffüllen bei nur einem KI-Anbieter) offen benannt, nicht verschwiegen. Status bleibt
> ausdrücklich OFFEN, Bestätigung durch einen echten Prüfzyklus am Gerät steht aus. Kein
> Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.123 gehoben.

> **Was Fassung 0.122 ändert (13.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war
> Ondos eigene Erklärung zum Celje/Sabah-Fund aus Fassung 0.121: Die Übernahme vom 10.9.2026
> scheiterte am damaligen Speicherproblem (Sicherungen liessen sich nicht vernünftig speichern
> oder hochladen), das Problem ist seit dem Umstieg auf `IndexedDB` (Backlog-Punkt 76) gelöst,
> beide Spiele werden im nächsten Prüflauf automatisch erneut ausgewertet. Passt lückenlos zur
> bereits dokumentierten Zeitlinie des Speicherumstiegs, nicht am Code nachgeprüft — als Ondos
> eigene Aussage gekennzeichnet. `STAND.md` und Backlog-Punkt 64 ergänzt, nichts überschrieben.
> Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.122 gehoben.

> **Was Fassung 0.121 ändert (13.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war
> ein frischer Messstand, von Ondo mitgeschickt (zwei Bildschirmfotos, Messdaten-Export,
> Schiedsrichter-Rohdaten-Export). `STAND.md`, Abschnitt „Aktueller Messstand", vollständig neu
> abgelesen (505 Vorhersagen, Sonnet 609 bei 4 %/55 %, Flash 606 bei 3 %/53 %) — erstmals mit
> echten Zahlen statt Vorabrechnungen für Brier-Score, Widerspruchsquote und Observation Layer.
> **Zwei echte Funde am mitgeschickten Datenmaterial, nicht vermutet:** Celje und Sabah sind laut
> dem Export wieder ungelöst (`geparkt:true`, keine `refRoh`-Läufe nach dem 31.8.2026) —
> widerspricht der bisherigen Doku „seit 10.9.2026 nicht mehr geparkt"; Ursache unbekannt (Art.
> 11), `STAND.md` mit Durchstreichung berichtigt. Bei Backlog-Punkt 81: Beide strukturierten
> Schlüssel (API-Football, football-data.org) sind laut Bildschirmfoto im Handy gespeichert —
> widerlegt die erste von zwei offenen Vermutungen, warum diese Quellen nie erscheinen; die
> zweite (Ligen-Abdeckung) bleibt die wahrscheinlichere, weiterhin unbewiesen. Kein
> Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.121 gehoben.

> **Was Fassung 0.120 ändert (13.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war
> die eigene Berichtigung von Fassung 0.119: die dort als „übersehene zweite Quelle"
> beschriebene Sache war bei Backlog-Punkt 9 (11.9.2026) bereits vollständig gebaut und
> dokumentiert, keine neue Entdeckung. Ondos berechtigter Widerspruch („Ich dachte das wäre
> schon klar und umgesetzt?") direkt am GitHub-Lauf-Verlauf geprüft, nicht vermutet. Kein
> Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.120 gehoben.

> **Was Fassung 0.119 ändert (13.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war
> Ondos Nachfrage „Du hast doch eine Datei angelegt im Repo für Ergebnisabfrage an API
> Datenbanken was steht dadrin": ein zweiter, bisher übersehener Datenweg gefunden
> (`.github/workflows/schiri-ergebnisse.yml`, läuft täglich real, sammelt echte Ergebnisse in
> `daten/schiri-ergebnisse/*.json`), der von `beta.html` nirgends gelesen wird — Backlog-Punkt
> 81 berichtigt, nicht überschrieben. Kein Verfassungsartikel geändert, keine neue
> Arbeitsregel. Blueprint auf 0.119 gehoben.

> **Was Fassung 0.118 ändert (13.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war
> der gefundene und behobene Schiedsrichter-Bug (Backlog-Punkt 81, `beta.html` v19.13.1): eine
> immer gleiche Fünfer-Auswahl liess übrige Spiele nie an die Reihe kommen, belegt an Ondos
> Screenshot „0 von 10 gefunden" und den echten Rohdaten. Ausserdem die Liga-Abdeckung von
> API-Football/football-data.org nachgezählt und als bisher ungenutzt korrigiert. Kein
> Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.118 gehoben.

> **Was Fassung 0.117 ändert (13.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war
> die abgeschlossene Diagnose zu Backlog-Punkt 81 (Schiedsrichter reparieren, Ondos Auftrag
> „das ist dein Job"): API-Football/football-data.org werden bereits vor jedem KI-Lesen
> abgefragt und entschärfen Fehlerart 7/8 strukturell, aber nur für rund 12 grosse Wettbewerbe —
> für alle anderen Ligen bleibt der Schiedsrichter auf KI-Lesen angewiesen. Kein
> Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.117 gehoben.

> **Was Fassung 0.116 ändert (13.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war
> der gebaute Backlog-Punkt 80 (`beta.html` v19.13.0): Testwerkzeug für Beförderungskriterium
> (g), Definition vor dem Bau festgelegt (8 Spiele, 3 Wiederholungen, 90 %/10-Punkte-Schwelle).
> Neuer Backlog-Punkt 81 (Schiedsrichter reparieren, Ondos Auftrag „das ist dein Job") angelegt,
> Diagnose begonnen. Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf
> 0.116 gehoben.

> **Was Fassung 0.115 ändert (13.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war
> Ondos direkte Entscheidung zu Beförderungskriterium (c): „Wir haben genug Spiele!!!!" Damit
> sind von den sieben Beförderungskriterien jetzt (f) und (c) entschieden, nur (g) bleibt echt
> offen. Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.115 gehoben.

> **Was Fassung 0.114 ändert (12.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war
> eine Berichtigung im Backlog (Punkt 4/5): Kriterium (f) der Beförderungskriterien war von
> Ondo bereits früher in dieser Sitzung ausdrücklich aufgehoben worden, aber nie in ein
> Dokument geschrieben — deshalb tauchte es später fälschlich wieder als offen auf. Ondos
> berechtigte Nachfrage, warum derselbe Punkt wiederholt als ungeklärt erscheint, hat das
> aufgedeckt. Ursache: fehlende Buchführung (Arbeitsregel F), nicht falsche Erinnerung. Kein
> Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.114 gehoben.

> **Was Fassung 0.113 ändert (12.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war
> Punkt 4 (Daten-Export), von Ondo auf „wartet auf die Beförderung Beta→Stabil" gesetzt, nachdem
> die beiden möglichen Wege (Beta-Format übernehmen vs. verlustbehafteter Export in die alte
> Form) erklärt wurden. Auf Ondos Nachfrage, worauf genau gewartet wird, ehrlich beantwortet:
> zwei konkrete offene Sachen (Kriterium (c), eine unentschiedene Frage seit 23.7.; Kriterium
> (f), eine sechs Wochen alte, nicht erneuerte Messung), kein Kalendertermin. Kein
> Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.113 gehoben.

> **Was Fassung 0.112 ändert (12.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war
> der gebaute Backlog-Punkt 78 (`beta.html` v19.12.0): Kombi-Wetten können jetzt mit mehreren
> KI-Vorhersagen verknüpft werden (`state.bets[].kiProtokollIds` als Liste), additiv zur
> bestehenden Einzelauswahl gebaut, rückwärtskompatibel zum alten Einzelfeld. Kein
> Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.112 gehoben.

> **Was Fassung 0.111 ändert (12.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war
> die gebaute Trainingsraum-Nachbesserung (Backlog-Punkt 77, `beta.html` v19.11.0): KI-Daten von
> „Mehr" zurück ins Wettmodul (KI-Log → neuer Unter-Reiter „Daten") verschoben, die
> „KI-Trefferquote" aus „Finanzen" entfernt, für Weg (a) des Trainingsraums ein wählbarer
> Zeitraum und für Weg (b) eine echte Eintragemöglichkeit gebaut. Kein Verfassungsartikel
> geändert, keine neue Arbeitsregel. Blueprint auf 0.111 gehoben.

> **Was Fassung 0.110 ändert (12.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war
> der gebaute Backlog-Punkt 79 (`beta.html` v19.10.0): eine gemeinsame Websuche-Recherche für
> die ganze Spielliste, beiden Gehirnen gleich mitgegeben, mit fester Obergrenze
> (`MARKTLAGE_MAX_SUCHEN = 20`) und einem Ausschalter für Ondo. Schnitt in der Messreihe
> (`recherchiert`-Feld), `Ondo-Core-Architektur.md` auf Fassung 0.11 gehoben. Kein
> Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.110 gehoben.

> **Was Fassung 0.109 ändert (12.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war
> ein echter Fund: Ondo ging davon aus, echte Vorhersagen würden per Websuche recherchieren —
> das stimmt seit v19.0 nie. `STAND.md` um den fehlenden Hinweis ergänzt, `Ondo-Core-
> Architektur.md` Abschnitt 2 und 3 berichtigt (beschrieben seit jeher ein nie gebautes Ziel als
> aktuellen Stand), neuer Backlog-Punkt 79: Websuche für echte Vorhersagen im Grundsatz
> beschlossen („Ja für beides"), Trainingsraum bleibt ohne Suche. Kein Codeaufwand, kein
> Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.109 gehoben.

> **Was Fassung 0.108 ändert (12.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war
> Ondos Nachbesserung zum Trainingsraum (Backlog Fassung 109): KI-Daten sollen von „Mehr" zurück
> ins Wettmodul (KI-Log, neuer Unter-Reiter), Auswahl-UI für Weg (a)/(b) verlangt, Rücksetzpunkt
> (Commit `ed14eb7`, v19.9.0) festgehalten. Kein Codeaufwand, keine Entscheidung in dieser
> Fassung getroffen — reine Buchführung. Kein Verfassungsartikel geändert, keine neue
> Arbeitsregel. Blueprint auf 0.108 gehoben.

> **Was Fassung 0.107 ändert (12.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war
> der gebaute Trainingsraum (Backlog Fassung 108, `beta.html` v19.9.0): Backlog-Punkt 77 auf
> GEBAUT gesetzt, neuer Abschnitt `Ondo-Core-Architektur.md` 1d (Fassung 0.9) mit vollständigem
> Plan und Selbstkritik, zwei beim Bauen selbst gefundene Fehlerquellen vor der Auslieferung
> behoben (Datumsparsing, Wettlauf-Risiko in einer geteilten Variable). Kein Verfassungsartikel
> geändert, keine neue Arbeitsregel. Blueprint auf 0.107 gehoben.

> **Was Fassung 0.106 ändert (12.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass
> war die Trainingsraum-Lösung (Backlog Fassung 107): Backlog-Punkt 77 berichtigt und mit
> einer im Code belegten Lösung versehen (die echten Vorhersagen laufen bereits ohne
> Websuche; eine Zulassungsregel nach Datum grenzt das Trainingsdaten-Risiko ein), Punkt 4
> von Ondo freigegeben unabhängig vom Stand der Beförderung, ChatGPT-Antworten zu Punkt
> 77/78 eingetragen. Eine Verfassungsfrage aufgeworfen, aber bewusst NICHT entschieden: ob
> Blueprint Abschnitt 2d (Übergaberegel für ChatGPT) geändert werden soll, jetzt wo ChatGPT
> vollen Repo-Zugriff hat statt nur GitHub-Pages-Links — liegt bei Ondo, Abschnitt 2d bleibt
> unverändert, bis er entscheidet. Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
> Blueprint auf 0.106 gehoben.

> **Was Fassung 0.105 ändert (12.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war
> Ondos Entscheidungen zu Historie/Konto, Finanzen-Platzierung und Punkt 3 (Backlog Fassung
> 106): Korrigieren-Felder für Konto/Tipico-Stand gebaut, Kalibrierung/Observation
> Layer/gepaarter Vergleich von „Finanzen" nach „Mehr" verschoben (`beta.html` v19.8.31),
> Backlog-Punkt 3 auf Ondos Entscheidung überholt, zwei neue Backlog-Punkte (77 „Trainingsraum",
> 78 „Kombi-Wette-Verknüpfung") angelegt. Kein Verfassungsartikel geändert, keine neue
> Arbeitsregel — alles Einzelheiten stehen im Backlog, nicht hier (Punkt 45). Blueprint auf
> 0.105 gehoben.

> **Was Fassung 0.104 ändert (12.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass
> war eine Berichtigung Ondos, kein Codeaufwand (Backlog Fassung 105): Der Test zur ersten
> Bewährungsbeobachtung des Speicherumstiegs war nicht nur ein Neuladen der Seite, sondern
> das vollständige Schliessen und Neuöffnen der Safari-App selbst — der stärkere der beiden
> möglichen Tests. In `STAND.md`, `Ondo-Control-Backlog.md` und `Ondo-Core-Architektur.md`
> (Fassung 0.8) mit Streichung und Vermerk berichtigt, nicht überschrieben. Kein
> Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.104 gehoben.

> **Was Fassung 0.103 ändert (12.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass
> war reine Buchführung, kein Codeaufwand (Backlog Fassung 104): erste Bewährungsbeobachtung
> zum Speicherumstieg (Ondo: „Hat funktioniert", nach einem echten Neuladen der Seite) und
> eine Berichtigung in `Ondo-Core-Architektur.md` — Abschnitt 4 nannte dort noch `localStorage`
> als aktuellen Stand, seit v19.8.30 ist es `IndexedDB` (Fassung 0.8). Ausdrücklich nicht
> behauptet: dass der Umstieg damit vollständig bewährt ist — ein einzelner Test ist keine
> abgeschlossene Bewährung. Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
> Blueprint auf 0.103 gehoben.

> **Was Fassung 0.102 ändert (12.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Ondos
> Auftrag „Ich will eine dauerhafte Lösung, keine Dateien Löschen!!" ist umgesetzt (Backlog
> Fassung 103, neuer Backlog-Punkt 76): Die Speicherung ist von `localStorage` auf `IndexedDB`
> umgestellt, `beta.html` v19.8.30. **Was daran verfassungsnah ist:** Dies ist die erste
> Stelle, an der die App ihre Kernfunktion — Messdaten dauerhaft festhalten — nicht mehr auf
> dem kleinsten gemeinsamen Nenner der Browser-Speicherorte betreibt, sondern auf dem dafür
> vorgesehenen; Ondo-Core, Abschnitt 4 (Memory), nennt „Stufe 1: localStorage" bereits als
> ausdrücklich vorläufig. **Ohne die Migrationslogik selbst anzufassen:** Alle acht
> `seedV`-Migrationen in `load()` bleiben inhaltlich wortgleich — nur ihr Speicherzugriff
> läuft jetzt über ein neues Paar Funktionen, das bei jedem Fehler auf das alte `localStorage`
> zurückfällt, sodass das bestehende Sicherheitsnetz (roter Dauerbalken bei einem echten
> Fehlschlag, seit v19.8.28) unverändert erhalten bleibt. **Ein einmaliger, unvermeidbarer
> Schritt bleibt bei Ondo:** Da der zuletzt sichtbare Stand nur im Arbeitsspeicher seines
> Browsers lebte, muss er nach dem Update einmal seine jüngste Sicherungsdatei einspielen —
> ein Codeupdate kann ein bereits laufendes Browserfenster nicht rückwirkend erreichen.
> Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.102 gehoben.

> **Was Fassung 0.101 ändert (12.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass
> war Ondos Rückmeldung „Browser voll" zur neuen Speicheranzeige aus v19.8.28 (Backlog Fassung
> 102). **Was daran verfassungsnah ist:** Die Warngrenze von v19.8.28 war ausdrücklich als
> ungeprüfte, vorsichtige Schätzung benannt (Art. 11) — Ondo hat jetzt den echten Beleg
> geliefert: Sein Browser lehnte das Speichern bei 2,7 MB ab, unter der geschätzten 3-MB-Grenze.
> Arbeitsregel H verlangt Belegen statt Herleiten; mit dem Beleg in der Hand war die alte Zahl
> zu berichtigen, nicht beizubehalten — jetzt 2 MB mit echtem Sicherheitsabstand darunter.
> **Ein Fund am eigenen Testaufbau dabei, offen benannt:** Derselbe Trockentest hatte die
> Warngrenze in der Testumgebung selbst hartcodiert dupliziert statt aus `beta.html` zu ziehen —
> die Prüfungen liefen unbemerkt gegen einen Test-Zwilling. Behoben, dieselbe Fehlerklasse wie
> der fehlende `KEY` einen Tag zuvor. Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
> Blueprint auf 0.101 gehoben.

> **Was Fassung 0.100 ändert (11.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Auftrag Ondo: „mach bei allen Punkten was nötig ist damit es sauber läuft, bau einfach weiter". Die drei Funde der vollständigen Prüfung sind behoben und **die Lernkette ist fertig**: Backlog-Punkt 75, Teil 3 (Observation Layer) gebaut, `beta.html` v19.8.28 (Backlog Fassung 101). **Was daran verfassungsnah ist und deshalb hier steht:** Der Observation Layer ist die erste Stelle im Projekt, die aus den eigenen Messdaten eine **Aussage** ableitet statt einer Zahl. Damit daraus keine Vermutung mit Lehrsatz-Anstrich wird (Art. 14), trägt jede Beobachtung ihre Stichprobengrösse, und unterhalb von zehn bewerteten Aussagen wird nichts behauptet — „zu wenig Daten" wird angezeigt, nicht verschwiegen (Art. 11). Die Auflage aus `Ondo-Core-Architektur.md` 1c ist eingelöst und maschinell belegt: kein Lernen aus geparkten Einträgen und keines aus solchen, bei denen der Schiedsrichter sich nur mit 2 von 3 Läufen einig war. **Art. 9 bleibt unangetastet:** Der Observation Layer zeigt, er entscheidet nichts — jede Lehre braucht weiterhin Ondos Bestätigung. Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Die Versionsform bleibt `0.NN`, wie Arbeitsregel M sie prüft; für Fassung 101 ist das `0.100` — ungewohnt zu lesen, aber die Form, die der Prüfer vorgibt, und den Prüfer dafür aufzuweichen wäre Fehlerart C6. Blueprint auf 0.100 gehoben.

> **Was Fassung 0.99 ändert (11.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war Ondos Verlangen, `beta.html` vollständig auf Fehler und Lücken zu prüfen, bevor am Observation Layer weitergebaut wird (Backlog Fassung 100). Geprüft wurde die ganze Datei, nicht nur das zuletzt Gebaute. **Kein Codefehler gefunden**; gefunden wurde ein **Widerspruch im eigenen Architektur-Eintrag** — die Schema-Tabelle in `Ondo-Core-Architektur.md` 1c beschrieb `ergebnisHalbzeit`/`ergebnisVerl` als „vom Schiedsrichter nachgetragen", während der Backlog denselben Sachverhalt seit Punkt 64 gegenteilig führt und der Code den Backlog bestätigt (Fehlerart C4, berichtigt in Fassung 0.7). **Lehre für die eigene Arbeitsweise, hier festgehalten:** Die vorige Fassung hatte die Feldnamen maschinell ausgezählt, die Beschreibung, **wer** sie schreibt, aber weiter aus der Annahme geschrieben. Maschinell belegen heisst: auch die Aussage über das Feld belegen, nicht nur seine Existenz (Arbeitsregel H). Dazu drei nicht behobene Lücken benannt statt stillschweigend übergangen (Löschen ohne Rückfrage, unsichtbare Speichergrenze, unaufgeräumte Herkunftskennzeichnung) — Behebung braucht Ondos Auftrag (Art. 8). Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.99 gehoben.

> **Was Fassung 0.98 ändert (11.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war Ondos Verlangen, den ganzen Bau seit dem Evidence Ledger vor dem Weiterbauen gründlich zu prüfen (Backlog Fassung 99), `beta.html` v19.8.27. Dabei ein **echter eigener Fehler** gefunden und behoben: Die Übernahme einer Vorhersage ins Wette-Formular schrieb den getippten Spielstand in das Tipp-Feld, das aber festhält, **welche Wette** gesetzt wurde — und das dem Schiedsrichter beim Prüfen vorgelegt wird. Ausserdem war die als „Schema" bezeichnete Tabelle in `Ondo-Core-Architektur.md` 1c unvollständig; sie ist jetzt maschinell ausgezählt (Fassung 0.6). Bestätigung der Stabilitätsregel in eigener Sache: Eine Lieferung gilt erst nach einer solchen Nachprüfung als sauber, nicht schon nach bestandenem Trockentest. Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.98 gehoben.

> **Was Fassung 0.97 ändert (11.9.2026):** Backlog-Punkt 75, Teil 2 (Decision Ledger) gebaut, `beta.html` v19.8.26 (Backlog Fassung 98) — direkt im Anschluss an Teil 1: der dort gefundene tote Code (`state.bets` ohne echte Verknüpfung zu einer Empfehlung) ist behoben. Neues Auswahlfeld im Wette-Formular, das eine Wette bewusst — nicht automatisch über Textabgleich — mit dem `kiProtokoll`-Eintrag verknüpft, aus dem sie entstand; Verknüpfung über die feste `id`. 13 plus 7 Prüfungen an der echten, herausgeschnittenen Logik bestanden. Offen benannte Grenze: ältere, bereits gespeicherte Wetten bleiben unverknüpft. Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.97 gehoben.

> **Was Fassung 0.96 ändert (11.9.2026):** Backlog-Punkt 75, Teil 1 (Evidence Ledger) formell festgelegt (Backlog Fassung 97) — Ondo hat der am 6.7.2026 beschlossenen Lernkette Vorrang vor der Beförderungsfrage gegeben und die Startentscheidung an Claude delegiert: jetzt anfangen, da die sieben Beförderungskriterien den Bau der Lernkette in der Beta nicht voraussetzen, nur die Beförderung selbst — eine zuvor selbst hergestellte, falsche Verknüpfung, im Gespräch richtiggestellt. Kein Parallelbau: `state.kiProtokoll` füllt den Evidence Ledger bereits seit v19.0 faktisch, `Ondo-Core-Architektur.md` bekommt dafür einen neuen Abschnitt 1c (Fassung 0.5) mit vollständigem Schema, Ebenen-Zuordnung nach Abschnitt 1b und einer Auflage für die künftigen Stufen: Der Observation Layer darf aus keinem unsicher bewerteten Eintrag lernen. Dabei ein echter Fund: `state.bets` trägt trotz vorhandener Felder (`fromKI`/`herkunft`) keine belegte Verknüpfung zu einer Empfehlung — die Lücke, die Teil 2 (Decision Ledger) schliessen muss. Kein Codeaufwand an `beta.html`. Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.96 gehoben.

> **Was Fassung 0.95 ändert (11.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war Backlog-Punkt 0b, `beta.html` v19.8.25 (Backlog Fassung 96), kein Verfassungs- oder Architekturaufwand. Die seit 7.9.2026 offene Umsetzungsfrage entschieden und gebaut: Widerspruchsquote getrennt je Markt statt einer gemeinsamen Zahl, weil der Markt „Sieger" strukturell nie einen Widerspruch zeigen kann (immer aus dem Tipp abgeleitet) und eine gemeinsame Zahl echte Widersprüche bei den anderen zwei Märkten verwässert hätte. Neue reine Funktion `calcWiderspruch(quelle)`, rückwirkend aus dem seit jeher gesetzten Kennzeichen `m.gedreht` — keine neue Messung nötig. 12 Prüfungen an der echten, herausgeschnittenen Funktion bestanden. Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.95 gehoben.

> **Was Fassung 0.94 ändert (11.9.2026):** Backlog-Punkt 9, weiterer Ausbau gebaut, `beta.html` v19.8.24 (Backlog Fassung 95) — Ondos eigener Vorschlag, nachdem API-Football die GitHub-Automatik aus Fassung 0.93 wegen geteilter Cloud-Adresse gesperrt hatte: API-Football und football-data.org jetzt zusätzlich per Knopfdruck direkt aus der App, vom eigenen Gerät Ondos aus (keine geteilte Adresse, kein Sperr-Risiko), gekoppelt an den bestehenden „Ergebnisse prüfen"-Lauf. Beide strukturierten Quellen gehen dort künftig den KI-Läufen voran; die bestehende Einigkeitsregel (Backlog-Punkt 68) bleibt technisch unverändert, sie bekommt nur teils andere Zulieferer für ihre drei Läufe. Zwei neue, auf dem Gerät bleibende Schlüsselfelder. 18 plus 7 Prüfungen an der echten, herausgeschnittenen Logik bestanden, darunter der Beleg, dass sich ohne die neuen Schlüssel exakt das bisherige Verhalten ergibt. Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.94 gehoben.

> **Was Fassung 0.93 ändert (11.9.2026):** Backlog-Punkt 9, Ausbau gebaut (Backlog Fassung 94), auf Auftrag Ondos als Antwort auf den Quoten-Fabrikationsfund (Fassung 0.91): Der Schiedsrichter bekommt künftig eine eigene, strukturierte Ergebnis-Datenquelle statt allein der KI-Suche zu vertrauen. Neue Automatik `skripte/schiri-ergebnisse-holen.js` plus `.github/workflows/schiri-ergebnisse.yml` — täglich 08:00 Uhr UTC, holt Ergebnisse für den in STUFEN (`beta.html`) festgelegten Bereich von zwei strukturierten Quellen (API-Football, football-data.org) und schreibt sie in Monatsdateien unter `daten/schiri-ergebnisse/`. **Abschnitt 10 entsprechend nachgeführt:** Die Zeitsteuerung-Frage ist jetzt beantwortet statt offen — Actions wird tatsächlich gebraucht und eingesetzt, mit zwei neuen Repository-Geheimnissen (`API_FOOTBALL_KEY`, `FOOTBALL_DATA_ORG_KEY`), von Ondo selbst angelegt. Negativlisten-Geist wie beim Schiedsrichter selbst: keine Quelle behauptet Vollständigkeit, ein nicht gelisteter Wettbewerb fällt auf die bestehende KI-Suche zurück. **Offene Störung:** API-Football meldete beim echten Testlauf „Your account is suspended" — Ursache ungeklärt, liegt bei Ondo zu prüfen; bis dahin liefert die Automatik nur die 12 football-data.org-Wettbewerbe, sichtbar gekennzeichnet, kein stiller Ausfall. Die Anbindung dieser Dateien an die bestehende Einigkeitsregel (Backlog-Punkt 68) im Schiedsrichter selbst ist ein eigener, noch nicht gebauter nächster Schritt. Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.93 gehoben.

> **Was Fassung 0.92 ändert (11.9.2026):** Backlog-Punkt 65 — Weg C (Fassungsabschnitte ins Archiv verschieben) als stehende Regel statt Einmalaktion eingeführt (Backlog Fassung 93), auf Ondos Auftrag. Neue Regel 5 im Backlog: nur die letzten fünf Fassungsabschnitte bleiben im Hauptdokument, jede künftige Lieferung verschiebt den sechstältesten automatisch ins Archiv. Sofort angewendet: 28 Abschnitte (87 bis 60, 78.845 Zeichen) nach `BACKLOG-ARCHIV.md` verschoben, an der chronologisch richtigen Stelle, durchgehende absteigende Reihenfolge. Backlog von 269.086 auf 192.220 Zeichen. Die zwei ursprünglich bei Punkt 65 genannten Haken (Archiv selbst über der Grenze, kein automatischer Verlustbeweis) bleiben unverändert bestehen. Kein Codeaufwand, keine neuen Sprachschlüssel, kein Verfassungsartikel geändert, keine neue Arbeitsregel — Regel 5 ist eine Dokumentregel, keine Arbeitsregel im Sinn von Abschnitt 2c. Blueprint auf 0.92 gehoben.

> **Was Fassung 0.91 ändert (11.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war ein Fund Ondos (Backlog Fassung 92), kein Codeaufwand. Gemini erfand auf Anfrage scheinbar exakte Wettquoten, deckungsgleich mit einer echten Anzeige, und gestand das erst auf Nachfrage — wobei selbst dieses Geständnis nicht beweisbar wahr ist, eine KI kann ihr eigenes Erfinden auch im Nachhinein nicht zuverlässig einordnen. Bestätigt die neunte Fehlerart an einem neuen, konkreten Beispiel und die bestehende Ablehnung einer KI-Suche als Ersatz für eine echte Quotenschnittstelle. Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.91 gehoben.

> **Was Fassung 0.90 ändert (10.9.2026):** Backlog-Punkt 9, Knopfdruck-Teil gebaut, `beta.html` v19.8.23 (Backlog Fassung 91). Abschnitt 10 entsprechend nachgeführt: die technische Einordnung ist jetzt geprüft und bestätigt statt offen — der Knopfdruck-Teil braucht kein GitHub Actions, ein reiner Browser-Abruf reicht, genau wie bei den bestehenden Gemini-/Anthropic-Knöpfen. Die vorgelagerte Sachfrage (deckt ein kostenloser Dienst Ondos Spiele ab?) ist teilweise beantwortet — „The Odds API" deckt League of Ireland und Allsvenskan nachweislich ab, 500 kostenlose Abrufe/Monat, nicht erschöpfend für jede Liga geprüft. Neues Schlüsselfeld `state.oddsKey`, im Wette-Formular Liga wählen und Quoten abrufen, bewusst ohne automatische Zuordnung zu einem Spiel oder Buchmacher — Ondo wählt selbst aus einer kurzen Liste. 13 Prüfungen an der echten, herausgeschnittenen Funktion bestanden. 11 neue Sprachschlüssel (256 → 267). Die Zeitsteuerung (Variante 1, mit einstellbarer Häufigkeit und Ausschalter) bleibt offen — sie braucht tatsächlich GitHub Actions und einen dort abzusichernden Zugriffsschlüssel. Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.90 gehoben.

> **Was Fassung 0.89 ändert (10.9.2026):** Neuer Backlog-Punkt 74 gebaut und im selben Zug erstmals angewendet (Backlog Fassung 90) — ChatGPT übernimmt auf Ondos Auftrag eine neue, eng begrenzte Rolle als geprüfter Code-Zulieferer für klein umrissene, von Claude vollständig spezifizierte Änderungen, mit dem Zweck Nutzung zu sparen (Codeschreiben ist teurer als das Prüfen eines fertigen Diffs). Abschnitt 2e entsprechend ergänzt. Erste Anwendung: Backlog-Punkt 68, dritter Schiedsrichter-Lauf von `claude-sonnet-4-6` auf `claude-sonnet-5` umgestellt (`beta.html` v19.8.22, rund ein Drittel weniger pro Token), Websuche auf die neuere `web_search_20260209`-Variante gehoben. ChatGPTs Code stimmte byte-für-byte mit der Spezifikation überein; 15 Prüfungen am echten, eingesetzten Code mit gestubbtem Netzwerkaufruf bestanden. Dabei ein bei der Prüfung gefundenes und berichtigtes Modell-Label (`modellGenutzt`), das nicht Teil des ChatGPT-Auftrags war. Ausdrücklich nicht geprüft: ob Sonnet 5 wirklich weniger kostet oder gleich gut funktioniert — das zeigt erst der echte Betrieb. Geprüft und verworfen: ChatGPT liest die Datei selbst über einen Link — funktioniert bei `beta.html`s Grösse nicht zuverlässig. Kein eigener Branch, mit Begründung von der ursprünglichen Ankündigung abgewichen (die stehende „kein neuer Branch"-Regel gilt weiter). Kein Verfassungsartikel geändert, keine neue Arbeitsregel — die Konfliktregel zu ChatGPTs Doppelrolle bleibt unberührt. Blueprint auf 0.89 gehoben.

> **Was Fassung 0.88 ändert (10.9.2026):** Backlog-Punkt 34 (Brier-Score) und 35 (Streuungsangabe) gebaut, `beta.html` v19.8.21 (Backlog Fassung 89). Zwei neue reine Funktionen, `calcBrierScore(quelle)` und `calcStreuung(quelle)` — eigene, unveränderte Sammelschleifen, `calcKalibrierung()` selbst bleibt unangetastet. Brier-Score verrechnet behauptete Zuversicht und Eintreffen je Aussage zu einer Zahl, lässt sich nicht durch Ausweichen auf 50 % schönen. Streuung per Bootstrap (600 Ziehungen, dasselbe Verfahren wie eine frühere Handrechnung), macht den wiederkehrenden handgeschriebenen Vorbehalt „auf mehrere Prozentpunkte genau, nicht auf einen" zu einer echten Zahl. Beide in der bestehenden Kalibrierungstabelle angezeigt. 20 Prüfungen am echten, herausgeschnittenen Code bestanden, davon 9 an einer Funktion mit echtem Zufall — deshalb auf Kennwerte statt exakte Zahlen geprüft, fünffach gegen Flakiness wiederholt. 2 neue Sprachschlüssel (254 → 256). Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.88 gehoben.

> **Was Fassung 0.87 ändert (10.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war Backlog Fassung 88, kein Verfassungs- oder Architekturaufwand. Zwei Teile: **Erstens**, Sabah/Celje erneut über den „Wieder prüfen"-Knopf geprüft, extern gegen je zwei unabhängige Quellen bestätigt und von Ondo übernommen — ausdrücklich nicht als „Schiedsrichter repariert" im Sinn von Ondos eigener strenger Definition gewertet, nur als Lösung dieser zwei konkreten, historisch instabilsten Fälle. Einzelheiten bei Backlog-Punkt 64. **Zweitens**, die stehende Regel „Backlog-Pflege ist Code-Aufgabe" (Regel 4) angewandt: fünf abgeschlossene Punkte (36, 43, 58, 69, 70) nach denselben Kriterien wie bei Fassung 61 nach `BACKLOG-ARCHIV.md` verschoben, wortgleich, nichts gekürzt — Begründung je Punkt und die bewusst nicht archivierten Grenzfälle stehen im Backlog selbst (Punkt 45). Kein Codeaufwand, `beta.html` bleibt v19.8.20. Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.87 gehoben.

> **Was Fassung 0.86 ändert (10.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war Ondos erste Bewährungsbeobachtung zu Backlog-Punkt 68 (Backlog Fassung 87), kein Codeaufwand. Eine Woche nach dem Bau der Mehrfachlauf-Absicherung (3.9.2026) meldet Ondo aus der App: seit dem 3.9. kein einziger instabilitätsbedingter Park, der einzige Park seither (5.9., Sligo Rovers – Galway United) war eine von Hand vorgenommene Parkung wegen einer extern belegten Spielverlegung, kein Instabilitätsfall. Ausdrücklich nicht behauptet: dass der Schiedsrichter „repariert" ist (Art. 14, Stabilitätsregel) — eine Woche ist eine kurze Beobachtung, ob übernommene Werte extern richtig waren ist ungeprüft. Sabah FC – Hapoel Beer-Sheva FC und NK Celje – Slovan Bratislava bleiben geparkt und warten auf Ondos eigenen erneuten Prüfversuch. Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.86 gehoben.

> **Was Fassung 0.85 ändert (7.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war Backlog-Punkt 73s Zurücksetzung (Backlog Fassung 86): Kandidat 4 wurde am echten Gerät geprüft und widerlegt, vierter Fehlschlag in Folge. Ondos Auftrag, ohne weitere Rückfrage: „Zurücksetzen." `kilogFilterBlock()`s Datumsfeld-Reihe (`beta.html` v19.8.20) trägt jetzt wieder exakt den Aufbau von vor Punkt 73, byte-für-byte identisch mit `logExportBlock()`s unverändert gebliebener Reihe, mit Trockentest belegt. Der ursprüngliche Überlauf-Fehler besteht damit bewusst wieder — keine neue Regression. Kein fünfter CSS-Versuch ohne neuen Auftrag; zwei Wege bleiben unverbraucht (`overflow:hidden`, nativen Picker ersetzen). Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.85 gehoben.

> **Was Fassung 0.84 ändert (7.9.2026):** Drei Entscheidungen Ondos umgesetzt (Backlog Fassung 85). **Neue Arbeitsregel N — Fail Safe:** bei einem unbekannten Fehler anhalten statt automatisch das nächste Modell zu nehmen, mit dem realen Anlass vom 3./4.8.2026 (14 Flash-Modelle automatisch durchprobiert, weil ein erschöpftes Kontingent fälschlich als unbekannter Fehler behandelt wurde) und dem geprüften Befund, dass diese blinde Logik im heutigen Code nicht mehr existiert — die Regel gilt vorsorglich. **Neuer Abschnitt 2e — Rollen im Projekt:** bewusst minimal, nur die bereits in `STAND.md` stehenden Rollen plus die eine noch wirksame Konfliktregel (Architekt ≠ unabhängiger Prüfer, betrifft ChatGPT seit 27./28.8.2026), keine neue Hierarchie. **GitHub Actions, Abschnitt 10, teilweise geklärt:** Eine durch Knopfdruck ausgelöste Aktualisierung verletzt Grenze 1 nicht — ein Knopfdruck ist die verlangte Aufforderung selbst. Eine zeitgesteuerte, unbeaufsichtigte Ausführung bleibt davon ausgenommen und weiterhin offen; die Vorfrage zur Quotenabdeckung ist unverändert unbeantwortet. Zusätzlich, am selben Tag: Backlog-Punkt 73, Kandidat 4 gebaut (`beta.html` v19.8.19) — `min-width:0` direkt an beiden Datumsfeldern, auf Ondos eigenen Vorschlag, nachdem Kandidat 3 am echten Gerät widerlegt wurde; eine Rücksetz-Regel für einen weiteren Fehlschlag ist vorab vereinbart. Kein Verfassungsartikel geändert. Blueprint auf 0.84 gehoben.

> **Was Fassung 0.83 ändert (7.9.2026):** Vier offene Entscheidungen aus Abschnitt 10 geklärt, kein Codeaufwand (Backlog Fassung 84). Punkt 30 (Freundschaftsspiele): bleiben in der Spielliste, Ondos Begründung „die Gehirne sollen mit solchen Variablen rechnen können". Punkt 34 (Brier-Score) und 35 (Streuungsangabe): werden gebaut — Ondo hatte die Nützlichkeitsfrage an Claude delegiert, Claudes Einschätzung ist „ja" zu beiden, mit Begründung im Backlog; beide von `BACKLOG-ARCHIV.md` zurück in den aktiven Backlog verschoben, weil eine Bauaufgabe kein archivierter Punkt ist. Punkt 0b (Widersprüche messen): Wiederaufnahme entschieden — dabei ein Widerspruch im Punkt selbst behoben und ein neuer Fund festgehalten: Der ursprüngliche Zurückstellungsgrund ist für den Markt „beide treffen" seit v19.8.0 behoben (das Gehirn wird dort direkt gefragt, nicht mehr abgeleitet), für „Über/Unter 2,5" ungeprüft — offene Umsetzungsfrage vor dem Bau. Zusätzlich, am selben Tag: Kandidat 3 zu Backlog-Punkt 73 wurde am echten Gerät geprüft und widerlegt, dritter Fehlschlag in Folge; ein direkter Vergleich mit den unveränderten Textfeldern in derselben Karte zeigt, dass nur `type="date"` betroffen ist — Kandidat 4 vorgeschlagen, bewusst nicht ungefragt gebaut, Ondos Entscheidung steht aus. Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.83 gehoben.

> **Was Fassung 0.82 ändert (7.9.2026):** Backlog-Punkt 73, Kandidat 3 gebaut (`beta.html` v19.8.18, Backlog Fassung 83) — **der Punkt bleibt ausdrücklich 🔴 OFFEN.** Ondo hat am echten iPhone bestätigt: Kandidat 2 (CSS-Grid, v19.8.17) hat weder das Herausragen noch ein zusätzlich beobachtetes Überlappen der Datumsfelder behoben — zweiter Fehlschlag in Folge bei einer Nebeneinander-Aufteilung. Zur Wahl gestellt zwischen einer kleinen Zusatzänderung (`overflow:hidden`) und einer grösseren, strukturell sichereren Umstellung (Felder untereinander) hat Ondo Letzteres gewählt. Neue, weiterhin ungeprüfte Vermutung: iOS/WebKit zeichnet Kalender-Symbol und Platzhalter des nativen Datumsfelds möglicherweise unabhängig von der berechneten Spaltenbreite — das würde erklären, warum weder Flexbox (Kandidat 1/2-Vorstufe) noch Grid (Kandidat 2) halfen. Gebaut: Die Datumsfeld-Reihe in `kilogFilterBlock()` steht jetzt untereinander, im selben Muster wie die Felder Wettbewerb/Mannschaft darunter — kein Nachbar mehr, mit dem ein Feld um Breite konkurrieren müsste, ein Überlappen damit geometrisch ausgeschlossen. Sichtbare Folge, nicht verschwiegen: die Filterkarte wird zwei Zeilen höher. `logExportBlock()` bleibt weiterhin bewusst unverändert als Vergleichsgrundlage. Trockentest: 32 Prüfungen an der echten, herausgeschnittenen Funktion, alle bestanden. Nach Art. 14 ausdrücklich nicht als behoben geführt — diese Umgebung kann die dritte Vermutung in Folge nicht selbst prüfen. Nebenbei, auf Ondos Angebot: ein von ihm gelieferter Rohtext-Export des Schiedsrichters wurde exploratorisch ausgewertet (91 % gefunden, 5 % nicht gefunden, kein Widerspruch zu einem übernommenen Ergebnis) — deckt sich mit Ondos eigener Beobachtung, erklärt aber nicht die separat gemeldete schwache Trefferquote eines einzelnen grossen Prüflaufs, weil der Export einen engeren Zeitraum abdeckt als die Park-Übersicht zeigt; reiner Chat-Befund, nicht in Backlog oder `STAND.md` als eigener Punkt aufgenommen. Keine neuen Sprachschlüssel (254 unverändert), kein Schnitt in der Messreihe, kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.82 gehoben.

> **Was Fassung 0.81 ändert (6.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war das Nachziehen von `main` und ein festgehaltener Vorfall (Backlog Fassung 82), kein Codeaufwand. Die Lieferung zu Punkt 73 (v19.8.17) lag auf einem eigenen Branch statt auf `main`; Ondo hatte das nicht erlaubt und wusste nichts davon. Per `--ff-only` nachgezogen, ohne Konflikt — `main` hatte sich seit der Lieferung nicht bewegt, die Anweisung für den Fehlerfall (anhalten statt automatisch mergen oder rebasen) kam nicht zum Tragen. In `STAND.md` festgehalten: der Vorfall selbst, dass eine Sitzung Zweige anlegen, aber nicht löschen kann (HTTP 403, Löschen bleibt Ondos Handarbeit), und **dass GitHub Pages ausschliesslich `main` liest** — eine Lieferung auf einem anderen Branch erreicht Ondos Browser nicht, unabhängig vom Ergebnis jeder Prüfung; das ist der Grund, warum der Vorfall kein Formfehler ist. Ursache ohne Ausrede benannt: Die Sitzung war von aussen auf den Branch festgelegt, aber nach Artikel 8 kommen Aufträge ausschliesslich von Ondo — richtig wäre gewesen, vor dem Push anzuhalten und zu fragen; melden ist nicht genehmigen. Abweichung vom Auftragswortlaut ausdrücklich gemeldet: Den dort genannten Abschnitt zu Backlog-Punkt 67 gibt es in `STAND.md` nicht (der Punkt ist seit 2.9.2026 archiviert), die Ergänzung steht deshalb am sachlich nächstliegenden Ort mit Fundort-Verweis. **Backlog-Punkt 67 ändert sich inhaltlich nicht, keine neue Arbeitsregel im Sinn von Abschnitt 2c** — die stehende Regel (Push nur auf `main`, `--ff-only`, kein neuer Branch ausser `mistral`, bei Konflikt anhalten und fragen) schärft die bestehende Ablaufentscheidung, sie ersetzt sie nicht. Kein Verfassungsartikel geändert. Blueprint auf 0.81 gehoben.

> **Was Fassung 0.80 ändert (6.9.2026):** Backlog-Punkt 73, Kandidat Nr. 2 gebaut (`beta.html` v19.8.17, Backlog Fassung 81) — **der Punkt bleibt ausdrücklich 🔴 OFFEN.** Ondo hat am echten iPhone belegt, dass der tatsächliche Fehler ein anderer ist als der bis zum 5.9.2026 verfolgte: nicht die Zentrierung des Textes, sondern die Breite — das rechte Datumsfeld der KI-Log-Filterkarte ragt über den Kartenrand hinaus, beobachtet bei leeren Feldern. Vor der Änderung untersucht, wie beauftragt: Die vermutete abweichende Kartenbreite scheidet aus (`logExportBlock()` steht seit v19.8.15 im KI-Log-Reiter „Werkzeuge", nicht mehr im Mehr-Tab; beide Reihen liegen im selben Container und derselben Karte). Der einzige inhaltliche Unterschied ist der Feldwert — die Exportfelder sind immer mit `heute` belegt, die Filterfelder starten leer —, ausdrücklich als Vermutung gekennzeichnet und nicht als Befund (Art. 11), weil diese Umgebung keinen WebKit-Renderer hat und keine Breite messen kann. Umgebaut wurde trotzdem, weil dieser Fund die Asymmetrie erklärt, aber zu keiner anderen Abhilfe führt: Die Datumsfeld-Reihe in `kilogFilterBlock()` ist von Flexbox auf CSS-Grid mit `minmax(0,1fr)` umgestellt. `logExportBlock()` bewusst nicht mitgeändert — als unveränderte Vergleichsgrundlage für Ondos Prüfung am Gerät. Kein Eingriff an `kilogGefiltert()`, `state` oder der Datenhaltung; auch eine naheliegende Vorbelegung der Filterfelder ist unterlassen, weil sie das Filterverhalten ändern würde und nicht beauftragt war (Art. 8). Trockentest: 30 Prüfungen an der echten, herausgeschnittenen Funktion, alle bestanden; ein Fehlschlag im ersten Lauf war ein Messfehler der Prüfung selbst, die Prüfung wurde präziser gemacht statt gelockert (Fehlerart C6 vermieden). Keine bestehende Trockentest-Prüfung berührt diese Anzeigefunktion — `selbsttest.py` liegt nur auf `mistral` und prüft keine Anzeige; sein Sprachschlüssel-Abgleich schlägt vorbestehend fehl, durch Gegenprobe als Nicht-Regression belegt und als Werkzeuglücke im Sinn von Backlog-Punkt 66 nur festgehalten. **Nach Art. 14 ausdrücklich nicht als behoben geführt**, obwohl `node --check` und `pruefe.py` sauber durchlaufen — die sichtbare Wirkung ist von hier aus nicht beobachtbar. Keine neuen Sprachschlüssel (254 unverändert), kein Schnitt in der Messreihe, kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.80 gehoben.

> **Was Fassung 0.79 ändert (5.9.2026):** Reine Dokumentpflege und Übergabe (Auftrag Ondo, Backlog Fassung 80), kein Codeaufwand. Backlog-Punkt 73 erneut geöffnet — Ondo bestätigt keine sichtbare Wirkung der iOS-Zentrierungsregel auf seinem echten iPhone, nicht in dieser Sitzung untersucht. Backlog-Punkt 41 archiviert (`BACKLOG-ARCHIV.md`) — gebaut, ohne Bewährungsvorbehalt. `STAND.md`s Entscheidungstabelle berichtigt: Punkt 36 und 37 entfernt (beide längst gebaut, 37 bereits archiviert), Punkt 3s Fundstelle korrigiert (die referenzierte „Prio 1"-Überschrift existiert seit Fassung 77 nicht mehr). Zwei gezielt geprüfte Fragen, keine hier geklärt: Ob `refEinigkeit`- und `refRohAbgleich()`-Warnzeile gleichzeitig erscheinen können, ist bereits im Code-Kommentar von `vorhersageKarte()` beantwortet — keine offene Frage. Backlog-Punkt 65 trägt weiterhin die widersprüchlichen Zahlen „12.289"/„12.299", obwohl die Fassung-71-Notiz eine Berichtigung behauptet, die nie tatsächlich eingetragen wurde — als offene Korrektur an den Nachfolgechat gegeben, nicht hier entschieden. Alle vier Pflichtdokumente und `CLAUDE.md` gegen die 120.000-Byte-Grenze aus Punkt 65 geprüft: alle vier unter der Grenze, der Backlog selbst bei rund 203.000 Byte deutlich darüber — Punkt 65 bleibt unentschieden, wird aber dringlicher. `CLAUDE.md` erneut erneuert. Übergabemappe und Abnahme an den Nachfolgechat erstellt, mit der vollständigen Fundliste als Auftrag, nicht als gelöste Sache. Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.79 gehoben.

> **Was Fassung 0.78 ändert (4.9.2026):** Drei Teile in einer Lieferung (Auftrag Ondo, `beta.html` v19.8.16, Backlog Fassung 79). Backlog-Punkt 72, Schritt 2 gebaut — Karten in den drei KI-Log-Reitern Offen/Bewertet/Archiv starten eingeklappt, zeigen dabei weiterhin Spielname, Datum, Gehirn-Symbol, Ergebnis-Tipp und alle Warn-Markierungen; natives `<details>`/`<summary>`, Auf-/Zu-Zustand in einer neuen, reinen Anzeigevariable `kilogAufgeklappt` (nicht im DOM allein, weil `render()` sonst bei jeder fremden Änderung alles wieder zuklappen würde). Neuer, ans Ende angehängter Parameter `einklappbar` an `vorhersageKarte()`, rückwärtskompatibel wie `kilogGefiltert()`s `mannschaft`-Parameter aus Punkt 71. Neuer Backlog-Punkt 73 gebaut — iOS-Zentrierung der Datumsfelder, mit der dafür vorgesehenen `::-webkit-date-and-time-value`-Regel, sichtbare Wirkung auf echtem iOS von Ondo zu bestätigen (diese Umgebung hat keinen WebKit-Renderer). `CLAUDE.md` (Backlog-Punkt 54) aus den vier vollständig gelesenen Dokumenten neu erzeugt, 185 statt 209 Zeilen. Trockentest: 20 neue Prüfungen plus die bestehenden 57 (Punkt 68), 19 (Punkt 69), 19 (Punkt 70) und 19 (Punkt 71) erneut bestanden, keine Regression. Keine neuen Sprachschlüssel (254 unverändert). Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.78 gehoben.

> **Was Fassung 0.77 ändert (4.9.2026):** Backlog-Punkt 71 gebaut (`beta.html` v19.8.15, Backlog Fassung 78) — Schritt 1 von 3 eines KI-Log-Redesigns: vier Reiter (Offen/Bewertet/Archiv/Werkzeuge) statt einer langen Seite, mit einer belegten, lückenlosen und überschneidungsfreien Dreiteilung aller v19-Einträge nach `e.status`/`e.geparkt`. Neuer, ans Ende angehängter Parameter `mannschaft` an `kilogGefiltert()` (Teilstring-Suche gegen `e.match`) — angehängt statt eingefügt, damit die 19 bestehenden Trockentest-Aufrufe aus Punkt 70 unverändert weiterlaufen. Zähler beziehen sich je Reiter jetzt auf dessen eigene Grundmenge, nicht mehr auf alle Einträge zusammen. Neuer Backlog-Punkt 72 hält das dreiteilige Redesign-Vorhaben fest (Struktur — gebaut, Karten einklappen — offen, Optik/Logo — offen), Schritt 2/3 ohne Bauauftrag. Trockentest: 19 neue Prüfungen plus die bestehenden 57 (Punkt 68), 19 (Punkt 69) und 19 (Punkt 70) erneut bestanden, keine Regression. Sprachschlüssel: 4 neu, 1 entfernt (`logEmpty`, nachweislich ungenutzt geworden) — 251 → 254. Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.77 gehoben.

> **Was Fassung 0.76 ändert (4.9.2026):** Backlog-Punkt 70 gebaut (`beta.html` v19.8.14, Backlog Fassung 77): drei kombinierbare Filter im KI-Log (Datum von/bis, Wettbewerb-Teilstring case-insensitiv, Status aus fünf aus den tatsächlichen Codewerten `e.status`/`e.geparkt`/`e.parkGrund` abgeleiteten Optionen), rein im Browser, wirken nur auf die Anzeige — `state.kiProtokoll` bleibt unangetastet. Neue reine Funktion `kilogGefiltert()`, Filterzustand in vier plain globalen `var`s wie `wtab`, bewusst nicht Teil von `state`. Dazu reine Buchführung: Backlog-Punkt 41 (seit 30.8.2026 gebaut) aus der „Prio 1"-Überschrift im Backlog entfernt und aus `STAND.md`s Entscheidungstabelle gestrichen — keine offene Entscheidung mehr. Trockentest: 19 neue Prüfungen plus die bestehenden 57 (Punkt 68) und 19 (Punkt 69) erneut bestanden, keine Regression. 10 neue Sprachschlüssel (241 → 251). Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.76 gehoben.

> **Was Fassung 0.75 ändert (4.9.2026):** Messstand in `STAND.md` nachgeführt (Backlog Fassung 76), reine Dokumentation, kein Codeaufwand. Sonnet 468 bewertete Aussagen bei 3 % Abweichung, Flash 465 bei 7 %. Ein erster Versuch liess `pruefe.py` FEHL melden (fehlende Stufen-Verteilung je Gehirn) — nichts ausgeliefert, angehalten, Ondo hat die Zahlen nachgereicht, beide Summen unabhängig nachgerechnet vor dem Einsetzen (Arbeitsregel M). Neuer Befund: Sonnet hat zum ersten Mal eine bewertete Aussage ab 80 % (zwei Aussagen), ohne Schlussfolgerung wegen zu kleiner Stichprobe. Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.75 gehoben.

> **Was Fassung 0.74 ändert (4.9.2026):** Backlog-Punkt 69 gebaut (`beta.html` v19.8.13, Backlog Fassung 75): `pruefListe`/`pruefBilanz` sind jetzt Teil von `state` statt globaler Variablen ausserhalb davon — ein Neuladen der App wirft seither keinen noch nicht übernommenen oder ignorierten Schiedsrichter-Vorschlag mehr weg. Zwei bisher fehlende `save()`-Aufrufe ergänzt (`pruefAnwenden()`s `bet`-Zweig, `pruefIgnorieren()` vollständig), dazu ein `save()` am Ende von `abschluss()` für die endgültige Bilanz. `pruefStark` bewusst nicht verschoben. Dazu eine Nachfrage Ondos beantwortet (chronologische Einsortierung nach dem Übernehmen — nicht nötig, Eintrag wird nie im Array verschoben, mit Zeilenzitat belegt) und zwei neue Backlog-Punkte als reine Ideen aufgenommen (70, 71), keiner gebaut. Trockentest: 19 neue Prüfungen plus 57 bestehende aus Punkt 68 erneut bestanden, keine Regression. Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.74 gehoben.

> **Was Fassung 0.73 ändert (3.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war eine reine Untersuchung ohne Codeänderung (Backlog Fassung 74): Ondo meldete, nach einem Neuladen der App verschwänden noch nicht übernommene Schiedsrichter-Vorschläge. Bestätigt mit Codezitat: `pruefListe`/`pruefBilanz`/`pruefStark` liegen als globale Variablen ausserhalb von `state` und werden von `save()` nie mitgeschrieben — derselbe, schon länger dokumentierte Mechanismus wie beim zweiten Tastendruck, neu ist nur das Kostengewicht seit dem bezahlten Sonnet-Lauf in Punkt 68. Als neuer Backlog-Punkt 69 angelegt, ausdrücklich nicht gebaut. Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.73 gehoben.

> **Was Fassung 0.72 ändert (3.9.2026):** Schiedsrichter robuster gemacht (`beta.html` v19.8.12, Backlog Fassung 73). **Backlog-Punkt 36 abgeschlossen** — der Widerspruch im Punkt selbst (Kopfzeile „GEBAUT" gegen Schlusssatz „bleibt unentschieden", in Fassung 0.71 nur benannt) ist geklärt: Der Schiedsrichter meldet jetzt selbst das tatsächlich gespielte Format, und ein gemeldetes Sonderformat parkt den Eintrag sofort, ohne einen 90-Minuten-Wert zu erzwingen. **Neuer Backlog-Punkt 68 gebaut:** Jedes Spiel wird mit drei gleichzeitigen Läufen geprüft (zwei Gemini, einer über den bestehenden Sonnet-Rückfallpfad), mit fester Einigkeitsregel — 3/3 übernehmen, 2/3 übernehmen **mit** sichtbarer Pflicht-Markierung, drei verschiedene Werte parken, weniger als drei brauchbare Läufe nichts übernehmen. Dazu vier feste Prüfungen ohne Modell (Halbzeit nie höher als der 90-Minuten-Stand, 0:0 nur mit ausdrücklicher Bestätigung, Verlängerung nur mit getrennten Ständen, Sonderformat). **Punkt 0c des Backlogs teilweise gebaut**, ausdrücklich als **Negativliste** statt als Positivliste — eine Positivliste würde Wettbewerbe ausserhalb Europas nicht abdecken und Vollständigkeit vortäuschen. **Zu Grenze 5 dieses Dokuments:** Sie trägt die Einstufung von Wett- und Buchmacherseiten als unbrauchbare Quelle; der Beleg wurde mit Wettquoten geführt, nicht mit Endständen — die Übertragung auf Endstände ist eine begründete Annahme und im Backlog als solche gekennzeichnet, keine Messung. Vier Entscheidungen Ondos vorab eingeholt statt geraten (Art. 11). Trockentest an den echten, aus `beta.html` herausgeschnittenen Funktionen bestanden (57 Prüfungen). **Ausdrücklich nicht behauptet: dass die elfte Fehlerart behoben sei** — nach Ondos eigener Definition von „repariert" entscheidet das erst die Bewährung im Betrieb (Arbeitsregel B). Kein Schnitt in der Messreihe, kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.72 gehoben.

> **Was Fassung 0.71 ändert (2.9.2026):** Regel 4 nachgeholt, auf Ondos Nachfrage („Hast du das gemacht?"): Die stehende Regel „Backlog-Pflege ist Code-Aufgabe" (30.8.2026) war in dieser Sitzung nicht laufend angewandt worden. Alle Punkte mit Status GEBAUT/GEKLÄRT/ENTSCHIEDEN/BEANTWORTET/GESCHLOSSEN gegen die zwei Kriterien geprüft; zwei archiviert (37, 67), zehn mit Begründung stehen gelassen (Backlog Fassung 72) — darunter ein Fund, nur benannt, nicht verändert: Punkt 36 trägt eine Kopfzeile „GEBAUT" und eine Schlusszeile „bleibt weiterhin unentschieden". Verlustbeweis von Hand geführt. Kein Codeaufwand, kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.71 gehoben.

> **Was Fassung 0.70 ändert (2.9.2026):** Rechenfehler in Fassung 0.69/Backlog Fassung 70 berichtigt — der Nachfolgechat (Chat 28) fand einen Widerspruch (12.299 gegen 12.289 Zeichen) im selben Absatz von Punkt 65. Nachgerechnet gegen den historischen Commit: richtig ist 12.289; die 12.299 waren ab dem Anfang der Anker-Zeile gezählt statt ab dem wahren Bruchpunkt, zehn Zeichen Differenz. Mit Streichung und Vermerk berichtigt, nicht stillschweigend überschrieben (Backlog Fassung 71). Kein Codeaufwand, kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.70 gehoben.

> **Was Fassung 0.69 ändert (2.9.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war eine Ergänzung zu Backlog-Punkt 65 und eine Berichtigung im Backlog (Backlog Fassung 70). Die 120.000-Zeichen-Grenze im Chat-Bereich ist ein drittes Mal belegt, diesmal vom Nachfolgechat selbst gemeldet und im Repo auf das Zeichen genau nachgerechnet; der Backlog lag mit 132.289 Zeichen um 12.289 darüber, der fehlende Rest wurde nach Weg B nachgeliefert. Dabei eine seit v19.8.9 veraltete Sprachschlüsselzahl (229 statt 234) in der Tabelle „Technische Schuld" gefunden und durch einen Verweis auf `STAND.md` ersetzt statt aktualisiert (Punkt 45). Zweiter Fund am Prüfwerkzeug festgehalten, nicht behoben: `pruefe.py` prüft an dieser Stelle eine Schreibweise, nicht eine Tatsache. Kein Codeaufwand, kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.69 gehoben.

> **Was Fassung 0.68 ändert (2.9.2026):** Rücknahme einer verfrühten Eintragung (`beta.html` v19.8.11, Backlog Fassung 69). Ondo hat klargestellt, was „der Schiedsrichter ist repariert" heisst: er liefert ab sofort nur noch richtige, zuverlässige Ergebnisse für alle künftigen Spiele, **ohne Gegenprüfung im Chat**. Diese Bedingung ist nicht erfüllt; die manuelle Eintragung von Sabah FC–Hapoel Beer-Sheva FC und NK Celje–Slovan Bratislava vom 30.8.2026 war damit verfrüht und ist per neuer Migration `state.seedV<8` zurückgesetzt — beide Spiele stehen wieder geparkt und fallen aus der Kalibrierung heraus. Der Auftrag nannte nur Sabah; dass auch Celje betroffen war, ist am Code belegt, vor der Änderung rückgefragt (Art. 11) und von Ondo entschieden worden. Ausserdem: Messstand in `STAND.md` vollständig auf die Ablesung vom 2.9.2026 ersetzt, Backlog-Punkt 43 als beantwortet nachgetragen (mit ausdrücklicher Grenze „interner Abgleich, keine erschöpfende externe Prüfung"), zwei kleine Berichtigungen am leeren Muster der Übergabemappe. Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.68 gehoben.

> **Was Fassung 0.67 ändert (30.8.2026):** `main` auf den vollständigen Stand gebracht (`--ff-only` auf `4506cd0`, Fassung 67/v19.8.10 — drei zwischenzeitliche Lieferungen hatten `main` nie erreicht). Zwei verwaiste Branches geklärt (`claude/backlog-stand-update-wgp612`, `claude/ergebnisse-pruefen-28-8-mnq1au`) — beide vollständig in `main` enthalten, Löschung an der bekannten Rechte-Grenze gescheitert (HTTP 403), bleiben stehen bis Ondo sie von Hand löscht. **Neue Arbeitsweise entschieden (Ondo, 30.8.2026), Backlog-Punkt 67:** Code-Lieferungen ab sofort direkt auf `main`, kein eigener Branch mehr je Lieferung — `--ff-only` bleibt, kein Force, kein Rebase. Ausnahme unverändert: Branch `mistral`. Kein Codeaufwand, kein Verfassungsartikel geändert, keine neue Arbeitsregel (reine Ablaufentscheidung). Blueprint auf 0.67 gehoben.

> **Was Fassung 0.66 ändert (30.8.2026):** Berichtigung zu Fassung 0.65: Die Daten von NK Celje–Slovan Bratislava und Sabah FC–Hapoel Beer-Sheva FC waren seit v19.8.5 (28.8.2026) durchgehend vertauscht dokumentiert und kodiert — richtig, mehrfach extern belegt: Sabah 25.8.2026, Celje 26.8.2026 (`beta.html` v19.8.10, Backlog Fassung 67). Codezitat bestätigt: eine Vertauschung zwischen den zwei Spielen war durch die eindeutigen Stichwörter strukturell ausgeschlossen, ein falsches Datum konnte höchstens zu Nicht-Zuordnung führen, nicht zu Datenschaden. Neue, robustere Migration `state.seedV<7` statt Änderung an der bereits gelaufenen `seedV<6`. `STAND.md` entsprechend korrigiert, mit Streichung und Vermerk, nicht stillschweigend überschrieben. Keine neuen Sprachschlüssel, kein Schnitt in der Messreihe, kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.66 gehoben.

> **Was Fassung 0.65 ändert (30.8.2026):** Nachfrage zu Backlog-Punkt 64, drei Teile (`beta.html` v19.8.9, Backlog Fassung 66). Teil 1: Codezitat bestätigt, dass kein Auswahlmechanismus unter mehreren Schiedsrichter-Läufen besteht. Teil 2: Widersprechende Läufe werden jetzt sichtbar gemacht (`refRohAbgleich()`), statt unkommentiert einen Wert zu zeigen. Teil 3: NK Celje–Slovan Bratislava und Sabah FC–Hapoel Beer-Sheva FC extern verifiziert und von Hand eingetragen, Herkunft ehrlich gekennzeichnet, behebt nicht die elfte Fehlerart selbst. Dabei ein Widerspruch in `STAND.md`s Fehlerart-11-Zeile gefunden und berichtigt; ein zweiter Widerspruch (vertauschte Daten in der Anfrage) per Rückfrage geklärt statt geraten. 3 neue Sprachschlüssel. Kein Schnitt in der Messreihe, kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.65 gehoben.

> **Was Fassung 0.64 ändert (30.8.2026):** Nachfrage zu Backlog-Punkt 64 beantwortet: `refRoh` (seit v19.8.5 gespeichert, aber ohne Ansicht) ist jetzt lesbar. Neuer Knopf im selben Kartenbereich wie „Log als Text", nutzt denselben Zeitraum, gibt `e.refRoh` zu den ausgewählten Einträgen aus, sonst „kein refRoh gespeichert" (`beta.html` v19.8.8, Backlog Fassung 65). 2 neue Sprachschlüssel, mehr als angefragt — gemeldet. Kein Schnitt in der Messreihe, kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.64 gehoben.

> **Was Fassung 0.63 ändert (30.8.2026):** Ondo hat Backlog-Punkte 36, 37 und 41 entschieden und in einer Lieferung gebaut (`beta.html` v19.8.7). Punkt 36: Schiedsrichter-/Spielformat-Auftragstext schliesst jetzt namentlich Sonderformate aus (2x60, 3x45 u. ä.) statt nur verkürzte, reguläre Verlängerung bleibt erlaubt. Punkt 37: `vorhersagen()` überspringt einen Eintrag, wenn dasselbe Gehirn für dasselbe Spiel am selben Tag bereits einen hat (keine Begrenzung der Läufe pro Tag). Punkt 41: `wettbewerb`/`anpfiff`/`stufe` werden über den Spielnamen statt über die Listenposition nachgeschlagen, kein Treffer lässt die Felder leer. Neue gemeinsame Funktion `normName()` löst die bisher lokale S1-Normalisierung ab, ohne deren Verhalten zu ändern — bekannte Grenze (kein Ausgleich für fehlendes/zusätzliches „FC" u. ä.) bleibt unverändert und durch Trockentest bestätigt. Kein Schnitt in der Messreihe, keine neuen Sprachschlüssel, kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.63 gehoben.

> **Was Fassung 0.62 ändert (30.8.2026):** Ondos eigenes Gegenlesen von Commit `a939a86` fand eine 31. Fundstelle ohne Fundort-Angabe (`STAND.md`, „Backlog-Punkte E und 2 gebaut" — nur Punkt 2 archiviert). Korrigiert, bewusst mit anderem Wortlaut als vorgeschlagen, um Punkt E nicht fälschlich als archiviert erscheinen zu lassen. Bei der daraufhin verlangten unabhängigen Neusuche in diesem Dokument ein eigener Methodenfehler der Code-Sitzung gefunden (Genitiv-Formen wie „Punkt 51s" wurden vom ersten Suchmuster nicht erkannt) — folgenlos für das Ergebnis, aber als zweiter Beleg für die Grenzen manueller Nachsuche in Backlog-Punkt 66 ergänzt. Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.62 gehoben.

> **Was Fassung 0.61 ändert (30.8.2026):** ChatGPTs Gegenlesen zu PR #1 ergab „Freigabe — nein": Querverweise auf archivierte Punkte nannten nur die Nummer, nicht den Fundort. Vier von ChatGPT zitierte Stellen korrigiert, plus 26 weitere bei vollständiger Nachsuche über Backlog, `STAND.md` und dieses Dokument gefunden (darunter fünf allein zu Punkt 47) — alle 30 jetzt mit Fundort-Angabe (Backlog Fassung 62). Neuer Backlog-Punkt 66: `pruefe.py` prüft Existenz von Querverweisen, nicht deren Fundort-Angabe — Fund, nicht gebaut. Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.61 gehoben.

> **Was Fassung 0.60 ändert (30.8.2026):** Chat 27s Auftrag, Teil 2 und 3: Zehn erledigte Backlog-Punkte (2, 47, 48, 49, 51, 52, 55, 56, 59, 60) nach `BACKLOG-ARCHIV.md` verschoben — Kriterium: GEBAUT/GEKLÄRT/ENTSCHIEDEN/BEANTWORTET/GESCHLOSSEN und keine Bewährungs-Einschränkung im Punkt selbst (Backlog Fassung 61). Sechs Punkte bewusst nicht verschoben, mit Begründung im Backlog (46, 54, 61, E, 64, 58) plus zwei ausdrückliche Ondo-Ausnahmen (50, 62). Ein Querverweis berichtigt (Punkt 36 auf das jetzt archivierte Punkt 51). Backlog jetzt 88.442 Zeichen (vorher 108.699). **Teil 3, neue dauerhafte Regel:** Backlog-Pflege (reines Archivieren eindeutig Erledigten) ist ab jetzt Code-Aufgabe ohne Chat-Anstoss, als Regel 4 im Backlog-Kopf festgehalten — keine neue Arbeitsregel im Sinn von Abschnitt 2c, Art. 8 bleibt für alles andere unverändert. Kein Verfassungsartikel geändert. Blueprint auf 0.60 gehoben.

> **Was Fassung 0.59 ändert (30.8.2026):** Backlog-Punkt 65, Weg C ausgeführt (Ondos Entscheidung): Die Fassungsabschnitte 24–59 (50.570 Zeichen) sind aus `Ondo-Control-Backlog.md` nach `BACKLOG-ARCHIV.md` verschoben, nach dem Vorbild von Punkt 18. Verlustbeweis von Hand geführt (byte-genaue Rekonstruktion gegen den vorherigen Commit), nicht durch einen neuen `pruefe.py`-Abschnitt — dieselbe Lücke wie bei Punkt 52 (seit 30.8.2026 in `BACKLOG-ARCHIV.md`), offen benannt. Backlog jetzt 108.699 Zeichen (vorher 156.999), wieder unter der 120.000-Zeichen-Grenze aus Punkt 65. **Neuer, unentschiedener Fund dabei:** Auch ohne jede Änderungsnotiz liegt der Backlog wegen inline stehender abgeschlossener Punkte bei rund 106.400 Zeichen — nur benannt, nicht behoben. Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.59 gehoben.

> **Was Fassung 0.58 ändert (30.8.2026):** Drei Nachträge aus Teil E der Übergabe an Chat 27 (Backlog Fassung 59). Zwei vollständig berichtigt: `STAND.md` Punkt 3 (nicht mehr „blockiert"), Backlog-Sprachschlüsselzahl (217 → 229). Der dritte — fehlende Zeilen im Übergabe-Protokoll — liess sich **nicht** wie zugesagt vollständig nachtragen: Für Chat 20 → 21 bis Chat 25 → 26 gibt es im Repo keine belegbare Kontrollfragen-Zahl (Art. 11); eingetragen wurde eine Lückenzeile statt einer geratenen Zahl, dazu die vollständig belegte Zeile Chat 26 → Chat 27. Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.58 gehoben.

> **Was Fassung 0.57 ändert (30.8.2026):** Neuer Fund, kein Verfassungsartikel geändert: Ein Raw-Link-Abruf im Chat-Bereich bricht exakt bei 120.000 Zeichen ab. Der Backlog selbst — eines der vier Pflichtdokumente — liegt seit Fassung 48 (28.8.2026) darüber; eine Chat-Übergabe (Chat 26 → Chat 27, 29.8.2026) hat dadurch ein Fünftel der Pflichtlektüre nicht erhalten, ohne Fehlermeldung. Als neuer Backlog-Punkt 65 aufgenommen, drei Wege mit Kosten benannt, keiner gewählt (Backlog Fassung 58). Betrifft nachweislich nur den Chat-Bereich, nicht den Code-Bereich. Keine neue Arbeitsregel. Blueprint auf 0.57 gehoben.

> **Was Fassung 0.56 ändert (29.8.2026):** Rückberichtigung Chat 25/26 (Ondo korrigiert seine eigene Aussage vom 28.8.), neue Nutzungsdaten-Ablesung 22:52 Uhr, drei neue Sitzungs-Selbstauskünfte zum 29.8. (Backlog Fassung 57). Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.56 gehoben.

> **Was Fassung 0.55 ändert (28.8.2026, abends):** Berichtigung — Chat 25 und Chat 26 waren in `STAND.md` fälschlich als dieselbe Sitzung zusammengelegt worden (Fehlerart, aus Textähnlichkeit hergeleitet statt belegt), auf Ondos Rückfrage korrigiert (Backlog Fassung 56). Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.55 gehoben.

> **Was Fassung 0.54 ändert (28.8.2026, abends):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war die Nutzungsdaten-Ablesung 21:43 Uhr, nachgeführte Sitzungs-Selbstauskünfte und die Überprüfung des Richtwerts (unverändert bei 23,8 KB/Prompt), Backlog Fassung 55. Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.54 gehoben.

> **Was Fassung 0.53 ändert (28.8.2026):** Nachfrage zu Backlog-Punkt 64 beantwortet und ergänzt — Modellversion wird jetzt mit `refRoh` gespeichert (`beta.html` v19.8.6, Backlog Fassung 54). Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.53 gehoben.

> **Was Fassung 0.52 ändert (28.8.2026):** Backlog-Punkt 64 nachgetragen und gebaut — rohe Schiedsrichter-Antwort mitgeschrieben, Celje/Sabah markiert, `beta.html` v19.8.5 (Backlog Fassung 53). Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.52 gehoben.

> **Was Fassung 0.51 ändert (28.8.2026):** Backlog-Punkt 51 (seit 30.8.2026 in `BACKLOG-ARCHIV.md`) gebaut — gepaarter Vergleich Sonnet gegen Flash, `beta.html` v19.8.4 (Backlog Fassung 52). Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.51 gehoben.

> **Was Fassung 0.50 ändert (28.8.2026):** Beteiligtenkreis aktualisiert (Ondos Entscheidung, Backlog Fassung 51): Gemini scheidet aus, DeepSeek war nie beteiligt, ChatGPT hat eigenen GitHub-Zugriff, Mistral steht auf dem Prüfstand. Betroffen hier: Abschnitt 10, „Offen — Rollenmodell" (Geminis Doppelrolle-Konfliktregel gegenstandslos, die andere betrifft jetzt ChatGPT) und „Offen — Wie unterscheidet der Auftragstext ein echtes 0:0..." (Urheber Gemini nicht mehr beteiligt, Frage bleibt gültig). Nichts gelöscht, nur datierte Vermerke ergänzt. Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.50 gehoben.

> **Was Fassung 0.49 ändert (28.8.2026):** Leeds-Leipzig-Parkstatus in Backlog-Punkt 51 (seit 30.8.2026 in `BACKLOG-ARCHIV.md`) eindeutig gemacht — von Ondo bestätigt, kein offener Ausführungsschritt (Backlog Fassung 50). Anlass war eine mehrdeutige Formulierung in der Übergabemappe an Chat 26, die zu einer unnötigen Rückfrage führte. Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.49 gehoben.

> **Was Fassung 0.48 ändert (28.8.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war eine neue Nutzungsdaten-Ablesung (85 % / 33 %, ersetzt die vom 27.8. vollständig) und fünf Sitzungs-Selbstauskünfte zum heutigen Verbrauch in `STAND.md` (Backlog Fassung 49). Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.48 gehoben.

> **Was Fassung 0.47 ändert (28.8.2026):** Restarbeit zu Backlog-Punkt 51 (Backlog Fassung 48, Punkt 51 seit 30.8.2026 in `BACKLOG-ARCHIV.md`): drei geparkte Spiele aus dem Prüflauf vom 8.8. extern gegengeprüft (NK Celje–Slovan Bratislava, Sabah FC–Hapoel Beer-Sheva FC, Leeds United–RB Leipzig) und nicht übernommen. Dabei eine Berichtigung (Fehlerart C4) an Punkt 51s eigener Ausführung vom 27.8. und eine neue, elfte Fehlerart des Schiedsrichters in `STAND.md` (schwankende Antworten trotz Temperatur 0 bei Celje und Sabah). Eine Code-Untersuchung hat belegt, dass die rohe Schiedsrichter-Antwort nirgends gespeichert wird — daraus ein neuer, nicht gebauter Idee-Punkt 64. Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.47 gehoben.

> **Was Fassung 0.46 ändert (27.8.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war eine neue Nutzungslimit-Ablesung samt grobem Richtwert in STAND.md (Backlog Fassung 47). Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.46 gehoben.

> **Was Fassung 0.45 ändert (27.8.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war eine Fehlerart-C3-Berichtigung in STAND.md, Abschnitt „Entscheidungen, die bei Ondo liegen" (gefunden von Chat 25 bei der Gegenprüfung des Übergabeberichts, Backlog Fassung 46). Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.45 gehoben.

> **Was Fassung 0.44 ändert (27.8.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war der Bau von Backlog-Punkt E und Punkt 2 (seit 30.8.2026 in `BACKLOG-ARCHIV.md`), die Berichtigung von Punkt 3, die Entscheidung zu Punkt 50 und die Prüfung von Punkt 51 (ebenfalls seit 30.8.2026 in `BACKLOG-ARCHIV.md`; Backlog Fassung 45). Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.44 gehoben.

> **Was Fassung 0.43 ändert (27.8.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war die Berichtigung eines Widerspruchs (Fehlerart C4) in Backlog-Punkt E: eine als „offen" stehengelassene Rückfrage Geminis war seit dem 8.8. bereits beantwortet (Backlog Fassung 44). Kein Blueprint-Inhalt geändert. Blueprint auf 0.43 gehoben.

> **Was Fassung 0.42 ändert (27.8.2026):** Nur Fassungszahl-Sync (Arbeitsregel M) — Anlass war der Bau von Backlog-Punkt 49 (Messmethodik und Interpretationsgrenzen in `STAND.md`, seit 30.8.2026 in `BACKLOG-ARCHIV.md`; Backlog Fassung 43). Kein Blueprint-Inhalt geändert. Blueprint auf 0.42 gehoben.

> **Was Fassung 0.41 ändert (27.8.2026):** Ein Beleg zur seit 23.7. offenen Verfassungsfrage „GitHub Actions" ergänzt (Abschnitt 10) — ein Strukturvergleich mit `ondo-jarvis` zeigt, dass Actions dort bei jedem Push kurzlebig läuft, ohne dauerhaften Server. **Das entscheidet die Frage nicht**, nur ein Erfahrungswert dazu. Kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.41 gehoben.

> **Was Fassung 0.40 ändert (27.8.2026):** Arbeitsregel M inhaltlich geändert, nicht nur der Kopf: Die Kopf-Prüfung in `pruefe.py` vergleicht STAND/Backlog/Blueprint jetzt über eine gemeinsame Fassungszahl, nicht mehr über eine von Ondo abzulesende Uhrzeit (Backlog-Punkt 59/61, Punkt 59 seit 30.8.2026 in `BACKLOG-ARCHIV.md` — Einzelheiten in Abschnitt 2c). Ausserdem: Übergaberegel für den Code-Bereich abgeschwächt (kein Kontrollexamen mehr nötig, Backlog-Punkt 61), `PROJEKT-STATUS.md` nach `archiv/` verschoben (Punkt 52 geschlossen, seit 30.8.2026 in `BACKLOG-ARCHIV.md`). Kein Verfassungsartikel geändert. Blueprint auf 0.40 gehoben.

> **Was Fassung 0.39 ändert (27.8.2026, morgens):** Nur Kopf-Zeitstempel angeglichen (Arbeitsregel M) — Anlass war die Klärung von Backlog-Punkt 59 (seit 30.8.2026 in `BACKLOG-ARCHIV.md`) und die Erneuerung von `CLAUDE.md` (Backlog Fassung 40). Kein Inhalt geändert, kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.39 gehoben.

> **Was Fassung 0.38 ändert (24.8.2026, nachts):** Nur Kopf-Zeitstempel angeglichen (Arbeitsregel M) — Anlass war die Berichtigung von Backlog-Punkt 53 (Fund zum Feld „Anweisungen" widerlegt; Backlog Fassung 39). Kein Inhalt geändert, kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.38 gehoben. **Ausdrücklicher Vermerk:** Die zugrundeliegende Zeit (09:54 Uhr) stammt aus einer Werkzeug-Systemuhr, nicht von Ondo persönlich abgelesen — Abweichung von Arbeitsregel M mit Ondos ausdrücklicher Zustimmung in dieser einen Nacht (24.8., spät). Für künftige Aufträge gilt die Regel unverändert.

> **Was Fassung 0.37 ändert (23.8.2026, abends):** Nur Kopf-Zeitstempel angeglichen (Arbeitsregel M) — Anlass war die Eintragung der Punkt-53-Funde sowie die Entscheidungen zu Punkt 55 (seit 30.8.2026 in `BACKLOG-ARCHIV.md`) und 58 (Backlog Fassung 38). Kein Inhalt geändert, kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.37 gehoben.

> **Was Fassung 0.36 ändert (23.8.2026, vormittags):** Nur Kopf-Zeitstempel angeglichen (Arbeitsregel M) — Anlass war die Ergänzung von Backlog-Punkt 53 (Frage 6 dreifach bestätigt, Fund zu projektgebundenen Aufgaben; Backlog Fassung 37). Kein Inhalt geändert, kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.36 gehoben.

> **Was Fassung 0.35 ändert (22.8.2026, vormittags):** Nur Kopf-Zeitstempel angeglichen (Arbeitsregel M) — Anlass war der Abschluss der Punkt-53-Untersuchung (Backlog Fassung 36). Kein Inhalt geändert, kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.35 gehoben.

> **Was Fassung 0.34 ändert (22.8.2026, morgens):** Nur Kopf-Zeitstempel angeglichen (Arbeitsregel M). Kein Inhalt geändert, kein Verfassungsartikel geändert, keine neue Arbeitsregel. Blueprint auf 0.34 gehoben.

> **Was Fassung 0.33 ändert (21.8.2026, abends):** Nur der Kopf-Zeitstempel wurde auf die aktuelle Ablesung gebracht, damit alle drei aktiven Dokumente dieselbe Uhrzeit tragen (Arbeitsregel M) — Anlass war der Bau von Punkt 54, `CLAUDE.md` mit Auslöser bei Sitzungsstart (Backlog Fassung 34). **Kein Inhalt hier geändert, kein Verfassungsartikel geändert, keine neue Arbeitsregel.** Blueprint auf 0.33 gehoben. *(`CLAUDE.md` ist eine Datei für den Code-Bereich, keine Regel — die Arbeitsregeln in Abschnitt 2c bleiben die Quelle, `CLAUDE.md` verweist auf sie.)*

> **Was Fassung 0.32 ändert (21.8.2026, nachmittags):** Nur der Kopf-Zeitstempel wurde auf die aktuelle Ablesung gebracht, damit alle drei aktiven Dokumente dieselbe Uhrzeit tragen (Arbeitsregel M) — Anlass war die Aufnahme von `pruefe.py` ins Repo und die Anlage der beiden Muster (Backlog Fassung 33). **Kein Inhalt hier geändert, kein Verfassungsartikel geändert, keine neue Arbeitsregel.** Blueprint auf 0.32 gehoben.

> **Was Fassung 0.31 ändert (21.8.2026, morgens):** **Eine Berichtigung im Text der Arbeitsregel F.** Für die laufende Pflicht, das Onboarding-Dokument am Ende eines Arbeitstags und vor jeder Chat-Übergabe zu aktualisieren, stand dort `PROJEKT-STATUS.md` — seit dem 15.8. eine Archivdatei. Sie heisst jetzt `STAND.md`, mit dem Zusatz „(bis 15.8. in `PROJEKT-STATUS.md`, seither Archiv)". Die zweite Fundstelle in Abschnitt 2c — die Namensklärung vom 31.7. — verweist nur rückblickend und bleibt unverändert. Kopf-Zeitstempel auf die Ablesung vom 21.8., 05:50 Uhr gebracht, damit alle drei aktiven Dokumente dieselbe Uhrzeit tragen. **Kein Verfassungsartikel geändert, keine neue Arbeitsregel.** Blueprint auf 0.31 gehoben. *(Zu Arbeitsregel M: `pruefe.py` ist vor dieser Lieferung gelaufen, aber erst nach einem Handupload durch Ondo — es liegt nicht im Repo. Einzelheiten im Backlog, Fassung 32.)*

> **Was Fassung 0.30 ändert (20.8.2026, mittags):** Nur der Kopf-Zeitstempel wurde auf die aktuelle Ablesung gebracht, damit alle drei aktiven Dokumente dieselbe Uhrzeit tragen (Arbeitsregel M) — Anlass war der Teilbefund zu Punkt 53 (Backlog Fassung 31). **Kein Inhalt hier geändert, kein Verfassungsartikel geändert, keine neue Arbeitsregel.** Blueprint auf 0.30 gehoben.

> **Was Fassung 0.29 ändert (20.8.2026, morgens):** Nur der Kopf-Zeitstempel wurde auf die aktuelle Ablesung gebracht, damit `STAND.md`, Backlog und Blueprint dieselbe Uhrzeit tragen (Arbeitsregel M) — Anlass war der Abschluss von Punkt 54 und die feste Verankerung des Raw-Link-Blocks (Backlog Fassung 30). **Kein Inhalt hier geändert, kein Verfassungsartikel geändert, keine neue Arbeitsregel.** Blueprint auf 0.29 gehoben.

> **Was Fassung 0.28 ändert (16.8.2026, nachmittags):** Nur der Kopf-Zeitstempel wurde auf die aktuelle Ablesung gebracht, damit `STAND.md`, Backlog und Blueprint dieselbe Uhrzeit tragen (Arbeitsregel M) — Anlass war die Berichtigung des Widerspruchs zum ersten Hochladen in `STAND.md` und im Backlog (dort Fassung 29). **Kein Inhalt hier geändert, kein Verfassungsartikel geändert, keine neue Arbeitsregel.** Blueprint auf 0.28 gehoben.

> **Was Fassung 0.27 ändert (16.8.2026, vormittags):** **Punkt 46 ist gebaut** — Claude Code arbeitet auf Ondos Surface Go, das Hochladen von Hand soll damit entfallen. **Bewährt ist es noch nicht:** Das erste Hochladen steht aus. Dazu ein Fund gegen die Buchführung von Chat 16 — drei technische Angaben in Punkt 46 waren falsch und sind mit Vermerk berichtigt. **Zwei Protokolleinträge. Kein Verfassungsartikel geändert, keine neue Arbeitsregel.**

> **Was Fassung 0.26 ändert (15.8.2026, spätabends):** **Eine widerlegte Aussage hat die Dokumententrennung überlebt** und stand in `STAND.md`, der Datei, die nur Gültiges enthalten soll. Gefunden über das Kontrollexamen von Chat 18. Ein Protokolleintrag. **Kein Verfassungsartikel geändert.**

> **Was Fassung 0.25 ändert (15.8.2026, abends):** **Ein Formfehler, von Ondo gefunden — der dritte dieser Art in zwei Tagen.** Chat 17 hat den Aufbau der Übergabemappe geändert: Teil A und Teil B standen nicht im Codeblock, und die Bedeutung der Teile D bis G wich vom bewährten Muster ab. **Beides ungeprüft von Chat 16 übernommen, das seinerseits von Chat 15 übernommen hatte.** Ein Protokolleintrag. **Kein Verfassungsartikel geändert.**

> **Was Fassung 0.24 ändert (15.8.2026, abends):** **Punkt 48 gebaut** (seit 30.8.2026 in `BACKLOG-ARCHIV.md`) — der Verlustbeweis prüft jetzt auch Struktur und Reihenfolge; die Lücke fanden ChatGPT und Gemini unabhängig voneinander, Claude hatte sie nicht gesehen. **Drei Entscheidungen Ondos**, alle drei berichtigen eine Annahme Claudes: der 20. August ist keine Frist · die Reihenfolge der Arbeiten wird durch neue Punkte nicht geändert · Entparken ist Claudes Arbeit und wird je Eintrag am Grund geprüft. **Kein Verfassungsartikel geändert.**

> **Was Fassung 0.23 ändert (15.8.2026, nachmittags):** **Punkt 18 ist fertig.** Auch Backlog und Blueprint sind getrennt; dieses Dokument enthält nur noch, was gilt. **Das Entscheidungs-Protokoll steht ab jetzt in `BLUEPRINT-PROTOKOLL.md`** und wird nur auf Zuruf gelesen — dort stehen auch die neuen Einträge dieser Fassung. **Verfassung und Arbeitsregeln bleiben Pflichtlektüre**, sie wandern ausdrücklich nicht ins Archiv. **Beschluss Ondo: im Kontrollexamen künftig alle Fangfragen**, keine feste Zahl. **Kein Verfassungsartikel geändert, keine neue Arbeitsregel.**

> **Was Fassung 0.22 ändert (15.8.2026, mittags):** **Punkt 18 ist zur Hälfte gebaut** — `PROJEKT-STATUS.md` ist in `STAND.md` und zwei Chronikdateien getrennt, **nichts gelöscht, nur verschoben**, mit maschinellem Verlustbeweis. **Punkt 45 ist gebaut.** Dazu drei Protokolleinträge und eine Berichtigung an Fassung 0.21: Die Einträge vom 15.8. standen vor denen vom 14.8., und die Zeile „auf 0.21 gehoben" trug das falsche Datum. **Kein Verfassungsartikel geändert, keine neue Arbeitsregel.**

> **Was Fassung 0.21 ändert (eingetragen 15.8.2026, 07:30 Uhr):** Zwei Formfehler von Chat 16, von Ondo gefunden: **der Aufbau von Übergabemappe und Abnahme wurde ohne Zustimmung geändert**, und **das Kontrollexamen wurde gekürzt, obwohl die Kürzung erst nach Punkt 18 gilt.** Drei Protokolleinträge. **Kein Verfassungsartikel geändert, keine neue Arbeitsregel** — die Regeln, die verletzt wurden, gab es bereits.






>
>
>
>
>
>
>
>
>
>
>

> **Was Fassung 0.20 änderte (14.8.2026, spätabends):** **Die Rohdaten sind zum ersten Mal ausgewertet** — möglich geworden durch Punkt 44. **Bei keinem der beiden Gehirne ist bewiesen, dass es besser ist als jemand, der immer 50 % sagt.** Die Verzerrung durch geparkte Einträge betrifft **beide** Gehirne, nicht nur eines. Drei Protokolleinträge. **Kein Verfassungsartikel geändert, keine neue Arbeitsregel.**
> **Was Fassung 0.19 änderte (14.8.2026, abends):** **Backlog-Punkt 44 ist gebaut** — der erste der fünf Beschlüsse steht. Dazu drei Berichtigungen an Fassung 0.18: Der Abschnitt 10 führte **Punkt 18 weiter als offene Frage**, obwohl er am selben Tag beschlossen wurde — geschlossen. Aus „drei Regeländerungen" werden **zwei Änderungen und eine Bestätigung**. Und **Punkt 46 war ein Doppeleintrag zu Backlog-Punkt 8**, dessen Kostenangabe zum Wochen-Limit dabei verlorenging. Vier Protokolleinträge. **Kein Verfassungsartikel geändert, keine neue Arbeitsregel.**
> **Was Fassung 0.18 änderte (14.8.2026, nachmittags):** **Die fünf Beschlüsse der Grundsatzbesprechung** sind eingetragen — Messdaten-Export ohne Schlüssel, Trennung von Stand und Chronik, ein Ort je Tatsache, Claude Code auf dem Tablet, Selbsttest für die App. **~~Drei~~ ZWEI Regeländerungen sind beschlossen, treten aber erst nach der Trennung der Dokumente in Kraft** *(berichtigt am 14.8. abends: der dritte Aufzählungspunkt hält fest, was unverändert bleibt — eine Bestätigung ist keine Änderung)*. Kein Verfassungsartikel geändert.
> **Was Fassung 0.17 änderte (14.8.2026, früh):** **`CODE_VERSION` ist entschieden** — sie ist ein reines Lieferkennzeichen und wird ausnahmslos hochgezählt; der Schnitt in der Messreihe wird am **Fehlen** des Feldes `codeVersion` erkannt, nicht an seinem Wert. **Ondos Entscheidung, die Sammlung nach dem nächsten Prüflauf zu pausieren**, ist eingetragen — mit dem Hinweis, dass Backlog-Punkt 3 dadurch blockiert ist. **Die Drei-Ebenen-Trennung ist an beiden Stellen als erledigt geschlossen** (Abschnitt 5 und 10); sie stand seit dem 13.8. in `Ondo-Core-Architektur.md` 0.4. Sechs Protokolleinträge. **Kein Verfassungsartikel geändert, keine neue Arbeitsregel.**
> **Was Fassung 0.16 änderte (13.8.2026):** **Die Übergaberegel hat jetzt eine eigene Fassung für ChatGPT** (Backlog-Punkt 7, beschlossen am 30.7., gebaut am 13.8.) — neuer Abschnitt 2d. **Die Feststellung aus 0.15, die falschen Anpfiffzeiten stammten nicht aus dem Programm, ist teilweise widerlegt** und im Protokoll berichtigt: Das Programm verändert keine Zeit, kann sie aber an das falsche Spiel hängen. Dazu die zehnte Fehlerart des Schiedsrichters und die Feststellung, dass ein Prüfer selbst gemessen werden muss. Fünf Protokolleinträge. **Kein Verfassungsartikel geändert, keine neue Arbeitsregel.**
> **Was Fassung 0.15 änderte (9.8.2026):** **Die Spielliste ist Messwerkzeug, nicht Messgegenstand — das ist jetzt festgehalten und angewandt.** Sie hat seit v19.8.1 eine eigene Rolle und ein eigenes Modell; Arbeitsregel J steht dem nicht entgegen. Dazu die Feststellung, dass die falschen Anpfiffzeiten nicht aus dem Programm stammen. Vier Protokolleinträge. **Kein Verfassungsartikel geändert, keine neue Arbeitsregel.**
> **Was Fassung 0.14 änderte (9.8.2026):** **Verlängerte Spielformate gehören nicht in die Messreihe** — festgehalten am Fall Leeds – RB Leipzig, der geparkt wurde. Dazu die Feststellung, dass die Kalibrierungszahl an einem einzigen Tag um drei Prozentpunkte springen kann. Drei Protokolleinträge. **Kein Verfassungsartikel geändert, keine neue Arbeitsregel.**
> **Was Fassung 0.13 änderte (9.8.2026):** **Der Schnitt in der Messreihe bei „beide treffen" ist gebaut und liegt bei `beta.html` v19.8.0.** Werte davor und danach sind bei diesem Markt nicht vergleichbar. Ab v19.8.0 trägt jeder Log-Eintrag die Codeversion, unter der er entstanden ist; Einträge ohne dieses Feld stammen aus der Zeit vor dem Schnitt. Vier Protokolleinträge. **Kein Verfassungsartikel geändert, keine neue Arbeitsregel.**
> **Was Fassung 0.12 änderte (8.8.2026):** **Neue Arbeitsregel M — kein Dokument ohne maschinelle Vorabprüfung.** Ein Protokolleintrag dazu. **Kein Verfassungsartikel geändert.**
> **Was Fassung 0.11 änderte (8.8.2026):** **Neue Arbeitsregel L — Bauen vor Aufnehmen** (Beschluss Ondo). Ein Protokolleintrag dazu. Kein Verfassungsartikel geändert.
> **Was Fassung 0.10 änderte (8.8.2026):** **Arbeitsregel K ist um den Beschluss zu frischen Prüfer-Chats ergänzt** (Ondo, 8.8.). Ein Protokolleintrag dazu. Kein Verfassungsartikel geändert.
> **Was Fassung 0.9 änderte (7.8.2026):** Eine neue **Arbeitsregel K (Bericht statt Datei)** in Abschnitt 2c, von Ondo am Abend des 7. August beschlossen. Ein Protokolleintrag dazu. **Kein Verfassungsartikel geändert.** *Hinweis zur Vollständigkeit: Der Protokollabschnitt enthält für den 7. August nur diese eine Entscheidung. Die übrigen Vorgänge des Tages — v19.7.8, die erfundene Spielliste, die widerlegte Ortszeit-Erklärung — stehen in `PROJEKT-STATUS.md` und `Ondo-Control-Backlog.md`; ob sie zusätzlich hierher gehören, ist Ondos offene Entscheidung.*
> **Was Fassung 0.8 änderte (6.8.2026):** **Arbeitsregel J ist von Ondo ausdrücklich bestätigt** und damit nach Artikel 9 in Kraft. Protokolleinträge für den Abend des 5. August und für den 6. August nachgetragen — darunter der Beschluss, den Auftragstext bei „beide treffen" umzuformulieren, und die Entscheidung gegen eine rückwirkende Anpassung (**der Schnitt**). Kein Verfassungsartikel geändert.
> **Was Fassung 0.7 änderte (5.8.2026):** Protokolleinträge für den 5. August nachgetragen — darunter die **Beantwortung von Test A**, der erste fehlerfreie Prüflauf des Projekts und zwei neue Beobachtungen (verkürzte Spielzeit, systematisch falsche Anpfiffzeiten). Grenze 6 um einen Beleg ergänzt. Kein Verfassungsartikel geändert.
> **Was Fassung 0.6 änderte (4.8.2026):** Eine neue Arbeitsregel J (Korrekturfaktor gilt nur für sein Modell), entstanden aus Ondos Frage. Protokolleinträge für den 4. August nachgetragen — darunter die **Rücknahme von Punkt 0a**, der Denkfehler bei der Fehlerbehandlung und die Beantwortung der Lite-Frage vom 29. Juli. Zwei offene Fragen ergänzt. Kein Verfassungsartikel geändert.
> **Was Fassung 0.5 änderte (3.8.2026):** Der Namenskonflikt um „Regel G" ist entschieden und der Kasten in Abschnitt 2c entfällt — die Vorschrift zur Chat-Übergabe heißt jetzt **Übergaberegel**. Protokolleinträge für den 3. August nachgetragen. Zwei offene Punkte geschlossen. Kein Verfassungsartikel geändert.
> **Was Fassung 0.4 änderte (31.7.2026):** Drei neue Arbeitsregeln in Abschnitt 2c (G Kostenregel, H Belegen statt herleiten, I Prüfen vor der Behauptung „veraltet"). Protokolleinträge für den 30. und 31. Juli nachgetragen. Eine offene Frage ergänzt. Kein Verfassungsartikel geändert.
## 9. Entscheidungs-Protokoll

| Datum | Entscheidung |
|-------|--------------|
| 4.7.2026 | Projektstart. Arbeitstitel "Ondo Control". |
| 4.7.2026 | Erstes Modul: Wett-Analyse. |
| 4.7.2026 | Verfassung (Art. 1–13) als Fundament übernommen. |
| 4.7.2026 | Getestet & bestätigt: Handy-App-Werkzeug ohne Internet & ohne dauerhaften Speicher. |
| 4.7.2026 | Nächster Schritt beschlossen: echte Web-App (Phase 2). |
| 4.7.2026 | Grundsatz: keine automatischen Wetten/Einzahlungen — nur Analyse + Freigabe. |
| 4.7.2026 | Tipico-Startbilanz erfasst: eingezahlt 30 €, Stand 19,76 € (−10,24 €). |
| 5.7.2026 | Web-App live auf GitHub Pages (gratis). |
| 5.7.2026 | Getestet & bestätigt: kostenlose Spielplan-Quellen liefern in der K.o.-Phase nur Platzhalter statt echter Teamnamen. |
| 5.7.2026 | Blueprint v0.2: Vision erweitert, Charta ergänzt, Artikel 14 + Qualitätsstandard aufgenommen. |
| 5.7.2026 | Arbeitsmodus: EIN Master-Blueprint, beide KIs prüfen Ideen, die beste Lösung gewinnt. |
| 5.7.2026 | Modul-Reihenfolge: Wetten bleibt Pilot; Kern wird generisch gebaut; Organisation = Modul 2. |
| 5.7.2026 | Architektur-Konvergenz: Modellunabhängigkeit über EINE Tür (askBrain + Provider-Register). Begriff geeinigt: **Reasoning Orchestrator**. Regeln werden im Code durchgesetzt, nicht nur im Prompt. |
| 5.7.2026 | Beschlossen: Vertrauens-STUFEN (Hoch/Mittel/Niedrig + Begründung) statt Prozentwerte (Artikel 14). Zwei Denkmodi zum Start. |
| 5.7.2026 | Zukunfts-Architektur (nicht V1): Observation Layer und Strategy Layer. |
| 5.7.2026 | ChatGPTs drei Prinzipien übernommen: Wahrheit vor Geschwindigkeit · Verständnis vor Antwort · Verbesserung vor Perfektion. |
| 5.7.2026 | Migrationsplan: v14 askBrain/Provider → v15 Antwort-Schema + Vertrauensstufen → v16 Regel-Liste → v17 Memory-Export/Import. |
| 6.7.2026 | v14 live & abgenommen. askBrain bewusst auf v15+ verschoben — Praxis vor Papier. |
| 6.7.2026 | Rollen final: Claude = Hauptentwickler & Co-Architekt · ChatGPT = Co-Architekt, Reviewer · Ondo = **Product Owner**. Grundsatz: Wichtigste Quelle neuer Funktionen ist die tägliche Nutzung des Product Owners. |
| 6.7.2026 | Neue Architekturregeln: Zwei-Probleme-Regel · Stabilitätsregel · Aktivität ≠ Fortschritt. *(Seit 29.7. gesammelt in Abschnitt 2c.)* |
| 6.7.2026 | Zukunftsbausteine dokumentiert: **Decision Ledger**, **Knowledge Ledger**, **Nutzungs-Transparenz**. |
| 6.7.2026 | Neurahmung: Ondo Control ist kein "KI-Projekt", sondern ein **Entscheidungsunterstützungssystem**. |
| 6.7.2026 | **Gründungszustand erreicht.** Architektur-Stopp. Auftrag: 1. Benutzen · 2. Beobachten · 3. Dokumentieren. |
| **— ab hier nachgetragen am 29.7.2026 —** | |
| 7.7.2026 | v15/v16: Antwort-Deckel zu klein und iOS-Statusleisten-Fehler behoben. Beide Fehler von Ondo im Alltag gefunden. |
| 7.7.2026 | **Wichtigster Fund der Sammelphase (Ondo):** „Willkürliche Empfehlungen" nachgewiesen — Schweiz–Kolumbien mit Seitenwechsel ohne ein Wort dazu, und Argentinien zu Quote 1.15, das tags zuvor selbst verworfen worden war. Methode: dieselbe Analyse mehrfach laufen lassen (Konsistenz-Test). |
| 7.7.2026 | v17, drei Reparaturen daraus: **Konsistenz-Gedächtnis** (jedes Gehirn bekommt seine letzten 6 eigenen Tipps; Seitenwechsel nur mit ausdrücklicher „Änderung:"-Begründung) · **kein Tipp-Zwang** · **Value-Schwelle** unter 1.30. Damit ist der Ursprung von Sonnets späterer Enthaltsamkeit dokumentiert: **Es ist ein Feature, kein Defekt.** |
| 9.7.2026 | **Kostenkorrektur.** API-Guthaben nach vier Tagen leer statt der angekündigten „Wochen bis Monate". |
| 9.7.2026 | **Doppelzahlung erkannt:** Pro-Abo für den Chat und API-Guthaben für die App. |
| 9.7.2026 | **Artikel-8-Verstoß durch Claude:** v18 wurde gebaut, obwohl nur ein Kommentar bestellt war. Daraus die Ergänzung zu Artikel 8. |
| 10.7.2026 | **Beta-Zweig eingerichtet:** v17 bleibt unangetastete stabile Version, v18 läuft als `beta.html` mit getrenntem Speicher. |
| 10.7.2026 | **Duell beschlossen (Ondo):** Beide Gehirne werden finanziert und treten gegeneinander an — entschieden wird durch Zahlen, nicht durch Meinungen dreier KIs. |
| 10.7.2026 | **ListModels-Discovery statt fester Modellnamen.** Lehre: Modellnamen nicht raten, sondern das Konto fragen. |
| 10.7.2026 | **Beförderungskriterien Beta→Stabil:** (a) Kosten pro Analyse · (b) technische Fehlerrate · (c) Trefferquoten-Differenz bei ≥15 bewerteten Tipps pro Gehirn · (d) Datenintegrität · (e) Kaskaden-Stabilität *(Gemini)* · (f) Schiedsrichter-Validierung mit **Null-Fehler-Toleranz** *(Gemini)* · (g) Antwortkonsistenz durch Wiederholungsläufe *(ChatGPT)*. |
| 15.7.2026 | **Erster Schiedsrichter-Fehler mit Statistikfolgen.** Regel: Standard-Märkte zählen nach 90 Minuten; **Ausnahme: Tipps auf „kommt weiter" zählen bis zum Schluss** *(Korrektur von Ondo)*. |
| 15.7.2026 | DeerFlow 2.0 geprüft → Zukunftsregal. Kollidiert mit Grenze 1, fällt durch die Zwei-Probleme-Regel. |
| 16.7.2026 | **PROJEKT-STATUS.md eingeführt.** Chat-Übergabe erstmals kontrolliert getestet — bestanden. |
| 17.7.2026 | **Archivierungsfehler behoben:** Die Lernkette **Evidence Ledger → Decision Ledger → Observation Layer** war nie protokolliert worden. Reihenfolge fixiert, Bestätigungspflicht nach Artikel 9. |
| 18.7.2026 | **Quotentest gegen Tipico (Ondo):** Vier von vier KI-Quoten zu hoch. Alle Fehler in dieselbe Richtung, also Schein-Value. |
| 22.7.2026 | **Schiedsrichter urteilt nicht-deterministisch.** Abgefangen durch Ondos manuelle Bestätigung (Art. 8). |
| 23.7.2026 | **Ursache der falschen Quoten technisch geklärt** → neue Grenze 5. |
| 23.7.2026 | **Richtungswechsel (Ondo): Die Beta wird vom Wett-Berater zum Messgerät.** Prozentangaben statt Quoten · **Kalibrierung als Hauptkennzahl** *(ChatGPT)* · die KI nennt ein Ergebnis, der Code leitet die Märkte deterministisch ab *(Gemini)* · Schiedsrichter-Logik in festen Code *(Gemini)*. **Bewusst zurückgestellt: Value-Rechnung, echte Quoten, weitere Sportarten.** |
| 23.7.2026 | **Ondo-Control-Backlog.md eingeführt.** Abgrenzung: Architektur lebt ausschließlich in Blueprint und Ondo-Core, Aufgaben und Ideen ausschließlich im Backlog. |
| 23.7.2026 | Übergabe-Regel festgestellt: Raw-Links funktionieren nur bei Claude. *(Am 30.7. überholt.)* |
| 25.7.2026 | **Arbeitsregel D** (ein negativer Einzelversuch beweist keine Unmöglichkeit). |
| 25.7.2026 | **Weg C beschlossen:** nur gut dokumentierte Wettbewerbe vorhersagen → Grenze 6. Dazu ChatGPTs Umformulierung: **Der Schiedsrichter soll nicht suchen, sondern prüfen** — nicht „finde Spiel X", sondern „hier sind Wettbewerb, Datum, Heim, Gast — bestätige nur, wenn alle vier übereinstimmen". *(Vermerk 31.7.: bis heute nicht gebaut. Der Beschluss stand nur hier und nie im Backlog — genau der Fall, gegen den Arbeitsregel F gemacht wurde. Jetzt als Backlog-Punkt E eingetragen.)* |
| 28.7.2026 | **Arbeitsregel E** (Auswählen ist eine Entscheidung, Ablesen nicht). |
| 28.7.2026 | **Ende der sinnvollen Automatik-Reparaturen benannt** *(ChatGPT und Gemini einig)*: Weitere Absicherungen im Code nur noch, wenn dieselbe Fehlerart mehrfach unabhängig auftritt. Begründung: Ondos manuelle Bestätigung hat bisher **jeden** Fehler gefangen, den die Automatik durchgelassen hat. |
| 29.7.2026 | **Arbeitsregel F** (Keine Lieferung ohne Buchführung) von Ondo angenommen. |
| 29.7.2026 | Blueprint auf Version 0.3 gehoben, Protokollrückstand vom 7. bis 28. Juli nachgetragen. |
| **— ab hier nachgetragen am 31.7.2026 —** | |
| 30.7.2026 | **Übergabe an die Prüfer neu geregelt.** GitHub Pages wandelt Markdown in HTML um; ChatGPT kann die Repo-Dateien über `ondo-control.github.io/...html` lesen. Prüfer bekommen künftig **Links statt Anhänge**. Der Sperrvermerk für Übergabemappen gilt dadurch **verschärft**. Gegenprobe mit Gemini steht aus. |
| 30.7.2026 | **Handgeschriebene Projektzusammenfassungen in Übergaben sind zu unterlassen.** ChatGPTs eigene Mappe war an sechs Stellen veraltet und hätte richtige Antworten als falsch gewertet. Eine Übergabe verweist auf die Dokumente, sie fasst sie nicht nach Gedächtnis zusammen. |
| 30.7.2026 | **Achte Fehlerart (Ondos UEFA-Abgleich):** Zwei von sieben Endständen aus der Champions-League-Qualifikation falsch, obwohl alle sechs Absicherungen „in Ordnung" meldeten. **Die Fehler stammen vom Werkzeug, nicht vom Wettbewerb.** → Grenze 7. |
| 30.7.2026 | **ChatGPTs Architekturantwort: Formvalidierung statt Inhaltsvalidierung.** Zu übernehmen: Vertrauensklassen statt binär gefunden/nicht gefunden · Regressionstest mit den 13 Ergebnissen als feste Prüfbibliothek. Zurückgestellt: zweite unabhängige Quelle (bricht die Zwei-Probleme-Regel). |
| 31.7.2026 | **Test A beschlossen (Ondo).** Die Gehirne geben zusätzlich das Wort ja/nein aus, damit sichtbar wird, welche Frage jedes beantwortet. Weg A (erst messen) wurde gegenüber Weg B (sofort ändern) gewählt. Kein Eingriff ins Rechnen. |
| 31.7.2026 | **Kennzahl „Entschlossenheit" beschlossen (Ondo).** Muss vor dem ersten Lernschritt stehen. *Verfahrensvermerk: Ein früherer Chat hatte den Status eigenmächtig auf „beschlossen" gesetzt — Verstoß gegen Art. 8, zurückgesetzt und erst nach Ondos Zustimmung erneut gesetzt.* |
| 31.7.2026 | **Widerspruchsquote (Backlog 0b) zurückgestellt.** Sie würde nicht die Gehirne messen, sondern eine unklare Formulierung im Auftragstext. |
| 31.7.2026 | **Rückblick-Block: Vorschlag „entfernen" zurückgezogen, Ondo entscheidet anders.** Der Block ist das Konsistenz-Gedächtnis vom 7.7. und damit eine belegte Reparatur, keine Schwachstelle. **Beschlossen: Block behalten, die echten Endstände einsetzen, wo sie vorliegen, und die Zeilenform so ändern, dass getippt und wirklich in jeder Zeile getrennt stehen.** |
| 31.7.2026 | **Neunte Fehlerart: erfundene 0:0.** Vier Spiele in Folge 0:0 aus derselben Quelle, Lech Poznań – Aarhus zum dritten Mal ein anderes Ergebnis, Breidablik – Drita im selben Datensatz 0:0 und 0:1. **Schwerer als alle bisherigen, weil keine einzige Warnung anspringt.** → Grenze 7 erweitert. |
| 31.7.2026 | **Beförderung Beta→Stabil ausdrücklich gesperrt.** Kriterium (f) verlangt Null-Fehler-Toleranz; dazu vier weitere offene Punkte. Einzelheiten in `PROJEKT-STATUS.md`. |
| 31.7.2026 | **Arbeitsregel G (Kostenregel)** von Ondo angenommen. |
| 31.7.2026 | **Arbeitsregeln H (Belegen statt herleiten) und I (Prüfen vor der Behauptung „veraltet")** aufgenommen. |
| 31.7.2026 | **Übergabe-Protokoll eingeführt** (Ondo): Tabelle in `PROJEKT-STATUS.md` — wer an wen, welches Verfahren, wie viele Kontrollfragen richtig. Zweck: Wenn später etwas fehlt, sieht man, in welcher Übergabe es verloren ging. |
| 31.7.2026 | **Befund des Besitzers: drei Tage ohne Codelieferung.** Zuletzt gebaut wurde v19.6 am 28.7.; seitdem nur Dokumente. Daraus die Erweiterung von Arbeitsregel C und Backlog-Punkt 18 (die Dokumente selbst auf Diät setzen). |
| 31.7.2026 | Blueprint auf Version 0.4 gehoben. |
| **— ab hier nachgetragen am 3.8.2026 —** | |
| 3.8.2026 | **Namenskonflikt entschieden (Ondo):** Die Vorschrift zur Chat-Übergabe heißt **Übergaberegel**. „Arbeitsregel G" meint ausschließlich die Kostenregel. |
| 3.8.2026 | **Sprachkürzung der Beta abgelehnt — vorerst (Ondo):** *„solange es geht dreisprachig bauen; wenn es zu viel wird, können wir auf diese Idee zurückgreifen."* Ausdrücklich keine endgültige Ablehnung → Backlog-Punkt 19, Status Idee. |
| 3.8.2026 | **v19.7 gebaut und ausgeliefert** — A, 0a, 1 und D in einer Lieferung. Erste Codelieferung seit dem 28. Juli. Syntax-Check bestanden, 175 Sprachschlüssel in DE/FR/EN identisch, Trockentest gegen Ondos Sicherung. |
| 3.8.2026 | **Beim Bauen von 0a gefunden:** Die App fragte das Google-Konto nie nach stärkeren Modellen — der Filter ließ nur Namen mit „flash" durch. Der Schiedsrichter benutzte dasselbe Modell wie das zweite Gehirn, mangels Alternative. |
| 3.8.2026 | **Zugangsschlüssel im Klartext in der Sicherungsdatei festgestellt.** Ondo hat beide Schlüssel neu erzeugt und die alten deaktiviert. Die Sicherung darf nie an Prüfer, an Berichte oder ins Repo. |
| 3.8.2026 | **Hochlade-Verfahren als Standard (Claude, von Ondo angenommen):** Zu ändernde Dateien werden hochgeladen statt aus dem Gedächtnis neu ausgeschrieben. Ersparnis grob ein Viertel eines Chats je Code-Lieferung. Erst dadurch passten Code und Buchführung am 3.8. in denselben Chat. |
| 3.8.2026 | **Begründungszwang bei Seitenwechsel** aus dem Beobachtungsteil zu einem entscheidbaren Punkt erhoben (Ondo) → Backlog-Punkt 20. |
| 3.8.2026 | Blueprint auf Version 0.5 gehoben. |
| **— ab hier nachgetragen am 4.8.2026 —** | |
| 4.8.2026 | **Punkt 0a gescheitert und zurückgenommen** (v19.7.3). Drei Anläufe, rund 30 vergebliche Anfragen: falsche Schnittstelle (`deep-research-pro-preview`), ein Filter, der gespeicherte Modelllisten nicht erfasste, und ein **Musikmodell** (`lyria-3-pro-preview`), hereingekommen über das Wort „pro". Der Schiedsrichter läuft wieder mit Flash. **Ausdrücklich festgehalten: gestrichen, aber nicht widerlegt** — kein Anlauf hat je ein starkes Modell antworten lassen, und beide Prüfer stimmten dem Streichen zu, ohne von der kostenlosen Preisstufe zu wissen (Art. 14). |
| 4.8.2026 | **Denkfehler protokolliert:** Aus dem Satz „eine Absicherung, die nur gegen vorhergesehene Störungen hilft, ist keine" wurde die Regel „jeder unbekannte Fehler heißt: nimm das nächste Modell". Falsch — ein erschöpftes Kontingent verlangt Anhalten. **Die Reparatur hat den Schaden vergrößert.** Es ist derselbe Denkfehler, den wir dem Schiedsrichter vorwerfen: eine unklare Lage in falsche Sicherheit übersetzen, statt sie als unklar zu melden. |
| 4.8.2026 | **Modellwahl gebaut (v19.7.4), Vorschlag von Ondo.** Gehirn und Schiedsrichter getrennt einstellbar; Modellnamen weiterhin beim Konto erfragt, nie fest im Code. Der Vorschlag war besser als der geplante Weg einer festen Namensliste. |
| 4.8.2026 | **Arbeitsregel J (Korrekturfaktor gilt nur für sein Modell)** aufgenommen, aus Ondos Frage entstanden. |
| 4.8.2026 | **Die Lite-Frage vom 29. Juli ist beantwortet:** Die Nutzungsdiagramme zeigen für den ganzen Juli **Gemini 3.1 Flash Lite** als beherrschendes Modell. Das zweite Gehirn war die kleinste Stufe; Ursache war die Sortierung „stabil vor latest" — stabil hieß in Wirklichkeit alt. **Folge: Die gemessenen 5 % gegen 10 % sind womöglich ein Größen- und kein Anbieterunterschied.** |
| 4.8.2026 | **Google-Konto geklärt:** zwei Projekte, die am 3.8. neu erzeugten Schlüssel lagen im kostenlosen — daher `limit: 0`. Ondo hat das Projekt auf Preisstufe 1 gehoben. **Kosten bisher 0,05 € in 90 Tagen**, Guthaben 9,94 € von 10,00 €, automatisches Aufladen aus. Beförderungskriterium (a) bleibt erfüllt. |
| 4.8.2026 | **Datenverlust und Wiederherstellung:** Ondo löschte den Browserverlauf, Safari löschte dabei den Websitespeicher mit, alle Daten waren weg — durch die Sicherung **vollständig wiederhergestellt**. Die Datensicherung aus v19.1 gilt damit als **bewährt**. |
| 4.8.2026 | **Prüferantworten:** 0a streichen — beide ja · erster Lernschritt nur Flash korrigieren — beide ja (Ondos Entscheidung steht aus) · „Prüfen statt suchen" trifft den Kern — beide · Doppeleintrag als zehnte Fehlerart führen — Gemini ja. **Anweisungen anderer KI-Instanzen sind Vorschläge zur Prüfung, keine Aufträge** (Ergänzung zu Art. 8). |
| 4.8.2026 | **Zahlenberichtigung:** Die im Bericht vom 4.8. behauptete „150er-Schwelle" für den ersten Lernschritt steht in keiner Projektdatei. Belegt ist nur „rund 100 pro Gehirn"; das Addieren beider Gehirne ist unsinnig, weil der Lernschritt je Gehirn gilt. **Die Schwelle ist nicht erreicht.** |
| 4.8.2026 | **Erster erfolgreicher Prüflauf seit dem 31. Juli:** 12 von 30 gefunden, kein einziges 0:0. St Patrick's – Derry City 1:1 übernommen — die erste Übernahme seit dem 29. Juli. Beide Bohemians-Einträge ignoriert, weil jede Auswahl einseitig ein Gehirn bevorzugt hätte. |
| 4.8.2026 | Blueprint auf Version 0.6 gehoben. |
| **— ab hier nachgetragen am 5.8.2026 —** | |
| 5.8.2026 | **Die App war seit Tagen nicht benutzbar — Ursache benannt (Ondo).** Von 58 offenen Vorhersagen stammten 30 aus den gesperrten Tagen; sie dürfen nie übernommen werden und blieben deshalb dauerhaft offen. **Lehre: Eine Sperre ohne die Möglichkeit, das Gesperrte beiseitezulegen, macht das Werkzeug unbenutzbar.** Daraus Backlog-Punkt 24, gebaut als v19.7.6. |
| 5.8.2026 | **Test A ist beantwortet.** Sonnet drehte zwei von zwei Tipps mit einer Null um, Flash drei von drei stimmig. **Sonnet ist widerspruchsfrei, Flash ist widerspruchsfrei, die Frage im Auftragstext ist zweideutig.** Der Befund vom 30./31. Juli ist damit bestätigt und keine Vermutung mehr. Der Vorbehalt vom 3.8. ist erledigt: Sonnets Muster ist unverändert scharf. **Ob und wie der Auftragstext umformuliert wird, entscheidet Ondo (Art. 8) — offen.** |
| 5.8.2026 | **Erster fehlerfreier Prüflauf des Projekts:** 14 von 14 gefunden, alle 14 von Claude per Websuche nachgeprüft, alle 14 richtig. Zehn übernommen, vier geparkt. Der Zweifel an Valur – Stjarnan vom 4.8. ist ausgeräumt — ein weiterer Beleg für Arbeitsregel D. |
| 5.8.2026 | **Neue Beobachtung: Das Spiel war kürzer als die Messgrundlage.** Zwei Como-Cup-Partien am 28.7. dauerten 45 Minuten; die App misst 90. **Keine Fehlerart des Schiedsrichters, sondern eine Lücke in der Spielliste — sie kennt keine Spiellänge.** Beide Spiele geparkt. Entscheidung Ondos steht aus. |
| 5.8.2026 | **Neue Beobachtung: Anpfiffzeiten systematisch neun Stunden zu früh.** Fünf von fünf UEFA-Spielen, jedes Mal derselbe Versatz. **Ursache nicht bekannt (Art. 11.)** Gefahr: Die Anpfiffzeit geht in die 2,5-Stunden-Regel ein — genau die Lage, in der am 31.7. die erfundenen 0:0 entstanden. Sofortmaßnahme ohne Code: an solchen Tagen erst spätabends prüfen. |
| 5.8.2026 | **Modellname je Vorhersage berichtigt (v19.7.6).** Der Aufruf benutzte das gewählte Modell, die Aufzeichnung nicht. **Nicht rückwirkend** — ältere Einträge tragen weiterhin einen womöglich falschen Namen. **Arbeitsregel J hängt daran.** |
| 5.8.2026 | **Das Datum der 0a-Rücknahme ließ sich nicht bestimmen.** Codekommentar 3.8., Dokumente 4.8. Statt zu raten wurde das Datum aus dem Kommentar entfernt; die Version v19.7.3 bleibt stehen (Art. 11). |
| 5.8.2026 | **Arbeitsregel J von Ondo ausdrücklich bestätigt** (20:10 Uhr). Damit nach Art. 9 in Kraft, nicht mehr nur eingetragen. Ondos Rückfrage, ob nicht 150 Ergebnisse nötig seien, beruhte auf einer falschen Zahl aus einem fehlerhaften Prüferbericht — belegt ist „rund 100 je Gehirn". |
| 5.8.2026 | **Beschlossen (Ondo): Der Auftragstext bei „beide treffen" wird eindeutig formuliert.** Test A hat bewiesen, dass die heutige Frage zweideutig ist. Noch nicht gebaut. → Backlog-Punkt F. |
| 5.8.2026 | **Rückwirkung abgelehnt — stattdessen der Schnitt.** Ondo wünschte zunächst, ältere Vorhersagen mit anzupassen, und hat die Entscheidung um 20:15 Uhr ausdrücklich an Claude delegiert. Entschieden wurde gegen das Umschreiben: **Altdaten bleiben unverändert**, alles vor dem Umbau gilt als „alte Frage", alles danach als „neue Frage", der Schnitt wird an der Versionsnummer festgemacht. Ausschlaggebend: Die 13 gesperrten Ergebnisse sind die Messlatte für den alten Auftragstext und wären nach einem Umschreiben wertlos. Ein Messinstrument, das seine Vergangenheit nachbessert, kann sie nicht mehr belegen. |
| 5.8.2026 | Blueprint auf Version 0.7 gehoben. |
| **— ab hier nachgetragen am 6.8.2026 —** | |
| 6.8.2026 | **Zweiter fehlerfreier Prüflauf in Folge:** 5 von 5 gefunden, alle fünf von Claude per Websuche gegengeprüft, alle fünf richtig. Eine Abweichung ohne Folgen für den Endstand: Halbzeitstand bei Fenerbahçe – Sturm Graz falsch gemeldet — der zweite Fall dieser Art nach AC Oulu am 5.8. Keine Fehlerart, Beobachtungspunkt. |
| 6.8.2026 | **Messstand nachgerechnet und aufgeholt: je 135 bewertete Aussagen.** Sonnet 5 % Abweichung, Flash 9 %; Trefferquoten 47 gegen 48 Prozent. Zwei unabhängige Rechenwege (Hand-Auswertung des KI-Log-Texts und Anzeige der App) stimmen in jeder Zeile überein. **Die Schwelle für den ersten Lernschritt — rund 100 je Gehirn — ist damit überschritten.** Der zweite Grund zum Verschieben besteht fort: Sonnet hat über 60 % nur 10 von 135 Aussagen. **Ondos Entscheidung steht aus.** |
| 6.8.2026 | **Test A steht bei 19 von 19**, und der Preis der Zweideutigkeit ist erstmals in beide Richtungen belegt: Sonnet verlor bei Ferencváros einen Punkt, der ihm zustand, und bekam bei Panathinaikos einen, der ihm nicht zustand. |
| 6.8.2026 | **Neue Beobachtung: Beide Gehirne schwanken bei identischer Frage.** Salzburg – Pafos wurde durch einen Doppeleintrag zweimal vorhergesagt; die Prozentzahlen wichen bei Flash in allen drei, bei Sonnet in zwei von drei Märkten ab, der Ergebnis-Tipp blieb gleich. Bisher war Nichtdeterminismus nur bei Flash dokumentiert. **Berührt die Hauptkennzahl.** → Backlog-Punkt 23. |
| 6.8.2026 | **Neue Beobachtung: Anpfiffzeiten am zweiten Tag falsch, aber mit anderem Muster.** Statt eines starren Neun-Stunden-Versatzes ein unterschiedlich großer zwischen null und drei Stunden. **Die Zeitzonen-Vermutung vom 5.8. erklärt das nicht; die Ursache bleibt unbekannt (Art. 11).** Gemeinsam ist beiden Tagen nur die Richtung: zu früh. |
| 6.8.2026 | **Neue Beobachtung: Die Spielliste fiel zweimal aus und erholte sich beim dritten Anlauf** (0 Spiele, dann 1, dann 10). **Nicht defekt, sondern unzuverlässig** — die Unterscheidung aus Arbeitsregel D. Nichts gebaut. |
| 6.8.2026 | Blueprint auf Version 0.8 gehoben. |
| **— ab hier nachgetragen am 7.8.2026 —** | |
| 7.8.2026 | **Arbeitsregel K (Bericht statt Datei) von Ondo beschlossen.** Prüfer bekommen künftig nur die geänderten Stellen mit Zeilennummer, altem und neuem Text und Begründung, davor einen festen Zusammenhangsblock, dahinter zwei bis drei geschlossene Fragen. Anlass: das belegte Leseverhalten beider Prüfer. **Ondos Rückfrage deckte auf, dass der Punkt ohne Zusammenhangsblock in einem neuen Prüfer-Chat unbrauchbar gewesen wäre.** Ausdrücklich **nicht** entschieden: ob die Prüfer neue Chats bekommen oder die bestehenden fortgeführt werden. |
| 7.8.2026 | Blueprint auf Version 0.9 gehoben. |
| 8.8.2026 | **Arbeitsregel K ergänzt (Beschluss Ondo): frische Prüfer-Chats ausserhalb des Projektordners.** Damit ist die bei K ausdrücklich offen gelassene Frage geschlossen. |
| 8.8.2026 | **Arbeitsregel L beschlossen (Ondo): Bauen vor Aufnehmen.** Jeder Chat arbeitet mindestens einen beschlossenen Punkt ab, bevor neue Ideen aufgenommen werden. Anlass: 39 Backlog-Punkte, sieben gebaut, sieben beschlossen und nicht gebaut. |
| 8.8.2026 | **Arbeitsregel M beschlossen: kein Dokument ohne maschinelle Vorabprüfung.** Anlass: vierzehn eigene Fehler Chat 12s an einem Vormittag, alle von Ondo gefunden — darunter drei erfundene Zeitstempel und ein Prüfskript, dessen Sollwert vom Geprüften stammte. |
| 8.8.2026 | Blueprint auf Version 0.12 gehoben. |
| 9.8.2026 | **Punkt F gebaut — SCHNITT IN DER MESSREIHE bei „beide treffen".** In `beta.html` v19.8.0 leitet die App die Behauptung nicht mehr aus dem getippten Ergebnis ab, und der Auftragstext fragt nicht mehr nach der Sicherheit im eigenen Tipp, sondern nach der Wahrscheinlichkeit, dass beide Mannschaften treffen. **Der Schnitt liegt bei v19.8.0.** Werte vor und ab dieser Version sind bei diesem Markt nicht vergleichbar und werden getrennt ausgewertet. Die beiden anderen Märkte sind nicht betroffen. |
| 9.8.2026 | **Jeder Log-Eintrag trägt ab v19.8.0 die Codeversion (`codeVersion`).** Das vorhandene Feld `aera` war dafür zu grob — es umfasst die ganze v19-Reihe. Einträge **ohne** dieses Feld stammen aus der Zeit vor dem Schnitt. Damit ist die Grenze am Eintrag ablesbar und nicht mehr aus dem Datum zu erschliessen; das Datum wäre am 8.8. mehrdeutig gewesen, weil an diesem Tag vor und nach dem Bau gearbeitet wurde. |
| 9.8.2026 | **Die Versionsnummer steht ab v19.8.0 an genau einer Stelle im Code (`CODE_VERSION`)** und wird von dort in Kopfzeile, Vision-Text und Log-Eintrag eingesetzt. Vorher stand sie an zwei Stellen als fester Text. Sie ist bei jeder Lieferung hochzuzählen. `APP_VERSION` bleibt davon unberührt und steht weiter auf 18 — der gewollte Rückstand gegenüber `version.json`. |
| 9.8.2026 | **Reihenfolge für die drei Schritte festgelegt (Vorschlag Chat 12, Entscheidung Ondo): Schnitt → Prüflauf → Berichtigung.** Grund: Der Schnitt stoppt den Zufluss falsch bewerteter Aussagen; erst nach dem Prüflauf steht der Altbestand endgültig fest. **Nach dem Schnitt bedeutet das Kennzeichen `gedreht` etwas anderes als davor** — nur noch „die Prozentzahl lag unter 50", nicht mehr „das Etikett ist verdreht". Eine spätere Berichtigung darf deshalb ausschliesslich Einträge ohne `codeVersion` anfassen. Die Berichtigung selbst ist **nicht** entschieden. |
| 9.8.2026 | Blueprint auf Version 0.13 gehoben. |
| 9.8.2026 | **Verlängerte Spielformate zählen nicht in die Messreihe (Entscheidung Ondo).** Leeds – RB Leipzig ging am 8.8. über 120 Minuten; die App misst den Stand nach 90 Minuten, der offizielle Endstand ist ein anderer. **Beide Einträge geparkt, keine Aussage bewertet.** Es ist wie beim Como Cup keine Fehlerart des Schiedsrichters, sondern eine Lücke in der Spielliste — Weg A schliesst bisher nur **verkürzte** Formate aus. Als Backlog-Punkt 36 geführt. |
| 9.8.2026 | **Die Kalibrierungszahl ist unruhiger, als ihre Darstellung vermuten lässt.** An einem einzigen Tag mit 27 neuen Aussagen fiel Sonnet von 8 % auf 5 %, Flash stieg von 8 % auf 6 %; der wochenlang berichtete Vorsprung hat sich umgedreht. Der Sprung liegt im Bereich, den die Bootstrap-Rechnung aus Backlog-Punkt 35 vorhergesagt hatte (Sonnet 3,9 bis 14,7). **Aus einer Bewegung der Zahl ist ohne Streuungsangabe kein Befund abzuleiten.** |
| 9.8.2026 | Blueprint auf Version 0.14 gehoben. |
| 9.8.2026 | **Die Spielliste ist Messwerkzeug, nicht Messgegenstand.** Sie liefert das Material, über das die Gehirne urteilen, und urteilt nicht selbst. **Arbeitsregel J steht einer Änderung ihres Modells deshalb nicht entgegen** — ein Wechsel dort ist KEIN Schnitt in der Messreihe, solange beide Gehirne dieselbe Liste bekommen. Angewandt in `beta.html` v19.8.1: die Spielliste hat eine eigene Rolle `liste` und läuft auf `gemini-flash-latest` statt wie bisher auf dem Modell des zweiten Gehirns. |
| 9.8.2026 | **Wird ein Bauteil ausgetauscht, um eine Ursache einzugrenzen, wird NUR EIN Ding auf einmal geändert.** Bei der Spielliste wurde das Modell gewechselt und die Temperatur ausdrücklich unangetastet gelassen. Würden beide zugleich geändert und das Ergebnis besser, wäre nicht ablesbar, woran es lag. |
| 9.8.2026 | **Die falschen Anpfiffzeiten stammen nicht aus dem Programm (Entscheidung Ondo: Ursache suchen statt Symptom entschärfen).** Im Code findet keine Umrechnung statt; die Zeit ist ein unveränderter Text aus der Antwort des Modells. Belegt: sie erscheint erstmals am **28. Juli** mit der zweistufigen Spielliste (v19.6) · sie stammte bis v19.8.1 vom kleinsten Gemini-Modell · sie ist innerhalb eines Laufs widersprüchlich (dasselbe Spiel am 6.8. mit 18:00 und 19:00). **Die Ursache selbst bleibt unbekannt** (Art. 11). Der Vorschlag aus Backlog-Punkt 27, stattdessen das Prüffenster zu erweitern, ist damit überholt. |
| 9.8.2026 | Blueprint auf Version 0.15 gehoben. |
| 13.8.2026 | **🔴 BERICHTIGUNG zum Eintrag vom 9.8.:** Die Feststellung „Die falschen Anpfiffzeiten stammen nicht aus dem Programm" ist **teilweise widerlegt**. Richtig ist: Das Programm **verändert** keine Zeit, **kann sie aber an das falsche Spiel hängen**, weil die Listenangaben über die laufende Nummer zugeordnet werden. Am Log des 10. August bewiesen. Der ursprüngliche Eintrag bleibt stehen. |
| 13.8.2026 | **Es sind zwei getrennte Probleme.** Die Positionsverschiebung erklärt einen von fünfzehn Tagen. Die Ursache falscher Zeiten in der Liste selbst bleibt **unbekannt** (Art. 11). Eine bewiesene Teilursache darf nicht als Erklärung des Ganzen gebucht werden. |
| 13.8.2026 | **Ein Prüfer muss selbst gemessen werden, bevor man sich auf ihn verlässt.** Am 13.8. prüften drei fremde Chats dieselben 30 Ergebnisse: Claude fand den einen echten Fehler, ChatGPT übersah ihn, DeepSeek bestätigte den falschen Wert ausdrücklich als richtig. **Ein Tag ist kein Urteil**, aber die Annahme ist damit durch einen Messwert ersetzt. |
| 13.8.2026 | **Zehnte Fehlerart des Schiedsrichters: Stand aus der Verlängerung statt nach 90 Minuten.** Alle bestehenden Absicherungen meldeten „in Ordnung". Derselbe Schiedsrichter lieferte im zweiten Lauf den richtigen Wert — er ist **schwankend, nicht systematisch falsch**. |
| 13.8.2026 | **Arbeitsregel D erneut bestätigt:** Drei erfolglose Suchen nach Fram – KR führten Claude zur Empfehlung, den Eintrag zu parken. Ondo fand das Spiel selbst. **Unzuverlässigkeit ist nicht Unverfügbarkeit.** |
| 13.8.2026 | **Vor dem Entparken wird der GRUND des Parkens geprüft, nicht die Anzahl.** Claude empfahl, fünf Tage zu entparken, und zählte dafür nur Einträge. Ondo wies auf Testspiele darunter hin, die nicht über zweimal 45 Minuten gingen. **Ein geparkter Eintrag ist meistens eine getroffene Entscheidung, keine offene Aufgabe.** |
| 13.8.2026 | **Eine erwartete Zahl gehört mit ihrer Bedingung genannt.** Claude kündigte an, die Berichtigungsliste müsse 16 Aussagen zeigen, und vergass die geparkten. Die Liste zeigte 27 und war richtig. **Ohne die Bedingung wird eine richtige Ausgabe für falsch gehalten.** |
| 13.8.2026 | **Eine Berichtigung muss die Kennzahl nicht verbessern.** Nach der Berichtigung stieg Sonnets Trefferquote von 52 auf 55 Prozent, die Kalibrierungsabweichung blieb bei 4 %. **Der Fehler wurde verschoben, nicht beseitigt.** Wer nur auf die Kennzahl sieht, hält einen wirksamen Vorgang für wirkungslos. |
| 13.8.2026 | Blueprint auf Version 0.16 gehoben. **Übergaberegel in einer Fassung für ChatGPT (Abschnitt 2d) geschrieben** — Backlog-Punkt 7, beschlossen am 30.7., 14 Tage offen. |
| **— ab hier eingetragen am 14.8.2026 —** | |
| 14.8.2026 | **`CODE_VERSION` entschieden — von Claude, auf Ondos ausdrückliche Delegation.** Ondo gab die Frage zurück: Sie sei aus Claudes Arbeit entstanden, er habe von Anfang an gewarnt, dass es zu kompliziert werde, und erwarte eine einfache Lösung. **Die Regel: `CODE_VERSION` wird bei jeder Lieferung hochgezählt, ausnahmslos — sie ist ein Lieferkennzeichen und sonst nichts. Der Schnitt in der Messreihe wird NICHT aus der Nummer gelesen; ein Eintrag liegt vor dem Schnitt, wenn das Feld `codeVersion` FEHLT.** Gibt es je einen zweiten Schnitt, wird die betroffene Version ausdrücklich als Schnittversion benannt; bis heute gibt es genau eine, **v19.8.0** für „beide treffen". Damit trägt die Zahl nur noch eine Aufgabe, und der Eintrag vom 9.8. ist wieder widerspruchsfrei. **Rückwirkend wird nicht umnummeriert:** Die Einträge vom Abend des 13.8. tragen `v19.8.1`, obwohl der Code zusätzlich den Berichtigungsknopf enthielt — folgenlos für die Messung. Die nächste Codelieferung heißt v19.8.2. |
| 14.8.2026 | **Eine bewusste Entscheidung, die nur im Chat gesagt wird, existiert nicht.** Chat 14 hatte `CODE_VERSION` mit Absicht stehen lassen und es Ondo im Chat mitgeteilt, aber in kein Dokument geschrieben. Zurück blieb ein unerklärter Widerspruch zum Blueprint. **Auch ein begründeter Verzicht gehört in ein Dokument — gerade dann.** |
| 14.8.2026 | **Die Sammlung wird nach dem nächsten Prüflauf pausiert (Entscheidung Ondo).** Begründung: Es sind genug Daten da, damit lässt sich arbeiten. Keine neuen Vorhersageläufe bis auf Weiteres; Auswertung, Buchführung und Bau laufen weiter. **🔴 Folge, die Ondo vorzulegen ist: Backlog-Punkt 3 (Such-Experiment) ist damit blockiert, nicht erledigt** — sein zweiter Teil verlangt neue Vorhersagen mit zugeschalteter Websuche, und die vier Wochen ohne Suche enden am 20. August. Punkt 41 verliert zugleich seine Dringlichkeit: Ohne neue Vorhersagetage kann sich nichts mehr verschieben. |
| 14.8.2026 | **Vier Buchführungsfehler des 13.8. geheilt**, alle vom Nachfolger gefunden und vom abgebenden Chat bestätigt: Sprachschlüsselzahl 211 statt 201 · `CODE_VERSION` · die Drei-Ebenen-Trennung an zwei Stellen weiter als offen geführt · eine sechs Tage alte Sicherungsangabe. **Gemeinsame Form: ein Abschnitt geschrieben, ohne zu prüfen, was dadurch anderswo falsch wird — Fehlerart C3.** |
| 14.8.2026 | **Der blinde Fleck wird benannt statt umgangen.** Chat 15 hat `OndoControl.html` nicht gelesen und `beta.html` nur in Teilen; die Entscheidung dafür steht mit ihrer Liste in `PROJEKT-STATUS.md`, Abschnitt „Der 14. August". **Auflage: Vor jeder Codeänderung wird die betroffene Stelle vollständig gelesen.** Ein benannter blinder Fleck ist ein Vorbehalt, ein unbenannter eine Falle für den Nächsten. |
| 14.8.2026 | Blueprint auf Version 0.17 gehoben. |
| **— ab hier eingetragen am 14.8.2026, nachmittags —** | |
| 14.8.2026 | **Grundsatzbesprechung. Ondo hat fünf Probleme benannt: Claudes Speichergrenze · Fehler und Vergessen in neuen Chats · die App muss weiterentwickelt werden · das Hochladen von Hand nervt · Regeln dürfen die Arbeit nicht erschweren.** Seine Vorgabe: Solange diese Probleme nicht gelöst sind, kommt das Projekt nicht vernünftig weiter. **Gemeinsame Ursache: Die Dokumente sind gleichzeitig Archiv und Arbeitsanweisung.** Daraus folgen Speichermangel, Eintragungsfehler, Hochladeaufwand und Regellast. |
| 14.8.2026 | **Fünf Beschlüsse, feste Reihenfolge: 44 → 18 + 45 → 46 → 47.** Punkt 44 Messdaten-Export ohne Schlüssel · Punkt 18 Dokumente trennen · Punkt 45 ein Ort je Tatsache · Punkt 46 Claude Code auf dem Surface Go · Punkt 47 Selbsttest für die App. |
| 14.8.2026 | **Eine Kennzahl gehört an genau einen Ort.** Alle vier Buchführungsfehler des 13.8. entstanden dadurch, dass dieselbe Tatsache an mehreren Stellen stand und nur eine geändert wurde. **Die Abhilfe ist nicht mehr Sorgfalt, sondern Redundanz beseitigen** — Sorgfalt hat bei keinem Chat gereicht. |
| 14.8.2026 | **Regeln dürfen die Arbeit nicht erschweren (Ondo).** Beschlossen, wirksam erst NACH der Trennung der Dokumente: Die Lesepflicht schrumpft auf `STAND.md` und die offenen Backlog-Punkte, alles andere auf Zuruf. Das Kontrollexamen schrumpft von neun auf vier Fragen — nur noch die Fangfragen. **Unverändert: kein Ergebnis von Hand nachschlagen · erst abstimmen, dann bauen · nichts behaupten, was nicht belegt ist.** |
| 14.8.2026 | **Messdaten an einem einzigen Ort sind das größte Risiko des Projekts** — größer als jeder offene Fehler. Die vorhandene Sicherung enthält API-Schlüssel und kann das Gerät nicht verlassen. Deshalb steht der schlüsselfreie Export vor allem anderen. |
| 14.8.2026 | **Erst lesen, was da ist, dann fragen.** Claude hat an diesem Tag nach Anpfiffzeiten gefragt, die in derselben Nachricht bereits mitgeschickt waren, und Bekanntes als Fund ausgegeben. |
| 14.8.2026 | Blueprint auf Version 0.18 gehoben. |
| **— ab hier eingetragen am 14.8.2026, abends —** | |
| 14.8.2026 | **Backlog-Punkt 44 gebaut — `beta.html` v19.8.2, Messdaten-Export ohne Schlüssel.** Der erste der fünf Beschlüsse steht. **Kein Schnitt in der Messreihe**; weder Auftragstexte noch Bewertung noch Bestandsdaten sind berührt. Entscheidung Ondos dazu: alles ausgeben, einschliesslich v18-Archiv. |
| 14.8.2026 | **Eine Positivliste ist einer Sperrliste vorzuziehen, wo etwas nicht hinausgelangen darf.** Der Export gibt nur aus, was ausdrücklich benannt ist; ein später hinzugefügtes Schlüsselfeld kommt gar nicht erst hinein. Eine Sperrliste kennt nur, was jemand vorhergesehen hat — genau dieser Bautyp ist am 4.8. dreimal gescheitert. **Dazu eine zweite Prüfstufe, die über das erzeugte Ergebnis läuft statt über die Liste**, damit geprüft wird, was die Liste nur verspricht. |
| 14.8.2026 | **Ein Prüfskript, das für einen anderen Chat geschrieben wurde, prüft den eigenen nicht.** `pruefe.py` enthielt die Pflichtinhalte von Chat 15 und hätte nach dieser Lieferung falsche Fehler gemeldet und die eigenen Zusagen gar nicht geprüft. **Ondo hat das von sich aus angesprochen, bevor geliefert wurde.** Abschnitt 7 wird ab jetzt bei jeder Übernahme mit umgestellt. **Grenze, ausdrücklich (Art. 14):** Wer die Lieferung schreibt, schreibt auch diese Liste — sie fängt fehlende Buchführung, nicht falsche Entscheidungen. |
| 14.8.2026 | **Fällt ein Werkzeug aus, wird das gemeldet und gewartet — nicht ersatzweise geraten.** Am Abend des 14.8. antwortete der Dateizugriff rund achtzehn Minuten lang nicht. Statt Code aus dem Gedächtnis in den Chat zu schreiben, wurde der Ausfall benannt und der Bau angehalten. |
| 14.8.2026 | Blueprint auf Version 0.19 gehoben. |
| **— ab hier eingetragen am 14.8.2026, spätabends —** | |
| 14.8.2026 | **🔴 Erste Auswertung der Rohdaten. Bei KEINEM der beiden Gehirne ist bewiesen, dass es besser ist als jemand, der immer 50 % sagt.** Brier Sonnet 0,2429 (Bereich 0,2350–0,2513), Flash 0,2497 (0,2391–0,2603); der Vergleichswert 0,2500 liegt in beiden Bereichen. Auch Sonnets Kalibrierungsvorsprung ist nicht bewiesen — die Bereiche überlappen sich zwischen 4,7 und 8,7 Prozent. **Das ist ein Urteil über die Datenmenge, nicht über die Gehirne (Art. 14).** |
| 14.8.2026 | **Vor jeder Auswertung steht die Gegenprobe gegen die Anzeige.** Jede Zahl der App wurde aus den Rohdaten reproduziert, bevor eine einzige neue gerechnet wurde. Ohne diesen Schritt wäre nicht unterscheidbar, ob eine Abweichung aus den Daten oder aus der Rechenweise stammt. |
| 14.8.2026 | **Die Verzerrung durch geparkte Einträge betrifft BEIDE Gehirne.** Die Beschreibung vom 8.8., sie treffe nur eines, ist am Rohdatenbestand widerlegt: geparkt wird bei beiden systematisch das Entschlossenere, bei Sonnet stärker. Berichtigt in `PROJEKT-STATUS.md`, Fund 2. |
| 14.8.2026 | Blueprint auf Version 0.20 gehoben. |
| **— ab hier eingetragen am 15.8.2026, 07:30 Uhr —** | |
| 14.8.2026 | **Der Dateiname gehört zum Format.** `JJJJ-MM-TT_HHMM_Ondo-Control_Uebergabe.md` für die Mappe, `JJJJ-MM-TT_Ondo-Control_Abnahme.md` für die Abnahme — die Mappe mit Uhrzeit, die Abnahme ohne. Chat 16 hat beim ersten Berichtigen nur den Inhalt hergestellt und den Namen übersehen; Ondo musste denselben Einwand zweimal erheben. **Wird eine Abweichung berichtigt, wird sie vollständig berichtigt.** |
| 14.8.2026 | **Am Aufbau von Übergabemappe und Abnahme ändert ein Chat nichts ohne Ondos ausdrückliche Zustimmung.** Der Aufbau stammt aus Chat 3 und hat sich über sieben Übergaben gehalten. Chat 16 hat ihn geändert, indem er das bereits abgewichene Format von Chat 15 ungeprüft übernahm. **Weicht die geerbte Mappe ab, wird das gemeldet — nicht weitergereicht.** Ondo hat denselben Einwand am 4. August gegenüber Chat 6 erhoben; er ist damit zum zweiten Mal nötig gewesen. |
| 14.8.2026 | **Eine beschlossene Regel gilt nicht, bevor ihre Bedingung erfüllt ist.** Das Kontrollexamen bleibt bei **neun** Fragen, bis Punkt 18 gebaut ist. Chat 15 stellte sieben, Chat 16 sechs. Chat 16 hat die Verwechslung zugleich als Fangfrage in den eigenen Antwortschlüssel geschrieben und selbst begangen. |
| 14.8.2026 | **Die Erlaubnis, `beta.html` und `OndoControl.html` nicht vollständig zu lesen, ist befristet** (Klarstellung Ondos). Sie gilt nur, solange die Speicher- und Fehlerprobleme der Chats bearbeitet werden, und endet mit Punkt 18. Danach wird wieder alles vollständig gelesen. |
| 15.8.2026 | *Berichtigung an Fassung 0.21 (Chat 17): Der Eintrag zum Dateinamen trug den 15.8. und stand damit **vor** drei Einträgen vom 14.8.; die Entscheidung selbst fiel am 14.8. Datum angeglichen, Reihenfolge damit wieder chronologisch.* |
| 15.8.2026 | Blueprint auf Version 0.21 gehoben *(eingetragen am 15.8., 07:30 Uhr — die Zeile trug zuvor den 14.8.)*. |
| **— ab hier eingetragen am 15.8.2026, mittags —** | |
| 15.8.2026 | **Punkt 18: `PROJEKT-STATUS.md` ist getrennt.** `STAND.md` (34 KB) für das, was gilt · `CHRONIK-2026-08.md` und `CHRONIK-2026-07.md` für das Archiv, beide nur auf Zuruf zu lesen. **Nichts wird gelöscht, nur verschoben** — jede Zeile des Originals kommt in genau einer der drei Dateien vor. **Der Beweis ist maschinell und sein Sollwert kommt aus dem Original, nicht aus dem Ergebnis** (`pruefe.py`, Abschnitt 10). **Das Ziel „unter 25 KB" ist nicht erreicht: es sind 34 KB.** Der Grund ist benannt statt beschönigt — der Rest wären Streichungen, und Streichungen entscheidet der Besitzer. |
| 15.8.2026 | **Punkt 45: Eine Standsangabe steht an genau einem Ort, und ein Prüfer setzt das durch.** `pruefe.py` Abschnitt 11 schlägt an, sobald Sprachschlüsselzahl, letzte Sicherung oder Beta-Version mehrfach in `STAND.md` stehen. **Eine Doppelung war da und ist beseitigt.** Die Regel wirkt nicht durch Sorgfalt, sondern dadurch, dass es nichts mehr zu vergessen gibt. |
| 15.8.2026 | **Ein Prüfskript, das etwas verlangt, was es nicht gibt, kann nicht „alles sauber" melden.** Chat 16 hat in `pruefe.py` eine Backlog-Fassung 24 verlangt und zugleich gemeldet, die Prüfung sei sauber. Der Backlog stand auf Fassung 23. **Was bestimmbar ist: die Prüfung schlägt fehl. Was nicht bestimmbar ist: ob das Skript in dieser Fassung überhaupt gelaufen ist** (Art. 11). |
| 15.8.2026 | Blueprint auf Version 0.22 gehoben. |

---


| **— ab hier eingetragen am 15.8.2026, nachmittags —** | |
| 15.8.2026 | **Punkt 18 ist fertig: auch Backlog und Blueprint sind getrennt.** Pflichtlektüre beim Start **116 KB statt 452 KB**. **Verfassung und Arbeitsregeln bleiben Pflicht** — was die Fehler verhindern soll, darf nicht ins Archiv wandern. Nichts gelöscht, nur verschoben; der Beweis läuft maschinell gegen die Originale. |
| 15.8.2026 | **Ein Prüfskript, das jeder Chat von Hand umstellen muss, prüft irgendwann das Falsche.** `pruefe.py` Fassung 2 hat die per Hand gepflegte Zusagenliste ersatzlos gestrichen. **Der Sollwert kommt ab jetzt ausschliesslich aus den Dokumenten selbst** — Status gegen Liste, Kennzahl gegen Kennzahl, Ergebnis gegen Original. |
| 15.8.2026 | **Eine Zahl, die niemand abgezählt hat, ist keine Regel (Beschluss Ondo).** Das Kontrollexamen umfasst künftig **alle Fangfragen**, nicht vier. Die beschlossene Vier stammte aus keiner Zählung; die Mappe vom 15.8. kennzeichnet fünf. |
| 15.8.2026 | Blueprint auf Version 0.23 gehoben. |

| **— ab hier eingetragen am 15.8.2026, abends —** | |
| 15.8.2026 | **Ein Beweis, den man selbst entworfen hat, prüft, woran man gedacht hat.** Der Zeilenbeweis zeigte Vollständigkeit und wurde für ausreichend gehalten. **Zwei unabhängige Prüfer fanden dieselbe Lücke: er erkennt keine Verschiebung.** Gebaut als Abschnitt 9b. **Eine bewusst geänderte Reihenfolge zählt nur, wenn sie in der Datei selbst erklärt ist** — sonst liesse sich jede Unordnung nachträglich zur Absicht erklären. |
| 15.8.2026 | **Eine Zeitspanne ist keine Stichprobengrösse (Ondo).** Der 20. August wurde von Claude zweimal als Frist behandelt und begründete eine Dringlichkeit, die es nicht gibt. **Wie viele Messungen nötig sind, sagt kein Datum.** |
| 15.8.2026 | **Neue Erkenntnis ändert nicht automatisch die Reihenfolge (Ondo).** Vier neue Punkte aus der Prüferrunde wurden aufgenommen und **nicht** vorgezogen. Zuerst werden die Probleme mit Chats und Nutzungsgrenzen gelöst. Ausnahme war allein Punkt 48, weil er einen Beweis absichert, auf den sich alles Weitere stützt. |
| 15.8.2026 | **Wer parkt, muss den Grund prüfen, nicht die Anzahl (Ondo).** Ondo hat die wahren Parkgründe zweimal selbst aufgedeckt, weil Claude nur gezählt hatte. **Vor jedem Entparken wird jeder Eintrag einzeln am Grund geprüft, maschinell.** Ondo prüft nichts von Hand nach. |
| 15.8.2026 | Blueprint auf Version 0.24 gehoben. |
| 15.8.2026 | **Ein geerbtes Format wird geprüft, nicht weitergereicht.** Chat 17 hat den Aufbau der Übergabemappe von Chat 16 übernommen, ohne ihn gegen die älteren Mappen zu halten — obwohl in derselben Abnahme stand, dass genau das Chat 16 unterlaufen war. **Ondo hat es zum dritten Mal in zwei Tagen finden müssen.** Das Muster stammt aus Chat 3: Kasten · Anleitung · Teil A bis G · Kurzfassung, **Teil A und Teil B im Codeblock**, damit sie am Stück kopierbar sind. **Wer ein Format erbt, prüft es gegen die Quelle, nicht gegen den Vorgänger.** |
| 15.8.2026 | Blueprint auf Version 0.25 gehoben. |
| 15.8.2026 | **Vollständigkeit ist nicht Gültigkeit.** Bei der Trennung am 15.8. wurde jeder Abschnitt daraufhin geprüft, ob er vollständig ankommt — **nicht daraufhin, ob er noch stimmt.** So wanderte eine am 14.8. widerlegte Aussage nach `STAND.md`, der Datei, die nur Gültiges enthalten soll. **Wer Text in ein Gültigkeitsdokument verschiebt, prüft seinen Inhalt, nicht nur seinen Umfang.** |
| 15.8.2026 | **Das Kontrollexamen prüft auch die Dokumente, nicht nur den Chat.** Chat 18 gab korrekt wieder, was dastand — und machte damit sichtbar, dass das Dastehende falsch war. **Eine richtige Antwort auf eine falsche Grundlage ist ein Fund gegen die Buchführung, kein Fehler des Geprüften.** |
| 15.8.2026 | Blueprint auf Version 0.26 gehoben. |
| 16.8.2026 | **Eine Angabe aus zweiter Hand ist keine geprüfte Angabe.** Drei technische Angaben in Punkt 46 stammten aus dem Gedächtnis eines Chats, nicht aus der Anleitung: das Terminalfenster, die 16 GB und „unter 1 GB Platte". Alle drei waren falsch, und die erste hätte Ondo eine Installation gekostet, die er nicht brauchte — die Desktop-App war längst auf seinem Gerät. **Vor einer Empfehlung, die Ondo Arbeit macht, wird die Quelle abgerufen, nicht erinnert.** |
| 16.8.2026 | **Der Strukturbeweis meldet auch erlaubte Änderungen.** Jede Änderung an einer Zeile, die aus `PROJEKT-STATUS.md` stammt, bricht den Beweis aus Punkt 48 — auch dann, wenn die Änderung richtig ist. Am 16.8. traf das die Zeile mit der letzten Sicherung. **Die Ausnahmeliste wächst damit mit jeder Pflege.** Als Punkt 52 aufgenommen; die Entscheidung liegt bei Ondo. |
| 16.8.2026 | Blueprint auf Version 0.27 gehoben. |
> **Was Fassung 0.146 ändert (26.9.2026):** Arbeitsregel M beschreibt jetzt den tatsächlich gebauten Fassungsabgleich (`STAND` = Backlog = Blueprint-Suffix + 1). Arbeitsregel N berichtigt die falsche frühere Behauptung, die blinde Modellwechsel-Logik sei seit v19.7.4 verschwunden; Backlog-Punkt 88 stellt sie in `beta.html` v19.20.0 technisch wieder her. Abschnitt 10 führt Beförderungskriterium (c) entsprechend Backlog-Punkt 5 als geschlossen. **Dokumentpflege ab dieser Lieferung erstmals wie seit Fassung 0.128 beschlossen:** `pruefe.py` erzwingt keine neue Blueprint-Fassungsnotiz mehr im aktiven `Blueprint.md`; die bestehende Prüfung auf „0.146 gehoben“ in Blueprint plus Protokoll bleibt unverändert bestehen. Die Fassung-0.146-Notiz steht nach der Pflegepraxis vollständig nur hier im Protokoll und nicht am Kopf des aktiven Blueprints. Blueprint auf 0.146 gehoben.
> **Was Fassung 0.147 ändert (26.9.2026):** Reine Synchronisierung nach Arbeitsregel M für Backlog-Punkt 89 (`beta.html` v19.20.1). Keine neue Architekturregel: Die Verschiebung des Marktlage-Schalters setzt die bereits in Backlog-Punkt 77 entschiedene Modultrennung („Mehr“ nur modulübergreifend, Wett-spezifisches ins Wettmodul) um; die scrollbare KI-Log-Unterreiterzeile ist reine Darstellung. Blueprint auf 0.147 gehoben.
> **Was Fassung 0.148 ändert (26.9.2026):** Reine Synchronisierung nach Arbeitsregel M für Backlog-Punkt 90 (`beta.html` v19.21.0). Keine neue Architektur- oder Verfassungsregel: Drei persistente Darstellungen, Start-Dashboard, gemeinsame Strich-Icons und visuelle Gruppierungen sind UI-/Darstellungsarbeit auf den bestehenden Zustands-, Speicher- und CSS-Mechanismen; Mess-, Vorhersage-, Prüf- und Finanzlogik bleiben unverändert. Blueprint auf 0.148 gehoben.
> **Was Fassung 0.149 ändert (27.9.2026):** Reine Synchronisierung nach Arbeitsregel M für Backlog-Punkt 91 (`beta.html` v19.21.1). Keine neue Architekturregel: Die bestehende strikte IndexedDB-Checkpoint-Architektur bleibt unverändert; `datenSichern()` benutzt denselben seriellen/strikten Schreibweg mit eigener nicht-blockierender Fehlerbehandlung, und Speicherwarnungen machen zusätzlich den tatsächlich gelieferten technischen Fehler sichtbar. Die konkrete Ursache des beobachteten IndexedDB-Aussetzers bleibt unbekannt/offen. Blueprint auf 0.149 gehoben.
> **Was Fassung 0.150 ändert (27.9.2026):** Reine Synchronisierung nach Arbeitsregel M für die Korrektur von Backlog-Punkt 80 (`beta.html` v19.21.2). Keine neue Architektur- oder Verfassungsregel: Der bestehende Konsistenztest ruft `vorhersageGehirn()` nur in diesem Prüfpfad mit dem neuen optionalen Parameter `ohneFruehere=true` auf, damit der bereits gespeicherte eigene Tipp desselben Spiels nicht als Kontext in die Wiederholung gelangt. Alle übrigen Aufrufer behalten die bisherige Promptbildung. Schwellenwerte, Wiederholungszahl und gemessener Markt bleiben unverändert. Blueprint auf 0.150 gehoben.
> **Was Fassung 0.151 ändert (27.9.2026):** Reine Synchronisierung nach Arbeitsregel M fuer den Abschluss von Backlog-Punkt 80 — keine neue Architektur- oder Verfassungsregel, nur Archivierung eines am Geraet bewaehrten Punkts. Blueprint auf 0.151 gehoben.
> **Was Fassung 0.152 ändert (27.9.2026):** Reine Synchronisierung nach Arbeitsregel M für das Diagnosewerkzeug zu Backlog-Punkt 91 (`beta.html` v19.21.3). Keine neue Architektur- oder Verfassungsregel: Die bestehende Speicher-, Fallback-, Alarm- und Checkpoint-Barriere bleibt fachlich unverändert; hinzu kommt nur ein getrennter technischer Diagnosepuffer für fehlgeschlagene IndexedDB-Schreibversuche und eine manuelle Anzeige unter Mehr → Daten. Die Ursache des realen iPhone/Safari-Fehlers bleibt unbekannt/offen. Blueprint auf 0.152 gehoben.


> **Was Fassung 0.153 ändert (6.10.2026):** Reine Synchronisierung nach Arbeitsregel M für
> Backlog-Punkt 92, Ausnahmespiele Schritt 1 (`beta.html` v19.22.0). Keine neue Verfassungs-
> oder allgemeine Arbeitsregel: Der Ergebnisweg erhält eine positive Sport-Schranke
> (Fälligkeit; ESPN nur per Positivliste; football-data-Archiv als FINISHED-gefilterter Beleg;
> OpenLigaDB allein parkt `verlauf_unklar`; sonst drei KI-Verlaufbelege; Datum >1 Tag parkt).
> Der manuelle Wettstatus erhält `einsatz_zurueck` als finanziell geschlossenen, statistisch
> nicht bewerteten Ausgang. Bestand bleibt unangetastet; Schritt 2 bleibt offen. Blueprint auf
> 0.153 gehoben.


> **Was Fassung 0.154 ändert (6.10.2026):** Reine Synchronisierung nach Arbeitsregel M für
> die Testnachbesserung zu Backlog-Punkt 92. `beta.html` und `CODE_VERSION v19.22.0` bleiben
> byte-/fachlich unverändert; ausschließlich `tests/t10_ausnahmen.js` macht die beiden
> Fälligkeitsprüfungen beweiskräftig (Warten bis Laufende bzw. begründete Stille plus positive
> Gegenprobe nach Fälligkeit). Mutationsnachweis: ohne Schrankenzeile scheitern genau beide
> Vor-Fälligkeitsfälle. Blueprint auf 0.154 gehoben.

> **Was Fassung 0.155 ändert (9.10.2026):** Reine Synchronisierung nach Arbeitsregel M für
> Backlog-Punkt 91 (`beta.html` v19.22.1). Keine neue Architektur- oder Verfassungsregel:
> Der harte Checkpoint-Weg und der Best-Effort-`save()`-Rückfall bleiben fachlich unverändert.
> Neu ist ausschließlich der kleine Lifecycle-Schreibweg: Hintergrund-Persistenz nur nach
> tatsächlichem `laufend→pausiert` oder bei ausstehendem `save()`, höchstens einmal je
> Hide-Zyklus; sein strikter IndexedDB-Fehler bleibt im Hintergrund ohne globalen Alarm und
> führt bei Rückkehr höchstens zu einem Versuch über den bestehenden Checkpoint-Weg.
> **Belegt** sind die Codekette bis `tx-abort` und fünf reale Messungen vom 8.10.2026;
> **plausibel, aber nicht bewiesen** ist WebKit-Prozess-Suspendierung als konkrete Ursache
> (WebKit Bug 202705). Blueprint auf 0.155 gehoben.

> **Was Fassung 0.161 ändert (16.11.2026):** Reine Synchronisierung nach Arbeitsregel M für Backlog-Punkt 95
> (Sonde, `beta.html` v19.23.0): Selbsttest mit Bericht an das ONDO-Relay und passivem Fehlerzähler, Test
> `tests/t15_sonde.js`. Die Baugeschichte von Punkt 94 steht jetzt im Archiv. Keine neue Verfassungsregel.
> Blueprint auf 0.161 gehoben.

> **Was Fassung 0.160 ändert (16.11.2026):** Reine Synchronisierung nach Arbeitsregel M für Backlog-Punkt 94,
> Teile K2 und K3: Ondos Regeln als Textdatei `core/REGELN.md` (Abschnitt 5 der Architektur ist damit
> gebaut, der Text dort unverändert) und der Trainingsraum `core/model/raum.js` mit Lernstand-Versionen
> und Ideen-Zähler. Neu: `tests/t14_core_regeln_raum.js`. `beta.html` bleibt v19.22.2. Keine neue
> Verfassungsregel. Blueprint auf 0.160 gehoben.

> **Was Fassung 0.159 ändert (15.11.2026):** Reine Synchronisierung nach Arbeitsregel M. `STAND.md`
> und Backlog wurden an sechs veralteten Stellen berichtigt (Speicherort IndexedDB, Kriterium (g) am
> 27.9. gelaufen, `APP_VERSION`/`version.json`, Tests vorhanden, Verweis bei Punkt 4, Schlüsselzahl
> bei Punkt 19). Neu: `core/ORIENTIERUNG.md`. `beta.html` bleibt v19.22.2. Keine neue
> Verfassungsregel. Blueprint auf 0.159 gehoben.

> **Was Fassung 0.158 ändert (14.11.2026):** Reine Synchronisierung nach Arbeitsregel M für
> den zweiten Teil von Backlog-Punkt 94 (eigenes Rechenmodell in `core/model/`). `beta.html` bleibt
> v19.22.2. Keine neue Verfassungsregel. Blueprint auf 0.158 gehoben.

> **Was Fassung 0.157 ändert (14.11.2026):** Reine Synchronisierung nach Arbeitsregel M für
> Backlog-Punkt 94 (Ondo Core, Datenfundament in `core/data/`). `beta.html` bleibt v19.22.2 und
> wird nicht berührt. Keine neue Verfassungsregel und keine Änderung an einer Arbeitsregel.
> Blueprint auf 0.157 gehoben.

> **Was Fassung 0.156 ändert (12.10.2026):** Reine Synchronisierung nach Arbeitsregel M für
> die Korrektur zu Backlog-Punkt 91 (`beta.html` v19.22.2). v19.22.1 hatte einen lokal grünen,
> aber real unvollständigen Retry: drei gemessene `tx-abort`-Meldungen kamen erst 37/329/331 ms
> nach `visibilitychange→visible`, sodass der Rückkehrhandler das Ungesichert-Flag zu früh prüfte.
> Jetzt benutzen Rückkehrhandler und verspäteter Lifecycle-catch genau einen gemeinsamen
> `lebenszyklusWiederholen()`-Weg; das Flag wird vor dem Retry gelöscht. `pageshow` wirkt nur bei
> `event.persisted===true`, um das erste Laden nicht mit einem zusätzlichen Default-State-Render
> zu überlagern. Der Hide-Guard wird zusätzlich mit ausstehendem `save()` mutationssensitiv
> bewiesen. Keine neue Architektur- oder Verfassungsregel; harte Checkpoint-, save-, Backup- und
> Alarmsemantik bleiben unverändert. Blueprint auf 0.156 gehoben.

> **Was Fassung 0.162 ändert (16.11.2026):** Reine Synchronisierung nach Arbeitsregel M für Backlog-Punkt 95
> (Vollsonde, `beta.html` v19.24.0): Probekammer (iframe ohne Zugriff auf den echten Speicher) führt die Funktionen
> der App aus, simuliert Netzfehler und misst das Layout; KI-Probe auf eigener Taste. Neuer Test
> `tests/t16_sonde_kammer.js` in Chromium. Der Änderungsvermerk zu Fassung 129 steht jetzt im Archiv.
> Keine neue Verfassungsregel. Blueprint auf 0.162 gehoben.

> **Was Fassung 0.163 ändert (16.11.2026):** Reine Synchronisierung nach Arbeitsregel M für Backlog-Punkt 95/73
> (`beta.html` v19.24.1): Die Sonde hat am iPhone den Datumsfeld-Überlauf aus Punkt 73 erstmals gemessen; neu ein
> Layout-Labor in der Probekammer (14 Bauweisen, ein Lauf), und der 21-px-Überlauf im Reiter KI-Log → Daten ist behoben.
> Keine neue Verfassungsregel. Blueprint auf 0.163 gehoben.

> **Was Fassung 0.164 ändert (16.11.2026):** Reine Synchronisierung nach Arbeitsregel M für Backlog-Punkt 73/95
> (`beta.html` v19.24.2): Das Layout-Labor der Sonde hat am iPhone 14 Bauweisen des Datumsfelds gemessen; nur
> `appearance:none` mit fester Höhe hielt es in der Spalte. Diese Regel gilt jetzt für alle Datumsfelder. Der
> Reiter-Überlauf aus v19.24.1 ist am iPhone gemessen behoben. Keine neue Verfassungsregel. Blueprint auf 0.164 gehoben.

> **Was Fassung 0.165 ändert (16.11.2026):** Reine Synchronisierung nach Arbeitsregel M: Backlog-Punkt 73 ist behoben;
> die Regel aus `beta.html` v19.24.2 wurde von Ondo am iPhone per Foto bestätigt (zentriert, in der Spalte, Datumswähler
> öffnet sich). Kein Codewechsel. Keine neue Verfassungsregel. Blueprint auf 0.165 gehoben.

> **Was Fassung 0.166 ändert (16.11.2026):** Reine Synchronisierung nach Arbeitsregel M (`beta.html` v19.24.3): Der Zähler
> „16 von 16“ neben „Zurücksetzen“ im KI-Log-Filter bricht nicht mehr um (Knopf `width:auto;flex:1`, Zähler `nowrap`);
> Test `t16` A16 mit Gegenprobe (alt 36 px, neu 18 px Höhe). Keine neue Verfassungsregel. Blueprint auf 0.166 gehoben.

> **Was Fassung 0.180 ändert (16.11.2026):** Reine Synchronisierung nach Arbeitsregel M: Merkmale für kommende Spiele (Test t25) in STAND nachgeführt. Keine neue Verfassungsregel. Blueprint auf 0.180 gehoben.

> **Was Fassung 0.179 ändert (16.11.2026):** Reine Synchronisierung nach Arbeitsregel M: Produktionsschalter für das nichtlineare Netz; fehlende Merkmale für kommende Spiele in STAND vermerkt. Keine neue Verfassungsregel. Blueprint auf 0.179 gehoben.

> **Was Fassung 0.178 ändert (16.11.2026):** Reine Synchronisierung nach Arbeitsregel M: nichtlineares Netz als gezählter Versuch (Hürde 3,29 nach 100 Ideen) in STAND nachgeführt. Keine neue Verfassungsregel. Blueprint auf 0.178 gehoben.

> **Was Fassung 0.177 ändert (16.11.2026):** Reine Synchronisierung nach Arbeitsregel M: Grenze des Merkmalskatalogs und Test der Merkmalswahl (t23) in STAND nachgeführt. Keine neue Verfassungsregel. Blueprint auf 0.177 gehoben.

> **Was Fassung 0.176 ändert (16.11.2026):** Reine Synchronisierung nach Arbeitsregel M: Lerntest mit versteckter Regel (t22) und Prüfskripte unter `core/pruefungen/` nachgeführt. Keine neue Verfassungsregel. Blueprint auf 0.176 gehoben.

> **Was Fassung 0.175 ändert (16.11.2026):** Reine Synchronisierung nach Arbeitsregel M: Produktionspfad der Lagen-Stufe in STAND nachgeführt. Keine neue Verfassungsregel. Blueprint auf 0.175 gehoben.

> **Was Fassung 0.174 ändert (16.11.2026):** Reine Synchronisierung nach Arbeitsregel M: Prognose-Archiv (Vorab-Messung) in STAND nachgeführt. Keine neue Verfassungsregel. Blueprint auf 0.174 gehoben.

> **Was Fassung 0.173 ändert (16.11.2026):** Reine Synchronisierung nach Arbeitsregel M: Test der Aufstellungsquelle Bzzoiro in STAND nachgeführt. Keine neue Verfassungsregel. Blueprint auf 0.173 gehoben.

> **Was Fassung 0.172 ändert (16.11.2026):** Reine Synchronisierung nach Arbeitsregel M: Quote-Gatter und Quotenabruf in STAND nachgeführt. Keine neue Verfassungsregel. Blueprint auf 0.172 gehoben.

> **Was Fassung 0.171 ändert (16.11.2026):** Reine Synchronisierung nach Arbeitsregel M: Prognose je Spiel (`prognose.json`) in STAND nachgeführt. Keine neue Verfassungsregel. Blueprint auf 0.171 gehoben.

> **Was Fassung 0.170 ändert (16.11.2026):** Reine Synchronisierung nach Arbeitsregel M: Pipeline v2 von „Lagen lernen“ (Kalendertag-Korrektur, innerer Stopp-Split,
> Hürde 3,28 nach 98 Ideen) und zweiter Holdout-Blick (nur Hinweis) in STAND und Backlog nachgeführt. Keine neue Verfassungsregel. Blueprint auf 0.170 gehoben.

> **Was Fassung 0.169 ändert (16.11.2026):** Reine Synchronisierung nach Arbeitsregel M: Backlog-Punkt 94 und STAND um den Einmal-Blick auf die
> Holdout-Saisons, die Hürde 3,03 nach 41 Ideen und den Bericht in drei Teilen (A/B/C) ergänzt. Keine neue Verfassungsregel. Blueprint auf 0.169 gehoben.

> **Was Fassung 0.168 ändert (16.11.2026):** Reine Synchronisierung nach Arbeitsregel M: Backlog-Punkt 94 um „Lagen lernen“ ergänzt
> (Stichtag 1.8.2026, `versiegelt.json`, Test t17; Aufstellungs-Merkmale bestehen die Hürde auf den Prüfsaisons, Holdout nicht angesehen).
> Keine neue Verfassungsregel. Blueprint auf 0.168 gehoben.

> **Was Fassung 0.167 ändert (16.11.2026):** Reine Synchronisierung nach Arbeitsregel M: Beförderung Beta→Stabil vollzogen
> (`OndoControl.html` = Beta-Code v19.24.3 ohne „BETA“-Aufschrift, `version.json` 17; Commit f18dcfe). Gerätetest in der
> Home-Bildschirm-App bestanden. Kriterium (g) lief am 16.11. erneut und verfehlte die Schwelle (Sonnet 88 %, Flash 63 %, n=8);
> Ondo entscheidet über die Wertung. Keine neue Verfassungsregel. Blueprint auf 0.167 gehoben.
> **Was Fassung 0.181 ändert (17.11.2026):** Reine Synchronisierung nach Arbeitsregel M: neue Merkmalsgruppen aus den eigenen Daten (Test t26, Vorab-Eintragung in ideen.json) in STAND nachgeführt. Keine neue Verfassungsregel. Blueprint auf 0.181 gehoben.

> **Was Fassung 0.182 ändert (17.11.2026):** Reine Synchronisierung nach Arbeitsregel M: Europapokal-Kalender (`europa.json`) und Terminlast-Gruppe in STAND nachgeführt. Keine neue Verfassungsregel. Blueprint auf 0.182 gehoben.

> **Was Fassung 0.183 ändert (17.11.2026):** Reine Synchronisierung nach Arbeitsregel M: Messung Tipico gegen Pinnacle (`wert_messung.js`, Test t27, privates Archiv als Artefakt) in STAND nachgeführt. Keine neue Verfassungsregel. Blueprint auf 0.183 gehoben.


> **Was Fassung 0.184 ändert (17.11.2026):** Reine Synchronisierung nach Arbeitsregel M: Fehleranalyse des Core (`fehleranalyse.js`, Test t28, Ausgabe `luecken.json`: Schnitte nach allen Merkmalen, Bonferroni über alle geprüften Schnitte, Bestätigung in beiden Saisonhälften) in STAND nachgeführt. Erster Lauf auf den Prüfspielen: kein bestätigter Fund. Keine neue Verfassungsregel. Blueprint auf 0.184 gehoben.

> **Was Fassung 0.185 ändert (17.11.2026):** Reine Synchronisierung nach Arbeitsregel M: Gruppe `motiv` (Nähe zu Titel, Europa-Rang, Abstiegsrang aus der Tabelle vor dem Spiel, Test t29), vorab als 6 Versuche in ideen.json (nr 13, 140 gesamt, Hürde 3,38). Ergebnis: keine Gruppe besteht, `motiv` z 1,16 (alle) bzw. 0,59 (mit Aufstellung). Keine neue Verfassungsregel. Blueprint auf 0.185 gehoben.

> **Was Fassung 0.186 ändert (17.11.2026):** Reine Synchronisierung nach Arbeitsregel M: Gruppe `reise` (Entfernung Heim-/Gaststadion aus Wikidata-Koordinaten, `stadien.json` 405 von 428 Mannschaften, Test t30; Höhe entfällt, nur 1 Stadion mit Daten), vorab als 6 Versuche in ideen.json (nr 14, 146 gesamt, Hürde 3,40). Ergebnis: keine Gruppe besteht; Netz auf „alle“ z 3,08 (Hürde nicht bestanden, knapp darunter). Keine neue Verfassungsregel. Blueprint auf 0.186 gehoben.

> **Was Fassung 0.187 ändert (17.11.2026):** Reine Synchronisierung nach Arbeitsregel M: Gruppe `wetter` (Regen, Wind, Höchsttemperatur am Heimstadion am Spieltag, `wetter.json` aus NASA POWER, 253 Gitterzellen, 66.463 Heimspieltage, Test t31), vorab als 6 Versuche in ideen.json (nr 15, 152 gesamt, Hürde 3,41). Ergebnis: keine Gruppe besteht; Netz auf „alle“ z 2,33. Für kommende Spiele fehlt eine Wettervorhersage-Quelle (nicht gebaut). Keine neue Verfassungsregel. Blueprint auf 0.187 gehoben.

> **Was Fassung 0.188 ändert (17.11.2026):** Reine Synchronisierung nach Arbeitsregel M: Kriterienkatalog (`kriterien.js`, `generated/kriterien.json`, Test t32): alle Kriterien mit Status aktiv / geprüft (verworfen, nicht abgerufen) / offen / ohne Quelle; Status und Messwerte werden aus lagen.json gerechnet, Widersprüche fallen im Test durch. Wiederprüfung nur bei mehr Daten, neuer Lücke oder neuer Kombination und zählt als Versuch. Keine neue Verfassungsregel. Blueprint auf 0.188 gehoben.

> **Was Fassung 0.189 ändert (20.11.2026):** Reine Synchronisierung nach Arbeitsregel M: KI-Anfrage „Welche Information fehlt?“ offline gebaut (`kriterien_anfrage.js`, Test t33): Frage aus Katalog und Lückenliste, Antwort wird als Daten geprüft (https-Quelle, Lizenz, kostenlos, historisch, nur feste Felder), Vorschläge landen als „offen“, nie als aktiv; der Aufruf selbst läuft in der App und braucht Ondos Entscheidung (Artikel 8). Keine neue Verfassungsregel. Blueprint auf 0.189 gehoben.

> **Was Fassung 0.190 ändert (21.11.2026):** Reine Synchronisierung nach Arbeitsregel M: Pokal-Kalender (`pokal_bauen.js`, Test t34): nationale Pokale aus OpenFootball (CC0) als Gruppe `pokal` auf ALLEN Spielen; Tage nur aus Land-Saisons mit belegter Vollständigkeit (Spiele ≥ 98 % der Kopfzeile, ≥ 90 % der Erstligisten mit Pokaltag), sonst neutraler Wert 0. Alle bisherigen Versuche unverändert (60 von 60 gleich). Acht vorab eingetragene Versuche in `ideen.json` (davon zwei für einen verworfenen ersten Lauf), Hürde 3,42. Keine Wirkung, keine Anbindung an die App. Keine neue Verfassungsregel. Blueprint auf 0.190 gehoben.

> **Was Fassung 0.191 ändert (27.11.2026):** Version auf 0.191 gehoben, reine Synchronisierung nach Arbeitsregel M: Einstellungen des Grundmodells aus den Spielen gelernt (`einstellungen_lernen.js`, t36; Prüfsaisons 1,0278 → 1,0254, z 3,24, Hürde verfehlt, laufendes Modell unverändert); Markt-Kombination mit fester Regel (`markt_kombi.js`, `markt_regel.json`, t37; an versiegelten Spielen Core 0,9943 → 0,9702, gleichauf mit Pinnacle; Blick in `versiegelt.json`; Kombi-Tipps nur privat); Trainerwechsel aus Wikidata (`trainer_bauen.js`, `trainer.json`, t38; keine Wirkung); Wikipedia-Einleser für ältere Pokal-Saisons (t35). Hürde 3,44 (173 Ideen); `angriff` fällt damit unter die Hürde. Keine Verfassungsänderung.

> **Was Fassung 0.192 ändert (27.11.2026):** Version auf 0.192 gehoben, reine Synchronisierung nach Arbeitsregel M: Versuchsreihe gestartet – Nachrichtenlage je Verein aus GDELT (`nachrichten_holen.js`, Workflow `nachrichten.yml`, Merkmale `nachrichten_merkmale.js`, Gruppe `nachrichten`, t39; nur Summenzahlen je Verein und Tag, keine Personen, keine Inhalte) und alle Buchmacher im privaten Quoten-Archiv (Durchschnitt gegen Pinnacle, beste Quote; nur Summenzahlen). Ideen 20 und 21 vorab, 182 Ideen, Hürde 3,46. Keine Verfassungsänderung.

> **Was Fassung 0.193 ändert (3.12.2026):** Version auf 0.193 gehoben, Synchronisierung nach Arbeitsregel M, dazu ein Eintrag: In Abschnitt 10 steht neu die offene Frage „Finanzen und automatisches Handeln" (Ondo, 3.12.2026: der Core soll später mit einem festen Betrag selbst handeln; Abschnitt 7 schliesst das heute aus). Keine Regel geändert, nichts entschieden, nichts gebaut. Anlass der Fassung 194 von `STAND.md` und Backlog: Nachführung des Ondo Core (Kern/Fachmodul, Denk-Bauplan Stufen 0–6, Sprache, Stufe 7 Finanzen angelegt). Keine Verfassungsänderung.

> **Was Fassung 0.194 ändert (3.12.2026):** Version auf 0.194 gehoben, Synchronisierung nach Arbeitsregel M, dazu eine Entscheidung Ondos: Das automatische Handeln des Core mit festem Betrag (Stufe 9) ist als Option freigegeben, die Ondo nutzen kann, wann er will (Abschnitt 7 mit Ausnahme für Finanzen ergänzt, Abschnitt 10: offene Frage geschlossen). Nichts gebaut. Wortgleich der bisherige Absatz aus Abschnitt 10: **Offen — Finanzen und automatisches Handeln** *(Ondo, 3.12.2026)*: Ondo will, dass der Core später mit einem festen Betrag selbst handelt (Stufe 9, `core/FINANZEN.md`). Abschnitt 7 schliesst das automatische Platzieren von Wetten und Einzahlungen heute aus, finanzielle Aktionen verlangen ausdrückliche Bestätigung. **Nicht entschieden, nicht gebaut:** Ob und unter welchen Bedingungen Abschnitt 7 geändert wird, entscheidet allein Ondo (Art. 8); bis dahin gilt er unverändert, und Stufe 7 (Finanzen) ist nur Analyse und Tipp.
> **Nachtrag zu Fassung 0.194 (3.12.2026, 16:19):** Ondo: „Ich entscheide selbst wann und wenn es mir passt“ — zu Claudes Einschränkung „gilt nur für Finanzen, nicht für Wetten; Sicherheitsbedingungen bleiben Rahmen“. Blueprint Abschnitt 10 deshalb geändert: keine Beschränkung auf Finanzen, keine Vorbedingungen, Ondo entscheidet selbst. Wortgleich der Absatz vor dem Nachtrag: **✅ Geschlossen — Finanzen und automatisches Handeln** *(entschieden Ondo, 3.12.2026)*: Ondo gibt das automatische Handeln des Core mit einem festen Betrag (Stufe 9, `core/FINANZEN.md`) als **Option** frei, die er nutzen kann, wann er will. Es ist keine Voreinstellung; nichts davon ist gebaut oder eingeschaltet, und Stufe 7 (Finanzen) bleibt bis dahin Analyse und Tipp. Die Freigabe gilt für Finanzen, nicht für Wetten: dort bleiben Abschnitt 7 und Ondos Regel „kein echtes Geld ohne belegten Vorteil“. Die Sicherheitsbedingungen aus `core/FINANZEN.md` (harte Betragsgrenze im Code, Bestätigung je Aktion, Protokoll jeder Aktion, Notaus, geklärte Rechtslage) bleiben als Rahmen stehen, solange Ondo sie nicht ausdrücklich streicht.
> **Nachtrag zu Fassung 0.194 (3.12.2026, 16:22):** Ondo: „Es ist aber mein Geld, ich gebe die Erlaubnis wenn ich will. Einzahlen und Auszahlen mache ich selber.“ Blueprint Abschnitt 10: der Satz zur möglichen Erlaubnispflicht bei fremdem Geld ersetzt durch: nur Ondos eigenes Geld, Einzahlen und Auszahlen macht Ondo selbst. Wortgleich der ersetzte Satz: Tatsachen bleiben Tatsachen: Entscheidet der Core über fremdes Geld, ist das möglicherweise erlaubnispflichtig (Rechtsfrage, kein Verbot durch dieses Dokument).

> **Was Fassung 0.195 ändert (15.12.2026):** Version auf 0.195 gehoben, reine Synchronisierung nach Arbeitsregel M (STAND und Backlog auf Fassung 196: Core-Stand 15.12.2026). Blueprint inhaltlich nicht geändert.

> **Was Fassung 0.196 ändert (25.12.2026):** Version auf 0.196 gehoben (STAND und Backlog auf Fassung 197). Eine Entscheidung Ondos eingetragen: Abschnitt 10, „Täglicher Lernbetrieb des Core" (Freigabe des technischen Stands nach unabhängiger Prüfung durch ChatGPT; Priorität ist jetzt die messbare Verbesserung der Leistungsfähigkeit). Kein bestehender Absatz geändert.

> **Was Fassung 0.197 ändert (31.12.2026):** Version auf 0.197 gehoben (STAND und Backlog auf Fassung 198). Eine Entscheidung Ondos eingetragen: Abschnitt 10, „Technische Abnahme des Core“ (keine Freigabe für echte Geldeinsätze; App-Anbindung als separater Auftrag). Kein bestehender Absatz geändert.
