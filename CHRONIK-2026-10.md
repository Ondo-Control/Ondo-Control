# ONDO CONTROL — CHRONIK OKTOBER 2026
*Versionsgeschichte und Prüfbelege ab Oktober 2026. Aktueller Stand steht in `STAND.md`.*


## v19.22.2 — 12.10.2026 — Backlog-Punkt 91: verspäteten Lifecycle-Abbruch nach Rückkehr abfangen

**Anlass.** v19.22.1 war statisch und lokal vollständig grün, wurde aber von Prüfer und Claude am
echten Commit nicht abgenommen. Der reale Diagnoseverlauf vom 8.10. zeigte, dass drei der fünf
`tx-abort`-Meldungen erst 37, 329 und 331 ms **nach** `visibilitychange→visible` eintrafen. Damit
konnte `seiteZurueck()` das Flag `lebenszyklusUngesichert` prüfen, bevor der Lifecycle-catch es
setzte; anschließend fehlte ein weiterer Auslöser. Zusätzlich war der Hide-Guard in t11 nicht
mutationssensitiv bewiesen, weil der bisherige Doppelauslöser-Test einen laufenden Run verwendete,
dessen Statuswechsel den zweiten Write auch ohne Guard verhinderte.

**Korrektur.** Neu gibt es genau einen gemeinsamen `lebenszyklusWiederholen()`-Weg. Er tut nur
etwas bei gesetztem Ungesichert-Flag, löscht dieses **vor** dem Retry und ruft dann den bestehenden
`checkpointOhneBarriere('rueckkehr_wiederholung')` auf. `seiteZurueck()` benutzt nur noch diesen
Weg. Meldet der Lifecycle-catch seinen Fehler verspätet, setzt er wie bisher Flag/Grund und prüft
anschließend die aktuelle `document.visibilityState`: bei `visible` startet er sofort denselben
Einmal-Retry; bei erneutem `hidden` bleibt das Flag bis zur nächsten Rückkehr stehen. Ein Fehler
des sichtbaren Recovery-Checkpoints erzeugt weiterhin nur den bisherigen Checkpoint-Alarm und
setzt kein neues Lifecycle-Flag — keine Schleife.

**pageshow-Entscheidung.** `pageshow` wird nur noch bei `event.persisted===true` an
`seiteZurueck()` weitergegeben. Begründung: `pageshow` feuert auch beim ersten Laden; dort ist es
keine Lifecycle-Rückkehr und ein zusätzliches `render()` kann neben dem asynchronen `load()` den
Default-State vorab zeichnen. Normale Rückkehr bleibt über `visibilitychange→visible` abgedeckt;
echte BFCache-Wiederherstellung bleibt über `pageshow persisted=true` abgedeckt. t11 prüft beide
Seiten dieser Entscheidung positiv.

**Tests.** Die IndexedDB-Attrappe in `tests/umgebung.js` bekam ausschließlich für Tests eine
konfigurierbare Schreibverzögerung. t11 simuliert nun den realen Ablauf `hidden → visible →
verspäteter tx-abort`, einen ebenfalls scheiternden Recovery ohne Schleife, einen verspäteten
Abbruch während eines bereits neuen Hide-Zyklus und `save_aussteht + hidden + pagehide` als echte
Guard-Gegenprobe. Final: t1–t11 **572/572**, davon t11 **72/72**; t5 bleibt **41/41**, t9
**52/52**. Mutationen: Sofort-Retry im catch entfernt → **5 Fehler**; Hide-Guard entfernt →
**2 Fehler** (beide im neuen `save_aussteht`-Fall); Ungesichert-Flag nicht vor dem Retry gelöscht
→ **7 Fehler** einschließlich doppeltem dritten Write nach `pageshow`. Node-Syntax und
`python3 pruefe.py` bleiben sauber.

**Unverändert:** `lebenszyklusSave`, Schreibbedingung `laufGeaendert || saveAussteht`, Startup-
Write, Diagnosefelder, `checkpointSave()`, `backupCheckpointSave()`, `speicherSchreibenKritisch()`,
`idbSchreiben()`, harte Barrieren, Alarmtexte und 392/392/392 Sprachschlüssel. **Punkt 91 bleibt
offen bis zur Gerätebewährung.** Die belegte Code-/Messkette und die weiterhin nur plausible,
nicht bewiesene WebKit-Ursachenzuordnung (Bug 202705) werden nicht umgedeutet.

## v19.22.1 — 9.10.2026 — Backlog-Punkt 91: Lifecycle-Schreibweg

**Ausgangsbefund.** Im echten Gerätelauf vom 8.10.2026 entstanden fünf Diagnoseeinträge;
alle trugen `quelle=checkpoint`, `phase=tx-abort`, ohne put-Fehler, unerwartetes DB-Close oder
versuchten Rückfall. Jeder betroffene Write startete 1–10 ms nach
`visibilitychange→hidden`. Im Code ist die Kette **belegt**:
`seiteAnhalten()` → `checkpointOhneBarriere()` → `checkpointSave()` →
`speicherSchreibenKritisch()` → `idbSchreiben()` → `tx-abort`. Der bisherige
`seiteAnhalten()`-Pfad schrieb bei jedem `hidden` und `pagehide` den vollständigen State.
**Plausibel, aber nicht bewiesen:** WebKit Bug 202705 dokumentiert, dass laufende
IndexedDB-Transaktionen bei Prozess-Suspendierung zwangsweise abgebrochen werden. Dass genau
diese Suspendierung die fünf ONDO-Abbrüche verursacht hat, wurde nicht per A/B-Test bewiesen.
Die früher beobachteten Speicherzuwächse 1×/1×/3×/3× werden ebenfalls nicht als diesem Fehler
beweisbar zugeordnet.

**Schritt 0 — Pfadinventur.** Alle Aufrufer von `seiteAnhalten()`, `seiteZurueck()`,
`checkpointOhneBarriere()`, `save()` und `speicherSchreiben()` wurden am aktuellen Produktcode
inventarisiert. Es existiert kein State-Teil, der nur durch den bisherigen Hide-Write
persistiert wird. Die Hilfsfunktionen, die State verändern ohne selbst zu speichern, laufen
in ihre bestehenden `save()`-/Migrations-/Checkpoint-Pfade. Die einzige Auftragsergänzung wurde
von Ondo ausdrücklich freigegeben: `checkpointSave()` und `backupCheckpointSave()` dürfen
ausschließlich im Fehlerpfad um Diagnose-Startmetadaten ergänzt werden.

**Gebaut.** `save()` zählt laufende normale Speicherungen nur im Arbeitsspeicher und senkt den
Zähler in Erfolg wie Fehler sicher wieder ab. `seiteAnhalten()` pausiert laufende Runs wie
bisher, schreibt aber nur bei tatsächlichem `laufend→pausiert` oder solange ein `save()`
aussteht. `visibilitychange` und `pagehide` teilen einen eigenen Hide-Zyklus-Guard; `pagehide`
allein kann den einen nötigen Write weiterhin auslösen. Der neue `lebenszyklus`-Schreibweg
benutzt dieselbe serielle `speicherKette` und `speicherSchreibenKritisch()` ohne
localStorage-Rückfall. Sein Fehler erzeugt keinen Alert und setzt `speicherAlarm` nicht; ist
der Write nötig, wird nur im Arbeitsspeicher ein Ungesichert-Flag gesetzt. Bei
visible/pageshow wird dieses Flag vorab gelöscht und genau ein Wiederholungsversuch über
`checkpointOhneBarriere('rueckkehr_wiederholung')` gestartet; scheitert dieser im sichtbaren
Zustand, gilt unverändert der bestehende Alarm. Startup schreibt nur noch, wenn eine
Entsperrfunktion wirklich `laufend→pausiert` geändert hat.

**Diagnose.** Fehlerdiagnosen können zusätzlich `ausloeser`, `pruefRunStatusStart`,
`vorhersageRunStatusStart`, `schreibNoetig`, `schreibGrund` und `anzahlSaveAussteht` tragen.
Die Werte werden zum tatsächlichen Schreibstart in der seriellen Kette erfasst und erst im
Fehlerpfad an denselben vorhandenen Diagnoseeintrag angehängt; kein zweiter Eintrag entsteht.
Drei rein flüchtige Zähler nennen gestartete/erfolgreiche/fehlgeschlagene Lifecycle-Writes im
Text unter „Text erzeugen“. Sie werden nicht zusätzlich persistiert. Keine neuen
Sprachschlüssel; 392/392/392 bleibt unverändert.

**Bewusst unverändert:** `idbSchreiben()`, `speicherSchreibenKritisch()`, Reihenfolge und
Semantik der harten Checkpoint-Barriere, alle bestehenden kritischen Checkpoint-Aufrufer vor
KI-/Netzschritten, normaler `save()`-localStorage-Rückfall, Backup-Verhalten, Run-Wiederaufnahme,
Alarmtexte, Quoten-/Speicheranzeige und State-Struktur.

**Lokale Verifikation am festgenagelten Ausgangsstand `c7cd9dcab335ecb7dde8587a519e387f5ad0483c`:**
Vor dem Bau waren t1–t10 **500/500** grün. Nach der Reparatur bestehen t1–t11 **553/553**;
`t11_lebenszyklus.js` trägt **53/53** Prüfungen. `t5_checkpoint.js` bleibt **41/41**,
`t9_speicherdiagnose.js` **52/52**. Mutationsgegenprobe in Wegwerfkopien:
(1) save-Zähler entfernt → 7 Fehler; (2) alten pauschalen Hide-Weg wiederhergestellt → 17 Fehler;
(3) eigenen Lifecycle-Weg durch normalen Checkpoint ersetzt → 10 Fehler;
(4) alten Startup-„jeder pausierte Run“-Write wiederhergestellt → 1 Fehler;
(5) Diagnose-Metadaten-Anhängung entfernt → 3 Fehler. Damit scheitert für jede Produktionsänderung
der zugehörige Test am gezielt verschlechterten Stand.

**Offen:** Die Reparatur ist lokal belegt, aber noch nicht am echten iPhone bewährt.
Backlog-Punkt 91 bleibt deshalb offen. Kosten: kein neuer Dienst, keine API, kein Modellaufruf;
im Gegenteil entfallen unnötige große IndexedDB-Writes bei gewöhnlichen Hintergrundwechseln.

## v19.22.0 — 6.10.2026 — Backlog-Punkt 92: Ausnahmespiele, Schritt 1

**Auftrag.** Automatische Ergebnisbewertung darf nur erfolgen, wenn ein normaler Spielabschluss
positiv belegt ist. Wettabrechnung ist getrennt und bekommt den manuellen Ausgang
„Einsatz zurück“.

### Schritt 0 — vollständige Inventur vor dem Bau

`beta.html` wurde vollständig gelesen, ebenso `.github/workflows/espn-ergebnisse.yml`,
`.github/workflows/schiri-ergebnisse.yml`, `skripte/espn-ergebnisse-holen.js` und
`skripte/schiri-ergebnisse-holen.js`. Beide Workflows/Sammelskripte schreiben nur
strukturierte Ergebnisdateien; sie bewerten keinen KI-Log-Eintrag. Der aktuelle automatische
App-Weg ist `ergebnissePruefen()` → strukturierte Quellen/ggf. KI-Notnagel → Vorschlag →
Ondos `pruefAnwenden()`.

**Historische Migrationen `seedV<6`/`seedV<7`/`seedV<8` — unverändert, nicht aktueller
Ergebnisweg.** Die drei Blöcke sind eine historische Kette: `seedV<6` und `seedV<7` trugen
für Celje–Slovan Bratislava und Sabah–Hapoel Beer-Sheva Ergebnisse ein und bewerteten Märkte.
`seedV<8` nahm beides auf Ondos Entscheidung vom 2.9.2026 wieder zurück: Ergebnisse entfernt,
Märkte offen, Eintragsstatus offen, `geparkt=true`, `parkGrund:'unstable_ref'`. Wirksamer
Endzustand heute: beide Spiele unbewertet und geparkt. Der Code-Kommentar bei `seedV<8`
sagt ausdrücklich, dass `seedV<7` unverändert stehen bleibt, weil sie auf Ondos Gerät bereits
gelaufen ist. Deshalb gilt die Kette als historisch und durch `seedV<8` neutralisiert.

**`korrFAnwenden()` — unverändert.** Historischer, manuell ausgelöster Korrektur- und
Neubewertungsweg; beschafft/übernimmt kein Ergebnis, betrifft nur alte Sonnet-Einträge ohne
`codeVersion` mit einer Null im Tipp, läuft nach `confirm()` nur einmal
(`state.korrekturF`) und rechnet nur aus einem bereits gespeicherten Endstand neu. Ehrliche
Codegrenze: Der Kommentar behauptet „Geparkte und offene Einträge bleiben offen“, der Code
prüft `e.geparkt` aber nicht. Ein geparkter Alt-Eintrag mit gespeichertem Endstand könnte
beim Ausführen einen `richtig`/`falsch`-Marktstatus bekommen. Nicht Teil dieses Auftrags,
kein neuer Backlog-Punkt ohne Ondos Entscheidung.

**`logMarktSet()` — unverändert.** Aktiver, ausdrücklich manueller Bewertungs-/Override-Weg
des echten KI-Logs, nur über ✓/✗ und „Zurücksetzen“ in `vorhersageKarte()`. Er beschafft
keinen Endstand, schreibt weder `ergebnisHeim`/`ergebnisGast` noch ESPN/KI-Evidence und
ruft weder ESPN noch KI noch `marktUrteil()` auf. Ehrliche Altgrenze: Ein manueller Klick
kann ohne gespeicherten Endstand `bewertet` setzen; `calcAI()` zählt v19-Märkte mit
`richtig`/`falsch` ohne Endstand-/Parkprüfung. `logMarktSet()` ändert `e.geparkt` nicht;
manuell bewertete geparkte Märkte können daher in Auswertungen auftauchen, die nicht auf
Parkstatus filtern. Bewusst keine Nebenreparatur und kein neuer Backlog-Punkt.

**Überschneidung mit Backlog-Punkt 81.** Punkt 92 liegt im selben Schiedsrichter-/Ergebnisraum,
schließt Punkt 81 aber nicht. Punkt 81 verlangt weiterhin die dort definierte Zuverlässigkeit
und reale Gerätebewährung; die neue Schranke reduziert Fehlübernahmen, ersetzt diese offene
Bewährung nicht.

### Gebaut — eine Regel für alle Ergebnisquellen

Ein Treffer einer strukturierten Quelle gibt nur frei, wenn der Status der Quelle einen
normalen Abschluss von Ausnahmen trennt.

- **Fälligkeit:** Anpfiff +3:30 h; ohne Anpfiff Spieltag 24:00 Europe/Berlin +3:30 h. Vorher
  kein Ergebnisabruf und keine Kosten.
- **ESPN Archiv und Live:** nur `completed===true` plus `STATUS_FULL_TIME`,
  `STATUS_FINAL_AET` oder `STATUS_FINAL_PEN`. Das Archiv trägt den Originalstatus in
  `beleg.statusTyp`; Stand der Gegenprüfung: 885/885 Einträge mit Status (880 FULL_TIME,
  4 FINAL_PEN, 1 FINAL_AET). Fehlender/anderer Status parkt als `espn_status`, ohne
  KI-Fallback. `espnRoh` bleibt erhalten.
- **football-data-Archiv:** bleibt positiver Strukturbeleg. Das Sammelskript übernimmt nur
  football-data.org-Status `FINISHED`; die offizielle v4-Lookup-Tabelle trennt `AWARDED`,
  `POSTPONED`, `SUSPENDED` und `CANCELLED` als eigene Status. Ehrliche Grenze:
  Nicht getestet ist, ob football-data am grünen Tisch gewertete Spiele in der Praxis
  tatsächlich als `AWARDED` führt; das lokale Archiv speichert nur `status:'FT'`.
- **OpenLigaDB:** ein Treffer ist Evidence, aber kein positiver Normalabschluss-Beleg.
  Er parkt sofort als `verlauf_unklar`, mit dem allgemeinen Anzeigetext „Normaler
  Spielverlauf nicht positiv belegt“, ohne KI-Fallback und ohne zusätzlichen Lauf. Treffer,
  geparster Stand, Modellkennung und Quellen-URL bleiben in `refRoh`.
- **KI-Notnagel:** Jeder brauchbare Lauf trägt `verlaufStatus` =
  `normal_belegt`/`abweichung_belegt`/`unklar` plus `verlaufGrund`. Freigabe nur bei
  drei brauchbaren `normal_belegt`-Läufen; Abweichung parkt als `verlauf_abweichung`,
  Unklarheit als `verlauf_unklar`.
- **Datum:** mehr als ein Kalendertag Abweichung parkt als `datum_abweichung`; exakt ein Tag
  bleibt zulässig. Bereits bewertete und bereits geparkte Einträge werden nicht rückwirkend
  geändert. `refRoh`/`espnRoh` bleiben erhalten.

**Bekannte OpenLigaDB-Folge, per Test bestätigt:** Der Kartenknopf „Wieder prüfen“ entparkt
den Eintrag über `logParken(...,false)`. Beim nächsten Ergebnislauf trifft dieselbe
OpenLigaDB-Quelle erneut und der Eintrag wird wieder `verlauf_unklar` geparkt; auch dabei
startet kein KI-Fallback. Auflösen kann Ondo den Fall weiterhin nur über die bestehenden
manuellen ✓/✗-Overrides. Bewusst dokumentiert, nicht in Schritt 1 gelöst.

### Gebaut — Money-Gate

Neuer Wettstatus `einsatz_zurueck`: ausschließlich durch Ondo bzw. beim Fotoimport nur bei
eindeutig erkannter vollständiger Rückzahlung. Finanzieller Effekt 0 €, Einsatz nicht mehr
offen, aber statistisch nicht bewertet: außerhalb des Trefferquoten-Nenners und von
`lernWetten()`. Historie zeigt einen eigenen Status statt „verloren“. Spielstatus/Parkung
setzt niemals automatisch einen Wettstatus. Teilrückzahlung und Kombi-Sonderfälle bleiben
außerhalb dieses Schritts.

### Tests und unabhängige Testfunde

`tests/t10_ausnahmen.js` deckt Fälligkeit, fehlende Anpfiffzeit, ESPN-Positivliste,
ESPN-Ausnahmestatus einschließlich unbekanntem `completed=true`-Status, football-data-
Freigabe, OpenLigaDB-Parkung ohne KI, OpenLigaDB-Evidence und Wiederprüfen-Folge,
3×-KI-Verlaufbeleg, Unklarheit/Abweichung, Datumsgrenze, Bestandschutz, „Einsatz zurück“ und
Fotoimport ab. t2/t4-Mocks wurden nur um den positiven ESPN-/KI-Verlaufbeleg ergänzt, den ihre
bisher als normal gedachten Testfälle nach der neuen Regel explizit benötigen.

**t3-Zeitfehler:** Der bestehende Test addierte +180/+240 Minuten nur auf `HH:MM` und
verwarf beim Tageswechsel das Datum. Ein Abendlauf machte damit aus „morgen 01:00“ fälschlich
„heute 01:00“; der bestehende Produkt-Anstoßschutz reagierte korrekt, t3 fiel zeitabhängig.
Reparatur nur im Test: deterministische Testuhr mit genügend Resttag; alle beabsichtigten
Prüfungen (Parallelstart, Resume, Anstoßschutz, Checkpoint-Reihenfolge) bleiben unverändert.
Der erste echte GitHub-Lauf nach dieser Korrektur bestätigte t1–t4 einschließlich t3.

**Dasselbe unabhängige Zeitproblem in t5:** Nach dem grünen t3 lief der echte GitHub-Lauf bis
t5 und zeigte dort dieselbe alte `HH:MM`-Tageswechselkonstruktion in den
Vorhersage-Checkpoint-Fällen. Auch t5 erhält deshalb ausschließlich eine deterministische
Testuhr; Speicherbarrieren, Fehlerbedingungen und Sollsemantik bleiben unverändert.

**Vollständiger GitHub-Staginglauf vor dem finalen main-Pin:** `python3 pruefe.py` =
`ERGEBNIS: ALLES SAUBER`, Node-Syntaxprüfung PASS und t1–t10 vollständig PASS:
t1 43, t2 80, t3 51, t4 72, t5 41, t6 43, t7 35, t8 35, t9 52, t10 48 —
insgesamt 500 Prüfungen, 0 fehlgeschlagen.

### Nicht in Schritt 1

14-Tage-Nachprüfung bereits akzeptierter Resultate, Rollback bereits bewerteter Einträge,
mehrere Provider-IDs je Provider, Änderungen am ESPN-Sammelskript, Teilrückzahlungen und
Parlay-Sonderlogik.

**Kosten.** Kein neuer Dienst, kein zusätzlicher KI-Lauf. Vor Fälligkeit entstehen keine
Ergebnisabrufe. ESPN-Ausnahmestatus und OpenLigaDB-Treffer parken ohne KI-Fallback und können
damit KI-Kosten vermeiden.


### Testnachbesserung t10 — Fälligkeit, 6.10.2026

Nur `tests/t10_ausnahmen.js` wurde fachlich am Test geändert; `beta.html` bleibt bytegenau
unverändert. Die Uhr bleibt in den beiden Vor-Fälligkeitsfällen jetzt aktiv, bis ein gestarteter
Prüflauf wirklich beendet ist. Da der korrekte Fälligkeitsfilter vor dem Anlegen von
`state.pruefRun` synchron zurückkehrt, wartet der Test in diesem Fall 1000 ms auf einen
unerwartet doch gestarteten Lauf; das ist bewusst länger als Claudes belegte 500-ms-Gegenprobe.
Zusätzlich muss je Fall eine Minute nach Fälligkeit mindestens ein Abruf stattfinden.

Mutationsnachweis mit einer Wegwerfkopie von `beta.html`, in der ausschließlich
`posten = posten.filter(function(p){ return pruefIstFaellig(p.datum,p.anpfiff); });`
entfernt wurde: unveränderte `beta.html` → t10 **48/48**; Mutation → **46/48**, und genau
„1: eine Minute vor Faelligkeit kein Ergebnisabruf“ sowie
„2: eine Minute vor Ersatz-Faelligkeit ebenfalls kein Ergebnisabruf“ schlagen fehl.
Die positive Gegenprobe erzeugt in beiden Fällen Abrufe. Alle übrigen t10-Aussagen zu
„0 Abrufe“, „keine KI-Anfrage“ oder „kein Fallback“ wurden auf Frühzählung geprüft:
ESPN-, football-data- und OpenLigaDB-Fälle warten auf das echte Laufende; die Bestandschutz-
Nullabrufprüfung hat synchron keine offenen Posten und startet daher keinen asynchronen
Abrufpfad. Keine weitere Teständerung nötig.

**Kosten:** keine. Kein neuer Dienst und kein Modellaufruf im App-Betrieb.

## Hinweis 16.11.2026 — Kurzfassungen aus STAND.md ausgelagert

v19.22.2 (Punkt 91): v19.22.1 bleibt erhalten; v19.22.2 schließt die Retry-Race, wenn `tx-abort` erst nach `visibilitychange→visible`
gemeldet wird. Rückkehr und verspäteter Fehler benutzen denselben Einmal-Retry; `pageshow` greift nur bei echter BFCache-Wiederherstellung
(`persisted=true`). v19.22.0 / Punkt 92 bleibt vollständig erhalten: Sport-Schranke, `einsatz_zurueck`, offener Schritt 2 (spätere
Nachprüfung bereits akzeptierter Ergebnisse inklusive 14-Tage-Weg). Punkt 80: `vorhersageGehirn()` hat den optionalen vierten Parameter
`ohneFruehere`; nur `antwortkonsistenzLauf()` setzt ihn auf `true`, dadurch bleibt `fruehere` leer und der Absatz „Deine letzten eigenen
Vorhersagen“ fehlt in allen drei Wiederholungsläufen. Alle anderen Aufrufer behalten ihre bisherige Promptbildung.

---

## Nachtrag 3.12.2026 — Ondo-Core-Eintrag aus `STAND.md`, Abschnitt „Versionen", Fassung 193 (wortgleich verschoben, abgelöst durch den Stand vom 3.12.2026)

- **Ondo Core (Backlog-Punkt 94, geliefert 14.11. und 16.11.2026) — `beta.html` unverändert:**
  `core/data/` (geprüfter Spielbestand), `core/model/`,
  `core/REGELN.md` (Ondos Regeln als Textdatei, vom Core durchgesetzt),
  `core/model/raum.js` (Trainingsraum in Runden mit Lernständen, Zähler in `ideen.json`).
  **„Lagen lernen“** (`lagen_lauf.js`, Stichtag 1.8.2026, `versiegelt.json`, t17): Hürde z = 3,46 (182 Ideen, `ideen.json`).
  Nur **Aufstellung/Marktwert** besteht (`aufstellung.json`, bis 6.7.2026; `angriff` z 3,42 seit 27.11. darunter).
  **(A)** Prüfsaisons 0,9918 → 0,9798; **(B)** Holdout (zwei Blicke, Experiment a) 0,9933 → 0,9866, p 0,005.
  **Grenze:** 18 Gruppen, u. a. Pokale (t34/t35), Trainer (Wikidata, t38): keine Wirkung. **Versuchsreihe ab 27.11.:** Nachrichten (GDELT, nur Summen je Verein, t39), alle Buchmacher; offen.
  **27.11.2026:** Einstellungen gelernt (`einstellungen_lernen.js`, t36): 1,0278 → 1,0254, z 3,24, verfehlt. **Markt-Kombination** (`markt_kombi.js`, feste Regel `markt_regel.json`, t37):
  an 671 versiegelten Spielen 0,9943 → 0,9702 (z 3,6), gleichauf mit Pinnacle 0,9698. Kombi-Tipps nur privat (Artefakt), Messung `markt_bericht.json`.
  **Prognose**, „keine Wette“; Quote-Gatter, Wert-Messung (privat), Fehleranalyse, Archiv, Produktion, Katalog, KI-Anfrage (t19–t33).
  Lauf `core-daten.yml`, Tests `t12`–`t14`, `t17`–`t39`. Zahlen nur in
  `core/model/generated/`; Reihenfolge `core/ORIENTIERUNG.md`.
  Keine App-Anbindung.

---

## Nachtrag 3.12.2026 — Punkte 87–90, Text aus `STAND.md`, Abschnitt „Versionen" (Fassung 193, wortgleich verschoben)

  **Punkt 87 — ESPN-Archiv bei Länderspielen:** Der Resolver kann deutsche und englische
  ISO-3166-1-Ländernamen jetzt über denselben standardisierten Ländercode erkennen. Die Namen
  entstehen zur Laufzeit mit `Intl.DisplayNames` (`de`/`en`); es gibt keine gepflegte
  Namenstabelle. Der Zusatzweg greift nur, wenn beide Mannschaften auf beiden Seiten als
  ISO-Länder erkannt werden. Vereine und Nicht-ISO-Fälle (u. a. England, Schottland, Wales,
  Nordirland, Kosovo) bleiben im bisherigen Token-/Stufenweg. Reale Gegenprobe gegen das
  ESPN-Archiv vom 25.9.2026: **vorher 2/8 (beide Stufe 3), jetzt 7/8 (alle Stufe 1)**;
  Georgien–Nordirland bleibt bewusst außerhalb des ISO-Wegs.
  **Punkt 88 — Fail Safe:** `geminiCall()` wechselt nur noch bei ausdrücklich erkannter
  Überlastung (503 / `high demand` / `overloaded` / `try again`) automatisch das Modell.
  Kontingentfehler halten wie bisher sofort an; jeder andere Modellfehler liefert `_unklar`
  und löst keinen weiteren Modellversuch aus. Der bestehende Konfigurationsfall „kein starkes
  Modell für diesen Schlüssel → Flash" bleibt unverändert. `stufeHolen()` maskiert Netzwerk-,
  Modell- und JSON-Fehler nicht mehr als leere Liste; `spielListeHolen()` bricht den Lauf dann
  sichtbar ab. Bewusster Trade-off: ein vorübergehender Fehler einer einzelnen Stufe verhindert
  diesen Spiellistenlauf und erfordert einen manuellen neuen Versuch.
  **Punkt 89 — KI-Log-Werkzeuge:** Nur die fünf Unterreiter des KI-Logs sind auf
  schmalen Bildschirmen horizontal scrollbar; die vier Haupt-Wetten-Reiter bleiben unverändert.
  Der Schalter „Aktuelle Lage per Websuche“ steht nicht mehr unter „Mehr“, sondern unter
  Wetten → KI-Log → Werkzeuge; seine Ein/Aus-Funktion und sein einziger Wirkpfad in der
  Wetten-Vorhersage sind unverändert.
  **Verifiziert:** 375-px-Browser-Gegenprobe: kein Seitenüberlauf, alle fünf KI-Log-Reiter
  per horizontalem Scrollen erreichbar, Haupt-Wetten-Zeile passt weiterhin ohne Scrollen;
  Marktlage-Karte nur unter Werkzeuge, Schalterzustand wechselt unverändert.
  **Punkt 90 — Darstellung und Übersicht:** Unter „Mehr“ stehen drei persistente Themen:
  **Hell** (Standard für alte Speicherstände), **Dunkel Grün** und **Dunkel klassisch**. Alle
  wechseln dieselben CSS-Variablen; die klassische Palette bleibt einschließlich der alten
  Dimmung geplanter Module unverändert. Die Bottom-Navigation folgt dem Thema; im hellen Thema
  hat nur der aktive Nav-Text ein dunkles Gold für ausreichende Lesbarkeit. Start zeigt oben
  „Heute auf einen Blick“ mit Trefferquote, mittlerer Kalibrierungsabweichung beider Gehirne,
  letztem gespeicherten Prüflauf und offenen Vorhersagen — ausschließlich aus bereits
  vorhandenen Zustands-/Messwerten. Modul- und Navigations-Emojis wurden durch eine gemeinsame
  Inline-SVG-Strichsprache ersetzt. „Mehr“ ist in Konto & Sicherheit / KI-Schlüssel / Daten /
  Über die App gruppiert; die Korrekturfelder unter Finanzen sind optisch zurückgenommen;
  Wetten → KI-Log → Werkzeuge verwendet dieselbe Strich-Icon-Systematik.
  **Design-Abnahme:** Ondo hat die gezeigte 390-px-Vorschau mit drei Themen × Start, Mehr,
  Finanzen und KI-Log/Werkzeuge vor der Übernahme auf `main` ausdrücklich freigegeben.
  **Verifiziert:** `node --check` bestanden · **400 Prüfungen** in `tests/` (t1 43 · t2 80 ·
  t3 51 · t4 72 · t5 41 · t6 43 · t7 35 · t8 35), alle bestanden — einschließlich Resolver-/
  Serie-A/B-Fehlmatch-Schutz, Nations-League-Gegenprobe und Fail-Safe-Simulation. **Keine Änderung** an den bewusst still weiterfallenden Strukturquellen-
  `catch(...return [])` in ESPN/OpenLigaDB/API-Football/football-data.org oder `gLadeModelle()`.
  **Bewährung im echten App-Betrieb steht aus.**
  **Kosten (Arbeitsregel G):** kein neuer Dienst und kein zusätzlicher regulärer Netzaufruf;
  die Reparatur spart im belegten Nations-League-Fall Modellaufrufe und verhindert bei
  unbekannten Gemini-Fehlern weitere automatische Versuche.

Nachtrag 15.12.2026 (Fassung 196), alter Wortlaut des Core-Eintrags in STAND, Versionen (Stand 3.12.2026), wortgleich verschoben:

- **Ondo Core (Backlog-Punkt 94; Stand 3.12.2026) — `beta.html` unverändert, keine App-Anbindung:** Plan `core/PLAN.md`, Reihenfolge `core/ORIENTIERUNG.md`, Finanzen `core/FINANZEN.md`; Zahlen nur in `core/model/generated/`; Lauf `core-daten.yml`, Tests `t12`–`t14`, `t17`–`t53`.
  **Messstand Fußball:** „Lagen lernen“ (Stichtag 1.8.2026, `versiegelt.json`, t17): Hürde z = 3,46 (182 Ideen). Nur Aufstellung/Marktwert besteht (`aufstellung.json`): (A) Prüfsaisons 0,9918 → 0,9798, (B) Holdout 0,9933 → 0,9866, p 0,005. 18 Gruppen ohne Wirkung (u. a. Pokale t34/t35, Trainer t38; `angriff` z 3,42); Einstellungen gelernt 1,0278 → 1,0254, verfehlt (t36). **Markt-Kombination** (feste Regel `markt_regel.json`, t37): an 671 versiegelten Spielen 0,9943 → 0,9702 (z 3,6), gleichauf mit Pinnacle 0,9698; Kombi-Tipps nur privat. **Walk-forward-Regel** (Ondo, 28.11.): für die Markt-Mischung erst vorhersagen und messen, dann lernen. Nachrichten (GDELT, t39): Aufbau aus GitHub Actions bisher gescheitert, Gruppe nicht messbar, offen.
  **Kern/Fachmodul** (Schritte 1–5 gebaut, 29.11.–1.12.): Klassenzahl, Felder und Gruppenliste kommen vom Fachmodul; Fußball ist das erste (`fachmodul_fussball.js`, Verzeichnis `fachmodul.js`). Ein zweites Fachmodul beweist die Trennung erst.
  **Denk-Bauplan, Stufen 0–6 gebaut (1.–2.12.):** 0 Prüfstand (t40) · 1 Merkmalsbau (t41) · 2 Lernen aus Versuchen (t42), 2b Suche ohne festes Budget (t43) · 3 Fehlendes erkennen (t44) · 4 Unsicherheit (t45) · 5 Wissen holen (t46), 5b vier Quellen (t47), 5c Quellen-Gedächtnis/Sparmodus (t49) · 6 Sprachmodell nur als Vorschlagsgeber (t48). **Sprache:** Stufe 1 ohne Sprachmodell (t50) · Seite `core/sprechen.html` (t51, am Handy und Desktop geprüft) · Stufe 2 Übersetzerkette GitHub → KIs der App → Stufe 1 (t52). **Stufe 7 = Finanzen: angelegt, nicht gebaut** (t53; `fachmodul_finanzen.js` bewusst nicht im Verzeichnis); Stufe 8/9 (App-Anbindung, Handeln mit festem Betrag) nur Vorschlag.
  **Belegt 3.12.2026:** echter Aufruf von Google Gemini (Modell `gemini-3.5-flash-lite`, „Haust du die Wettbude…" → Frageart markt, unter 1 s); Browser-Zugriff (CORS) von Google, Groq und OpenRouter für die Seite bestätigt. **Nicht belegt:** echter Aufruf von Groq und OpenRouter (Modellnamen), Google aus dem Browser, Dauerbetrieb (Modelle wechseln, `gemini-2.5-flash` ist für neue Nutzer gesperrt; GitHub Models seit 30.7.2026 eingestellt und aus dem Code entfernt) und die Anbindung der KIs der App; für Finanzen ist keine Datenquelle mit Lizenz freigegeben; Google- und KI-Beschaffer des Core laufen nur mit Attrappen. Alle Core-Tests t12–t53 liefen am 3.12.2026 grün.

Nachtrag 25.12.2026 (Fassung 197), alter Wortlaut des Core-Eintrags in STAND, Versionen (Stand 15.12.2026), wortgleich verschoben:

- **Ondo Core (Backlog-Punkt 94; Stand 15.12.2026) — `beta.html` unverändert, keine App-Anbindung:** Plan `core/PLAN.md`, Reihenfolge `core/ORIENTIERUNG.md`, Finanzen `core/FINANZEN.md`; Zahlen nur in `core/model/generated/`; Tageslauf `core-daten.yml` (täglich 00:02, Checkout `ref: main`), Tests `t12`–`t94`. Der ältere Wortlaut (Stand 3.12.) steht in `CHRONIK-2026-10.md`.
  **Gebaut (alles auf `main`):** Denkstufen 0–6, Kern/Fachmodul (Fußball), Sprache + Seite `core/sprechen.html` mit Menü, Rechner, Denkschleife, Grundsätze, Grundwissen (51 Grundsätze), Zeit, Denk-Vertrag `askbrain.js`, Quellen-Register, Gedächtnis mit Prüfsumme, Regeln in normaler Sprache, Decision Layer, Freigabe-Dialog, Diagnose mit Selbsttest, Lehren/Spielfehler, Fehlerlogik (`fehlerlogik.js`: Bewertung, Fehlerkarte mit 40 Gruppen, Korrektur in Runden), Durchgänge (`durchgaenge.js`, Training an alten Spielen mit Jahres-Kreuzprüfung, Ergebnis des geprüften Jahres unbekannt), Spielprüfung je Tipp mit Vertrauen und selbst gefundenen Lücken (`spiel_pruefung.js`, `spiel_luecken.json`), Suche (`suche_lauf.js`), Aufnahme gefundener Daten (`aufnahme.js`), Uneinigkeit, Mischgewicht vorwärts gelernt, Wert/Viertel-Kelly, Fremdvorhersage (Football Analytics, CC BY 4.0), Wikipedia-Aufmerksamkeit (CC0, Wikidata-Zuordnung), Bzzoiro-Sammler und -Merkmale (`bsd_sammeln.js`, `bsd_merkmale.js`; Data licence 4.0, Rohdaten nur im Actions-Cache, nie im Repo). Finanzen, Handeln, App-Anbindung, Sync nur vorbereitet.
  **Datenaufteilung Fassung 2 (14.12.2026, `core/data/splits.json`):** Lernen bis 2024-25, Prüfen = jüngste nutzbare Saison (meist 2025-26), Endtest = versiegelte Spiele ab Stichtag 1.8.2026 (`versiegelt.json`). Bis 14.12. endeten Lernen/Prüfen im Mai 2024 — 9.324 Spiele Juli 2024 bis Juli 2026 waren gesperrt (Fehler Claudes).
  **Messstand 14.12.2026 (Lauf 49256961427):** Lernen 59.316, Prüfen 5.677 Spiele. Grundmodell schlägt die Grundquote auf 1.610 versiegelten Spielen (54,7 % Treffer). Keine Merkmalsgruppe besteht die Hürde (z 3,47, Bonferroni über 192 Ideen; beste `staerke` z 3,06, `aufst` z 2,18; e-BH nimmt ebenfalls 0 an) → im Modell sind keine Zusatzmerkmale. `lagen_bericht.json` A_entwicklung (−0,00139) misst nur Grundmodell gegen Grundmodell mit 3 Kalibrierzahlen, NICHT Merkmale; Sprech-Seite liest diese Zahl als „besser geworden" (irreführend, offen). Fehlerkarte 0 auffällige Gruppen; Durchgänge: keine Lehre hält; Korrektur in Runden z −0,69; Wikipedia abgelehnt; Fremdvorhersage Core 1,0465 gegen 1,0617 (225 Spiele), Mischung hilft nicht; Markt (565 versiegelte): Core allein 1,0019, Pinnacle Schluss 0,969, Kombi 0,9696. Bzzoiro: 5.528 Spiele gesammelt, nur 40 Core-Spiele mit Werten (Ursache offen). Suche liefert unbrauchbare Treffer, Aufnahme 0 Merkmale. Transfermarkt-Aufstellungen enden Juli 2026.

Nachtrag 31.12.2026 (Fassung 198), alter Wortlaut des Core-Eintrags in STAND, Versionen (Stand 25.12.2026), wortgleich verschoben:

- **Ondo Core (Backlog-Punkt 94; Stand 25.12.2026) — im täglichen Lernbetrieb, `beta.html` unverändert, keine App-Anbindung:** Plan `core/PLAN.md`, Reihenfolge `core/ORIENTIERUNG.md`, Finanzen `core/FINANZEN.md`; Zahlen des Core sonst nur in `core/model/generated/`; Tageslauf `core-daten.yml` (geplant 09:10 UTC, startet oft Stunden später, Checkout `ref: main`), Tests `t12`–`t123`. Ondo hat den technischen Stand freigegeben, ChatGPT hat zwei Läufe und die Modelldaten unabhängig geprüft. Ältere Wortlaute: `CHRONIK-2026-10.md`.
  **Gebaut (alles auf `main`):** Denkstufen 0–6, Kern/Fachmodul (Fußball), Sprache in Ich-Form + Seite `core/sprechen.html`, Decision Layer, Gedächtnis, Regeln in normaler Sprache, Spielprüfung je Tipp, Fehlerlogik, Markt-Kombination, Fremdvorhersage (CC BY 4.0), Wikipedia (CC0), Bzzoiro (Rohdaten nie im Repo). Neu seit 15.12.: Prüfbuch mit einem gemeinsamen 5-%-Fehlerbudget (`pruefbuch.js`), Lernfreigabe (`lernfreigabe.js`), Training mit freigegebenen neuen Spielen (`lagen_produktion.js`), drei mittippende Alternativen (`herausforderer.js`), Bestätigung mit Zwischenblicken (`bestaetigung.js`), Quellenkreislauf mit Wirkungskontrolle (`quellen_kreis.js`), Selbstprüfung an Einzelbelegen (`selbstpruefung.js`), Lernverlauf über alte Jahre (`lernverlauf.js`, Workflow abgeschaltet). Finanzen, Handeln, App-Anbindung, Sync nur vorbereitet. Aufbau des Lernkreises: `Ondo-Core-Architektur.md`, Abschnitt 1f.
  **Datenaufteilung:** Lernen und Prüfen mit Spielen vor dem 1.8.2026. Spiele vom 1.8. bis 20.12.2026 bleiben dauerhaft versiegelt. Spiele ab 21.12.2026 lernt der Core, wenn der Tipp vor dem Spieltag archiviert und das Ergebnis eingetragen ist; es zählt der tatsächliche Spieltag.
  **Lernbetrieb belegt (fünf erfolgreiche Läufe in Folge, 51095999474 bis 51814947776, 22.–25.12.2026):** Sechs am 21. und 22.12. gespielte Spiele wurden getippt, ausgewertet, freigegeben und jeweils im nächsten Lauf gelernt. Hauptmodell 64.897 → 64.903 Spiele, 0 versiegelte. Archiv: 471 Tipps, 404 bewertet. Experimente 344. Prüfbuch: 16 Versuche, 4,706 von 5 % verbraucht. Selbstprüfung ohne Fehler.
  **Messstand 25.12.2026:** Archivierte Tipps: Log-Loss 1,0212 (Zufall 1,0986), 50,0 % Treffer; Vergleich mit dem Markt dort nicht möglich. Merkmalswahl (Prüfbuch Nr. 13, Hürde 4,68): `staerke` z 5,40 im Hauptmodell, `aufst` z 6,11 im Aufstellungsmodell; auf den Prüfspielen beträgt der Vorsprung 0,0010 (Standardfehler 0,0008) und 0,0037 (0,0024), also nicht gesichert. Markt (565 versiegelte Spiele): Core allein 1,0020, Pinnacle Schluss 0,9690, Kombi 0,9696. Lernverlauf 2017–2025 (37.631 Spiele, Simulation; weder unberührter Endtest noch vollständiger Leistungsnachweis): 0,0002 besser als das nur kalibrierte Modell, 90 Hypothesen, 0 bestätigt.
  **Ausdrücklich offen:** (1) Das Aufstellungsmodell lernt noch nicht mit neuen Spielen: 25.103 Spiele, das letzte vom 24.5.2026. (2) Eigenständig gewonnene und bestätigte Erkenntnisse fehlen: 0 aktiv, 0 aus gefundenen Quellen aufgenommen. (3) Eine Verbesserung der Prognosequalität ist nicht nachgewiesen; der Vergleich mit den Alternativen beginnt bei 500 freigegebenen Spielen, bisher 0 gezählt.

Nachtrag 31.12.2026 (Fassung 198), ersetzte Stellen aus `core/ORIENTIERUNG.md`, wortgleich (als Zitat):

> # Ondo Core — Orientierung (16.11.2026, ergänzt 3.12. und 15.12.2026)
>
> **Stand 15.12.2026:** Der Lernkreis (Fehler → Logik → Suche → Aufnahme → Prüfung → Tipp) ist gebaut und läuft täglich, bringt aber noch keinen nachweisbaren Gewinn: keine Merkmalsgruppe besteht die Hürde, keine Lehre aus Durchgängen hält, Bzzoiro liefert erst 40 nutzbare Spiele, die Suche nur unbrauchbare Treffer. Die Gesamtprüfung durch Claude Code ist beauftragt. Messstand: `STAND.md`, „Versionen"; offen: Backlog-Punkt 94.
>
> - `core/data/`: geprüfter Spielbestand, täglicher Bau.
> - `core/model/`: Rechenmodell mit Angriff und Abwehr je Mannschaft, Rücktest, Selbstprüfung.
>   Es lernt Mannschaften. Es bleibt deshalb nur die Messlatte, die das neue Gehirn schlagen muss.
> - Die App speichert keine Quote je Spiel. Gegen den Markt ist der Core darum nicht prüfbar.
> - Der Core ist nicht an die App angebunden. Seine Regeln stehen in `core/REGELN.md`, sein Trainingsraum in `raum.json`.
>
> 1. Stufe 7 Finanzen ausbauen, sobald eine Datenquelle mit belegter Lizenz da ist (nach den Fußball-Erkenntnissen).
> 2. Stufe 8: Anbindung des Core an die App, erst nach abgeschlossenem Training (Ondos Entscheidung).
> 3. Stufe 9: Handeln mit festem Betrag, wenn und wann Ondo es einschaltet.
> 4. Offen daneben: Quotenbasis und Test gegen den Markt, Nachrichten-Aufbau (anderer Weg als GDELT-DOC), echte Tests der Sprach-Kette.
>
> - Keine Anbindung an die App vor abgeschlossenem Training.
>
> - Echtes Geld: Ondo entscheidet selbst, ob und wann (Stufe 9). Der Core zeigt vorher, was gemessen ist.
