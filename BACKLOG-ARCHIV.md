# ONDO CONTROL — BACKLOG-ARCHIV
*Erledigte Punkte, alte Fassungsnotizen, Prueflaeufe, Pruefer­antworten, Abgelehntes.*
*Getrennt vom Backlog am 15. August 2026, 12:31 Uhr (Punkt 18, zweiter Teil).*
*Wird beim Start eines Chats **nicht** gelesen, sondern nur auf Zuruf.*
*Offene Punkte stehen in `Ondo-Control-Backlog.md`. Steht hier ein Status, der dort anders lautet, gilt der Backlog.*

---

## Punkt-Koerper aus dem Backlog verschoben (14.9.2026, Phase 2 der Trennung von aktuellem Stand und Geschichte, Ondos Auftrag)

*Diese Bloecke standen bis zum 14.9.2026 im Textkoerper der jeweils genannten, teils weiterhin OFFENEN Backlog-Punkte. Wortgleich hierher verschoben — der Punkt selbst (Titel, Status) bleibt im Hauptdokument, nur seine Begruendung/Historie wandert. Reihenfolge: wie im Backlog vorgefunden.*

---

### Punkt 46 — Claude Code auf dem Surface Go

> **🔴 ZUSAMMENGELEGT am 14.8. abends (Chat 16).** Dies ist derselbe Vorschlag wie **Punkt 8** („Claude Code auf dem Windows-Tablet über das Pro-Abo", 9./10.7.). Chat 15 hat ihn als neuen Punkt aufgenommen, ohne den alten zu finden. **Punkt 8 verweist ab jetzt hierher; dieser Punkt führt ihn weiter.** Fund von Chat 16, bestätigt von Chat 15.

→ **Es passt:** Unterstützt sind Windows 10 oder neuer, mindestens 4 GB RAM, unter 1 GB Platte. Der native Installer braucht **kein** Node.js. Nötig ist ein Claude-Konto ab Pro. Der schwache Prozessor stört wenig, weil die Rechenarbeit auf Anthropics Servern läuft.
→ **Was sich ändert:** Claude Code sitzt im Ordner mit den Projektdateien, liest eine Datei **erst wenn es sie braucht** und nur die nötige Stelle, ändert direkt, führt `pruefe.py` selbst aus und schickt die Änderung selbst zu GitHub. **Ondo lädt dann nichts mehr von Hand hoch.** Das Speicherproblem verschwindet weitgehend, weil nicht mehr alles vorher in den Chat geladen werden muss.
→ **Ehrlich zu den Hürden:** Es ist ein Terminalfenster, kein Fenster mit Knöpfen. Die Einrichtung ist einmalig, aber eine Hürde. Claude sieht das Tablet nicht und kann nur eine Schritt-für-Schritt-Anleitung liefern und bei Fehlern helfen.
→ **Zur Alternative Claude Desktop mit Cowork:** ausdrücklich für Leute ohne Programmierkenntnisse, aber für angenehmes Arbeiten werden 16 GB RAM als Untergrenze genannt. Auf 8 GB vermutlich zäh. **Claude Code ist der leichtere Weg.**
→ **Kosten:** kein zusätzliches Geld bei vorhandenem Pro-Konto. Ein Abend Einrichtung. **Risiko für das Projekt: keines** — das Repo bleibt wie es ist, und wenn es nicht klappt, geht es weiter wie bisher.
→ **🔴 Kostenangabe ergänzt am 14.8. abends, sie fehlte:** **Die Arbeit zehrt am Wochen-Limit des Pro-Abos.** Das steht seit dem 9./10. Juli in Punkt 8 und ist bei der Neuaufnahme untergegangen. „Kein zusätzliches Geld" ist damit richtig, aber unvollständig — ein Nutzungslimit ist nach Arbeitsregel G ausdrücklich mitzunennen. Zweiter Haken aus Punkt 8, ebenfalls weiterhin gültig: Es läuft nur, wenn Ondo es am Tablet anstösst.

> **🔴 BERICHTIGT am 16.8.2026 (Chat 18), nach Abruf der offiziellen Anleitung.** Drei Angaben oben stimmen nicht. **Erstens:** „Es ist ein Terminalfenster, kein Fenster mit Knöpfen" — es gibt eine Desktop-App, die Claude Code mit Oberfläche anbietet, und genau über sie ist eingerichtet worden. **Zweitens:** Die 16 GB als Untergrenze für die Desktop-App stehen in der Anleitung nicht; auf 8 GB läuft sie nach Ondos Beobachtung normal. **Drittens:** „unter 1 GB Platte" ist nirgends belegt, die Anleitung nennt keine Zahl. **Belegt geblieben ist:** Windows 10 ab 1809, mindestens 4 GB RAM, x64, kein Node.js beim nativen Weg, Konto ab Pro. **Zusätzlich, oben nicht erwähnt:** Git für Windows ist freiwillig, wurde hier aber installiert.

→ **Ergebnis 16.8.2026 (Chat 18):** Auf dem Tablet stehen die Desktop-App mit dem Bereich „Code", Git 2.55.0, Python 3.14.7 und der Ordner `Claude-Ondo-Control-Repo` unter Dokumente, frisch von GitHub geholt und mit dem Verzeichnis verbunden. Der maschinelle Abgleich der Handkopie gegen das Verzeichnis fand bei allen vierzehn gemeinsamen Dateien keinen Unterschied.
→ **Zwei Auflagen, die dauerhaft gelten:** Die Sicherungen mit `apiKey`, `geminiKey` und `pin` und die Übergabemappen liegen außerhalb des Repo-Ordners und werden dort nie geöffnet. `pruefe.py` liegt in einem eigenen Ordner daneben, damit es nicht ins Verzeichnis gerät.
→ **Zwei offene Stellen (Art. 11):** Läuft `pruefe.py` aus einem anderen Ordner, meldet sein Abschnitt 2 die eigene Datei als fehlend. Und der Repo-Ordner liegt unter OneDrive — ob OneDrive beim Hochladen dazwischenfunkt, ist ungeprüft.
→ **🔴 Beobachtung 21.8. (Chat 20, Cloud-Sitzung):** `pruefe.py` liegt nicht im Repo — die Auflage oben hält es bewusst daneben. **Eine Cloud-Sitzung findet es deshalb nicht und kann Arbeitsregel M nicht von sich aus erfüllen.** Belegt am 21.8.: Beim Durchgang um 05:24 Uhr (Commit `dabf9bb`) lief es nicht; für die Lieferung um 05:50 Uhr lief es erst, nachdem Ondo es von Hand in die Sitzung hochgeladen hatte — also genau die Handarbeit, die Punkt 53 beenden soll. Es meldet dabei sich selbst als fehlend (Abschnitt 2). **Was der ausgefallene Lauf gekostet hat, steht bei Punkt 52** (seit 30.8.2026 in `BACKLOG-ARCHIV.md`). **ENTSCHIEDEN am 21.8.2026 (Ondo): `pruefe.py` wird ins Repo aufgenommen.** Der Inhalt wurde vorher vollständig durchgesehen; er enthält nichts, was nicht öffentlich sein darf. Die Auflage vom 16.8. ist gegenstandslos, siehe `STAND.md`.

> **🔴 BERICHTIGT am 16.8.2026, nachmittags (Chat 19).** Hier stand bis heute in der Statuszeile: „GEBAUT 16.8. — Bewährung steht aus, erstes Hochladen noch nicht erfolgt." **Das erste Hochladen hat inzwischen stattgefunden und funktioniert** — laut Ondo sind Repo, Tablet und Projektkopien seither auf demselben Stand. **Ursache des Fehlers (Fehlerart C4):** Chat 18 hatte den Satz zum offenen Hochladen geschrieben, bevor Ondo hochgeladen hat, und den späteren Erfolg in der Abnahme daneben vermerkt, statt die ältere Aussage im selben Durchgang zu berichtigen. **Weiterhin unverändert: Punkt 46 gilt nicht als bewährt** — ein geglückter erster Versuch ist kein Nachweis von Zuverlässigkeit.

---

### Punkt 54 — `CLAUDE.md` für den Code-Bereich

→ **Geklärt (16.8., anhand der offiziellen Dokumentation, nicht aus dem Gedächtnis):** Der Name steht fest — `CLAUDE.md`, nicht `AGENTS.md`. Ort: im Repo, unter `./CLAUDE.md`, passend zu Punkt 45 (ein Ort je Tatsache, mitversioniert). Umfang: unter 200 Zeilen empfohlen — die vier Pflichtdokumente selbst gehören nicht per `@Import` hinein, das würde bei jedem Sitzungsstart alle rund 120 KB neu laden. Stattdessen eine feste Anweisung, die vier Dokumente vor inhaltlicher Arbeit vollständig zu lesen.
→ **Beschlossen (Ondo, 16.8.), zwei Bausteine:** (1) Claude Code liest die vier Pflichtdokumente auf Anweisung vollständig und erzeugt oder erneuert `CLAUDE.md` daraus. (2) Ein Auslöser bei Sitzungsstart prüft, ob sich die vier Dokumente seit der letzten Erzeugung geändert haben, und erinnert nur dann an eine Erneuerung.
→ **Grenze, die dabei bleibt:** `CLAUDE.md` ist Kontext, keine erzwungene Einstellung — keine Garantie, dass Claude Code die Anweisung befolgt, ähnlich wie eine Regel im Prompt sich anders verhält als eine Regel im Code. Eine dem Kontrollexamen entsprechende Prüfung gibt es dafür nicht.
→ **Hängt zusammen mit Punkt 55** (seit 30.8.2026 in `BACKLOG-ARCHIV.md`)**.** Ohne diese Datei ist die Arbeitsteilung nicht sicher zu betreiben. Gebaut wird beides auf dem Tablet oder in einer Cloud-Sitzung (Punkt 53), nicht im Chat-Bereich.
→ **Kosten:** keine ausser Zeit, und dem Kontext, den das Lesen der vier Dokumente bei jeder betroffenen Sitzung kostet.
→ **🔴 GEBAUT am 21.8.2026 (Chat 21, Cloud-Sitzung), beide Bausteine:** (1) `./CLAUDE.md` liegt im Repo, unter 200 Zeilen, aus den vier vollständig gelesenen Pflichtdokumenten geschrieben. Es wiederholt keine Kennzahl und keine Liste, sondern nennt für jede den Fundort (Punkt 45). (2) Der Auslöser bei Sitzungsstart ist ein Hook in `.claude/settings.json`, der `.claude/hooks/claude_md_frisch.py` aufruft. Das Skript vergleicht den Git-Blob-Hash der vier Dokumente mit der Tabelle am Ende von `CLAUDE.md` und **erinnert nur** an eine Erneuerung; es erneuert nichts von selbst und bricht nichts ab.
→ **Bewährung steht aus, und die Grenze von oben gilt unverändert:** `CLAUDE.md` ist Kontext, keine erzwungene Einstellung. Zusätzlich muss eine Sitzung den Hook aus dem Repo einmal bestätigen — geschieht das nicht, läuft die Erinnerung nicht.
→ **🔴 Erneuert am 4.9.2026 (Auftrag Ondo, Teil 3 eines grösseren Auftrags), aus den vier
  vollständig gelesenen Pflichtdokumenten (Fassung 79) neu geschrieben, nicht aus dem
  Gedächtnis ergänzt — wie es die Datei selbst verlangt.** Anlass: Die vier Dokumente sind
  seit dem letzten Bau mehrfach neu gefasst worden, `CLAUDE.md` war mit 209 Zeilen bereits
  über der ursprünglich empfohlenen Grenze von unter 200. Eine reine Auffrischung von Zahlen
  hätte nicht genügt — zwei Abschnitte wurden gestrafft, ohne Inhalt zu verlieren, den eine
  neue Sitzung wirklich braucht: die Geschichte der inzwischen ersetzten
  Fassungszahl-Prüfung (steht bereits vollständig in Blueprint.md, Arbeitsregel M) und die
  Liste der bekannten Einschränkungen, dort um den neuen Fund aus Backlog-Punkt 73 ergänzt.
  Struktur, Reihenfolge der acht Abschnitte und das Prinzip „Fundort nennen, keine Kennzahl
  wiederholen" (Punkt 45) bleiben wie beim ersten Bau. Neue Zeilenzahl: 185. Die
  Hash-Tabelle am Ende ist auf den tatsächlich in dieser Lieferung committeten Stand von
  `STAND.md`, `Ondo-Control-Backlog.md` und `Blueprint.md` berechnet (`git hash-object`),
  nicht nur eingetragen.

---

### Punkt 53 — Erzeugte Dateien ohne Handarbeit an den richtigen Ort

→ **Was belegt ist:** Der Projektordner der App liegt bei Anthropic, nicht auf dem Tablet. Claude Code schreibt nur auf die Platte des Geräts.
→ **🔴 Live bewiesen am 20.8.2026, 06:13–06:20 Uhr, durch Ondo am Handy, Tablet nachweislich ausgeschaltet:** Über „Code → + Neue Sitzung" lässt sich eine **Cloud-Sitzung** starten, die das Repo auf Anthropics eigener Rechenanlage klont, ändert und zu GitHub zurückschiebt — **ohne jedes eigene Gerät**. Testauftrag: eine Datumszeile an `README.md` anhängen. Ergebnis: Commit `a1324a6` auf Branch `claude/readme-datum-hinzufuegen-bis926`, auf GitHub sichtbar, `main` unberührt. Kein Handupload nötig. **Damit ist Ondos Frage „was, wenn das Tablet aus ist" beantwortet: der Repo-Weg funktioniert trotzdem.**
→ **Zu unterscheiden, und das war der entscheidende Fund:** Die bereits vorhandene Sitzung „Ondo Control: Code 1" trägt die Kennzeichnung **„Fernsteuerung"** und ist an das eingeschaltete Tablet gebunden. **Dispatch ebenfalls** — dessen Meldung „Desktop nicht erreichbar" am 16.8. war kein Fehler, sondern die vorgesehene Wirkung. **Nur die Cloud-Sitzung ist geräteunabhängig.** Fernsteuerung und Dispatch scheiden für Ondos Vorgabe aus.
→ **Nebenbefund zu den Betriebsarten:** „Plan" legt vor der Ausführung einen Plan vor und wartet auf Genehmigung — passend zu Artikel 8 und deshalb als Standard empfohlen. „Änderungen akzeptieren" überspringt die Rückfrage. „Auto" überlässt Claude Code auch die Frage, wofür überhaupt eine Erlaubnis nötig ist.
→ **Was NICHT bekannt ist (Art. 11), Ondos Fragen vom 20.8. — der Kern des Punktes ist damit NICHT erledigt:** ob Claude Code die **Projektdokumente selbst fortschreiben** kann (Buchführung statt nur Codeänderung) · ob es einen **internen Sammelspeicher** gibt, in dem anstehende Änderungen bis zum Nachtragen liegen (berührt Punkt 58) · ob eine Aktualisierung **auf Befehl UND zu fester Uhrzeit** einstellbar ist, etwa abends · ob das **im Hintergrund** läuft · ob eine am Handy begonnene Sitzung **am Tablet fortgesetzt** werden kann · ob sich Dateien **parallel** ablegen lassen (Tablet aus: nur Repo; Tablet an: Repo und Tablet) · **wann der Speicher einer Code-Sitzung voll ist**, wann ihr Inhalt gelöscht und eine neue Sitzung begonnen werden sollte, und ob Claude Code das von selbst vorschlägt.
→ **Auflage für den nächsten Chat:** Diese Fragen sind **durch Versuch in einer Cloud-Sitzung** zu klären, nicht durch Nachschlagen und nicht durch Vermuten — sie kosten dort weder Chat-Speicher noch Handarbeit. Der Weg über die Dokumentation bleibt zweite Wahl.
→ **Der Projektordner der App bleibt ungelöst** und ist es vermutlich auch: Ein maschineller Weg dorthin ist nicht vorgesehen (geprüft 16.8.). Er verliert aber an Gewicht, weil Chat über die Raw-Links selbst lesen kann (siehe Fassung 30) und das Repo nun ohne Tablet beschreibbar ist.
→ **Kosten:** Cloud-Sitzungen zehren am selben Wochenlimit wie der Chat; kein zusätzliches Geld, kein zusätzliches Abo. Pro genügt.

> **Live geprüft am 21.8.2026 durch Cloud-Sitzung (Chat 20), Commit `dabf9bb`**
>
> - **Frage 1, Projektdokumente selbst fortschreiben: JA, bewiesen.** Drei Berichtigungen in `STAND.md` und `Blueprint.md` wurden von einer Cloud-Sitzung eingetragen, committet und auf `main` gepusht, ohne Handupload durch Ondo. **Bewährt ist das damit nicht** (Stabilitätsregel).
> - **Frage 2, interner Sammelspeicher: NEIN, bewiesen.** Eine Plandatei lag im Arbeitsverzeichnis der Sitzung, nicht im Repo, und verschwindet mit der Sitzung.
> - **Frage 7, Sitzungsspeicher:** Claude Code meldet ein Volllaufen **nicht von selbst** und sieht keine Anzeige dazu. Bei Überlauf wird ältere Konversation zusammengefasst, ältere Einzelheiten werden ungenau. **Die Übergaberegel ist in diesem Bereich damit nicht zuverlässig einhaltbar.**
> - **Fragen 3 (feste Uhrzeit), 4 (Hintergrundlauf) und 5 (Sitzung am anderen Gerät fortsetzen): UNGEPRÜFT.** Claude Code hat sie aus Kenntnis der Umgebung beantwortet, nicht durch Versuch. **Ondos Auflage verlangt Versuch. Sie bleiben offen.**
> - **Frage 6, paralleles Ablegen: NICHT GESTELLT.** Claude im Chat-Bereich hat sie beim Schreiben der Versuchsaufträge weggelassen, sieben Fragen zu sechs zusammengezogen. **Fehlerart C5**, von Claude selbst gemeldet. Bleibt offen.
> - **Fünfter Fund, nachgetragen am 21.8. (Chat 21):** Ein an eine Cloud-Sitzung **angehängtes** `pruefe.py` kam beim ersten Versuch nicht im Arbeitsverzeichnis an; über einen **Dateiverweis** hat es funktioniert. **Ein gescheiterter Versuch beweist keine Unmöglichkeit (Arbeitsregel D)** — ob Anhänge grundsätzlich ankommen, ist ungeprüft. Für `pruefe.py` selbst ist der Fund gegenstandslos, seit es im Repo liegt.
> - **Frage 4 (Hintergrundlauf), BESTÄTIGT am 21.8.2026, Chat 21, durch Versuch.** Zwei echte Commits (`31e2ef0`, `0a4fa33`), 321 Sekunden auseinander, während die App auf dem iPhone vollständig geschlossen war. **Einschränkung:** echtes Warten im Vordergrund war in der Umgebung gesperrt; der Befehl lief als Hintergrundaufgabe, die Sitzung wurde danach automatisch geweckt. Geprüft ist ein Zeitraum von rund fünf Minuten, nicht länger.
> - **Frage 5 (Sitzungsfortsetzung Handy zu Tablet), BESTÄTIGT am 21.8.2026, Chat 21, durch Versuch.** Dieselbe Cloud-Sitzung war auf dem Tablet im Code-Bereich mit vollem Verlauf auffindbar und ansprechbar, nachdem sie auf dem iPhone gestartet worden war.
> - **Frage 3 (feste Uhrzeit / auf Befehl), VOLLSTÄNDIG BESTÄTIGT, Chat 21, durch Versuch.** Zeitplan-Teil bestätigt am 22.8.2026, 04:23 MESZ: Routine mit Zeitplan-Auslöser feuerte punktgenau, Commit-Zeitstempel 02:24:07 UTC in `TEST-ROUTINE.md`, Zweig `test/routine-22-8`. **API-Teil ebenfalls bestätigt, 22.8.2026, 11:12 Uhr:** Eine externe POST-Anfrage an die von der App gezeigte Webhook-Adresse, mit dem angezeigten Token als `Authorization: Bearer`-Header und dem Pflicht-Header `anthropic-version`, hat die Routine ausgelöst (HTTP 200) und eine neue Sitzung gestartet (`session_011hSavXeH5C4rSskMsmg6Ae`). Diese Sitzung hat `test/routine-api-22-8` angelegt, committet (`2b8c28a`, 09:13:21 UTC) und gepusht. Zweifach bestätigt - eigene Prüfung Ondos und eigene Prüfung der Chat-Sitzung, beide Ergebnisse deckungsgleich.
> - **Frage 6 (paralleles Ablegen), BEANTWORTET am 22.8.2026, Chat 21, durch echte Werkzeug-Bestandsaufnahme.** Eine Cloud-Sitzung hat ihre komplette Werkzeugliste durchsucht, nicht nur aus dem Gedächtnis geantwortet. Ergebnis: **Kein Werkzeug erreicht die klassische Projekt-Wissensablage von claude.ai** (die dieses Projekt als Kontext nutzt). Zwei ähnlich klingende, aber andere Werkzeuge existieren - `Artifact` (veröffentlicht HTML-Seiten und Dateien als eigenständige "Artifacts", unabhängig vom Repo) und `DesignSync` (schreibt in `claude.ai/design`-Projekte) - beide betreffen andere claude.ai-Bereiche, nicht die Projekt-Wissensablage. **Antwort: Nein**, paralleles Ablegen in Repo und Projektordner ist mit den vorhandenen Werkzeugen nicht möglich, unabhängig vom Gerät.
> - **Ergänzung zu Frage 6, 23.8.2026, Chat 21, dreifach durch Versuch bestätigt.** Cowork besitzt, anders als Code, tatsächlich ein Werkzeug für die Projekt-Wissensablage (`Projects`: lesen, schreiben, ersetzen, löschen). Die Synchronisierung GitHub -> Ablage läuft aber nachweislich NICHT automatisch bei einem Push - dreifach geprüft: (1) Testzeile in `README.md` committet, nach 13 Minuten reinem Warten nicht angekommen; (2) Anthropics eigene Dokumentation und ein offener Fehlerbericht bestätigen, dass automatisches Sync-bei-Push derzeit fehlt und nur ein manueller "Sync now"-Weg existiert; (3) zweiter, sauberer Test mit einer klar unterscheidbaren Zeile (`Sync-Test-2`), über 20 Minuten reines Warten ohne jede Handlung - ebenfalls nicht angekommen. **Ein funktionierender manueller Weg wurde gefunden (Ondos eigener Fund):** Die betroffene Datei zunächst aus der Kontext-Liste des Projekts entfernen, dann über den Dialog "Inhalte von GitHub hinzufügen" gezielt neu auswählen und hinzufügen - das zieht nachweislich den aktuellen Stand. Blosses "Aktualisieren" auf eine bereits vorhandene Datei tut das NICHT. Eine Rückrichtung (Ablage -> GitHub) existiert ohnehin nicht - `project_write` hätte keinen Weg zurück ins Repo, mangels jedem Git/GitHub-Schreibwerkzeug bei Cowork.
> - **Fund, unerforscht (23.8.2026, Chat 21):** Im Projekt "Ondo Control" selbst gibt es unter "Kontext" einen eigenen Abschnitt "Geplant" - "Richte wiederkehrende Aufgaben für dieses Projekt ein." Vermutlich eine projektgebundene Variante der Routinen/Cowork-Aufgaben, noch nicht geprüft. Für ein späteres Gespräch vorgemerkt.
> - **Fund (22.8.2026, Chat 21):** Auf dem iPhone zeigt die native Claude-App keinen "Routinen"-Menüpunkt. Über den mobilen Browser (`claude.ai`) ist derselbe Bereich erreichbar wie auf dem Tablet, mit identischer Auswahl der Auslöser-Arten. Die Funktion ist gerätunabhängig, nur in der nativen iPhone-App nicht sichtbar.
> - **Fund (22.8.2026, Chat 21):** Das sitzungseigene Werkzeug `fire_trigger` funktioniert nur für Routinen, die eine Sitzung SELBST angelegt hat (`created_via: agent`). Für Routinen, die über die App angelegt wurden (`created_via: http_api`), meldet es einen Berechtigungsfehler. Für solche Routinen bleibt nur der externe Weg über die angezeigte Webhook-Adresse und den Token.
> - **Fund (22.8.2026, Chat 21), für später (Punkt 58):** Eine Sitzung besitzt selbst die Werkzeuge `create_trigger` und `create_session` - sie könnte im Prinzip eigene Routinen anlegen und diese später über `fire_trigger` selbst auslösen. Nicht getestet, nur vermerkt für das zurückgestellte Gespräch über eine Routine als Sammelspeicher.
> - **Fund (22.8.2026, Chat 21):** Ein Raw-Link mit einer Commit-Kennung statt `main` (`.../<commit-hash>/Datei.md`) umgeht zuverlässig eine Zwischenspeicherung, die den Chat sonst bei wiederholtem Abruf desselben Pfades auf eine alte Fassung festhält. Wichtig für jede künftige Prüfung durch den Chat selbst.
> - **Fund (21.8.2026, Chat 21):** Eine Cloud-Sitzung darf auf GitHub Zweige anlegen, aber nicht löschen. Fünf Löschversuche scheiterten mit HTTP 403; die Umgebungsbeschreibung der Sitzung nennt das ausdrücklich eine Rechte-Grenze, keine Störung. Ein von einer Sitzung angelegter Zweig muss von Hand entfernt werden (github.com, „Branches", Mülleimer-Symbol) oder bleibt stehen.
> - **Fund (22.8.2026, Chat 21):** Beim Anlegen einer neuen Routine kann der Einrichtungsassistent Konnektoren aus früheren Routinen übernehmen, auch wenn sie zur neuen Aufgabe nicht passen. Die App warnt selbst: angehängte Konnektoren dürfen während der Ausführung ohne Rückfrage benutzt werden, einschliesslich Schreibzugriff. Vor jeder neuen Routine: Reiter „Konnektoren" prüfen, nicht benötigte entfernen.
> - **Neuer, zuverlässiger Lesezugang gefunden, 23.8.2026, zweifach durch Versuch bestätigt.** Die Adressform `github.com/OWNER/REPO/blob/main/DATEI` zeigt zuverlässig den aktuellen `main`-Stand, auch bei wiederholtem Abruf im selben Chat — anders als `raw.githubusercontent.com`, das nach dem ersten Abruf hängen bleibt. Für Dateien ausserhalb einer festen Liste: zuerst die Repo-Hauptseite (`github.com/OWNER/REPO`) abrufen, von dort den passenden Datei-Link nehmen.
> - **Fund 23.8.2026:** Die automatische Projekt-Suche (`project_knowledge_search`) liefert ebenfalls KEINEN live-aktuellen Stand — gegen einen bekannten frischen Commit geprüft, zeigte veralteten Inhalt. Dieselbe Einschränkung wie beim manuellen Ablage-Sync.
> - **Technischer Fund, 23.8.2026:** Eine über die GitHub-Verbindung synchronisierte Datei ist für eine geplante Aufgabe nur über die Projekt-Suche auffindbar, nicht über deren Schreib-/Lesewerkzeuge direkt ansprechbar (`project_read`/`project_write` melden „kein Dokument").
> - **Fund 23.8.2026:** Eine geplante Aufgabe kann eine bestehende, synchronisierte Datei NICHT überschreiben — ein Schreibversuch legt zwangsläufig eine neue, separate Datei an einem anderen Pfad an.
> - **Fund 23.8.2026:** Bei drei identischen Testläufen derselben Aufgabe, gleicher Auftragstext, drei unterschiedliche Ergebnisse (einmal neue Datei angelegt, zweimal mit unterschiedlicher Begründung abgebrochen). Das Verhalten ist nicht stabil.
> - **Fund 23.8.2026:** Der „Geplant"-Dialog im Projekt: Felder Name, Anweisungen, Berechtigungen (Manuell genehmigen / Automatisch genehmigen / Alle Genehmigungen überspringen), Modell (mehrere einzeln wählbar), Häufigkeit (Handbuch/Stündlich/Täglich/Wochentage/Wöchentlich). Kein sichtbarer Konnektoren-Reiter, anders als bei Routinen.
> - **Fund 23.8.2026:** Websuche findet das Repo nicht (vier verschiedene Anfragen erfolglos) — offenbar nicht ausreichend indexiert. Kein GitHub-Konnektor im Werkzeug-Verzeichnis gefunden (drei Suchanfragen). Beide Wege sind damit als Sackgasse dokumentiert.
> - **Fund 23.8.2026:** Das Feld „Anweisungen" des Projekts trägt seit heute die neuen Github-blob-Adressen zu den fünf Kern-Dokumenten, dazu die Anleitung, über die Repo-Hauptseite jede andere Datei zu finden. Das Feld sagt nur WIE gelesen wird, nicht OB oder WANN — das regelt weiterhin die jeweilige Übergabe oder Einzelnachricht.
> - **🔴 BERICHTIGT, noch in derselben Nacht (23./24.8.2026).** Der Weg über „Anweisungen" oben ist überholt: Der dort eingetragene Lesezugang über `github.com/.../blob/...` wurde denselben Abend mehrfach widerlegt — er lieferte veraltete Inhalte, auch bestätigt mit einem selbst erzeugten, nie zuvor benutzten Zeitanhängsel. **Das Feld „Anweisungen" ist seither wieder leer.** Der Weg zu den Dokumenten steht seither wieder in der jeweiligen Übergabe oder Einzelnachricht selbst, mit Commit-Kennung statt `main`.
> - **Status von Punkt 53, aktualisiert am 22.8.2026:** Alle sieben Fragen beantwortet - sechs bestätigt (1, 2, 3, 4, 5, 7), eine mit dem Ergebnis Nein (6). Die Untersuchung ist damit abgeschlossen. Status des Punktes bleibt "Idee" - der ursprüngliche Wunsch (Ein-Klick-Mehrfachablage an mehrere Orte) ist damit noch nicht gebaut, nur die technischen Grundlagen sind jetzt bekannt.

→ **🔴 ZURÜCKGESTELLT am 27.8.2026 (Vorschlag Claude, wie Punkt 0b/38 — nicht abgelehnt):** Das eigentliche Problem hinter Ondos Vorgabe vom 16.8. — ohne eigenes Gerät ins Repo schreiben — ist durch Cloud-/Code-Sitzungen gelöst und wird in dieser Sitzung selbst vorgeführt. Offen bleibt nur noch der ursprüngliche Ein-Klick-Mehrfachablage-Wunsch (Repo **und** Projektordner der App gleichzeitig); der Projektordner-Weg ist weiterhin technisch nicht erreichbar (unverändert seit der Untersuchung). Jederzeit neu aufgreifbar, falls der Mehrfachablage-Wunsch wieder wichtig wird.
→ **🔴 Zwei verwaiste Branches geklärt, 30.8.2026 (Auftrag Ondo):** `claude/backlog-stand-update-wgp612` (Spitze `2ebce39`) und `claude/ergebnisse-pruefen-28-8-mnq1au` (Spitze `f651e18`) waren unerklärt stehengeblieben. **Beleg statt Vermutung:** `git merge-base --is-ancestor <branch> main` bestätigt für beide **JA** — jeder Commit dieser Branches ist bereits Vorfahre von `main`, `main..branch` zeigt null eigene Commits. Beide sind also vollständig in `main` enthalten, keine fehlende Arbeit, kein Konflikt, kein Zusammenführen nötig. **Löschung versucht, wie erwartet blockiert:** `git push origin --delete claude/backlog-stand-update-wgp612` scheitert mit **HTTP 403** — dieselbe, bereits am 21.8.2026 (oben) dokumentierte Rechte-Grenze. Kein `delete_branch`-Werkzeug im GitHub-Werkzeugsatz dieser Sitzung vorhanden, keine zweite Anfrage an dieselbe, bereits belegte Grenze gestellt (Arbeitsregel D gilt hier andersherum: die Grenze ist bereits zweifach belegt, ein dritter Versuch würde nichts Neues zeigen). **Beide Branches bleiben stehen, bis Ondo sie von Hand löscht** (github.com, „Branches", Mülleimer-Symbol) — inhaltlich unbedenklich, da vollständig in `main` enthalten.

---

### Punkt 57 — Weitere Werkzeuge — Connectors und anderes

→ **Claude weiss es nicht.** Nichts davon ist geprüft.
→ **Nachrangig gegenüber 53 bis 56**, weil dort konkrete Vorgaben vorliegen und hier nur eine offene Frage.
→ **Kosten:** unbekannt.

---

### Punkt 61 — Übergaberegel für den Code-Bereich abgeschwächt

→ **Umgesetzt:** `STAND.md` bekommt einen eigenen, kurzen Absatz „Für den Code-Bereich" — dort genügt vollständiges Lesen der vier Pflichtdokumente plus Übernahme der offenen Backlog-Punkte, kein Antwortschlüssel.
→ **Erster Testfall:** Ein für „Chat 25" vorbereiteter Übergabetext (ursprünglich Chat 23 → 24, von Ondo als Datei geliefert) war beim Eintreffen bereits durch diese Sitzung überholt (Punkt 47 und 59 bereits erledigt, beide seit 30.8.2026 in `BACKLOG-ARCHIV.md`). Aus dem tatsächlichen Endstand dieser Sitzung wird stattdessen ein neuer, aktueller Text erstellt — ausserhalb des Repos, wie jede ausgefüllte Übergabemappe.
→ **Stabilitätsregel:** Gilt als Einzelfall, nicht sofort als Dauerregel. Ob es das wird, entscheidet sich nach diesem ersten Testfall.
→ **Kosten:** keine.

---

### Punkt 62 — Zusammenarbeit mit Mistral als beaufsichtigtem Mitarbeiter

→ **🔴 Lücke, die zu diesem Nachtrag geführt hat:** Trotz mehrerer Aufgaben und Tage Zusammenarbeit hatte Mistral bis heute **keinen eigenen Backlog-Punkt** — nur auf dem `mistral`-Branch in `MISTRAL.md` dokumentiert, gegen den Geist von Arbeitsregel F. Gefunden über einen von Ondo gelieferten, sonst veralteten Übergabetext (Chat 23 → 24).
→ **🔴 Dabei mit entdeckt, festgehalten als Warnung:** Eine frühere Testsitzung („Chat 24") hat `CLAUDE.md` nachweislich korrekt abgerufen, danach aber einen falschen Fund behauptet — angeblich stehe dort `reset --hard` statt `merge --ff-only`. Das existiert nicht in der Datei, zweifach durch eigenen Abruf widerlegt. Richtig gelesen, falsch wiedergegeben — keine der acht bekannten Fehlerarten, sondern ein Gedächtnisfehler beim Zusammenfassen. Kein Codeänderung, nur eine Warnung für künftige Zusammenfassungen (Arbeitsregel H: belegen statt herleiten).
→ **Git-Regel für den Branch:** Für `main` gilt `--ff-only` beim Holen. Für `mistral` gilt das NICHT — dort ein normaler Merge, weil der Branch eigene Commits trägt, die `main` nicht hat.
→ **🔴 Auf dem Prüfstand seit 28.8.2026 (Ondo):** Mistrals weitere Beteiligung an Ondo Control ist offen und Ondos Entscheidung — nicht dasselbe wie „läuft bereits" oben, das beschreibt nur den technischen Ist-Zustand. **Ondos Absicht** (ausdrücklich Absicht, kein Beschluss): Mistral in einem eigenen, separaten Projekt durch Claude und ChatGPT schulen zu lassen, mit dem Ziel, ihn später möglicherweise als lokal laufendes Modell zu nutzen. **Claudes Einordnung dazu:** Ein lokal laufendes Modell hat keine Websuche und käme deshalb weder als Gehirn (braucht Websuche für Marktaussagen) noch als Schiedsrichter (braucht Websuche für Endstände) in Frage — wohl aber als Prüfer für Dokumente, Code und Skripte, wo keine Websuche nötig ist.
→ **Kosten:** keine neuen, die Zusammenarbeit läuft bereits.

---

### Punkt 63 — `selbsttest.py` auf weitere Kernfunktionen ausweiten

→ **Bewusst nicht gebaut, sondern nur aufgenommen (Arbeitsregel L):** Sieben ältere, bereits beschlossene Punkte (E, 2, 3, 4, 49, 50, 51) sind weiterhin nicht gebaut, der älteste seit dem 25.7. Dieser Punkt ist neu und noch nicht beschlossen — er reiht sich hinten ein, statt die älteren zu überholen.
→ **Kosten:** klein, in Stücken baubar, kein Geld, keine grosse Umbauarbeit — ähnlich wie Punkt 47 selbst (ebenfalls seit 30.8.2026 in `BACKLOG-ARCHIV.md`).

---

### Punkt 64 — Rohe Schiedsrichter-Antwort mitschreiben

> **🔴 ZURÜCKGENOMMEN am 2.9.2026 (Entscheidung Ondos), `beta.html` v19.8.11.** Die manuelle Eintragung der beiden Spiele (unten, „Nachfrage 30.8.2026, Teil 3", berichtigt in v19.8.10) **war verfrüht** und ist zurückgesetzt. **Ondos Klarstellung, die den Ausschlag gab:** „Der Schiedsrichter ist repariert" heisst — **er liefert ab sofort nur noch richtige, zuverlässige Ergebnisse für alle künftigen Spiele, ohne Gegenprüfung im Chat.** Diese Bedingung ist nicht erfüllt; die elfte Fehlerart besteht unverändert. Damit galt die Auflage aus diesem Punkt („Neubewertung dieser beiden Spiele erst, sobald die Ursache der elften Fehlerart geklärt und der Schiedsrichter entsprechend repariert ist") am 30.8.2026 unverändert weiter — sie ist übergangen worden.
>
> **Was zurückgesetzt wurde:** Neue Migration `state.seedV<8` entfernt bei beiden Einträgen Endstand, Halbzeit, Verlängerung und `ergebnisQuelle`, setzt alle Märkte und den Eintrag wieder auf `offen`, `geparkt` wieder auf `true` und `parkGrund` wieder auf `'unstable_ref'`. Beide fallen damit wieder vollständig aus der Kalibrierung heraus.
> **Kein Datumskriterium mehr:** Anker ist `e.ergebnisQuelle==='extern_manuell'` — dieses Feld setzen ausschliesslich `seedV<6` und `seedV<7`, und ausschliesslich für diese zwei Spiele. Die Stichwörter (`celje`+`bratislava` bzw. `sabah`+`beer`) bleiben als zweite, unabhängige Bedingung. Damit ist die ganze Datumsfrage, die diesen Punkt zweimal in die Irre geführt hat, für die Rücknahme gegenstandslos.
> **Neue Gate-Nummer statt Änderung an `seedV<7`:** `seedV<7` ist bei Ondo bereits gelaufen (die App läuft laut Bildschirmfoto vom 2.9.2026 auf v19.8.10), eine Änderung an derselben Nummer würde dort nie mehr ausgeführt. `seedV<7` bleibt unverändert stehen — ausdrückliche Auflage des Auftrags.
> **Nicht angetastet, wie im Auftrag verlangt:** `state.seedV<7`, `refRohAbgleich()` und der `refRoh`-Export. **`e.refRoh` bleibt vollständig erhalten** — die rohen Schiedsrichter-Antworten sind der Beleg für die elfte Fehlerart und werden nicht gelöscht.
> **🔴 Abweichung vom Wortlaut des Auftrags, mit Rückfrage geklärt (Art. 11):** Der Auftrag nannte nur Sabah und hielt NK Celje–Slovan Bratislava für „bereits geparkt". Der Code belegt das Gegenteil — `seedV<7` (Zeile 597–628) entparkt und bewertet **beide** Spiele. Vor der Änderung rückgefragt statt geraten; Ondo hat am 2.9.2026 entschieden, **beide** zurückzunehmen. Seine Begründung trifft auf Celje genauso zu wie auf Sabah.
> **Verifiziert:** `node --check` bestanden. Trockentest am Nachbau der neuen Migration auf Kunstdaten, 16 Prüfungen, alle bestanden: beide Spiele vollständig zurückgesetzt · `refRoh` unberührt · unbeteiligtes bewertetes Spiel unberührt · unbeteiligtes geparktes Spiel unberührt · gleiche Stichwörter ohne `extern_manuell` nicht angefasst · zweiter Durchlauf ändert nichts (idempotent) · bei `seedV=8` läuft der Block nicht erneut · datumsunabhängig. `pruefe.py`: ALLES SAUBER.
> **Folge für die Messzahlen:** Die Kennzahlen im Abschnitt „Aktueller Messstand" von `STAND.md` (abgelesen am 2.9.2026) enthalten die beiden Spiele **noch**. Sie fallen erst heraus, wenn Ondo v19.8.11 lädt. **Der nächste Messstand ist neu abzulesen, nicht aus dem jetzigen fortzuschreiben** (Fehlerart C1).
> **Was NICHT zurückgenommen ist:** die externe Recherche selbst. Die belegten Werte (Sabah 3:2, HZ 1:1, n.Verl. 5:2 · Celje 1:1, HZ 1:1, n.Verl. 1:2) und die Datumsberichtigung (Sabah 25.8.2026, Celje 26.8.2026) bleiben richtig und stehen weiterhin in `STAND.md`. Zurückgenommen ist nur ihre Eintragung in die Messdaten.

> **🔴 Nachtrag (Arbeitsregel F):** Diese Entscheidung stand bereits aus einem vorherigen Chat (Chat 25), unter der Bedingung „wenn alles passt" — bisher nicht im Backlog nachgetragen. Wird mit dieser Lieferung nachgeholt, nicht erst nachträglich behauptet.

→ **Vorschlag:** Die rohe Antwort zusätzlich mitschreiben — z. B. als zusätzliches Feld am geparkten oder offenen Eintrag in `pruefListe` bzw. `state.kiProtokoll`. Zweck: Künftige Abweichungen wie bei Celje und Sabah wären nachträglich nachvollziehbar, nicht nur als Symptom sichtbar.
→ **Kein Schnitt in der Messreihe:** Der Schiedsrichter ist Messwerkzeug, nicht Messgegenstand (dieselbe Begründung wie bei Punkt 26) — eine Änderung an seiner Protokollierung berührt die Bewertung der Gehirne nicht.
→ **Kosten (Arbeitsregel G):** eine Codeänderung an der Stelle, die das Schiedsrichter-Ergebnis entgegennimmt (`verarbeite`, `pruefListe`); etwas mehr gespeicherter Text je Prüflauf, kein zusätzlicher Modellaufruf, kein Geld.
→ **🔴 GEBAUT am 28.8.2026, `beta.html` v19.8.5.** `verarbeite()` hängt jetzt ganz am Anfang — vor jeder Statusprüfung, gilt also für fertig/läuft/fehlt gleichermassen, nicht nur bei einem Fehlschlag — die volle rohe Antwort dieser Runde an jeden betroffenen `state.kiProtokoll`-Eintrag an (`e.refRoh`, Array statt Einzelfeld: mehrere Läufe für dasselbe Spiel überschreiben sich nicht, genau der Celje/Sabah-Fall). **`save()` läuft jetzt nach jeder Runde**, nicht erst bei `pruefAnwenden()` — sonst wären die rohen Antworten verloren, wenn ein Vorschlag nie übernommen wird, wie bei allen drei Celje/Sabah-Läufen geschehen. Zusätzlich in `pruefListe` als `rohAntwort` für die laufende Anzeige (nicht persistiert). Bewusst nur für `art==='log'` (kiProtokoll), nicht für `state.bets`. Bewusst nicht im „Messdaten ohne Schlüssel"-Export (Punkt 44) — würde ihn aufblähen; die normale Sicherung erfasst `refRoh` automatisch mit.
→ **🔴 Celje/Sabah markiert, im selben Zug (28.8.2026):** Neues Feld `parkGrund` (bisher gab es nur `e.geparkt` als Boolean, kein Grund-Feld). Einmalige, automatische Migration in `load()` (`state.seedV<5`, dasselbe Muster wie die bestehende v18-Archiv-Markierung) setzt `parkGrund:'unstable_ref'` bei geparkten Einträgen, deren Datum und Spielname (Stichwörter, klein geschrieben) zu NK Celje–Slovan Bratislava (~~25.8.~~ **richtig: 26.8., siehe Fassung 67**) bzw. Sabah FC–Hapoel Beer-Sheva FC (~~26.8.~~ **richtig: 25.8., siehe Fassung 67**) passen — das damals kodierte Datum war vertauscht, die Markierung wirkte dadurch möglicherweise nicht auf die echten Einträge (`e.geparkt` selbst blieb davon unberührt, Ondo hatte manuell geparkt). **Grenze, offen ausgesprochen:** Stichwort- statt Exakt-Vergleich, weil `match` roh vom jeweiligen Gehirn stammt und leicht unterschiedlich geschrieben sein kann (dieselbe Grenze wie bei Punkt 51 (seit 30.8.2026 in `BACKLOG-ARCHIV.md`)) — kein „zweifelsfrei" wie dort, sondern ein einmaliges, gezieltes Markieren zweier bekannter Spiele. Deshalb zusätzlich **sichtbar im Log** (Text- und Kartenansicht), damit Ondo nach der Lieferung selbst sieht, ob genau die richtigen Einträge markiert sind. **Bedingung, ausdrücklich: Neubewertung dieser beiden Spiele erst, sobald die Ursache der elften Fehlerart geklärt und der Schiedsrichter entsprechend repariert ist — nicht jetzt, kein Entparken, keine rückwirkende Rekonstruktion der bereits gelaufenen Antworten (nicht möglich, sie existieren nicht mehr).** Leeds-Leipzig (Punkt 36) ist ein anderer Fall und unberührt.
→ **Verifiziert:** `node --check` bestanden. Nicht committeter Python-Nachbau mit drei Fixture-Fällen (mehrere Läufe überschreiben `refRoh` nicht · Stichwortmuster markiert genau Celje/Sabah, nicht Leeds oder ein unbeteiligtes geparktes Spiel · ein bereits markierter Eintrag wird beim erneuten Durchlauf nicht doppelt verändert) — alle drei bestanden. `pruefe.py` danach: ALLES SAUBER.
→ **🔴 Nachfrage 28.8.2026, ERGÄNZT, `beta.html` v19.8.6: Modellversion bei `refRoh`.** Geprüft und belegt (`ai.google.dev`, GenerateContentResponse): Die Gemini-API liefert ein eigenes Feld `modelVersion` — die tatsächlich aufgelöste Version, nicht den aufgerufenen `gemini-flash-latest`-Alias (dokumentiertes Beispiel: Aufruf über `gemini-1.5-flash-latest` lieferte `modelVersion:"gemini-1.5-flash-002"`). `geminiCall()` verwarf dieses Feld bisher zusammen mit dem restlichen rohen `res`. Jetzt wird es durchgereicht und landet als `modell` an jedem neuen `refRoh`-Eintrag — bei Gemini die aufgelöste Version (oder `null`, falls sie ausnahmsweise fehlt, ausdrücklich nicht geraten, Art. 11/14), beim Sonnet-Rückfallpfad der feste, alias-freie Modellname `claude-sonnet-4-6`. **Gilt nur für künftige Läufe** — keine rückwirkende Ergänzung, es gab ohnehin noch keinen Prüflauf mit `refRoh` seit dem 28.8.2026. **Verifiziert:** `node --check` bestanden, drei Fixture-Fälle im Python-Nachbau bestanden (Gemini mit vorhandener Version · Gemini ohne Version → `null`, nicht geraten · Sonnet-Pfad immer fest), `pruefe.py` danach: ALLES SAUBER.
→ **🔴 Nachfrage 30.8.2026, ERGÄNZT, `beta.html` v19.8.8: `refRoh` lesbar gemacht.** `e.refRoh` wurde seit v19.8.5 zwar gespeichert, aber nirgends angezeigt oder ausgegeben — für Ondo nicht lesbar. Neuer Knopf im selben Kartenbereich wie der bestehende „Log als Text"-Export (`logExportBlock()`), nutzt dieselben Zeitraumfelder (`logVon`/`logBis`), keine eigene Datumsauswahl: `refRohTextBauen()` gibt zu den im Zeitraum gefundenen Einträgen zusätzlich den vollen `refRoh`-Text aus (je Lauf: Nummer, Datum, Modell, Rohtext), Kopierknopf wie beim bestehenden Export. Fehlt `refRoh` (jeder Eintrag vor v19.8.5): „kein refRoh gespeichert" statt leerem Text. Liest nur `datum`, `anpfiff`, `match`, `wettbewerb`, `herkunft`, `refRoh` — kein Zugriff auf `apiKey`, `geminiKey` oder `pin`, dieselbe Positivauswahl wie beim bestehenden „Log als Text"-Knopf. Kein Schnitt in der Messreihe, liest nur bestehende Daten neu aus. **2 neue Sprachschlüssel** (`refRohBtn`, `refRohEmpty`) — **mehr als die in der Anfrage erwähnte „evtl. eine Knopfbeschriftung", ausdrücklich gemeldet:** ein zweiter Schlüssel kam für die übersetzbare Fallback-Meldung dazu. **Verifiziert:** `node --check` bestanden. Trockentest (Nachbau der Kernlogik auf Kunstdaten, nicht die App selbst) mit einem Eintrag MIT `refRoh` und einem OHNE (wie vor v19.8.5) — beide Fälle korrekt, dazu ein leerer Zeitraum → Fallback-Meldung statt leerem Text — alle bestanden. `pruefe.py` danach: ALLES SAUBER.
→ **🔴 Nachfrage 30.8.2026, ERGÄNZT, `beta.html` v19.8.9, drei Teile.**
**Teil 1 (Codezitat, keine Vermutung):** Bestätigt, aber genauer als vermutet — es gibt **keinen** Auswahlmechanismus unter mehreren `refRoh`-Läufen. `pruefListe` wird bei jedem Druck auf „Ergebnisse prüfen" komplett neu aufgebaut (Zeile 1674: `pruefListe=[]; pruefBilanz=null;`), `verarbeite()` (ab Zeile 1701) berechnet `heim`/`gast` ausschliesslich aus der aktuellen Antwort `r`, nie aus `e.refRoh`. Frühere Läufe werden beim nächsten Tastendruck ersatzlos verworfen, nicht verglichen — es „gewinnt" nicht der letzte Lauf durch eine Regel, es gibt schlicht kein Gedächtnis für die davor.
**Teil 2 gebaut:** Neues Feld `geparst` an jedem `refRoh`-Eintrag mit bestätigtem Ergebnis (`{heim, gast, halbzeit, verl}`, gesetzt in `verarbeite()` direkt nach der Status-Prüfung, nur für kuenftige Läufe). Neue Funktion `refRohAbgleich(e)` gruppiert die geparsten Läufe eines Eintrags nach 90-Minuten-Stand und nach Verlängerung; gibt `null` zurück, wenn es weniger als zwei geparste Läufe gibt oder sie übereinstimmen, sonst eine Gruppierung je Wert. In `vorhersageKarte()` als Warnzeile angezeigt („⚠ Schiedsrichter-Läufe widersprechen sich: X von Y Läufen: WERT"), statt unkommentiert einen Wert zu zeigen — Ondo entscheidet selbst (Arbeitsregel „Auswählen ist eine Entscheidung, Ablesen nicht"). **Grenze, offen ausgesprochen:** Ältere `refRoh`-Einträge ohne `geparst` (alle vor dieser Version, darunter die historischen Celje/Sabah-Läufe) zählen nicht mit — die Anzeige wirkt nur für künftige Läufe, rekonstruiert nichts rückwirkend.
**Teil 3 gebaut:** NK Celje–Slovan Bratislava (~~25.8.2026~~ **richtig: 26.8.2026, siehe Fassung 67**, 90 Min. 1:1, HZ 1:1, n.Verl. 1:2) und Sabah FC–Hapoel Beer-Sheva FC (~~26.8.2026~~ **richtig: 25.8.2026, siehe Fassung 67**, 90 Min. 3:2, HZ 1:1, n.Verl. 5:2) extern verifiziert (Sabahs viertes Tor fiel in der 90+4., noch in der Nachspielzeit der regulären Spielzeit — deshalb 3:2, nicht das zuvor vom Schiedsrichter vorgeschlagene 2:2) und von Hand eingetragen. Einmalige Migration in `load()` (`state.seedV<6`, dasselbe Muster wie die bestehende `parkGrund`-Migration `seedV<5`): setzt `ergebnisHeim`/`ergebnisGast`/`ergebnisHalbzeit`/`ergebnisVerl`, bewertet die Märkte wie ein normales Übernehmen (`marktUrteil`, wie in `pruefAnwenden()`), setzt `status:'bewertet'`, hebt `geparkt` auf und entfernt `parkGrund` — beide fliessen ab jetzt normal in die Kalibrierung ein. Herkunft ehrlich gekennzeichnet (Art. 14): neues Feld `ergebnisQuelle:'extern_manuell'`, in der Karte als eigene Zeile sichtbar. **Bewusst nur `state.kiProtokoll`** — `state.bets` bleibt unberührt, weil `pruefAnwenden()` selbst keine Übernehmen-Logik für Wettscheine kennt (bestehende Lücke, nicht Gegenstand dieser Lieferung). **Behebt nicht die elfte Fehlerart selbst** (der Schiedsrichter bleibt unzuverlässig), nur diese zwei konkreten Fälle.
**Dabei selbst gefunden, im selben Zug berichtigt (Arbeitsregel „Berichtigen statt danebenstellen"):** Beim Bearbeiten der zugehörigen Zeile in `STAND.md` (Fehlerart 11) fiel ein Widerspruch auf, der mit dieser Aufgabe nichts zu tun hatte — die Zeile behauptete „keiner der sechs Läufe traf den extern belegten Wert (Celje 1:2, Sabah 5:2)", obwohl genau diese Zahlen schon als einer der drei App-Läufe je Spiel aufgeführt waren. Berichtigt auf die jetzt frisch bestätigten Werte, mit Vermerk, siehe `STAND.md`.
**Zweiter Widerspruch, per Rückfrage geklärt, nicht selbst aufgelöst:** Die Anfrage nannte die Daten der beiden Spiele umgekehrt zur bisherigen Dokumentation (Celje/Sabah vertauscht). Vor jeder Codeänderung per `AskUserQuestion` rückgefragt statt geraten (Art. 11/14) — Ondo hat die bisherige Dokumentation bestätigt (Celje 25.8., Sabah 26.8.), die aktuelle Nachricht enthielt an dieser Stelle einen Verschreiber. **🔴 Berichtigung, selber Tag (Fassung 67):** Diese Bestätigung war selbst ein Irrtum — die bisherige Dokumentation war die ganze Zeit vertauscht (seit v19.8.5, 28.8.2026), nicht erst durch den Verschreiber in dieser Nachricht. Richtig, mehrfach extern belegt: Celje 26.8., Sabah 25.8.
**Verifiziert:** `node --check` bestanden. Trockentest (Nachbau von `refRohAbgleich()` und der Migrationslogik auf Kunstdaten, nicht die App selbst): widersprechende Läufe (drei verschiedene 90-Minuten-Stände) erkannt · übereinstimmende Läufe kein Widerspruch · nur ein geparster Lauf kein Widerspruch (zu wenig Vergleichsbasis) · ältere Läufe ohne `geparst` zählen nicht mit · Widerspruch nur bei der Verlängerung, nicht beim 90-Minuten-Stand, ebenfalls erkannt · Migration trifft genau Celje und Sabah, nicht ein unbeteiligtes geparktes Spiel, und überschreibt kein bereits bewertetes Spiel — alle Fälle bestanden. `pruefe.py` danach: ALLES SAUBER.
**3 neue Sprachschlüssel** (`refWiderspruch`, `refRunsVon`, `ergebnisManuell`). Kein Schnitt in der Messreihe.
→ **🔴 Nachfrage 30.8.2026, ERGÄNZT, `beta.html` v19.8.10: Celje/Sabah-Daten waren die ganze Zeit vertauscht.** Ondo hat nach mehrfacher externer Gegenprüfung (ESPN, UEFA.com, Sofascore, TNT Sports, Flashscore, plus das KI-Log selbst) klargestellt: **Sabah FC–Hapoel Beer-Sheva FC = 25.8.2026, NK Celje–Slovan Bratislava = 26.8.2026** — seit v19.8.5 (28.8.2026) durchgehend umgekehrt dokumentiert und kodiert, auch die Rückfrage-Bestätigung von Fassung 66 beruhte auf derselben, damals ungeprüft übernommenen Fehlannahme. **Codezitat zur Frage, ob falsch zugeordnet wurde:** In der `seedV<6`-Migration (Zeile 548–550) müssen Datum UND beide Stichwörter gleichzeitig zutreffen; da Celjes Stichwörter (`celje`,`bratislava`) nie mit Sabahs (`sabah`,`beer`) kollidieren können, war eine Vertauschung zwischen den zwei Spielen strukturell ausgeschlossen — die einzig mögliche Fehlwirkung war Nicht-Zuordnung, kein Datenschaden. Diese Code-Sitzung hat keinen Zugriff auf Ondos Browser-`localStorage`, kann also kein „vorher/nachher" an den echten Daten belegen. **Berichtigt, nicht rückwirkend an `seedV<6` geändert** (könnte bei Ondo schon gelaufen sein): neue Migration `state.seedV<7`, akzeptiert beide Tage (25./26.8.2026) für beide Spiele, verlangt zusätzlich `e.geparkt===true`. `STAND.md`s Fehlerart-11-Zeile und „Versionen"-Einträge (v19.8.5, v19.8.9) mit Streichung und Vermerk berichtigt. **Verifiziert:** `node --check` bestanden. Trockentest bestanden (echte Daten korrekt zugeordnet, bereits Bewertetes nicht überschrieben, nicht geparktes/unbeteiligtes Spiel unberührt, keine Vertauschung möglich, auch bei gleichem Datum). `pruefe.py` danach: ALLES SAUBER.

> **🔴 ERNEUT GEPRÜFT UND ÜBERNOMMEN am 10.9.2026 (Ondo, über den „Wieder prüfen"-Knopf).** Beide Spiele liefen erneut durch den Schiedsrichter und lieferten diesmal je einen einzigen, nicht widersprüchlichen Vorschlag: **NK Celje – Slovan Bratislava** (1:1, HZ 1:1, n.Verl. 1:2, gefunden als 26.08.2026, UEFA Champions League, Quelle sportnet.sme.sk) und **Sabah FC – Hapoel Beer-Sheva FC** (3:2, HZ 1:1, n.Verl. 5:2, gefunden als 25.08.2026, UEFA Champions League, Quelle ran.de).
>
> **Unabhängig extern gegengeprüft, nicht nur intern stimmig geprüft (Art. 14):** Beide Ergebnisse wurden zusätzlich per Websuche gegen je zwei voneinander unabhängige Quellen geprüft, nicht nur gegen die vier festen Regeln aus Punkt 68 (Halbzeit nicht höher als der reguläre Stand, Verlängerung mit eigenem Stand). **Sabah:** ESPN bestätigt den Endstand 5:2; aus den einzelnen Tor-Minuten (Zlatanovic 10', Nwachukwu 38', Mizrahi 61', Rakhmonaliev 74', Mutallimov 90+4', Mbina 101', Mickels 115') ergeben sich Halbzeit 1:1, 90-Minuten-Stand 3:2 und Endstand nach Verlängerung 5:2 — alle drei App-Angaben treffen exakt zu. **Celje–Slovan:** Sky Sports und footballfancast bestätigen unabhängig voneinander Halbzeit 1:1, 90-Minuten-Stand 1:1 (Šporar 18', Šeslar 34' per Elfmeter) und den Siegtreffer von Martínez in der 100. Minute zum 1:2 nach Verlängerung — auch hier stimmt jede App-Angabe.
>
> **Ondo hat beide Vorschläge daraufhin übernommen.**
>
> **Unterschied zur zurückgenommenen Eintragung vom 2.9.2026, ausdrücklich benannt:** Die damalige Übernahme war verfrüht, weil sie die im Auftrag genannte Bedingung („Neubewertung erst, sobald ... der Schiedsrichter entsprechend repariert ist") überging und auf rekonstruierten, nicht mehr vorhandenen alten Rohdaten beruhte. Diese Übernahme beruht stattdessen auf einem **frischen, eigenständigen Prüflauf** über den bestehenden „Wieder prüfen"-Mechanismus, zusätzlich mit **neuer, unabhängiger externer Gegenprüfung** — keine Rekonstruktion.
>
> **Was damit ausdrücklich NICHT behauptet wird (Art. 14, Stabilitätsregel):** Dass „der Schiedsrichter repariert" ist im Sinn von Ondos eigener, strenger Definition aus der Rücknahme vom 2.9.2026 („er liefert ab sofort nur noch richtige, zuverlässige Ergebnisse für alle künftigen Spiele, ohne Gegenprüfung im Chat") — das wäre eine Aussage über alle künftigen Spiele. Hier ist nur festgestellt, dass diese zwei konkreten, historisch instabilsten Fälle beim erneuten Versuch je einen einzigen, extern bestätigten Wert lieferten. Siehe Backlog-Punkt 68 für die allgemeinere Bewährungsbeobachtung (erste Woche ohne instabilitätsbedingten Park).
> **Folge für die Messzahlen:** Wie schon bei der Rücknahme vom 2.9.2026 gilt: Der nächste Messstand in `STAND.md` ist neu abzulesen, nicht aus dem jetzigen (4.9.2026) fortzuschreiben (Fehlerart C1) — hier nicht vorgenommen, kein Auftrag dazu.
> **Kein Codeaufwand.** Reine Anwendung des bestehenden „Wieder prüfen"-Mechanismus durch Ondo selbst, dazu eine externe Gegenprüfung im Chat.

---

### Punkt 68 — Mehrfachlauf-Absicherung des Schiedsrichters — drei Läufe statt einem

**Nummernwahl:** Ondos Vorschlag war 68; gegen den Backlog und `BACKLOG-ARCHIV.md` geprüft — der höchste vergebene Punkt ist 67 (archiviert), 68 war frei. Keine Kollision.

**Der Befund, der dahintersteht (Codezitat, keine Vermutung).** Bis v19.8.11 entschied **ein einziger** Schiedsrichter-Lauf allein. `pruefListe` wird bei jedem Druck auf „Ergebnisse prüfen" komplett neu aufgebaut, `verarbeite()` rechnete den Vorschlag ausschliesslich aus der aktuellen Antwort. Es gab kein Gedächtnis für frühere Läufe und keinen Vergleich — das ist die Lage, die die elfte Fehlerart erst möglich macht (Sabah: drei Läufe, drei Endstände; Celje: drei Läufe, drei Stände).

→ **🔴 GEBAUT, `beta.html` v19.8.12 — drei Läufe, parallel.** Je Runde werden **drei** Läufe mit demselben Auftragstext **gleichzeitig** abgeschickt (`Promise.all`), nicht nacheinander — die Wartezeit ist damit ungefähr die des langsamsten Laufs, nicht das Dreifache. Zwei laufen über Gemini, **einer über den bestehenden Sonnet-Rückfallpfad** (`claude-sonnet-4-6` mit Websuche); mindestens ein Lauf liegt also auf einem anderen Modell. **Steht nur ein Anbieter zur Verfügung, laufen alle drei dort** — das wird in der Bilanz sichtbar gemeldet (`refEinAnbieter`), nicht stillschweigend hingenommen (Art. 14).
→ **Nebenwirkung, ausdrücklich gewollt:** Ein Fehler in einem Lauf wirft nicht mehr die ganze Runde weg. Bis v19.8.11 beendete ein einziger Fehlschlag den gesamten Prüflauf.

**EINIGKEITSREGEL (Entscheidung Ondos, 3.9.2026) — so gebaut:**

| Lage der drei Läufe | Was die App tut |
|---|---|
| alle drei gleich | übernehmen, **keine** Markierung nötig |
| genau zwei gleich, einer weicht ab | übernehmen mit dem Mehrheitswert, **sichtbare** Markierung `e.refEinigkeit='2von3'` in Karte **und** Log-Text-Export |
| alle drei verschieden | **parken**, `parkGrund:'unstable_ref'` (bestehendes Feld), `e.refEinigkeit='3verschieden'`, kein Vorschlag |
| weniger als drei brauchbare Läufe | nichts übernehmen, im nächsten Durchgang erneut fragen; Eintrag bleibt **offen**, wird **nicht** geparkt |

**Die Markierung ist Pflichtbestandteil dieser Regel, kein optionales Extra** — ohne sie darf eine Zwei-gegen-eins-Lage nicht übernommen werden. Sie wird in `pruefAnwenden()` an den Eintrag geschrieben und ist deshalb später **auswertbar**: Ob 2-von-3-Fälle seltener zutreffen als einstimmige, lässt sich dann an den Daten messen statt vermuten. Verglichen wird der 90-Minuten-Stand zusammen mit dem Verlängerungsstand.

**VIER FESTE PRÜFUNGEN IM CODE, OHNE MODELL** (`refLaufPruefen()`, oberste Ebene, damit im Trockentest einzeln aufrufbar). Was hier scheitert, scheitert an Arithmetik, nicht an einem Urteil:
1. **Halbzeitstand nie höher als der 90-Minuten-Stand**, je Mannschaft geprüft. Bis v19.8.11 war das nur eine Warnung an Ondo (`warnP`); jetzt wird der Lauf **verworfen**. Die Warnzeile bleibt zusätzlich erhalten.
2. **Ein torloses 0:0 nur bei ausdrücklichem Status.** Der Auftragstext verlangt bei 0:0 zusätzlich `torlos:"bestaetigt"`; fehlt es, wird der Lauf verworfen. Das ist Geminis Vorschlag vom 8.8.2026 (Zustand vor Ziffer) — erstmals gibt es ein Feld, **dessen Fehlen auffällt**. Blosses Fehlen von Ziffern fiel schon vorher heraus.
3. **Bei Verlängerung müssen beide Stände getrennt genannt sein** (`verlaengerungGespielt` plus `verlaengerung`), und der Verlängerungsstand darf je Mannschaft nicht **unter** dem 90-Minuten-Stand liegen. Das zielt auf die zehnte Fehlerart (11.8.2026, ein Verlängerungsstand stand als 90-Minuten-Wert in den Messdaten).
4. **Sonderformat** (Punkt 36): ein einziger meldender Lauf parkt den Eintrag sofort.

**Wichtig für die Nachvollziehbarkeit:** Ein verworfener Lauf verschwindet **nicht**. Seine volle Rohantwort bleibt in `e.refRoh`, sein geparster Stand wird weiterhin vermerkt, und `refRohAbgleich()` zeigt ihn unverändert an. Verworfene Läufe werden ausserdem im Vorschlag und in der Text-Ausgabe benannt (`refVerworfen`), mit Grund.

**Umbau, der dafür nötig war:** `verarbeite()` entscheidet nicht mehr selbst. Es schreibt den Rohtext mit, prüft den einzelnen Lauf und legt ihn in `p.laeufe` ab; entschieden wird erst in der neuen Funktion `pruefAuswerten()`, wenn alle drei Läufe da sind. **Grund:** v19.8.9 setzte `geparst` am **zuletzt** gepushten `refRoh`-Eintrag — das trug bei einem Lauf je Runde, bei drei gleichzeitigen nicht mehr. Jede refRoh-Zeile wird jetzt als Referenz festgehalten und bekommt den Stand **ihres eigenen** Laufs.

→ **Verifiziert:** `node --check` bestanden. **Trockentest bestanden — 57 Prüfungen, alle bestanden.** Er läuft ausdrücklich **nicht** an einem Nachbau: Die geprüften Funktionen (`quelleUnzuverlaessig`, `refLaufPruefen`, `refEinigkeit`, `verarbeite`, `parkeEintraege`, `pruefAuswerten`, `refRohAbgleich`) werden im Wortlaut aus `beta.html` herausgeschnitten und ausgeführt; nur die Umgebung ist gestellt. Geprüfte Fälle: 3/3-Einigkeit · 2/3 mit sichtbarer Markierung · drei verschiedene Werte → geparkt · ein Lauf meldet Sonderformat → geparkt trotz zweier einiger Läufe · Halbzeit > Endstand abgefangen · 0:0 ohne ausdrücklichen Status abgefangen · Verlängerung ohne getrennte Stände abgefangen · Verlängerungsstand kleiner als 90 Minuten abgefangen · dieselbe Quelle in allen drei Läufen zählt als ein Beleg · Wettseite erkannt und nicht als Beleg gezählt · „läuft noch" bleibt erhalten · gar keine Antwort parkt nicht. `pruefe.py`: ALLES SAUBER.
→ **7 neue Sprachschlüssel** (`refEinig2von3`, `refQuellenZahl`, `refVerworfen`, `parkGrundFormat`, `refEinAnbieter`, `refDauer`, `balGeparkt`), 234 → 241.
→ **Kosten (Arbeitsregel G) — grobe Richtung, keine genaue Zahl; die kennen nur Anthropic und Google:**
  - **Rund die dreifache Anzahl Schiedsrichter-Modellaufrufe** je Prüfrunde. **Keine zusätzlichen Vorhersage-Aufrufe** — die Gehirne sind unverändert.
  - **Neu: echtes Geld bei Anthropic.** Der dritte Lauf geht über `claude-sonnet-4-6` mit Websuche. Bisher lief Sonnet nur als Rückfall, wenn kein Gemini-Schlüssel vorhanden war. Websuchen kosten je Suche (Kosten-Nachtrag Blueprint Abschnitt 6).
  - **Wartezeit:** durch die parallele Ausführung ungefähr die Dauer des langsamsten Laufs, nicht das Dreifache. Belastbar erst nach der Messung (Teil 4).
  - **Speicher:** `e.refRoh` wächst dreimal so schnell, in `localStorage` und in der Sicherungsdatei.
→ **🔴 Ehrlich zu nennende Zweitwirkung (Art. 14):** Die strengeren Regeln lassen voraussichtlich **mehr Spiele offen oder geparkt** als vorher. Geparkte Einträge erreichen den Status „richtig"/„falsch" nie und fliessen nie in die Kalibrierung ein — **die bereits dokumentierte Verzerrung durch Parkung wird dadurch eher grösser, nicht kleiner.** Das ist der Preis dafür, dass weniger falsche Endstände in die Messdaten geraten; es ist kein Nebeneffekt, den man wegdiskutieren kann.
→ **🔴 Was dieser Punkt NICHT leistet:** Er behebt die elfte Fehlerart nicht. Drei Läufe auf zwei Modellen sind **keine** drei unabhängigen Quellen, und drei einige Läufe können gemeinsam falsch liegen — genau das ist am 8.8.2026 bei den Anpfiffzeiten belegt (sieben von zehn falsch, **beide** Gehirne übereinstimmend). Ob die Absicherung wirkt, zeigt erst der Betrieb (Stabilitätsregel). **Nach Ondos eigener Definition** — der Schiedsrichter liefert zuverlässige Ergebnisse für alle künftigen Spiele **ohne Gegenprüfung im Chat** — ist er weiterhin **nicht repariert.**
→ **Keine rückwirkende Neubewertung.** Sabah und Celje bleiben geparkt, unabhängig vom Ausgang dieses Umbaus (ausdrückliche Auflage des Auftrags, und die Bedingung aus Punkt 64 gilt unverändert weiter).
→ **🔴 Ondos Rückfrage bei der Planfreigabe, hier beantwortet: Können die neue Markierung `2von3` und die bestehende Warnung aus `refRohAbgleich()` beim selben Eintrag gleichzeitig erscheinen?** **Ja, und das ist der Regelfall bei 2 von 3 — es ist kein Widerspruch.** Die beiden Zeilen sagen Verschiedenes und stehen untereinander: Die obere („nicht einstimmig — 2 von 3 Läufen") sagt, **dass** ein Wert übernommen wurde und wie knapp. Die untere („Schiedsrichter-Läufe widersprechen sich: 2 von 3 Läufen: 2:1 · 1 von 3 Läufen: 3:1") zeigt die **einzelnen** Stände, die dahinterstehen. In den drei Lagen sieht das so aus: **3/3 einstimmig** → keine der beiden Zeilen. **2/3** → beide Zeilen, obere zuerst. **Drei verschiedene Werte** → nur die untere, weil nichts übernommen wurde und es keine Markierung an einem übernommenen Wert geben kann; der Eintrag trägt statt dessen das Kennzeichen „geparkt". `refRohAbgleich()` ist dabei unverändert geblieben (ausdrückliche Auflage) — sie wirkt nur jetzt öfter, weil es je Runde drei geparste Läufe gibt statt einem.
→ **🔴 Zweiter Fund, dabei aufgefallen, NICHT behoben und nicht Gegenstand dieses Auftrags:** `pruefAnwenden()` schreibt beim Übernehmen **nur** `ergebnisHeim`/`ergebnisGast` an den Eintrag. **Halbzeitstand und Verlängerungsstand werden verworfen**, obwohl der Schiedsrichter sie liefert und die App sie sogar prüft — sie überleben nur in `e.refRoh[...].geparst`. Die Karte kann `ergebnisHalbzeit`/`ergebnisVerl` anzeigen, bekommt sie aber ausschliesslich aus der von Hand eingetragenen Migration. Bewusst nicht mitgeändert: Es ändert, was dauerhaft gespeichert wird, und war nicht beauftragt (Art. 8). Nur benannt. — **✅ BEHOBEN am 11.9.2026 in `beta.html` v19.8.28 (Fassung 101), nach Ondos Freigabe:** `pruefAnwenden()` übernimmt beide Werte jetzt; eine leere Angabe entfernt das Feld, statt einen leeren Text zu speichern.

→ **🔴 Dritter Fund, 11.9.2026, bei der vollständigen Prüfung von `beta.html` (Fassung 100), NICHT behoben (Art. 8):** Dieselbe Stelle räumt beim Überschreiben eines Ergebnisses auch nicht auf. `pruefAnwenden()` setzt `ergebnisHeim`/`ergebnisGast` neu, lässt `ergebnisQuelle`, `ergebnisHalbzeit` und `ergebnisVerl` aber unverändert stehen. **Der Weg dorthin:** `logMarktSet()` setzt `status` wieder auf `offen`, sobald Ondo einen einzelnen Markt zurücksetzt; `ergebnissePruefen()` nimmt jeden offenen, nicht geparkten Eintrag wieder mit; `pruefAnwenden()` trägt danach das neue, vom Schiedsrichter gefundene Ergebnis ein — und die rote Zeile „von Hand eingetragen" stünde weiterhin daneben. Das ist **genau die Falschangabe, gegen die Art. 14 dieses Feld eingeführt hat**. **Zurzeit nicht erreichbar:** `seedV<8` hat `ergebnisQuelle` bei den zwei einzigen Einträgen entfernt, die es je trugen; kein Eintrag trägt es heute. Eine schlafende Lücke, keine wirkende — sie wacht auf, sobald das Feld wieder gesetzt wird. **Gehört zusammen mit dem zweiten Fund behoben** (beides derselbe Satz Zeilen in `pruefAnwenden()`), wenn Ondo es beauftragt. — **✅ BEHOBEN am 11.9.2026 in `beta.html` v19.8.28 (Fassung 101), zusammen mit dem zweiten Fund:** `ergebnisQuelle` wird beim Übernehmen entfernt. Damit ist Backlog-Punkt 64 in allen drei Funden abgearbeitet.

> **🔴 Erste Bewährungsbeobachtung, 10.9.2026 (Ondo, direkte Aussage aus der App, eine Woche
> nach dem Bau).** Ondos Wortlaut: „Seit dem 3.9. wurden keine Spiele geparkt außer das Spiel
> am 5.9. was verschoben ist." Der 5.9.-Fall (Sligo Rovers – Galway United) ist kein echter
> Instabilitätsfall im Sinn dieses Punktes — das Spiel wurde extern nachweislich verschoben
> (Backlog-Punkt 73-nahes Ereignis, ausserhalb dieses Punktes dokumentiert) und von Ondo von
> Hand geparkt, nicht durch die automatische 3-von-3-Uneinigkeitsregel. **Damit hat die
> automatische Parkung wegen Uneinigkeit (`parkeEintraege()`, `parkGrund:'unstable_ref'`) in
> der ersten vollen Betriebswoche seit dem 3.9.2026 kein einziges Mal ausgelöst.**
>
> **Was das zeigt und was nicht (Art. 14, Stabilitätsregel):** Das ist ein echter, positiver
> erster Datenpunkt für die Bewährung im Betrieb — mehr nicht. Er zeigt, dass die drei
> parallelen Läufe sich in dieser Woche bei jedem geprüften Spiel entweder einig waren
> (3/3, keine Markierung) oder höchstens knapp uneinig (2/3, mit sichtbarer Markierung), nie
> vollständig zerstritten. **Er beweist nicht, dass der Schiedsrichter „repariert" ist** —
> weder nach der ursprünglichen, milden Lesart noch nach Ondos eigener, strenger Definition
> (zuverlässige Ergebnisse für alle künftigen Spiele, ohne Gegenprüfung im Chat). Eine Woche
> ohne 3-von-3-Uneinigkeit sagt nichts darüber, ob die **übernommenen** Werte (3/3 oder 2/3)
> tatsächlich richtig waren — dieselbe Grenze, die schon beim Bau benannt wurde: drei einige
> Läufe können gemeinsam falsch liegen, das ist am 8.8.2026 bei den Anpfiffzeiten belegt
> (sieben von zehn falsch, **beide** Gehirne übereinstimmend). **Nicht geprüft und hier nicht
> behauptet:** ob die in dieser Woche übernommenen 3/3- und 2/3-Ergebnisse extern
> nachgeprüft richtig waren.
> **Kein Codeaufwand**, reine Beobachtung. Sabah und Celje sind seither erneut geprüft und
> von Ondo übernommen — Einzelheiten bei Backlog-Punkt 64 (Punkt 45, nicht hier wiederholt).

> **🔴 Dritter Lauf auf `claude-sonnet-5` umgestellt, 10.9.2026, `beta.html` v19.8.22 —
> erste Anwendung des neuen Arbeitswegs aus Backlog-Punkt 74 (ChatGPT als geprüfter
> Code-Zulieferer).** Anlass: Ondos Kostensorge — der dritte Lauf (`sonnetSuche()`) ist der
> einzige der drei mit echten Anthropic-Kosten. Umgesetzt: `claude-sonnet-4-6` →
> `claude-sonnet-5` (rund ein Drittel weniger pro Token, geprüfte Preistabelle), die
> Websuche auf die neuere `web_search_20260209`-Variante mit Dynamic Filtering gehoben, und
> `output_config:{effort:'low'}` ergänzt, weil Sonnet 5 anders als 4.6 standardmässig
> automatisch mitdenkt. **Dabei gefunden und im selben Zug berichtigt:** Das Label
> `modellGenutzt`, das dem Sonnet-Pfad fest den String `'claude-sonnet-4-6'` zuwies (für
> `refRoh`/die Anzeige, welches Modell tatsächlich geantwortet hat, Backlog-Punkt 64), war
> nach der Umstellung nicht mehr korrekt — auf `'claude-sonnet-5'` berichtigt. War **nicht**
> Teil des an ChatGPT gegebenen Auftrags (der war bewusst eng auf `sonnetSuche()` begrenzt),
> sondern eine direkte Folge, die erst bei der Prüfung auffiel. Einzelheiten zum Arbeitsweg,
> zur Prüfung von ChatGPTs Code und was NICHT geprüft werden kann, stehen bei Punkt 74.

---

---

### Punkt 74 — Zusammenarbeit mit ChatGPT als geprüftem Code-Zulieferer

→ **Der Arbeitsweg, Schritt für Schritt:** Claude schreibt eine vollständige, in sich geschlossene Spezifikation (die betroffene Funktion im Wortlaut, die genau erlaubten Änderungen, eine feste Regel „sonst nichts ändern") — ChatGPT braucht dafür **nicht** das Repository zu lesen. Ondo trägt den Text zu ChatGPT und den Code zurück. Claude vergleicht das Ergebnis **byte-für-byte** gegen die Spezifikation, prüft Syntax (`node --check`) und, wo möglich, mit einem Trockentest an der echten, eingesetzten Funktion. Erst danach wird committet.
→ **Geprüft und verworfen: ChatGPT liest die Datei selbst.** Naheliegender Vorschlag Ondos, um noch mehr Nutzung zu sparen — getestet, nicht nur vermutet (Art. 11). Der GitHub-Pages-Link zeigt bei `beta.html` die laufende Anzeige, nicht den Quelltext (funktioniert nur bei Markdown-Dateien). Der Rohtext-Link (`raw.githubusercontent.com`) liefert echten Quelltext, bricht bei einer Datei dieser Grösse (~150.000 Zeichen) aber mitten drin ab, vor der gesuchten Stelle — dieselbe Grössenordnung, bei der das Chat-Abrufwerkzeug in diesem Projekt schon einmal nachweislich abgebrochen ist (Backlog-Punkt 65), ohne Fehlermeldung. Deshalb bleibt die Spezifikation mit eingebettetem Quelltext der verlässliche Weg für Dateien dieser Grösse.
→ **Grenze der Prüfung, offen ausgesprochen (Art. 14):** Claude kann Struktur, Syntax und — mit Stub statt echtem Netzwerkaufruf — die genau übergebenen Parameter und die Ablaufsteuerung prüfen. Ob eine Änderung in der echten App tatsächlich funktioniert (z. B. ob ein neues Modell wirklich weniger kostet oder genauso gute Ergebnisse liefert), sieht diese Sitzung nicht — kein Zugriff auf Ondos API-Schlüssel oder Abrechnung. Das bleibt Ondos eigene Rückmeldung nach dem Laden der neuen Fassung, wie schon bei den Backlog-Punkt-73-Kandidaten.
→ **Kein eigener Branch, entgegen der ursprünglichen Ankündigung — mit Begründung, nicht stillschweigend:** Die stehende Regel aus dieser Sitzung („Push ausschliesslich auf `main`, kein neuer Branch ausser `mistral`") wurde nach einem echten Vorfall eingeführt — eine Sitzung kann auf GitHub Zweige anlegen, aber nicht löschen (HTTP 403, belegte Rechte-Grenze), ein liegen gebliebener Zweig bräuchte Ondos eigene Handarbeit zum Aufräumen. Ein eigener Branch für ChatGPTs Code hätte an dieser Regel nichts geändert. Die Prüfung selbst braucht keinen Branch — sie geschieht vor dem Commit, nicht durch ihn.

→ **🔴 Erste Anwendung, 10.9.2026: Backlog-Punkt 68, dritter Lauf auf `claude-sonnet-5`
umgestellt.** ChatGPT lieferte die Funktion `sonnetSuche()` mit genau den drei angeforderten
Änderungen zurück (Modell, Websuche-Werkzeug, Aufwandstufe) — byte-für-byte verglichen
gegen die Spezifikation, keine einzige zusätzliche oder fehlende Änderung. **Verifiziert:**
`node --check` bestanden. Trockentest an der echten, eingesetzten Funktion mit gestubbtem
`apiCall()` (kein echter Netzwerkaufruf, keine echten Kosten) — **15 Prüfungen**: alle drei
Parameter korrekt bei Erst- und Wiederholungsaufruf · die `pause_turn`-Nachfass-Schleife
(maximal drei Wiederholungen, danach ungeprüfte Rückgabe) unverändert · Fehlerbehandlung
(401, leeres Guthaben) unverändert · `state` bleibt unberührt. Zwei eigene Testfehler dabei
gefunden und korrigiert, nicht der Code — ein falsch angenommener Rundenzähler und eine
Prüfung auf eine später mutierte Array-Referenz statt eines Schnappschusses zur Aufrufzeit
(belegt durch Nachrechnen der tatsächlichen Ablaufsteuerung). `pruefe.py` danach: ALLES
SAUBER. Dabei ein weiterer Fund ausserhalb des ChatGPT-Auftrags, siehe Punkt 68.
**Keine neuen Sprachschlüssel.** **Kein Schnitt in der Messreihe.** `APP_VERSION` weiter 18.
→ **Was diese erste Anwendung NICHT zeigt:** ob Sonnet 5 tatsächlich weniger kostet oder
genauso gut funktioniert — das zeigt erst Ondos eigener Betrieb (Stabilitätsregel). Auch
nicht, ob der Arbeitsweg bei einer grösseren, weniger klar umrissenen Aufgabe ebenso gut
trägt — bewusst mit einer kleinen, mechanischen Änderung begonnen.
→ **Kosten:** kein Geld für diese Lieferung selbst. Ob künftig tatsächlich Nutzung gespart
wird, lässt sich erst über mehrere Anwendungen hinweg beurteilen, nicht nach der ersten.

---

### Punkt 75 — Lernkette bauen — Evidence Ledger, Decision Ledger, Observation Layer

> **🔴 Teil 1, Evidence Ledger, GEBAUT/FORMALISIERT am 11.9.2026.** Kein Parallelbau: Ondo-Core-
> Architektur.md hält seit v19.0 fest, dass `state.kiProtokoll` den Evidence Ledger **faktisch**
> schon füllt — Zwei-Probleme-Regel und „kein Schnitt in der Messreihe" verbieten eine zweite,
> parallele Struktur. Neuer Abschnitt 1c in `Ondo-Core-Architektur.md` (Fassung 0.5) legt das
> formell fest: vollständiges Schema mit Zuordnung jedes Feldes zu einer der drei Ebenen aus
> Abschnitt 1b, und die Begründung, warum das Nebeneinanderstehen aller drei Ebenen in einem
> Datensatz die Trennungsregel nicht verletzt (verboten ist Ableiten, nicht gemeinsames
> Speichern getrennt erhobener Werte).
> **Auflage für die nächsten zwei Stufen, jetzt festgehalten:** Der Observation Layer darf
> keine Lehre aus einem unsicher bewerteten Eintrag ziehen (`geparkt`, `parkGrund` gesetzt,
> oder nur „2 von 3" statt einstimmig) — sonst wäre die Lehre selbst nur eine Vermutung mit
> Lehrsatz-Anstrich (Art. 14).
> **Kein Codeaufwand für Teil 1** — `beta.html` bleibt v19.8.25, keine neuen Sprachschlüssel.
> `STAND.md`, Abschnitt „Lernkette", entsprechend nachgeführt.

> **🔴 Teil 2, Decision Ledger, GEBAUT am 11.9.2026, `beta.html` v19.8.26.** Der Befund von
> Teil 1 behoben: `addBet()` setzte `fromKI`/`herkunft` bei jeder neuen Wette fest auf
> `false`/`null`, unabhängig davon, ob eine `kiProtokoll`-Empfehlung dahinterstand.
> **Bauweise:** Neues Auswahlfeld im Wette-Formular „Aus einer Vorhersage übernehmen"
> (`kiWahlBlock()`), listet offene, nicht geparkte `kiProtokoll`-Einträge auf. **Bewusst keine
> automatische Text-Zuordnung über den Spielnamen** — dieselbe Arbeitsweise wie beim
> Quoten-Knopf (Backlog-Punkt 9) und `refRohAbgleich()`: Auswählen ist eine Entscheidung,
> Ablesen nicht. Die Verknüpfung läuft über die feste `id` des Eintrags, nicht über den
> Namenstext — Namensvarianten hätten sonst dieselbe Fehlerquelle wie bei Backlog-Punkt 41
> geschaffen. Neues Feld `kiProtokollId` an jeder Wette, `fromKI`/`herkunft` werden jetzt
> tatsächlich befüllt. Kleine Anzeige in der Wette-Historie, wenn eine Wette so verknüpft ist.
> **Verifiziert:** `node --check` bestanden. Trockentest an der echten, herausgeschnittenen
> `addBet()`: **13 Prüfungen**, darunter der Beleg, dass eine unbekannte/veraltete Auswahl
> sicher auf „manuell" zurückfällt statt abzustürzen, und dass die bestehende
> Einsatz-Deckelung unverändert bleibt. Trockentest an `kiWahlBlock()`: **7 Prüfungen**,
> darunter, dass geparkte und nicht-`v19`-Einträge korrekt ausgeschlossen werden.
> `pruefe.py` danach: ALLES SAUBER.
> **3 neue Sprachschlüssel** (`kiWahlLabel`, `kiWahlKeine`, `vonKi`; 276 → 279). **Kein Schnitt
> in der Messreihe.** `APP_VERSION` weiter 18.
> **Offen benannte Grenze:** Bereits gespeicherte, ältere Wetten lassen sich nicht nachträglich
> verknüpfen — nur neue Wetten ab dieser Version. Eine rückwirkende Verknüpfung über
> Spielname+Datum wäre möglich, ist aber bewusst nicht gebaut (dieselbe Text-Matching-Unsicherheit,
> die oben vermieden wurde) — nicht Teil dieses Auftrags.

> **🔴 NACHPRÜFUNG auf Ondos Verlangen, 11.9.2026 — ein eigener Fehler gefunden und behoben,
> `beta.html` v19.8.27.** Ondo hat vor dem Weiterbauen eine gründliche Prüfung des gesamten
> Baus seit dem Evidence Ledger verlangt. Ergebnis:
> - **Echter Fehler in `kiWahlUebernehmen()` (v19.8.26), behoben:** Die Funktion schrieb beim
>   Übernehmen einer Vorhersage zusätzlich den getippten **Spielstand** („2:1") in das
>   **Tipp-Feld** der Wette. Das ist die falsche Bedeutung — `tipp` hält bei einer Wette fest,
>   **welche Wette** gesetzt wurde; die Bestandsdaten belegen das („Beide Teams treffen (Ja)",
>   „Frankreich über 2,5 Tore"). Verschärfend: Dieser Text wird dem Schiedsrichter beim Prüfen
>   einer Wette vorgelegt (`art:'bet'`), hätte dort also eine falsche Angabe gezeigt. Das Feld
>   bleibt jetzt unberührt, nur der Spielname wird übernommen. **Neuer Trockentest mit 7
>   Prüfungen** an der echten Funktion mit gestubbtem DOM, der genau das festnagelt.
> - **Unvollständigkeit im eigenen Architektur-Eintrag behoben:** Die als „Schema" bezeichnete
>   Tabelle in `Ondo-Core-Architektur.md` 1c (Fassung 0.5) nannte mehrere real vorhandene
>   Felder nicht (`ergebnisHalbzeit`, `ergebnisVerl`, `ergebnisQuelle`, `bttsWort`, `refLaeufe`,
>   `refQuellen`, `parkFormat`, `maerkte[].fAlt`/`fKorr`). Jetzt maschinell ausgezählt statt aus
>   dem Gedächtnis geschrieben (Fassung 0.6). Die Auflage an den Observation Layer ist
>   ausserdem auf die zwei tatsächlichen Felder festgenagelt: `geparkt` und `refEinigkeit`.
> - **Geprüft und in Ordnung, nicht nur angenommen:** Der neue Feldname `kiProtokollId` löst die
>   Geheimfeld-Sperre der Messdaten-Ausgabe (Backlog-Punkt 44) **nicht** aus — maschinell gegen
>   `MESS_VERBOTEN` getestet. `b.fromKI`/`b.herkunft` werden ausser an der neuen Anzeigezeile
>   **nirgends** gelesen, die Änderung kann also nichts anderes verschieben. Bestandswetten
>   ohne `fromKI` zeigen korrekt keine Markierung. Das `<select>` erbt die vorhandene
>   `input,select`-Gestaltung. Die Zusage „kein Codeaufwand" bei Teil 1 stimmt (Commit enthält
>   `beta.html` nicht).
> - **Alle Trockentests erneut gelaufen:** 13 (`addBet`) + 7 (`kiWahlBlock`) + 7 (neu,
>   `kiWahlUebernehmen`) + 12 (`calcWiderspruch`) + 18 (`strukturAbgleich`/`datumIso`) + 7
>   (`wege`-Aufbau) = **64 Prüfungen, alle bestanden.** `pruefe.py`: ALLES SAUBER.
> - **Bekannte Stelle für Teil 3, jetzt benannt:** Wird eine Sicherung eingespielt, in der ein
>   verknüpfter `kiProtokoll`-Eintrag fehlt, zeigt `kiProtokollId` ins Leere. Heute folgenlos
>   (nichts liest das Feld), der Observation Layer muss das aber abfangen.

> **🔴 Teil 3, Observation Layer, GEBAUT am 11.9.2026, `beta.html` v19.8.28 (Auftrag Ondo:
> „mach bei allen Punkten was nötig ist damit es sauber läuft, bau einfach weiter").**
> Eine Spezifikation gab es bis dahin nicht; sie ist mit dem Bau entstanden und steht im Code
> als Kommentarblock über `lernGrundlage()`.
> **Was er ist:** Ebene 3 im Sinne von Ondo-Core 1b — er bewertet, was die Ebenen 1 und 2
> getrennt erhoben haben, erhebt selbst nichts und leitet keine Ebene aus einer anderen ab.
> **Was er beantwortet:** die einzige Frage, die beim nächsten Tipp wirklich hilft — was sich
> bisher als wahr herausgestellt hat.
> **Vier Beobachtungen:** Selbsteinschätzung je Gehirn (behauptet gegen eingetroffen, mit
> Vorzeichen) · schwächster Markt · trägt hohe Zuversicht · Wetten aus einer Vorhersage gegen
> von Hand gesetzte.
> **Warum die dritte die wichtigste ist:** Trifft eine als sicher ausgegebene Aussage nicht
> öfter zu als eine unsichere, ist die Prozentzahl selbst wertlos — dann nützt auch die beste
> Kalibrierungsrechnung nichts. Das lässt sich aus diesen Daten ablesen, und bis jetzt las es
> niemand ab.
> **Auflage aus Ondo-Core 1c eingelöst und maschinell belegt:** `lernGrundlage()` schliesst
> `e.geparkt` und `e.refEinigkeit` aus — geparkte Einträge haben gar kein Urteil, aus dem man
> lernen könnte, und ein nur mit 2 von 3 Läufen übernommenes Ergebnis ist selbst bloss
> wahrscheinlich. Eine Lehre daraus wäre eine Vermutung mit Lehrsatz-Anstrich (Art. 14).
> **Offen benannt, ausdrücklich kein Widerspruch:** Der Observation Layer rechnet dadurch auf
> einer kleineren Grundlage als `calcKalibrierung()` darüber. Die Zahlen dürfen abweichen —
> dort wird gemessen, hier wird gelernt.
> **Die bei Teil 2 benannte Stelle ist abgefangen:** Zeigt `kiProtokollId` nach dem Einspielen
> einer Sicherung ins Leere, wird die Wette eigens gezählt und in keine der beiden Gruppen
> geschoben.
> **Schwellen:** ab 20 bewerteten Aussagen „belegt", ab 10 „Hinweis", darunter wird nichts
> behauptet (Art. 11/14).
> **Verifiziert:** `node --check` bestanden · **66 neue Prüfungen** an den echten,
> herausgeschnittenen Funktionen, darunter der Beleg, dass geparkte und 2-von-3-Einträge die
> Beobachtung nachweislich nicht verschieben, und dass ein Markt mit nur einer Aussage das
> Urteil nicht an sich reisst · die bestehenden 64 erneut gelaufen · `pruefe.py`: ALLES SAUBER.
> **18 neue Sprachschlüssel** für diesen Teil (`beobT` bis `beobGrundlage`).
> **Was er ausdrücklich NICHT tut:** Er entscheidet nichts und verändert keine Vorhersage.
> Art. 9 bleibt unangetastet — jede Lehre braucht Ondos Bestätigung.
> **Grenze, ehrlich benannt:** Ob die heute vorhandenen Aussagen für auch nur eine als „belegt"
> ausgewiesene Beobachtung reichen, kann diese Sitzung nicht sagen — sie sieht Ondos Daten
> nicht (Art. 11). Der Block zeigt es beim ersten Öffnen selbst.

---

### Punkt 76 — Speicherung von `localStorage` auf `IndexedDB` umgestellt

> **🔴 GEBAUT am 12.9.2026.** Umstieg auf `IndexedDB` — einen zweiten, in jedem modernen
> Browser eingebauten Speicherbereich, der einen Anteil des freien Gerätespeichers bekommt,
> um Grössenordnungen mehr als `localStorage`. Kein Löschen nötig.
> **Bauweise:** Neue Helferpaare `idbOeffnen()/idbLesen()/idbSchreiben()` (sprechen direkt mit
> IndexedDB) und `speicherLesen()/speicherSchreiben()` (fallen bei jedem Fehler — IndexedDB
> fehlt, ist blockiert, oder ist beim allerersten Start nach diesem Update noch leer — auf das
> alte `localStorage` zurück). `load()` und `save()` rufen ab jetzt nur noch diese zwei
> Funktionen auf. **Jede der acht bestehenden `seedV`-Migrationen in `load()` bleibt
> inhaltlich wortgleich** — nur ihr abschliessendes Sichern wartet jetzt auf das neue Paar.
> `load()` musste async werden (IndexedDB arbeitet nur asynchron); der Programmstart am
> Dateiende wartet jetzt auf `load()`, bevor zum ersten Mal gezeichnet wird. Für jede
> aufrufende Stelle im übrigen Code ändert sich nichts — `save(); render();` bleibt überall
> unverändert aufrufbar.
> **Sicherheitsnetz bleibt:** Scheitern am Ende beide Speicherwege (IndexedDB und der
> `localStorage`-Rückfall), erscheint derselbe rote Dauerbalken wie in v19.8.28/29 — nur
> ungleich unwahrscheinlicher geworden.
> **Speicheranzeige jetzt mit echter Zahl statt Schätzung:** `speicherQuote()` fragt den
> Browser selbst über `navigator.storage.estimate()` (Safari seit iOS 13) nach seiner
> wirklichen Grenze auf diesem Gerät. Kennt der Browser sie nicht, wird nur die reine Grösse
> gezeigt, keine erfundene Prozentzahl (Art. 14).
> **Ein Fund am eigenen Testaufbau, behoben:** Ohne eine zusätzliche Zeile hätte `load()` nur
> geschrieben, wenn eine Migration tatsächlich etwas ändert — bei praktisch jedem, der die App
> schon länger nutzt, wäre das nie der Fall, die Übernahme in den neuen Speicher hätte sich
> zufällig verzögert. `load()` schreibt jetzt am Ende immer einmal.
> **🔴 Einmaliger Schritt für Ondo, unvermeidbar:** Der aktuelle Stand lebte nur im
> Arbeitsspeicher seines Browsers (nie erfolgreich gespeichert) — ein Codeupdate erreicht kein
> laufendes Browserfenster rückwirkend. Nach dem Laden von v19.8.30 zeigt die App zunächst
> wieder den letzten tatsächlich gespeicherten (älteren) Stand. Ondo muss danach **einmalig**
> seine zuletzt exportierte Sicherungsdatei über „Sicherung laden" einspielen, damit der
> aktuelle Stand in den neuen Speicher gelangt.
> **Verifiziert:** `node --check` bestanden · **31 neue Prüfungen** gegen eine
> selbstgebaute, aber echt asynchrone IndexedDB-Nachbildung (Node kennt kein natives
> IndexedDB) — Vorrang von IndexedDB vor `localStorage`, vollständiger Rückfall bei
> fehlendem IndexedDB, Doppel-Fehlschlag-Fall, Nachbildung von Ondos echtem 2.726-KB-Fall ·
> die bestehenden 57 Prüfungen zu v19.8.28/29 erneut gelaufen, 2 davon (die jetzt
> gegenstandslose `SPEICHER_WARNGRENZE`-Prüfung) entfernt statt kaputt stehen gelassen —
> **121 Prüfungen insgesamt, alle bestanden.** `pruefe.py`: ALLES SAUBER.
> **1 neuer Sprachschlüssel** (`speicherVon`; 302 → 303). Kein Schnitt in der Messreihe —
> reine Speichertechnik.
> **Noch nicht bewährt (Stabilitätsregel):** Ein erfolgreicher Umbau ist keine Bewährung im
> echten Betrieb. Ob das Speichern auf Ondos Gerät dauerhaft gelingt, zeigt erst die Nutzung.

> **🔴 Erste Bewährungsbeobachtung, 12.9.2026 (Ondo, direkte Aussage aus der App, berichtigt
> am selben Tag — Fassung 105):** Auf Vorschlag geprüft — Ondo hat einen Eintrag im KI-Log
> geparkt/entparkt und danach **die Safari-App selbst vollständig geschlossen und neu
> geöffnet** — der stärkere der beiden möglichen Tests, nicht nur ein Neuladen der Seite (so
> stand es hier zunächst, von Ondo selbst richtiggestellt) — und bestätigt: „Hat
> funktioniert". Bildschirmfotos zeigen dabei zusätzlich: **505 Vorhersagen, 6 Wetten**
> weiterhin vollständig im Speicher (Wachstum gegenüber den zuvor gemeldeten 485 — die App
> wurde in der Zwischenzeit normal weiterbenutzt, u. a. mit neuen Vorhersagen und einem
> Prüflauf) und **„Belegter Speicher: 2.740 KB von 39.332 MB (0 %)"** — die vom Gerät selbst
> gemeldete Grenze, nicht geschätzt. **Was das belegt:** Genau der Fehler, der zur ganzen
> Umstellung geführt hat — eine Änderung verschwindet beim Neustart — ist in diesem einen,
> echten Test mit der strengeren Prüfung **nicht** aufgetreten. **Was das nicht belegt (Art.
> 14, Stabilitätsregel):** Ein einzelner Test ist keine abgeschlossene Bewährung — Fehlerart
> C8 (zu starke Verallgemeinerung aus wenigen Fällen) gilt auch hier.

---

### Punkt 71 — Eigener Reiter für offene Spiele, Rest als Archiv

> **🔴 GEBAUT am 4.9.2026 (Auftrag Ondo, `beta.html` v19.8.15) — Schritt 1 von einem
> mehrteiligen Redesign, siehe Backlog-Punkt 72.** Der KI-Log-Bereich war eine einzige lange
> Seite (Werkzeuge, Vorschläge, Park-Übersicht, Filter, alle Vorhersagen, v18-Archiv
> nacheinander); Ondo musste bis ganz unten scrollen und hatte das v18-Archiv mit geparkten
> Spielen verwechselt, weil beides unmittelbar aufeinanderfolgte.
>
> **Umgesetzt als vier Reiter, nicht als zwei wie ursprünglich skizziert:** Reiter „Offen"
> erfüllt den in der Idee genannten Wunsch unmittelbar. Reiter „Bewertet", „Archiv" und
> „Werkzeuge" sind eine im Auftrag ausdrücklich erweiterte Umsetzung — die ursprüngliche Idee
> sah „bewertet" noch als Teil von „Archiv" vor, im Auftrag ist „Bewertet" bewusst ein
> eigener Reiter.
>
> **Die vier Reiter, mit belegten Grundmengen:** Aus Backlog-Punkt 70 bereits mit Codezitat
> belegt: `e.status` hat im ganzen Skript nur `'offen'`/`'bewertet'`, `e.geparkt===true` und
> `e.status==='bewertet'` kommen nie gemeinsam vor (`vorhersageKarte()`s Park-Knopf
> erscheint nur bei `status==='offen'`). Daraus folgt eine lückenlose,
> überschneidungsfreie Dreiteilung aller `neu` (`aera==='v19'`) Einträge: **Offen**
> (`status==='offen' && !geparkt`) zeigt `pruefBlock()`, die unveränderte
> Tag-für-Tag-Park-Übersicht und einen vereinfachten Filter (Datum, Wettbewerb, Mannschaft —
> kein Status-Feld, hier implizit). **Bewertet** (`status==='bewertet'`) zeigt denselben
> Filter, zusätzlich mit einer auf drei Optionen verkürzten Status-Auswahl (Alle/Richtig/
> Falsch — „Offen"/„Geparkt" entfallen, weil in diesem Reiter unmöglich). **Archiv** zeigt
> zwei klar getrennte, eigens überschriebene Abschnitte: die v19-Einträge mit
> `geparkt===true` (mit dem bestehenden „Wieder prüfen"-Knopf) und direkt darunter,
> unverändert, der bestehende v18-Archiv-Block — beide erscheinen jetzt als zwei erkennbare
> Abschnitte statt ineinanderzulaufen. Kein Filter in diesem Reiter (kann später ergänzt
> werden). **Werkzeuge** zeigt `korrFBlock()` und `logExportBlock()`, unverändert, nur an
> neuer Stelle.
>
> **Neue Funktionen und Variablen:** `kilogGefiltert()` bekommt einen neuen, ans Ende
> angehängten Parameter `mannschaft` (Teilstring-Suche gegen `e.match`, dieselbe Technik wie
> die bestehende Wettbewerbs-Suche) — angehängt statt eingefügt, damit die 19 bestehenden
> Trockentest-Aufrufe aus Punkt 70 mit der alten fünf-Parameter-Signatur unverändert
> weiterlaufen (Regression bestätigt, siehe unten). `kilogFilterBlock()` bekommt einen
> dritten Parameter `modus` (`'offen'`/`'bewertet'`), der nur steuert, ob das Status-Feld
> erscheint. Neue reine Anzeigevariablen `kilogTab` (Standard `'offen'`) und
> `kilogMannschaft` — wie `wtab` **nicht** Teil von `state`, setzen sich beim Neuladen
> zurück. Die Zähler „`{gezeigt}` von `{gesamt}`" beziehen sich in jedem Reiter auf dessen
> eigene Grundmenge (`offenListe.length`/`bewertetListe.length`), nicht mehr auf alle
> Einträge zusammen.
>
> **Was unverändert bleibt, nur an neuer Stelle:** `pruefBlock()`, der
> Park-Übersicht-Berechnungscode, `korrFBlock()`, `logExportBlock()`, der v18-Archiv-Code,
> `vorhersageKarte()` selbst — keine Änderung an Karten, Farben oder Knöpfen. `state.kiProtokoll`,
> seine Reihenfolge und Felder sind unangetastet — reine Anzeige-Umsortierung.
>
> **Verifiziert:** `node --check` bestanden. Trockentest bestanden — **19 neue Prüfungen**
> an den echten, aus `beta.html` herausgeschnittenen Funktionen: die Vier-Wege-Zerlegung an
> einer Kunstliste ist lückenlos und überschneidungsfrei · die neue Mannschafts-Suche findet
> Teiltreffer, case-insensitiv, auch gegen den zweiten Teamnamen im Feld · alle vier Filter
> (Datum, Wettbewerb, Status, Mannschaft) kombinieren sich korrekt (UND) · die Zähler-Basis
> ist je Reiter die richtige Grundmenge, nicht die Gesamtzahl · ein Aufruf mit der alten,
> fünf-Parameter-Signatur aus Punkt 70 funktioniert weiterhin identisch · `state.kiProtokoll`
> bleibt nach allen Aufrufen bytegleich (JSON-Vergleich). **Die bestehenden 57 (Punkt 68), 19
> (Punkt 69) und 19 (Punkt 70) Prüfungen erneut ausgeführt, alle weiterhin bestanden** — die
> 19 aus Punkt 70 insbesondere unverändert, als direkter Beweis, dass der neue, angehängte
> Parameter alte Aufrufe nicht bricht. `pruefe.py`: ALLES SAUBER.
>
> **Ein Sprachschlüssel dabei entfernt, nicht nur hinzugefügt:** `logEmpty` (die alte
> Leermeldung „Noch keine KI-Vorhersagen protokolliert") wurde durch die vereinfachte, in
> jedem Reiter einheitliche Leermeldung `filterEmpty` ersetzt und war danach nachweislich
> ungenutzt (`grep` fand keinen `t('logEmpty')`-Aufruf mehr) — entfernt statt als toter Rest
> stehen gelassen. **4 neue Sprachschlüssel** (`kilogTabBewertet`, `kilogTabArchiv`,
> `kilogTabWerkzeuge`, `filterMannschaftPh`), macht 251 − 1 + 4 = **254**, von `pruefe.py`
> Abschnitt 13 selbst nachgezählt, nicht wie im Plan angekündigt 255 — die Entfernung von
> `logEmpty` war im Plan als Konsequenz der vereinfachten Leermeldung beschrieben, die
> Zahl selbst aber nicht vorab genannt; hier berichtigt. Zwei bestehende Schlüssel
> (`filterStatusBewRichtig`/`filterStatusBewFalsch`) behalten ihren Namen, bekommen aber
> kürzere Werte („Richtig"/„Falsch" statt der langen Form) — kein Einfluss auf den Zähler.

---

### Punkt 72 — Mehrteiliges Redesign des KI-Log-Bereichs

→ **Schritt 1 — Struktur:** vier Reiter (Offen/Bewertet/Archiv/Werkzeuge) statt einer langen
  Seite. **Das ist Backlog-Punkt 71, gebaut am 4.9.2026 mit `beta.html` v19.8.15.**
→ **Schritt 2 — Karten einklappen:** Zweck (aus dem Auftrag zu Schritt 1 übernommen): auch
  innerhalb eines Reiters wird eine lange Liste bei wachsender Datenmenge unübersichtlich;
  eingeklappte Karten zeigen nur das Nötigste, bis angetippt. **🔴 GEBAUT am 4.9.2026,
  `beta.html` v19.8.16.**
→ **Schritt 3 — Optik/Logo:** noch nicht beauftragt, reine Idee. Kein Umfang bisher
  genannt.
→ **Kosten (Arbeitsregel G) für Schritt 3:** noch nicht geschätzt, dazu müsste erst ein
  Ansatz feststehen.

> **🔴 Schritt 2 GEBAUT am 4.9.2026 (Auftrag Ondo, `beta.html` v19.8.16).** Betrifft nur die
> drei KI-Log-Reiter Offen/Bewertet/Archiv (Punkt 71) — nicht die „Vorschläge"-Ansicht
> (heutige Tipps, wenige Einträge) und nicht das separate v18-Archiv (eigene, bereits
> kompakte Kartenform ohne `vorhersageKarte()`).
>
> **Geklärt, nicht vermutet: `mitKnoepfen` ist keine Kontextunterscheidung.** Alle vier
> Aufrufstellen von `vorhersageKarte(e, mitKnoepfen)` geprüft: Der zweite Parameter steuert
> ausschliesslich, ob Aktions-Knöpfe erscheinen (Nicht prüfen/Wieder prüfen/Löschen, die
> Markt-Knöpfe Richtig/Falsch) — dass die drei Reiter-Aufrufe zufällig dieselben sind, die
> auch `mitKnoepfen=true` tragen, ist eine Übereinstimmung der heutigen Aufrufstellen, keine
> Bedeutung des Parameters selbst. Deshalb ein neuer, dritter, ans Ende **angehängter**
> Parameter `einklappbar` — dasselbe Muster wie `kilogGefiltert()`s `mannschaft`-Parameter
> aus Punkt 71, rückwärtskompatibel: Der Aufruf der „Vorschläge"-Ansicht mit nur zwei
> Argumenten bleibt unverändert lauffähig.
>
> **Inhalt zerlegt in einen immer sichtbaren Kopf und einen nur aufgeklappt sichtbaren
> Rest.** Kopf: der bestehende Kopfblock (Spielname mit GEPARKT-/parkGrund-Abzeichen, Datum,
> Anpfiff, Gehirn-Symbol, Wettbewerb, Ergebnis-Tipp) unverändert, dazu — neu an diese Stelle
> vorgezogen, ihre Berechnung selbst bleibt unverändert — die `refEinigkeit`-Zeile („nicht
> einstimmig", Quellen-Hinweis) und der `refRohAbgleich()`-Widerspruchshinweis. Rest:
> Markt-Zeilen mit Prozentzahlen, BTTS-Wort-Zeile, Begründung, der tatsächliche Endstand
> (zu unterscheiden vom Ergebnis-Tipp, der im Kopf bleibt), die Knopf-Zeile. **Ehrlich
> benannt:** Weil die beiden Warn-Zeilen jetzt vor statt hinter dem aufklappbaren Teil
> stehen, ändert sich im aufgeklappten Zustand ihre Position gegenüber vorher — notwendige
> Folge davon, dass sie beim Einklappen sichtbar bleiben sollen. Am Inhalt der Markt-Zeilen,
> Prozentzahlen, Begründung und Knöpfe ändert sich nichts.
>
> **Natives `<details>`/`<summary>` statt eigener Klapplogik** — die bestehende
> `.card`-Formatierung ist eine reine CSS-Klasse ohne Bindung an ein Element und gilt
> unverändert weiter; der Browser liefert dabei von selbst den verlangten Pfeil, keine neue
> Optik. Der Auf-/Zu-Zustand liegt aber **nicht** allein im DOM: `render()` baut bei jeder
> Änderung irgendwo in der App das komplette `innerHTML` neu auf, ein rein natives
> `<details>` würde dabei bei jedem Rendern wieder zuklappen. Deshalb eine neue, reine
> Anzeigevariable `kilogAufgeklappt` (ein Objekt, Eintrags-Id als Schlüssel) — wie `kilogTab`
> nicht Teil von `state`, Standard leer (alles eingeklappt). Ein `ontoggle`-Handler
> (`kilogToggle()`) schreibt bei jedem Öffnen/Schliessen den tatsächlichen Zustand dorthin
> zurück, **ohne** `render()` aufzurufen — das Auf-/Zuklappen selbst löst kein komplettes
> Neuzeichnen aus. Ein gemeinsames Objekt genügt für alle drei Reiter, weil jede Id aus
> Punkt 71 belegt genau einem Reiter angehört.
>
> **Verifiziert:** `node --check` bestanden. Trockentest bestanden — **20 neue Prüfungen**
> an der echten, aus `beta.html` herausgeschnittenen Funktion `vorhersageKarte()` (kein
> Nachbau): eine Karte ohne Eintrag in `kilogAufgeklappt` hat kein `open`-Attribut · ein
> Eintrag erzeugt das `open`-Attribut · alle vier Warn-Markierungen (GEPARKT,
> parkGrund-Abzeichen, `refEinig2von3`-Zeile, `refWiderspruch`-Zeile) stehen im `<summary>`,
> nicht dahinter · Markt-Zeilen, Begründung, Endstand und die Knopf-Zeile stehen weiterhin im
> aufklappbaren Rest · ein Aufruf mit nur zwei Argumenten liefert weiterhin genau ein `<div>`,
> nicht `<details>` · der übergebene Eintrag bleibt nach mehreren Aufrufen bytegleich (reine
> Anzeigefunktion) · `kilogToggle()` schreibt den tatsächlichen `open`-Zustand korrekt
> zurück. **Die bestehenden 57 (Punkt 68), 19 (Punkt 69), 19 (Punkt 70) und 19 (Punkt 71)
> Prüfungen erneut ausgeführt, alle weiterhin bestanden** — keine Regression. `pruefe.py`:
> ALLES SAUBER. **Keine neuen Sprachschlüssel** (254 unverändert — der native Pfeil braucht
> keine Beschriftung).

---

### Punkt 73 — iOS-Datumsfelder im KI-Log-Filter

> **🔴 Der tatsächliche Fehler ist ein anderer als der bis zum 5.9.2026 verfolgte (Ondo,
> 6.9.2026, am echten iPhone beobachtet und mit Bildschirmfoto belegt).** Nicht die
> Zentrierung des Textes ist das Problem, sondern die Breite des Feldes: In
> `kilogFilterBlock()` (KI-Log, Filterkarte) **ragt das rechte der beiden Datumsfelder
> („bis") über den Kartenrand hinaus** und sitzt nicht in derselben Flucht wie die Felder
> darunter (Wettbewerb, Mannschaft, Alle). **Beobachtet bei LEEREN Feldern.** Die
> Zentrierungsregel aus v19.8.16 (Kandidat 1) hat damit ein anderes Problem behoben als das
> tatsächliche — sie bleibt stehen, sie schadet nicht, aber sie war nie die Antwort auf
> diesen Befund.

> **🔴 Untersucht und behoben am 4.9.2026.** Ursache: eine dokumentierte WebKit-Eigenheit —
> `input[type="date"]` rendert seinen sichtbaren Inhalt über ein eigenes, browser-internes
> Element (`::-webkit-date-and-time-value`), auf das `text-align` am `input` selbst nicht
> wirkt. Der dafür vorgesehene, seit Langem gebräuchliche und nebenwirkungsfreie CSS-Weg:
> eine eigene Regel auf genau dieses interne Element, `input[type="date"]::-webkit-date-and-time-value{text-align:center;}`.
> Ändert nichts an Wert, Verhalten oder Bedienung des Feldes, nur an der Textausrichtung; in
> Browsern ohne dieses interne Element wirkt sie einfach gar nicht (keine Fehlermeldung,
> kein Schaden). Keine gebastelte Notlösung, sondern die für dieses Problem vorgesehene
> Standardlösung — deshalb angewendet statt nur als bekannte Grenze dokumentiert.
> **Ehrliche Grenze der eigenen Prüfung (Art. 11):** Diese Umgebung hat keinen Safari-/
> WebKit-Renderer (nur Chromium ist vorinstalliert) — die tatsächliche, sichtbare Zentrierung
> auf einem echten iPhone lässt sich von hier aus nicht selbst beobachten, nur dass die Regel
> syntaktisch korrekt ist und nichts an der bestehenden Funktion der Felder ändert. Ondo
> wird gebeten, nach der Lieferung kurz zu bestätigen, ob die Zentrierung jetzt greift.
> **Verifiziert:** `node --check` bestanden. Keine automatisierte Prüfung möglich (reine
> Bildschirmdarstellung ohne eigene Logik). `pruefe.py`: ALLES SAUBER. Keine neuen
> Sprachschlüssel, kein Schnitt in der Messreihe.

> **🔴 ERNEUT GEÖFFNET am 5.9.2026 (Ondo, am echten Gerät geprüft).** Ondo bestätigt: Die
> Regel zeigt auf seinem echten iPhone **keine sichtbare Wirkung** — die Datumsfelder
> erscheinen weiterhin nicht zentriert, obwohl der Code syntaktisch korrekt ist und genau
> die dafür dokumentierte WebKit-Eigenschaft anspricht. **Ausdrücklich NICHT in dieser
> Sitzung untersucht oder neu gebaut** (Auftrag Ondo, reine Dokumentpflege) — als offene,
> wieder aufgemachte Fehlerstelle für den Nachfolgechat festgehalten. **Mögliche nächste
> Schritte, unbearbeitet, nur als Vorschlag:** Browser-/Seiten-Cache auf dem Gerät prüfen
> (die Regel könnte technisch korrekt ausgeliefert, aber durch eine alte zwischengespeicherte
> Fassung von `beta.html` nicht angekommen sein) · Platzbedarf des kleinen Kalender-Icons
> im Feld prüfen (`::-webkit-date-and-time-value` zentriert den Text, das native Icon selbst
> nimmt aber eigenen Platz ein und könnte den sichtbaren Eindruck trotz korrekt zentriertem
> Text wieder verschieben) · Unterschiede zwischen iOS-/Safari-Versionen (die Pseudo-Klasse
> ist nicht in jeder WebKit-Version gleich implementiert, möglich, dass Ondos iOS-Version
> sie anders behandelt oder ignoriert). **Keiner dieser Wege ist geprüft — reine Vorschläge,
> kein Befund.**

> **🔴 UNTERSUCHT UND KANDIDAT 2 GEBAUT am 6.9.2026 (Auftrag Ondo, `beta.html` v19.8.17).**
> Der Auftrag verlangte ausdrücklich, vor jeder Änderung nach einem strukturellen Unterschied
> zwischen der Filterkarte im KI-Log und der Exportkarte zu suchen, der erklären könnte, warum
> nur eine der beiden sichtbar überläuft. **Zwei Funde, beide mit Codezitat belegt
> (Arbeitsregel H):**
>
> **Fund A — die im Auftrag vermutete Ursache scheidet aus, weil ihre Voraussetzung nicht mehr
> stimmt.** Der Auftrag verortet `logExportBlock()` im Mehr-Tab und erwägt eine „abweichende
> Kartenbreite zwischen Wetten- und Mehr-Tab". **Seit v19.8.15 (Punkt 71) steht
> `logExportBlock()` nicht mehr im Mehr-Tab**, sondern im KI-Log-Reiter „Werkzeuge"
> (`beta.html`, einzige Aufrufstelle: `body = korrFBlock()+logExportBlock();` im Zweig
> `kilogTab==='werkzeuge'`). Der Mehr-Tab ruft `messExportBlock()` auf — und das hat **gar
> keine Datumsfelder**. Beide Datumsreihen liegen damit im selben Reiter, im selben Container
> `#view` innerhalb derselben `.wrap` (`max-width:700px`) und in derselben `.card`
> (`padding:15px`). **Es gibt keinen Breitenunterschied.** Die im Auftrag erwogene Erklärung
> ist damit nicht nur unbelegt, sondern ausgeschlossen.
>
> **Fund B — der einzige inhaltliche Unterschied zwischen den beiden Reihen ist der Feldwert,
> und er deckt sich genau mit Ondos Beobachtung „bei LEEREN Feldern".** `logExportBlock()`
> setzt `value="'+heute+'"` an **beiden** Feldern — sie sind nie leer. `kilogFilterBlock()`
> setzt `value="'+esc(kilogVon)+'"` bzw. `esc(kilogBis)`, und beide Variablen sind mit
> `var kilogVon='', kilogBis=''` initialisiert — die Filterfelder **starten leer** und bleiben
> es, bis Ondo etwas einträgt. Ein leeres `input[type="date"]` zeigt auf iOS statt eines Werts
> einen Platzhalter. **Als Vermutung gekennzeichnet, ausdrücklich nicht als Befund (Art. 11,
> Arbeitsregel H):** dass dieser Platzhalter breiter ausfällt als ein formatiertes Datum und
> so die intrinsische Mindestbreite des Feldes erhöht, ist eine begründete Annahme — diese
> Umgebung hat keinen WebKit-Renderer und kann keine Breite messen.
>
> **Zweitwirkung von Fund B, die auch erklärt, warum Kandidat 1 wirkungslos blieb — ebenfalls
> Vermutung, nicht Befund:** `::-webkit-date-and-time-value` ist das interne Element, das den
> **Wert** rendert. Bei leerem Feld gibt es keinen Wert; die Regel hätte dort nichts zu
> zentrieren. Das würde zusammenpassen mit dem, was Ondo am Gerät gesehen hat, beweist aber
> nichts.
>
> **Warum Fund B den Bau von Schritt 3 nicht ersetzt, sondern stützt.** Der Auftrag stellt
> Schritt 3 unter die Bedingung „nur wenn Schritt 2 keinen spezifischeren Fund ergibt". Fund B
> ist spezifischer als die im Auftrag erwogene Kartenbreite — er erklärt die Asymmetrie —,
> **führt aber zu keiner anderen Abhilfe**: Gegen eine zu grosse intrinsische Mindestbreite,
> gleich ob sie vom Platzhalter oder vom nativen Kalender-Icon herrührt, ist genau
> `minmax(0,1fr)` der Riegel. Deshalb ist Schritt 3 wie beauftragt ausgeführt, und Fund B ist
> hier festgehalten statt gebaut. **Keine ungefragte zusätzliche Änderung** (Art. 8) — es wäre
> naheliegend, den Filterfeldern einen Vorbelegungswert zu geben, damit sie nie leer sind; das
> ist ausdrücklich **nicht** getan, weil es das Verhalten des Filters ändern würde (ein
> vorbelegtes Datumsfeld filtert sofort) und nicht beauftragt ist.
>
> **Was gebaut ist, nur an dieser einen Stelle:** Die Datumsfeld-Reihe in `kilogFilterBlock()`
> ist von Flexbox auf CSS-Grid umgestellt — `display:grid;grid-template-columns:minmax(0,1fr)
> minmax(0,1fr);gap:10px` statt `display:flex;gap:10px`, die beiden Container-Divs ohne
> `flex:1`, die Inputs mit `width:100%;box-sizing:border-box;text-align:center` statt nur
> `min-width:0`. **`min-width:0` bleibt an den Container-Divs stehen** — ein Grid-Item hat von
> sich aus `min-width:auto` und könnte die Spalte sonst trotz `minmax(0,1fr)` aufblähen; der
> Auftrag verlangte nur den Wegfall von `flex:1`. Warum Grid stärker ist als der bisherige
> Weg: Bei Flexbox setzt `flex-basis` auf der Inhaltsbreite auf, `min-width:0` erlaubt das
> Schrumpfen nur, erzwingt es nicht; `minmax(0,1fr)` legt die Spaltenbreite dagegen fest,
> unabhängig vom Inhalt.
>
> **`logExportBlock()` ist bewusst NICHT mitgeändert** (Auftrag Schritt 4), aus zwei Gründen:
> Erstens sind seine Felder nach Fund B nie leer, und genau bei leeren Feldern ist der
> Überlauf gemeldet — dieselbe Ursache liegt dort also nicht belegt vor. Zweitens ist eine
> unveränderte Stelle die **Vergleichsgrundlage**: Meldet Ondo nach dieser Lieferung, dass die
> Filterkarte sitzt und die Exportkarte weiterhin nicht, ist das der Beleg, dass die
> Grid-Umstellung wirkt. Ohne einen unveränderten Kontrollwert wäre das nicht unterscheidbar.
>
> **Verifiziert:** `node --check` bestanden. **Trockentest bestanden — 30 Prüfungen, alle
> bestanden**, an der echten, aus `beta.html` im Wortlaut herausgeschnittenen Funktion
> `kilogFilterBlock()` (kein Nachbau), zusammen mit `logExportBlock()` als Kontrollwert: der
> Container ist Grid und trägt beide `minmax(0,1fr)` · kein `flex:1` und kein `display:flex`
> mehr in der Datumsreihe · beide Container-Divs behalten `min-width:0` · beide Inputs tragen
> `width:100%;box-sizing:border-box;text-align:center` · beide bleiben `type="date"` mit
> unveränderten Ids und `onchange`-Handlern · leerer wie gefüllter Filterzustand wird korrekt
> durchgereicht · Wettbewerb-, Mannschaft-, Zurücksetzen- und Zählerzeile unverändert · der
> `modus`-Parameter aus Punkt 71 wirkt unverändert (kein Status-Feld bei „offen", genau drei
> Optionen bei „bewertet") · die Ausgabe ist tag-balanciert · `logExportBlock()` trägt
> weiterhin `display:flex` und `flex:1;min-width:0` und **kein** Grid, seine Felder sind nie
> leer · der Filterzustand bleibt nach mehreren Aufrufen unverändert (reine Anzeigefunktion) ·
> zwei gleiche Aufrufe liefern identische Ausgabe · die Regel aus Kandidat 1 steht weiterhin
> im Dokument. **Ein Fehlschlag im ersten Lauf war ein Messfehler der Prüfung selbst** (das
> Ausschnittfenster schnitt das öffnende Container-Div ab) — vor der Änderung an der Prüfung
> die tatsächliche Ausgabe der Funktion angesehen und belegt, dass der Code richtig ist; die
> Prüfung wurde präziser gemacht, **nicht gelockert** (Fehlerart C6 vermieden).
> `pruefe.py` ohne Argument: ALLES SAUBER.
>
> **Bericht zur Trockentest-Frage des Auftrags: Keine bestehende Trockentest-Prüfung berührt
> diese Anzeigefunktion.** Auf `main` liegt überhaupt keine committete Trockentest-Datei — die
> 57 (Punkt 68), 19 (Punkt 69), 19 (Punkt 70), 19 (Punkt 71) und 20 (Punkt 72) Prüfungen waren
> nicht committete Ad-hoc-Skripte früherer Sitzungen und stehen nicht mehr zur Verfügung.
> `selbsttest.py` (Punkt 47) existiert, liegt aber **nur auf dem Branch `mistral`**, nicht auf
> `main`; es prüft Syntax, Sprachschlüssel-Abgleich und `marktUrteil` — **keine
> Anzeigefunktion**, `kilogFilterBlock()` kommt darin nicht vor. **Trotzdem ausgeführt, gegen
> den neuen Stand:** Syntaxprüfung bestanden, Rechenproben bestanden, **Sprachschlüssel-Abgleich
> fehlgeschlagen — und zwar vorbestehend, nicht durch diese Lieferung.** Gegenprobe gegen den
> unveränderten `origin/main`-Stand von `beta.html` gelaufen: **identisches Ergebnis**, also
> keine Regression. Ursache: Das Regex-Muster des Skripts erkennt in der heutigen `beta.html`
> nur 67 DE-, 67 FR- und 0 EN-Schlüssel statt der tatsächlichen 254 je Sprache — das Skript
> stammt aus einem älteren Stand und ist nie nachgeführt worden. **Dieselbe Art Werkzeuglücke
> wie in Punkt 66 und in den Funden der Fassungen 69, 70 und 73: der Prüfer prüft eine
> Schreibweise, nicht eine Tatsache.** Massgeblich bleibt `pruefe.py` Abschnitt 13, der die
> Schlüssel selbst zählt und Gleichheit über DE/FR/EN prüft. **Nur festgehalten, nichts daran
> geändert** — das Skript liegt auf `mistral`, und dieser Branch ist ohne ausdrücklichen
> Auftrag nicht anzufassen.
>
> **Nicht angetastet, wie im Auftrag verlangt:** `kilogGefiltert()`, `state`, die Datenhaltung,
> `logExportBlock()`, `messExportBlock()`, die CSS-Regel aus Kandidat 1. Keine neuen
> Sprachschlüssel (254 unverändert). Kein Schnitt in der Messreihe — reine Anzeigefunktion.
> `APP_VERSION` weiter 18.
>
> **🔴 Der Punkt bleibt OFFEN.** Dies ist ein Kandidat, keine bestätigte Lösung. Ondo wird
> gebeten, am echten iPhone zu prüfen, ob das „bis"-Feld jetzt innerhalb des Kartenrandes
> sitzt und in derselben Flucht wie die Felder darunter — **und dabei die Exportkarte im
> Reiter „Werkzeuge" mit anzusehen**, die als unveränderter Vergleichswert stehen geblieben
> ist. Vorlaeufig durch Kandidat 3 abgeloest, siehe unten — dieser Absatz bleibt als
> Codehistorie stehen, nicht rueckwirkend veraendert.

> **🔴 KANDIDAT 2 AM ECHTEN GERÄT GEPRÜFT UND WIDERLEGT, 6.9.2026 (Ondo, Bildschirmfoto
> belegt, v19.8.17 bereits über GitHub Pages ausgeliefert).** Kandidat 2 hat **weder das
> Herausragen noch ein zusätzlich beobachtetes Überlappen der beiden Felder behoben** — der
> zweite Fehlschlag in Folge bei einer Nebeneinander-Aufteilung, nach unterschiedlichen
> CSS-Mechanismen (Flexbox mit `min-width:0` in Kandidat 1/2-Vorstufe, dann Grid mit
> `minmax(0,1fr)` in Kandidat 2 selbst). **Die Erklärung aus Fund B (leeres Feld → breiterer
> Platzhalter → `minmax(0,1fr)` als Riegel) war damit nicht die vollständige oder nicht die
> richtige Erklärung** — rein rechnerisch hätte der Grid-Umbau die Spaltenbreite unabhängig
> vom Feldinhalt erzwingen müssen; dass er es sichtbar nicht tut, spricht für eine Ursache
> **unterhalb** der CSS-Boxberechnung.
>
> **Neue, weiterhin ausdrücklich ungeprüfte Vermutung:** iOS/WebKit zeichnet das eingebaute
> Kalender-Symbol samt Platzhalter/Wert des nativen `input[type="date"]` womöglich
> **unabhängig von der berechneten Spaltenbreite** — die Layout-Box wäre dann korrekt schmal
> berechnet, aber die sichtbare Zeichnung ignoriert das und malt in voller nativer Grösse.
> Das würde beide von Ondo beschriebenen Symptome gleichzeitig erklären (Überlappen, weil
> beide Felder in voller Grösse zeichnen; Herausragen, weil die Zeichnung einfach dort endet,
> wo der Platz zu Ende ist) — **nicht verifiziert, diese Umgebung kann das nicht rendern.**
>
> **🔴 KANDIDAT 3 GEBAUT am 7.9.2026 (Ondos eigene Wahl zwischen zwei vorgeschlagenen Wegen —
> `overflow:hidden` als kleiner Zusatz, oder die Felder untereinander statt nebeneinander;
> Ondo hat sich für Letzteres entschieden), `beta.html` v19.8.18.** Die Datumsfeld-Reihe in
> `kilogFilterBlock()` steht jetzt **untereinander statt nebeneinander** — jedes Feld ein
> eigener Block, das zweite mit `margin-top:10px`, genau das Muster, das die Felder
> Wettbewerb/Mannschaft in derselben Karte bereits benutzen. Kein eigenes `width` mehr am
> Input nötig: `input,select{width:100%}` gilt bereits global (`beta.html` Zeile 33), wie bei
> den Feldern darunter auch. `min-width:0` an den Containern ist entfallen — ausserhalb eines
> Flex-/Grid-Kontexts ohne Wirkung, dieselbe Vereinfachung wie beim Rest der Karte.
> **Warum das strukturell sicherer ist als Kandidat 1/2:** Beide vorigen Kandidaten haben
> versucht, zwei Felder verlässlich auf eine gemeinsame Zeile mit fester Breitenteilung zu
> zwingen — das ist genau die Konstellation, in der eine native Kontrolle mit eigenem
> Platzbedarf mit ihrem Nachbarn kollidieren kann. Bei einer Zeile je Feld gibt es **keinen
> Nachbarn mehr, mit dem ein Feld um Breite konkurrieren müsste**, und die Kartenbreite bietet
> deutlich mehr Raum als ein einzelnes Datumsfeld braucht — ein Überlappen ist damit
> geometrisch ausgeschlossen, ein Herausragen nur noch denkbar, wenn ein einzelnes Feld breiter
> wäre als die ganze Karte, was bei keinem der bisherigen Funde beobachtet wurde.
> **Sichtbare Änderung, keine verborgene Fehlerbehebung:** Die Filterkarte wird zwei Zeilen
> höher als vorher — Ondo hat diesen Weg ausdrücklich gewählt, in Kenntnis dieser Folge.
> **`logExportBlock()` weiterhin bewusst NICHT mitgeändert**, aus demselben Grund wie bei
> Kandidat 2: Es ist die einzige Stelle, die seit v19.8.14 durchgehend unverändert blieb und
> damit die einzige verlässliche Vergleichsgrundlage für Ondos nächste Prüfung am Gerät.
> **Verifiziert:** `node --check` bestanden. **Trockentest bestanden — 32 Prüfungen, alle
> bestanden**, an der echten, aus `beta.html` im Wortlaut herausgeschnittenen
> `kilogFilterBlock()`, mit `logExportBlock()` weiterhin als Kontrollwert: kein `display:grid`,
> kein `display:flex` und kein `grid-template-columns` mehr in der Datumsreihe · kein
> `min-width` mehr an den Containern · das Von-Feld steht strukturell vor dem Bis-Feld, jedes
> in einem eigenen Block, der zweite mit `margin-top:10px` · beide Inputs ohne eigenes
> `width`/`box-sizing`, `text-align:center` bleibt erhalten · beide bleiben `type="date"` mit
> unveränderten Ids und `onchange`-Handlern · leerer wie gefüllter Filterzustand wird korrekt
> durchgereicht · Wettbewerb-, Mannschaft-, Zurücksetzen- und Zählerzeile unverändert · der
> `modus`-Parameter aus Punkt 71 wirkt unverändert, auch im Modus „bewertet" stehen die Felder
> untereinander · die Ausgabe ist tag-balanciert · `logExportBlock()` bleibt unverändert bei
> `display:flex` und `flex:1;min-width:0`, weiterhin nebeneinander · der Filterzustand bleibt
> nach mehreren Aufrufen unverändert, zwei gleiche Aufrufe liefern identische Ausgabe · die
> CSS-Regel aus Kandidat 1 steht weiterhin unverändert im Dokument. `pruefe.py` ohne Argument:
> ALLES SAUBER. Keine neuen Sprachschlüssel (254 unverändert). Kein Schnitt in der Messreihe —
> reine Anzeigefunktion. `APP_VERSION` weiter 18.
>
> **🔴 Der Punkt bleibt weiterhin OFFEN.** Auch das ist ein Kandidat, keine bestätigte Lösung —
> die dritte Vermutung in Folge, wieder ohne die Möglichkeit, sie hier selbst zu prüfen. Ondo
> wird gebeten, am echten iPhone zu bestätigen, ob die Datumsfelder jetzt innerhalb der Karte
> bleiben, ohne sich zu überlappen — und, falls auch das nicht wirkt, festzuhalten, ob das
> Symptom sich verändert hat (z. B. ragt jetzt gar nichts mehr heraus, aber der Text bleibt
> unlesbar, oder Ähnliches), weil das die nächste Vermutung eingrenzen würde. Der zweite,
> nicht gewählte Weg (`overflow:hidden` als kleinerer Zusatz statt der Umstellung auf
> untereinander) bleibt unverbraucht, falls Kandidat 3 ebenfalls nicht wirkt oder Ondo das
> Aussehen zweizeiliger Felder nicht behalten möchte. Ebenfalls unverbraucht bleibt der
> Cache-Verdacht aus der Wiedereröffnung vom 5.9.2026 — er ist bis heute weder geprüft noch
> ausgeschlossen.

> **🔴 KANDIDAT 3 AM ECHTEN GERÄT GEPRÜFT UND WIDERLEGT, 7.9.2026 (Ondo, drei Bildschirmfotos
> belegt, v19.8.18 über GitHub Pages ausgeliefert).** Auch die Umstellung auf untereinander
> hat das Überlaufen nicht behoben — **dritter Fehlschlag in Folge**, nach drei verschiedenen
> CSS-Mechanismen (Flexbox, Grid, Blockstapel). Ondos eigene Nachfrage war der entscheidende
> Hinweis: „Warum die Grösse nicht auf die von Wettbewerb (Teiltext) und Mannschaft (Teiltext)
> gleichsetzen?"
>
> **Nachgeprüft, mit Codezitat (Arbeitsregel H) — zwei Funde:**
> 1. **Es gibt keine versteckte CSS-Regel, die das erklären könnte.** Das gesamte Stylesheet
>    enthält für `input[type="date"]` nur zwei Regeln: die globale `input,select{width:100%;
>    …}` (Zeile 33, gilt für **alle** Inputs gleichermassen) und
>    `input[type="date"]::-webkit-date-and-time-value{text-align:center;}` aus Kandidat 1
>    (betrifft nur die Textausrichtung, nicht die Breite). Keine dritte, spezifischere Regel
>    überschreibt die Breite nur bei Datumsfeldern.
> 2. **Kandidat 3 hatte die Behandlung bereits exakt gleichgesetzt.** Die Datumsfelder tragen
>    seit v19.8.18 kein eigenes `width` mehr, genau wie `#kilogWettbewerb`/`#kilogMannschaft` —
>    beide Feldarten erben ausschliesslich dieselbe globale Regel, in derselben Karte, in
>    derselben Struktur (`<div><label>…</label><input…/></div>`). **Trotzdem überläuft nur das
>    Datumsfeld.** Das ist kein Vermutungsfund mehr, sondern ein direkter Vergleich: Die
>    einzige verbliebene Variable zwischen einem funktionierenden und einem nicht
>    funktionierenden Feld in derselben Karte, mit identischer CSS-Behandlung, ist das
>    Attribut `type="date"` selbst.
>
> **Was das bedeutet:** Nicht unsere CSS ist falsch — Safaris eigene, browserinterne
> Darstellung des nativen Datumsfelds ignoriert die von uns gesetzte `width:100%`
> offensichtlich für ihre eigene minimale Breite (Kalender-Symbol plus Platzhalter/Wert). Das
> ist ein bekanntes Verhaltensmuster bei nativen Formularelementen: Browser geben solchen
> Elementen oft eine eigene, interne `min-width`, die eine Autoren-`width`-Angabe allein nicht
> aussticht — dagegen hilft nur ein **eigenes, explizites `min-width:0` am `<input>` selbst**.
> **Das wurde bisher nie versucht:** Kandidat 2 setzte `min-width:0` nur an der umschliessenden
> Spalte (dem Grid-Item), nie am Input; Kandidat 3 hat `min-width:0` überall entfernt, weil es
> ausserhalb von Flex/Grid als wirkungslos eingeschätzt wurde — genau diese Einschätzung war
> vermutlich der Fehler, wenn die Ursache tatsächlich eine browsereigene `min-width` direkt am
> Element ist, nicht am umschliessenden Layout.
>
> **Kandidat 4, vorgeschlagen, NICHT gebaut:** `min-width:0` direkt an beiden
> `<input type="date">`-Elementen ergänzen, sonst nichts an Kandidat 3 verändern (Struktur,
> `width:100%` aus der globalen Regel, `text-align:center` bleiben). Eine einzelne, kleine,
> risikoarme Ergänzung — keine Rückkehr zu Grid oder Flex. **Zweiter, nicht ausgeschlossener
> Weg:** `overflow:hidden` an den Feld-Containern (aus Kandidat 3s eigener Vorlage weiterhin
> unverbraucht) — würde eine überschiessende Zeichnung abschneiden, statt sie zu verhindern;
> Risiko: bei sehr wenig Platz könnte der sichtbare Text selbst beschnitten wirken.
> **Dritter, deutlich grösserer Weg, nur benannt:** Den nativen Datumspicker ganz ersetzen
> (z. B. durch reinen Text mit eigener Validierung oder zwei `<select>`-Felder) — würde das
> Problem an der Wurzel umgehen, ist aber ein echter Eingriff in Bedienung und Verhalten, kein
> reiner Layout-Fix mehr, und deutlich teurer.
>
> **🔴 Nicht ungefragt weitergebaut.** Nach drei Fehlschlägen in Folge, jeder ohne die
> Möglichkeit, ihn vor der Auslieferung selbst zu prüfen, wartet Claude diesmal auf Ondos
> Entscheidung, bevor ein vierter Versuch geliefert wird — Kandidat 4 ist vorgeschlagen, aber
> **nicht** gebaut. **Kein Codeaufwand in dieser Lieferung**, `beta.html` bleibt v19.8.18.

> **🔴 KANDIDAT 4 GEBAUT am 7.9.2026 (auf Ondos eigenen Vorschlag — genau der vorgeschlagene
> Weg, ohne Abweichung), `beta.html` v19.8.19.** Einzige Änderung gegenüber Kandidat 3:
> `min-width:0` steht jetzt direkt an beiden `<input type="date">`-Elementen selbst
> (`style="min-width:0;text-align:center"`), nicht mehr nur — wie in Kandidat 2 — an einer
> umschliessenden Spalte, und nicht mehr — wie in Kandidat 3 — nirgends. Struktur, Reihenfolge,
> `width` (aus der globalen Regel), `text-align:center` und alles andere aus Kandidat 3
> unverändert. `logExportBlock()` weiterhin bewusst unverändert, als Kontrollwert.
>
> **Verifiziert:** `node --check` bestanden. **Trockentest bestanden — 29 Prüfungen, alle
> bestanden**, an der echten, im Wortlaut aus `beta.html` herausgeschnittenen
> `kilogFilterBlock()`, mit `logExportBlock()` weiterhin als Kontrollwert: beide Inputs tragen
> `min-width:0` direkt am Element · `text-align:center` bleibt erhalten · kein `display:grid`
> mehr, wie zuvor · Von-Feld steht strukturell vor Bis-Feld, beide in eigenen Blöcken, der
> zweite mit `margin-top:10px` · beide bleiben `type="date"` mit unveränderten Ids und
> `onchange`-Handlern · leerer wie gefüllter Filterzustand wird korrekt durchgereicht ·
> Wettbewerb-, Mannschaft-, Zurücksetzen- und Zählerzeile unverändert · der `modus`-Parameter
> aus Punkt 71 wirkt unverändert, auch im Modus „bewertet" tragen beide Felder `min-width:0` ·
> die Ausgabe ist tag-balanciert · `logExportBlock()` bleibt unverändert bei `display:flex` und
> `flex:1;min-width:0` · der Filterzustand bleibt nach mehreren Aufrufen unverändert, zwei
> gleiche Aufrufe liefern identische Ausgabe · die CSS-Regel aus Kandidat 1 steht weiterhin
> unverändert im Dokument. **Ein Fehlschlag im ersten Lauf war erneut ein Messfehler der
> Prüfung selbst** (eine zu strikte Positionsannahme, nicht die tatsächliche Struktur betreffend)
> — vor der Korrektur an der tatsächlichen Ausgabe belegt, die Prüfung präziser gemacht statt
> gelockert (Fehlerart C6 vermieden). `pruefe.py` ohne Argument: ALLES SAUBER.
>
> **🔴 Rücksetz-Regel vorab vereinbart, Ondos eigene Vorgabe: „Wenn es nicht klappt, dann
> alles zurücksetzen auf den ursprünglichen Stand."** Damit ist für den Fall eines vierten
> Fehlschlags bereits jetzt entschieden, was zu tun ist — kein weiterer Rückfrage-Zyklus nötig.
> **„Ursprünglicher Stand" ist damit festgelegt als:** die Flexbox-Struktur, die
> `kilogFilterBlock()`s Datumsfeld-Reihe vor Backlog-Punkt 73 hatte und die `logExportBlock()`
> bis heute unverändert trägt — `display:flex;gap:10px` am Container, `flex:1;min-width:0` an
> den beiden Feld-Divs, `min-width:0;text-align:center` an den Inputs. **Ausdrücklich NICHT
> zurückgesetzt würde dabei** die CSS-Regel aus Kandidat 1
> (`::-webkit-date-and-time-value{text-align:center;}`) — sie ist harmlos, hat nie eine
> Nebenwirkung gezeigt und war nie Teil des Überlauf-Problems. Meldet Ondo, dass Kandidat 4
> ebenfalls nicht wirkt, wird diese Rücksetzung ohne weitere Rückfrage ausgeführt, und Punkt 73
> geht dann in die grössere, nicht mehr reine Layout-Frage über (nativen Datumspicker ersetzen
> oder `overflow:hidden` als letzter, noch unversuchter kleiner Schritt).
>
> **Keine neuen Sprachschlüssel** (254 unverändert). **Kein Schnitt in der Messreihe.**
> `APP_VERSION` weiter 18. **🔴 Der Punkt bleibt weiterhin OFFEN** — die vierte Vermutung in
> Folge, wieder ohne die Möglichkeit, sie hier selbst zu prüfen.

> **🔴 KANDIDAT 4 AM ECHTEN GERÄT GEPRÜFT UND WIDERLEGT, 7.9.2026 (Ondo, zwei Bildschirmfotos
> belegt, v19.8.19 über GitHub Pages ausgeliefert) — VIERTER FEHLSCHLAG IN FOLGE.** Auch
> `min-width:0` direkt am `<input>` hat den Überlauf nicht behoben. Ondos eigener Auftrag,
> unmittelbar und ohne weitere Rückfrage: „Zurücksetzen."
>
> **🔴 ZURÜCKGESETZT am 7.9.2026, `beta.html` v19.8.20 — nach der vorab vereinbarten
> Rücksetz-Regel, ohne neuen Rückfrage-Zyklus.** `kilogFilterBlock()`s Datumsfeld-Reihe trägt
> jetzt wieder exakt den Aufbau, den sie vor Backlog-Punkt 73 hatte: `display:flex;gap:10px`
> am Container, `flex:1;min-width:0` an beiden Feld-Divs, `min-width:0;text-align:center` an
> beiden Inputs — **byte-für-byte derselbe Aufbau wie `logExportBlock()`s seit v19.8.14
> unveränderte Datumsreihe**, nur mit den eigenen Ids, `onchange`-Handlern und Werten. Alle
> vier Kandidaten (Zentrierung/v19.8.16, Grid/v19.8.17, untereinander/v19.8.18,
> `min-width:0` am Input/v19.8.19) sind damit rückgängig gemacht. **Bewusst NICHT
> zurückgesetzt:** die CSS-Regel aus Kandidat 1
> (`input[type="date"]::-webkit-date-and-time-value{text-align:center;}`) — sie war nie Teil
> des Überlauf-Problems, hat nie eine Nebenwirkung gezeigt, und Rückgängigmachen hätte hier
> nur ein zusätzliches, unbeteiligtes Detail verändert.
>
> **Ehrlich benannt: Der ursprüngliche Fehler besteht damit wieder** — das rechte Datumsfeld
> ragt bei leeren Feldern über den Kartenrand, genau wie vor dem ersten Auftrag zu Punkt 73
> am 4.9.2026. Das ist keine neue Regression, sondern die bewusste Rückkehr zum Ausgangspunkt,
> nachdem vier unterschiedliche, unabhängig begründete CSS-Ansätze am echten Gerät alle
> gescheitert sind.
>
> **Verifiziert:** `node --check` bestanden. **Trockentest bestanden — 25 Prüfungen, alle
> bestanden**, an der echten, im Wortlaut aus `beta.html` herausgeschnittenen
> `kilogFilterBlock()`, mit `logExportBlock()` als Kontrollwert — darunter, als direktester
> Beleg: Die Datumsreihe ist nach Normalisierung von Id, `onchange` und `value` **byte-genau
> identisch** mit `logExportBlock()`s Reihe. `pruefe.py` ohne Argument: ALLES SAUBER.
>
> **Kein fünfter CSS-Versuch ohne neuen Auftrag** — wie vorab vereinbart. **Zwei Wege bleiben
> unverbraucht, falls Ondo das Thema erneut aufnehmen möchte:** `overflow:hidden` an den
> Feld-Containern (nie ausprobiert, würde eine überschiessende Zeichnung abschneiden statt sie
> zu verhindern) · den nativen Datumspicker ganz ersetzen (grösserer Eingriff in Bedienung,
> nicht nur Layout). **Kein Eingriff an `kilogGefiltert()`, `state` oder der Datenhaltung.**
> Keine neuen Sprachschlüssel (254 unverändert). Kein Schnitt in der Messreihe. `APP_VERSION`
> weiter 18.

---

### Punkt 65 — Harte Leselängen-Grenze im Chat-Bereich bei rund 120.000 Zeichen

Ein Raw-Link-Abruf im Chat-Bereich liefert nicht die ganze Datei, sondern bricht **exakt bei 120.000 Zeichen** ab — kein ungefährer Rand, eine feste Grenze. Zweifach geprüft: derselbe Abbruch an derselben Stelle, mit zwei verschieden angehängten Zahlen zum Umgehen der Zwischenspeicherung (Backlog-Punkt 53, Fund vom 22.8.).

**Betroffen ist der Backlog selbst**, eines der vier Pflichtdokumente: 150.591 Zeichen — **rund ein Fünftel fehlt** bei einem Abruf im Chat-Bereich, ohne dass eine Fehlermeldung erscheint. Nachgemessen über alle Commits: Der Backlog lag am 27.8.2026 abends bei 119.812 Zeichen, knapp unter der Grenze. **Mit Fassung 48 am 28.8.2026 (127.660 Zeichen) ist er darüber, und jede weitere Fassung seither noch weiter darüber.**

Auch betroffen, ausserhalb der Pflichtlektüre: `CHRONIK-2026-08.md` (164.036 Zeichen), `BACKLOG-ARCHIV.md` (122.003), `archiv/PROJEKT-STATUS.md` (199.347), `beta.html` (148.695 — wird ohnehin nicht ganz gelesen, siehe Ausnahme in `STAND.md`). `STAND.md`, `Blueprint.md` und `Ondo-Core-Architektur.md` liegen mit 60.896 / 43.501 / 11.302 Zeichen deutlich darunter.

→ **Nicht betroffen: der Code-Bereich.** Eine Sitzung dort liest Dateien direkt aus dem Repository, nicht über das Abrufwerkzeug des Chat-Bereichs — die Grenze tritt dort nicht auf. Gefunden hat sie folgerichtig eine Code-Sitzung, nicht ein Chat.
→ **Folge, solange nichts entschieden ist:** Jede Chat-Übergabe muss den fehlenden Teil eigens erkennen und nachliefern, wie am 29.8.2026 bei Chat 27 geschehen — sonst arbeitet ein neuer Chat mit einem Fünftel weniger Pflichtlektüre, ohne es zu merken.

**Drei Wege, mit Kosten (Arbeitsregel G):**
→ **A — Ganze Datei als Anhang hochladen.** Umgeht das Abrufwerkzeug, bewährtes Verfahren seit dem 3.8. Kosten: rund 150 KB Speicher in der jeweiligen Sitzung, bei jeder künftigen Übergabe erneut.
→ **B — Nur den fehlenden Teil gezielt nachliefern**, mit vorher gemessener, überlappender Nahtstelle. Kosten: gering (rund 30 KB), aber Handarbeit bei jeder betroffenen Übergabe, kein struktureller Fix.
→ **C — Backlog kürzen**, nach dem Vorbild von Punkt 18: Die gestapelten Abschnitte „Was Fassung N ändert" (48.553 Zeichen, knapp ein Drittel der Datei) ins Archiv verschieben. Kosten: eine Code-Sitzung, kein Geld. **Zwei Haken:** `BACKLOG-ARCHIV.md` liegt mit 122.003 Zeichen selbst schon über der Grenze — das Ziel wäre auch nicht vollständig lesbar. Und der maschinelle Verlustbeweis für den Backlog ist seit dem 27.8. übersprungen (Punkt 52, seit 30.8.2026 in `BACKLOG-ARCHIV.md`); eine neue Trennung bräuchte eine neue Vergleichsgrundlage, sonst gäbe es keinen Beweis, dass nichts verlorengeht.

→ **🔴 DRITTE BESTÄTIGUNG UND RÜCKFALL, 2.9.2026 — die Grenze ist wieder überschritten.** Bei der Übergabe an den Nachfolgechat brach der Backlog-Abruf erneut ab. **Der Nachfolger hat es von selbst gemeldet**, ohne danach gefragt worden zu sein, und den letzten empfangenen Text im Wortlaut genannt: `| **Wie un` — die Zeile nach dem „Fail Safe"-Eintrag in der Tabelle „Für Blueprint und Ondo-Core vorgemerkt". **Nachgemessen in der Code-Sitzung, nicht geschätzt:** Diese Stelle liegt bei **exakt Zeichen 120.000**. Damit ist die feste Grenze zum dritten Mal unabhängig belegt, diesmal mit einer von aussen gemeldeten und im Repo nachgerechneten Bruchstelle. **Der Backlog stand zu diesem Zeitpunkt bei 132.289 Zeichen — 12.289 darüber, rund ein Zehntel fehlte.** Ursache des Rückfalls: Weg C (Fassung 60) hatte den Backlog auf 108.699 Zeichen gebracht; die Fassungen 61 bis 69 haben ihn wieder darüber wachsen lassen, vor allem durch ausführliche Punkte, die im Haupttext stehen bleiben (genau der Fund, der in Fassung 60 schon benannt und nicht behoben wurde). **Weg C wirkt also, hält aber nicht** — er verschafft Luft, ohne die Ursache zu beseitigen. Der fehlende Rest ist nach Weg B nachgeliefert worden (12.299 Zeichen mit überlappender Nahtstelle). **Keine Entscheidung, kein neuer Weg** — nur der Beleg, dass die Wahl zwischen A, B und C ansteht, und dass B bei jeder Übergabe erneut Handarbeit kostet.
→ **Empfehlung Claude: B für die jeweils nächste anstehende Übergabe, C als spätere, von Ondo zu entscheidende Strukturfrage.** B behebt nichts dauerhaft, ist aber sofort verfügbar und günstig. C behebt die Ursache, ist aber nicht so dringend, dass sie vorgezogen werden müsste.
→ **Kein Schnitt in der Messreihe, kein Eingriff in `beta.html`.** Reine Dokument- und Arbeitsablauffrage.

> **🔴 ENTSCHIEDEN am 11.9.2026 (Ondo): Weg C, aber als stehende Regel statt Einmalaktion.**
> Genau der 2.9.2026 belegte Rückfall („Weg C wirkt, hält aber nicht") ist damit ausdrücklich
> adressiert — eine Regel im Dokument selbst (Regel 5, Abschnitt „Regeln für dieses
> Dokument") verschiebt jetzt bei jeder künftigen Lieferung automatisch den sechstältesten
> Fassungsabschnitt ins Archiv, ohne dass jemand erneut daran denken muss. Sofort angewendet:
> 28 Abschnitte (87 bis 60) verschoben, Backlog von 269.086 auf 192.220 Zeichen.
> **Die zwei ursprünglich genannten Haken bleiben unverändert bestehen, hier nicht gelöst:**
> `BACKLOG-ARCHIV.md` liegt selbst über der Grenze (jetzt noch weiter darüber), und ein
> automatischer Verlustbeweis für die Verschiebung fehlt weiterhin — beides wie beim
> ursprünglichen Weg C am 30.8.2026. **Wege A und B bleiben für den Chat-Bereich weiterhin
> nötig**, solange der Backlog selbst über der 120.000-Zeichen-Grenze liegt — Regel 5 senkt
> das Wachstum, behebt die Grenze selbst nicht.

---

---

### Punkt 66 — `pruefe.py` prüft Querverweise auf Existenz, nicht auf Fundort-Angabe

→ **Belegt:** ChatGPTs Gegenlesen zu PR #1 fand vier solche Stellen (Backlog); eine anschliessende vollständige Nachsuche über Backlog, `STAND.md` und Blueprint fand **26 weitere**, darunter fünf allein zu Punkt 47 — beim ersten Durchgang komplett übersehen, obwohl dieselbe Sorgfalt galt. Alle 30 sind mit Fassung 62 nachgetragen (gezählt an der tatsächlichen Zeilenzahl mit der neuen Fundort-Angabe, nicht geschätzt).
→ **Warum das keine Kleinigkeit ist:** Ein Prüflauf, der „ALLES SAUBER" meldet, obwohl Fundort-Angaben fehlen, erzeugt genau die falsche Sicherheit, vor der Fehlerart C6 warnt — der Prüfer prüft nur, was er zu prüfen gelernt hat, nicht das eigentliche Problem.
→ **Vorschlag, nicht gebaut:** Abschnitt 3 könnte zusätzlich prüfen, ob ein Verweis auf einen ausschliesslich im Archiv stehenden Punkt in unmittelbarer Nähe (gleicher Satz oder gleiche Zeile) einen Hinweis auf `BACKLOG-ARCHIV.md` oder das Wort „archiviert" trägt. Nicht trivial: Der Prüfer bräuchte eine Regel dafür, wie nah „in unmittelbarer Nähe" sein muss, und liefe sonst Gefahr, selbst wieder nur eine formale Bedingung zu prüfen statt der eigentlichen Verständlichkeit.
→ **Kosten:** eine Codeänderung an `pruefe.py`, die vermutlich neue eigene Randfälle mitbringt (z. B. mehrere Punktnummern im selben Satz, wie in mehreren der jetzt gefundenen Stellen). Nicht jetzt zu bauen — erst wenn eine zweite, unabhängige Archivierung zeigt, ob das Problem wiederkehrt oder ob die manuelle Nachsuche ausreicht (Arbeitsregel D: ein Einzelfall beweist keine Notwendigkeit).
→ **🔴 Ergänzung 30.8.2026, Fassung 63 — die manuelle Nachsuche selbst stösst nachweislich an Grenzen:** Trotz der als „vollständig" bezeichneten Nachsuche zu Fassung 62 fand Ondo beim eigenen Gegenlesen noch eine 31. Stelle (`STAND.md`, „Beta zuvor: v19.8.3" — Punkt 2 ohne Fundort). Bei der daraufhin verlangten erneuten, unabhängigen Suche in `Blueprint.md` fand die Code-Sitzung dabei einen eigenen Fehler in ihrer ersten Suchmethode: Das verwendete Muster erkannte Genitiv-Formen wie „Punkt 51s" nicht, weil zwischen einer Ziffer und einem folgenden Buchstaben keine Wortgrenze liegt. **Folgenlos in diesem Fall** — jede so verpasste Stelle stand zufällig im selben Satz wie eine bereits korrekte Angabe —, aber ein zweiter, unabhängiger Beleg dafür, dass Mensch und Ad-hoc-Skript bei drei Dokumenten und zehn Nummern beide je eigene, unterschiedliche Lücken übersehen. **Stützt den oben genannten Vorschlag stärker, als ein Einzelfall es könnte — bleibt aber aus denselben Kostengründen unentschieden.**

---

### Punkt E — „Prüfen statt suchen"

> **🔴 GEBAUT am 27.8.2026:** Zwei Änderungen am Schiedsrichter-Auftragstext in `beta.html` (v19.8.3). Erstens die eigentliche Umformulierung von ChatGPT: Wettbewerb wird jetzt an den Schiedsrichter mitgegeben (vorher nur Spielname, Datum, Anpfiff), und der Auftrag beginnt mit „Deine Aufgabe ist BESTAETIGEN, nicht frei suchen" — ein Ergebnis zählt nur, wenn Wettbewerb, Datum und beide Teams übereinstimmen, sonst „nicht_gefunden". Zweitens Geminis Ergänzung vom 8.8.: eine vierte Regel in der Fehlerliste, die ein torloses 0:0 ausdrücklich von einer Verlegenheitsantwort abgrenzt — Ziffern nur bei konkret bestätigtem 0:0. **Ondos Auflage:** Funktioniert es nicht, wird eine andere Lösung gesucht oder der Schritt rückgängig gemacht.
> **Weiterhin gültig (Claude, Art. 14):** Das senkt die Wahrscheinlichkeit erfundener Ergebnisse, schliesst sie nicht aus. Ob es wirkt, zeigt erst der nächste Prüflauf.

→ **ChatGPT widerspricht** und antwortet auf dieselbe Frage „nein, ohne externe Quelle nicht". **Die Prüfer sind hier uneins.**
→ **Einordnung Claudes (Art. 14):** Geminis Formulierung trennt Zustand und Ergebnis und ist dadurch eine echte Verbesserung. **Sie beseitigt die neunte Fehlerart nicht.** Ein Modell, das ein Ergebnis erfindet, kann ebenso gut den Status erfinden. Sie senkt die Wahrscheinlichkeit, sie schliesst nichts aus.
→ **Kein Schnitt in der Messreihe:** Der Punkt ändert den Auftragstext des **Schiedsrichters**, nicht den der Gehirne. Arbeitsregel J greift hier nicht — dieselbe Begründung wie bei Punkt 26.
→ **Prüfbar wäre er:** Ein erfundenes 0:0 fällt heute nicht auf, weil Halbzeit 0:0 zu Endstand 0:0 passt. Mit Status-Kennzeichnung gäbe es zum ersten Mal ein Feld, dessen Fehlen auffällt.
→ **Status: entscheidungsreif. Ondo entscheidet, ob gebaut wird. Beide Prüfer raten, jetzt nichts zu bauen, sondern erst die Entscheidungen festzuhalten.**

→ **Beide Prüfer, 4.8.: „Prüfen statt suchen trifft den Kern."** Die Aufgabe zu schärfen ist mächtiger, als ein größeres Modell auf einen unscharfen Auftrag zu werfen. Nach der Rücknahme von 0a ist E der einzige verbliebene Ansatz gegen erfundene Ergebnisse.
→ **🔴 Berichtigt (27.8., Fehlerart C4 — Widerspruch im selben Dokument):** Hier stand weiterhin „Offene Rückfrage von Gemini, bisher unbeantwortet" — das war seit dem 8.8. nicht mehr richtig, siehe die Notiz „NICHT MEHR BLOCKIERT" oben: Gemini hat die eigene Rückfrage selbst beantwortet (Zustand vor Ziffer). Die Frage ist damit **beantwortet, nicht mehr offen** — was fehlt, ist Ondos Entscheidung, ob Geminis Antwort (gegen ChatGPTs Widerspruch) übernommen wird. Hängt zusammen mit ChatGPTs offener Frage vom 30.7.: Darf der Schiedsrichter überhaupt selbst Ergebnisse lesen, oder nur verifizierte Fakten bewerten? Diese Frage gehört in den Blueprint.
→ *Warum es drei Tage unentdeckt blieb: Der Beschluss stand nur im Blueprint-Protokoll, nie im Backlog. Genau der Fall, gegen den Arbeitsregel F gemacht wurde.*

---

### Punkt 0b — Widersprüche messen statt korrigieren

→ *Wiederaufnahme nach Test A.* Test A ist am 5.8. abgeschlossen; die Voraussetzung war damit erfüllt.

> **🔴 Widerspruch im Punkt selbst behoben (7.9.2026, gefunden von Chat 29 beim Beantworten
> der Frage — die Kopfzeile sagte „zurückgestellt", der Schlusssatz „Entscheidung Ondos steht
> aus", ein Fehlerart-C4-Fall, den `STAND.md`s Entscheidungstabelle bereits als offen benannt
> hatte).** Ondo hat entschieden: **ja, wieder aufnehmen.**
>
> **Neuer Fund, mit Codezitat, bevor gebaut wird (Arbeitsregel H):** Der ursprüngliche Grund
> für die Zurückstellung — Punkt A, die Ambiguität der Frage „beide treffen" — ist **inzwischen
> für genau diesen Markt behoben.** Bis v19.8.0 wurde die BTTS-Behauptung aus dem getippten
> Ergebnis **abgeleitet**, statt das Gehirn direkt zu fragen; das erzeugte Widersprüche, die
> nicht am Gehirn lagen, sondern an unserer eigenen Ableitungslogik (belegt in
> `Ondo-Core-Architektur.md`, Abschnitt 1b, als einer von zwei dokumentierten Verstössen gegen
> die Drei-Ebenen-Trennung). **Seit v19.8.0 wird das Gehirn beim Markt „beide treffen" direkt
> gefragt** — für diesen Markt misst eine Widerspruchsquote jetzt wieder etwas Echtes.
>
> **Was noch nicht geprüft ist, ausdrücklich als offene Frage benannt, nicht als Befund:** Der
> Markt „Sieger" (1x2) wird weiterhin **aus dem Tipp abgeleitet**, nicht separat erfragt — dort
> kann es strukturell keinen Widerspruch geben (die Ableitung stimmt mit sich selbst immer
> überein). Ob beim Markt „Über/Unter 2,5 Tore" (seit jeher direkt erfragt, nie von der
> Ableitungs-Ambiguität aus Punkt A betroffen) eine andere, unbehobene Ambiguität besteht, ist
> **nicht untersucht.** **Deshalb, vor dem Bau zu klären:** Eine Widerspruchsquote sollte
> vermutlich **je Markt getrennt** ausgewiesen werden statt als eine gemeinsame Zahl über alle
> drei Märkte — sonst würde ein sauberer Markt („beide treffen") mit einem womöglich noch
> unsauberen vermischt. Das ist eine Umsetzungsfrage, keine Grundsatzfrage, und heute nicht
> entschieden.

> **🔴 Umsetzungsfrage entschieden und gebaut, 11.9.2026 (Ondo: „ja bau das so").** Getrennt je
> Markt, nicht als eine gemeinsame Zahl — Begründung: Der Markt „Sieger" wird in
> `maerkteBauen()` immer direkt aus dem Tipp abgeleitet, nie eigens gefragt, kann also
> strukturell nie einen Widerspruch zeigen. Eine gemeinsame Zahl hätte echte Widersprüche bei
> „Tore" und „beide treffen" künstlich verwässert — selbst eine Art Scheinpräzision (Art. 14).
> **Rückwirkend aus vorhandenen Daten, keine neue Messung** (wie ursprünglich vorgesehen): Neue
> reine Funktion `calcWiderspruch(quelle)` zählt das seit jeher gesetzte Kennzeichen
> `m.gedreht` — es markiert bereits genau den Fall, dass die eigens gefragte Prozentzahl der
> vom Tipp implizierten Seite widerspricht (unter 50 %, bezogen auf die Tipp-Seite).
> **Bewusst kein Status-Filter**, anders als bei Kalibrierung/Brier/Streuung: Der Widerspruch
> entsteht beim Vorhersagen selbst, nicht erst beim späteren Prüfen des Ergebnisses — auch
> offene oder geparkte Aussagen zählen mit, eine Einschränkung auf bewertete Aussagen hätte die
> Stichprobe nur ohne inhaltlichen Grund verkleinert. Anzeige in der bestehenden
> Kalibrierungstabelle, je Gehirn.
> **Verifiziert:** `node --check` bestanden. Trockentest mit **12 Prüfungen** an der echten,
> herausgeschnittenen `calcWiderspruch()` — unter anderem der Beleg, dass der Markt „Sieger"
> selbst bei irrtümlich gesetztem `gedreht` nicht mitgezählt wird, und dass Einträge von vor
> der v19-Grenze aussen vor bleiben. `pruefe.py` danach: ALLES SAUBER.
> **1 neuer Sprachschlüssel** (`widersprT`; 275 → 276). **Kein Schnitt in der Messreihe.**
> `APP_VERSION` weiter 18.

---

### Punkt 0c — Amtliche Quellen bevorzugen

→ *Vorschlag: pro Wettbewerbsfamilie eine bevorzugte Quelle vorgeben. Die bestehende Quellenpflicht verlangt nur, **dass** eine Quelle genannt wird, nicht **welche**.*
→ *ChatGPT (30.7.) hält diesen Punkt für billiger als eine zweite unabhängige Quelle.*

> **🔴 GEBAUT am 3.9.2026 als Teil 3 des Schiedsrichter-Auftrags, `beta.html` v19.8.12 — aber ausdrücklich anders als oben vorgeschlagen.**
>
> **Ondos Begründung gegen die Positivliste:** Eine Liste „amtlicher" Quellen deckt Wettbewerbe ausserhalb Europas (z. B. Gabun, Indien) nicht ab und würde eine Vollständigkeit vortäuschen, die nicht besteht. Gebaut ist deshalb eine kurze **Negativliste** in `quelleUnzuverlaessig()`:
> - **Belegt falsch (30./31.7.2026):** `terrikon.com`, `flashfussball.de`.
> - **Wett- und Buchmacherseiten** (`tipico`, `bet365`, `bwin`, `interwetten` und weitere): **Blueprint Grenze 5** belegt technisch, dass solche Seiten ihre Zahlen erst im Browser per JavaScript nachladen — ein Abruf sieht nur Werbetext.
>
> **Jede andere genannte Quelle zählt neutral, ohne Sonderstellung und ohne Rangfolge untereinander** — auch OneFootball, Flashscore, Sofascore und UEFA.com. Es gibt **keine** Pflicht zu drei verschiedenen Quellen; bei unterklassigen Wettbewerben kann es nur eine geben (Blueprint Grenze 6/7).
>
> **Wirkung (Entscheidung Ondos, 3.9.2026):** Ein Lauf mit einer Quelle von der Negativliste bleibt **vollständig sichtbar** (`refRoh`, Vorschlag, Text-Ausgabe) und wird benannt — er zählt aber bei der Einigkeitsprüfung aus Punkt 68 **nicht als Beleg**. Bleiben dadurch weniger als drei brauchbare Läufe, wird nichts übernommen und im nächsten Durchgang erneut gefragt.
>
> **Nennen alle drei Läufe dieselbe Quelle, zählt das als EIN Beleg, nicht als drei unabhängige.** Der Eintrag wird übernommen und trägt sichtbar „3 Läufe, 1 Quelle" (`e.refLaeufe`/`e.refQuellen`), in Karte und Log-Text-Export.
>
> **🔴 Zwei Grenzen, ausdrücklich benannt (Art. 14):**
> 1. **Die Liste erkennt nur, was auf ihr steht.** Eine unbekannte Wettseite fällt durch. Das ist der Preis dafür, keine Erkennung zu bauen, die auf Wortmustern rät und dabei echte Quellen fälschlich aussortiert.
> 2. **Der Beleg zu Grenze 5 wurde mit WETTQUOTEN geführt, nicht mit Endständen.** Dieselbe technische Ursache träfe vermutlich auch den Endstand auf derselben Seite — **bewiesen ist das für Endstände nicht.** Die Einstufung dieser Seiten beruht insoweit auf einer begründeten Annahme, nicht auf einer Messung.
>
> **Was offen bleibt:** die ursprüngliche Idee dieses Punktes, je Wettbewerbsfamilie eine bevorzugte Quelle vorzugeben. Sie ist nicht gebaut und nicht abgelehnt — sie ist durch die Negativliste nur weniger dringlich geworden.

---

### Punkt B — Regressionstest mit den 13 Ergebnissen als feste Prüfbibliothek

→ **Bedingung: Die 13 Ergebnisse dürfen NICHT übernommen werden.** Ein Übernehmen zerstört den Vergleich und schreibt zwei falsche Endstände dauerhaft in die Messdaten.
→ *Empfehlung Claude (31.7.): als reines Dokument anlegen, nicht als Code. Kosten: null, kein API-Aufruf, eine Tabelle. Nutzen: Die Werte überleben, falls die App-Daten je verloren gehen, und die technische Schuld „kein automatischer Test" bekommt ihren ersten Gegenpunkt.*

---

### Punkt C — Vertrauensklassen statt binär gefunden/nicht gefunden

→ *Vorschlag: mehr als zwei Zustände, abgestuft nach Verlässlichkeit der Quelle und Übereinstimmung.*

---

### Punkt 3 — Such-Experiment

→ **🔴 Berichtigt (27.8.):** Hier stand „die Pause bricht den zweiten Teil", weil ein Vergleich mit Suche neue Vorhersagen brauche und die Pause seit 14.8. keine liefere. **Das war ab dem 25.8. nicht mehr richtig** — laut KI-Log gibt es am 25.8. (24 offene) und 26.8. (10 offene) neue Vorhersagen. Der zweite Teil ist also technisch wieder möglich, eine kleine Messreihe könnte jederzeit gestartet werden.
→ **Ondos Entscheidung (27.8.): trotzdem vorerst ruhen lassen.** Keiner der drei Wege ist damit ausgeschlossen, nur bewusst noch nicht gewählt.
→ **Kosten:** Ruhenlassen und Streichen kosten nichts. Zusätzliche Läufe kosten Modellaufrufe in unbekannter Höhe, weil die Zahl der nötigen Läufe nicht feststeht.
→ *Hier stand bis heute „Empfehlung Claude weiterhin: ruhen lassen" — vorherige Einschätzung, durch Ondos Entscheidung vom 12.9.2026 ersetzt, nicht stillschweigend überschrieben.*
→ **🔴 Ondos Entscheidung (12.9.2026): kein Mehrwert, endgültig nicht weiterverfolgt.** Wörtlich: „Wir würden weiterhin eine Endlose Schleife drehen." Ondo hat im selben Zug einen Ersatzvorschlag gemacht — siehe Punkt 77 (Trainingsraum), der dasselbe Ziel (mehr Messdaten für Kalibrierung/Entschlossenheit) auf einem anderen Weg verfolgt.
→ **🔴 Nachtrag, selber Tag, im Gespräch über den Trainingsraum aufgedeckt:** Die Grundfrage von Punkt 3 — was ändert Websuche an der Vorhersagequalität — war nie ein hypothetisches Experiment, sondern eine reale Lücke: **die echten Vorhersagen hatten noch NIE Websuche**, seit v19.0. Ondo hat daraufhin entschieden, das nicht mehr als vier-Wochen-Experiment zu behandeln, sondern Websuche dauerhaft einzubauen — siehe neuer Punkt 79. Punkt 3 selbst bleibt überholt (die Form „erst messen, dann vergleichen" ist nicht mehr das Vorgehen), aber seine Grundfrage lebt in Punkt 79 weiter.

---

### Punkt 77 — Trainingsraum — Gehirne an bereits ausgewerteten Spielen testen, ohne Erinnerung/Websuche

> **Kern der Lösung:** `vorhersageGehirn()` unverändert wiederverwendet — sie ruft beide Gehirne bereits **ohne Websuche** auf, dafür musste nichts Neues gebaut werden. Eine **Zulassungsregel nach Trainings-Stichtag** (`TRAININGSRAUM_STICHTAG`, von Claude gepflegt, Werte im ISO-Format) verhindert, dass ein Modell ein Ergebnis aus seinen Trainingsdaten „kennt" — ohne geprüftes Datum **null zulässige Spiele**, keine geratene Grenze (Art. 11). Da das Ergebnis bei Weg (a)/(b) immer schon bekannt ist, liegt die Bewertung **sofort** vor — kein Schiedsrichter-Schritt, kein Warten. Eigenes Protokoll `state.trainingsraumProtokoll`, streng getrennt vom Evidence Ledger (`state.kiProtokoll`).
> **Zwei echte Fehlerquellen selbst gefunden und vor der Auslieferung behoben** (keine von Ondo genannt): (1) `new Date()` auf einem deutschen Datumstext ist unzuverlässig — beim eigenen Trockentest aufgefallen, behoben durch feste ISO-Daten. (2) Ein Wettlauf-Risiko in der geteilten Variable `zuletztModell.gehirn` bei zwei potenziell gleichzeitigen Aufrufern (Live-Vorhersage und Trainingsraum) — behoben durch das ohnehin vorhandene, je Aufruf eigene Antwortfeld `modelVersion` statt der geteilten Variable; ein Sperr-Flag `kiAnfrageAktiv` verhindert zusätzlich überlappende Läufe.
> **Ein Fund bei der Selbstkritik, noch vor dem ersten Lauf korrigiert:** Die erste Fassung der „schon gesehen"-Regel hätte den Weg-(a)-Vorrat für beide Gehirne fast leergeräumt (weil `vorhersagen()` beide Gehirne meist gemeinsam auf dieselbe Liste ansetzt). Korrigiert auf die tatsächliche Leckquelle: nur die letzten sechs eigenen Vorhersagen erscheinen im `fruehere`-Kontext — nur die zählen als „schon gesehen", nicht jede Vorhersage, die dieses Gehirn je abgegeben hat.
> **„Kader, Verletzte" (Ondos Beispiel für nötige Informationen) sind NICHT Teil von v1** — die App sammelt diese Felder heute für keine Vorhersage, weder live noch im Trainingsraum. Eine eigene, neue Datenquelle mit eigenen Kosten, offen als spätere Erweiterung vermerkt.
> **Verifiziert:** `node --check` bestanden · **40 neue Prüfungen** an den echten, herausgeschnittenen Funktionen, darunter ein Regressionstest für den Wettlauf-Fund (zwei „gleichzeitige" Aufrufe mit unterschiedlicher Auflösungsreihenfolge) · die bestehenden 121 (IndexedDB) und 45 (v19.8.28) Prüfungen erneut gelaufen, alle weiterhin bestanden · `pruefe.py`: ALLES SAUBER.
> **12 neue Sprachschlüssel** (306 → 318). Kein Schnitt in der Messreihe. `APP_VERSION` weiter 18.

→ **ChatGPT-Rückfrage vom 12.9.2026 bestätigt den gewählten Weg** (Zulassung nach Trainings-/Wissensstand des Modells) — kein Widerspruch zwischen Claude und ChatGPT, beide Prüfer trugen zur endgültigen Lösung bei.
→ **Bewährung steht aus:** Der Trainingsraum ist gebaut und geprüft, aber solange `TRAININGSRAUM_STICHTAG` für kein Modell-Literal einen geprüften Wert trägt, liefert er **null zulässige Spiele** — er läuft erst scharf, sobald ein echter Stichtag nachgetragen ist. Das ist Absicht (Art. 11), nicht ein offener Fehler.
→ **🔴 Ondos Nachbesserung (12.9.2026), vor jedem weiteren Bau zu klären:**
1. **Fund, von Ondo belegt:** Unter „Finanzen" steht weiterhin die Karte „KI-Trefferquote" (`hitAI`, gespeist von `calcAI()` direkt in `viewFinance()`, Zeile 4307) — diese Karte war nie Teil von `kalibBlock()/beobachtungenBlock()/gepaartBlock()/trainingsraumBlock()` und wurde deshalb beim Umzug nach „Mehr" (Fassung 106) übersehen. Ondos Grundannahme bestätigt sich am Code: **jede KI-Kennzahl (`calcAI()`, `calcKalibrierung()`, alle vier Blöcke) liest ausschliesslich aus `state.kiProtokoll`/`state.trainingsraumProtokoll` — beides gehört ausschliesslich zum Modul Wetten**, nirgends sonst verwendet.
2. **Platzierung erneut geändert:** Nicht „Mehr" (das ist für alle Module), sondern **Wettmodul → Reiter „KI-Log" → neuer Unter-Reiter** (heute dort: Offen/Bewertet/Archiv/Werkzeuge). `hitAI` sowie die vier Blöcke sollen dorthin, nicht nach „Mehr" — Fassung 106/107 damit rückgängig zu machen, sobald geklärt.
3. **Weg (a) nochmals bestätigt, nicht geändert:** Bereits ausgewertete Spiele = die unter KI-Log/„Bewertet" stehenden Einträge, **keine neuen Vorhersagen auf offene Spiele**. Das entspricht dem bereits Gebauten (`trainingsraumKandidaten()` liest nur `status==='bewertet'`); Ondo hat das nochmals ausdrücklich bestätigt, keine Kursänderung am Code nötig.
4. **Neu verlangt: Auswahl-Möglichkeit statt reiner Automatik.** Ondo will für Weg (a) einen Zeitraum/Datumsbereich wählen können (ähnlich dem bestehenden von/bis-Filter im KI-Log), und für Weg (b) tatsächlich historische Spiele/Wettbewerbe **auswählen oder eintragen** können — nicht nur eine leere, für später vorgesehene Datenstruktur. Noch nicht gebaut, noch keine Entwurfsentscheidung getroffen (siehe Rückfragen im Chat).
5. **Offene Frage von Ondo:** Wäre ein eigenständiges Werkzeug **im Repo, ausserhalb der App** (z. B. ein Node-Skript, direkt auf den bereits vorhandenen Funktionen aufgesetzt) einfacher als eine Erweiterung der Telefon-Oberfläche? Antwort noch nicht gegeben, siehe Chat.
→ **🔴 Rücksetzpunkt festgehalten (Ondos Wunsch, Sicherheit vor dem nächsten Umbau):** Commit `ed14eb7`, `beta.html` v19.9.0, 12.9.2026, 16:17 Uhr UTC (Commit-Zeitstempel, nicht Container-Systemzeit — Art. „echte Uhrzeiten"). Das ist der Stand **vor** der Verschiebung von KI-Log-Daten und vor jeder Auswahl-UI für den Trainingsraum. Einzelheiten auch in `STAND.md`, „Versionen".
→ **✅ Nachbesserung GEBAUT (12.9.2026, `beta.html` v19.11.0):**
1. **Behoben:** `hitAI` steht nicht mehr in `viewFinance()`.
2. **Verschoben:** `hitAI` und die vier Blöcke (Kalibrierung/Beobachtungen/gepaarter Vergleich/Trainingsraum) stehen jetzt unter Wettmodul → KI-Log → neuem Unter-Reiter „Daten" (`kilogTab==='daten'`), nicht mehr unter „Mehr" — Fassung 106/107 damit zurückgenommen.
3. Unverändert, wie bestätigt — kein Codebedarf.
4. **Gebaut:** `trainingsraumKandidaten(gehirn, modellHinweis, von, bis)` filtert Weg (a) optional auf einen Zeitraum (`trainVon`/`trainBis`, gleiches Muster wie `kilogVon`/`kilogBis`) — leer heisst weiterhin „alle bewerteten Spiele". Weg (b) hat jetzt eine echte Eintragemöglichkeit (`trainingsraumSpielHinzufuegen()`/`trainingsraumSpielLoeschen()`, Formular für Team/Wettbewerb/Datum/Ergebnis, Liste mit Löschen-Bestätigung) statt der leeren Platzhalter-Datenstruktur. Der Zeitraum wirkt ausdrücklich **nur auf Weg (a)** — Weg (b) wählt Ondo bereits einzeln beim Eintragen aus.
5. **Beantwortet, kein Code:** Ein eigenständiges Werkzeug ausserhalb der App wäre nicht einfacher — dieselbe Zulassungs- und Ausschlusslogik (Stichtag, letzte sechs eigene Vorhersagen) müsste dort ohne Zugriff auf `state.kiProtokoll` neu gebaut werden. Bleibt in der App.
→ **Verifiziert:** `node --check` bestanden · Trockentest von 40 auf **59 Prüfungen** erweitert (Zeitraum wirkt nur auf Weg (a); Weg-(b)-Formular inkl. ISO→deutsch-Datumswandlung, Leerfeld-Fehler, Lösch-Bestätigung) · alle bestehenden Suiten erneut gelaufen, alle weiterhin bestanden · `pruefe.py`: ALLES SAUBER. **12 neue Sprachschlüssel** (325 → 337). Kein Schnitt in der Messreihe.

---

### Punkt 78 — Kombi-Wette mit mehreren Vorhersagen verbinden

→ **Beleg aus dem Code (Art. H, belegt statt hergeleitet):** `fotoLesen()` legt für eine Kombi ausdrücklich **einen einzigen** Eintrag an (Gesamtquote = möglicher Gewinn ÷ Einsatz, so im eigenen KI-Prompt der Funktion verlangt) — und setzt dabei **weder `fromKI` noch `herkunft` noch `kiProtokollId`**. Eine per Foto eingelesene Kombi-Wette landet damit komplett ausserhalb der Lernkette (Decision Ledger, Backlog-Punkt 75 Teil 2), unabhängig davon, ob es sich um eine Kombi oder eine Einzelwette handelt. Auch der manuelle Weg (`kiWahlBlock()`/`kiWahlUebernehmen()`) kennt nur **eine** verknüpfte `kiProtokoll`-Vorhersage je Wette — eine Kombi aus mehreren Spielen, von denen jedes eine eigene Vorhersage hat, lässt sich damit an keiner Stelle im heutigen Code abbilden.
→ **Warum das schwieriger ist als eine Einzelwette:** Eine Kombi-Wette hat einen Einsatz und einen Ausgang (gewonnen/verloren), aber mehrere zugrundeliegende Spiele mit je eigener Vorhersage und je eigenem Ausgang. Die Lernkette rechnet heute in „eine Wette = eine Vorhersage" — eine Kombi bräuchte entweder „eine Wette = mehrere Vorhersagen" (neues Datenfeld, `state.bets[].kiProtokollIds` als Liste statt `kiProtokollId` als einzelner Wert) oder eine Aufteilung in mehrere Teil-Einträge (verändert aber Einsatz/Quote-Rechnung, die heute je Wette gilt).
→ **Noch nicht entworfen, nur die Lücke belegt.** Eine Lösung braucht eine Entscheidung über die Datenform (Liste vs. Aufteilung) — das ist eine Architekturfrage (Ondo-Core-Architektur.md, Ebenen-Trennung 1b), nicht nur ein Anzeigefeld, deshalb hier als offene Design-Frage vermerkt statt sofort gebaut.
→ **Kosten:** noch nicht bezifferbar, hängt von der gewählten Datenform ab.
→ **🔴 ChatGPT-Rückfrage beantwortet (12.9.2026):** „Eine Kombi sollte eine einzige Wette bleiben und mehrere kiProtokollId-Verknüpfungen speichern. Sie in Teilwetten aufzuteilen wäre sachlich falsch: Einsatz, Gesamtquote, Gewinn/Verlust und Abrechnung gehören zur gesamten Kombi, nicht zu den einzelnen Legs. […] Technisch würde ich später eher eine strukturierte Liste der Legs vorsehen als nur nackte IDs, aber die Grundentscheidung lautet eindeutig: eine Wette → mehrere KI-Protokoll-Verknüpfungen." **Deckt sich mit Claudes Einschätzung (Liste statt Aufteilung) — kein Widerspruch.** Die von ChatGPT vorgeschlagene Verfeinerung (strukturierte Liste der Legs statt nackter IDs — z. B. je Leg auch Einsatz-Anteil oder Quote separat) ist eine spätere Ausbaustufe, nicht Teil der Grundentscheidung.
→ **🔴 Freigegeben (Ondo, 12.9.2026): „Punkt 78 freigegeben, bauen."** Grundentscheidung von beiden Prüfern getragen — `state.bets[].kiProtokollIds` als Liste. Reihenfolge laut Ondo: nach der Trainingsraum-Nachbesserung, vor Punkt 4.
→ **✅ GEBAUT (12.9.2026, `beta.html` v19.12.0).** `state.bets[].kiProtokollIds` wie freigegeben.
Additiv gebaut, statt `kiWahlBlock()` umzubauen: die bestehende Einzelauswahl bleibt
unverändert die erste Verknüpfung; ein neuer Block `kiWahlKombiBlock()` (Kontrollkästchen,
sichtbar erst ab zwei offenen Vorhersagen) bietet weitere Spiele zusätzlich an. `addBet()`
schreibt das alte Einzelfeld `kiProtokollId` weiterhin genau dann, wenn nur eine Vorhersage
verknüpft wurde (Rückwärtskompatibilität mit bestehendem Code und Test) — `kiProtokollIds`
trägt ab sofort die vollständige, kanonische Verknüpfung. `lernWetten()` zählt eine Kombi als
„aus KI", sobald mindestens ein Leg noch existiert, als „verwaist" nur, wenn keines mehr
existiert. Anzeige: 🧠🌱 bei gemischter Herkunft, plus Anzahl verknüpfter Vorhersagen ab zwei
Legs. **Nebenbei korrigiert:** `state.trainingsraumSpiele` (Weg b, Punkt 77) fehlte in
`MESS_FELDER` (Punkt 44) — ergänzt, da es seit der Nachbesserung echte Messdaten trägt.
**Verifiziert:** `node --check` bestanden · **22 neue Prüfungen** an den echten,
herausgeschnittenen Funktionen · alle bestehenden Suiten erneut gelaufen, alle weiterhin
bestanden · `pruefe.py`: ALLES SAUBER. **2 neue Sprachschlüssel** (337 → 339). Kein Schnitt in
der Messreihe.

---

### Punkt 79 — Websuche für echte Vorhersagen

→ **Ondos Reaktion, wörtlich:** „Also hast Du die ganzen Woche meine Zeit verschwendet und wofür? Messungen die Einfach geraten wurden, sogar mit Prozentzahlen." Berechtigte Kritik an einer echten Lücke — die fehlende Recherchegrundlage der Vorhersagen hätte von Anfang an unter „Was aus diesem Messstand NICHT geschlossen werden darf" stehen müssen (jetzt nachgetragen, STAND.md).
→ **Warum die bisherige Messreihe trotzdem nicht wertlos ist:** Die Kalibrierung misst, ob eine genannte Prozentzahl mit der Wirklichkeit übereinstimmt — das ist unabhängig davon, ob die Zahl aus Recherche oder aus trainiertem Wissen stammt. Eine niedrige Abweichung (Sonnet zuletzt 3 %) zeigt, dass die Prozentzahlen bisher grob stimmen, selbst ohne Recherche — eine echte, nützliche Erkenntnis, keine wertlose. Was die Messreihe NICHT zeigt: ob Websuche die Vorhersagen noch besser machen würde. Genau das war die eigentliche Frage von Punkt 3 (Such-Experiment), und genau darauf gibt jetzt jede kommende Vorhersage mit Websuche eine echte Antwort — **die bisherigen rund 500 Vorhersagen ohne Suche werden dadurch zur „Vorher"-Vergleichsbasis**, ohne dass extra vier Wochen wie in Punkt 3 vorgesehen abgewartet werden müssen.
→ **Ondos Entscheidung (12.9.2026), auf zwei Fragen: „Ja für beides".** (1) Echte Vorhersagen sollen künftig Websuche bekommen. (2) Der Trainingsraum bleibt ausdrücklich ohne Suche — dort ist das Ergebnis ja schon bekannt, Suche würde nur das echte Ergebnis nachschlagen lassen statt eine Einschätzung zu prüfen.
→ **Umfang, wie gebaut — Ondos offene Frage beantwortet: 3 Suchen (Spielliste/Sonnet/Flash) oder 1 gesamte Suche?** Claude empfiehlt und baut **1 gemeinsame Recherche** (`marktlageHolen()`) für die ganze Spielliste, beiden Gehirnen identisch mitgegeben. Begründung: Die Kalibrierung vergleicht, wie gut Sonnet und Flash die eigene Zuversicht einschätzen — das muss auf derselben Tatsachengrundlage gemessen werden, sonst käme ein Teil des Unterschieds nur aus Zufall (was jedes Gehirn zufällig gefunden hat), nicht aus eigener Einschätzung. Zusätzlich günstiger (eine Suche statt zwei) und nutzt `sonnetSuche()` unverändert wieder (beim Schiedsrichter schon erprobt) statt eine zweite, ungeprüfte Absicherung für Gemini zu bauen. Bekannte Grenze: ohne Sonnet-Schlüssel gibt es auch für Flash keine Recherche, dieselbe Bauweise wie beim Schiedsrichter.
→ **🔴 Obergrenze gebaut, wie von Ondo verlangt:** `MARKTLAGE_MAX_SUCHEN = 20`, als `max_uses` an das bestehende Anthropic-Websuche-Werkzeug durchgereicht — für die GANZE Liste (bis zu 10 Spiele), nicht je Spiel.
→ **Kosten, jetzt mit echten, nachgeprüften Zahlen statt Schätzung (Art. 11):** Anthropic-Websuche kostet 10 US-Dollar je 1.000 Suchvorgänge ([claude.com/blog/web-search-api](https://claude.com/blog/web-search-api)). Bei der Obergrenze von 20 kostet ein Lauf dadurch höchstens rund 0,20 US-Dollar für die Recherche — unabhängig davon, wie viele Gehirne aktiv sind, weil die Recherche geteilt wird. **Ondo kann die Recherche jederzeit selbst abschalten** (`state.marktlageAktiv`, Schalter unter „Mehr") — Standard an.
→ **Schnitt in der Messreihe, wie beim BTTS-Schnitt (v19.8.0):** Jeder neue `kiProtokoll`-Eintrag trägt `recherchiert:true/false`, je Spiel einzeln. Einträge ohne dieses Feld (vor v19.10.0) hatten die Möglichkeit nie. Details: `Ondo-Core-Architektur.md`, Abschnitt 1c.
→ **Verifiziert:** `node --check` bestanden · **15 neue Prüfungen** an den echten, herausgeschnittenen Funktionen, darunter ein Regressionstest, der belegt: Ein Aufruf mit nur zwei Argumenten (wie jeder Trainingsraum-Aufruf) bleibt byte-identisch zum Stand davor — der Trainingsraum bleibt garantiert ohne Recherche · die bestehenden 121, 45 und 40 Prüfungen erneut gelaufen, alle weiterhin bestanden · `pruefe.py`: ALLES SAUBER.
→ **7 neue Sprachschlüssel** (318 → 325). `beta.html` jetzt v19.10.0.

---

### Punkt 80 — Kriterium (g) — Antwortkonsistenz durch Wiederholungsläufe testen

**Worum es geht, in einfachen Worten:** Wenn man dieselben Spiele zweimal fragt, sagt ein Gehirn (Sonnet oder Flash) dann etwa dasselbe, oder springt die Antwort hin und her? Wenn sie stark schwankt, sind die Prozentzahlen weniger wert, unabhängig davon, wie oft sie hinterher zutreffen.

**Definition, VOR dem ersten Lauf festgelegt (Ondos Auflage — sonst könnte man den Massstab hinterher an das Ergebnis anpassen):**
- **Stichprobe:** bis zu 8 aktuell offene Spiele aus `state.kiProtokoll` (`aera==='v19'`, `status==='offen'`, nicht geparkt) — echte, laufende Spiele, keine erfundenen Testfälle.
- **Wiederholungen:** 3 Läufe je Gehirn, mit derselben Spielliste, ohne Marktlage/Websuche dazwischen (sonst würde Recherche-Schwankung mit Antwort-Schwankung vermengt — zwei verschiedene Dinge). Nutzt `vorhersageGehirn()` unverändert wieder, mit nur zwei Argumenten — dieselbe Funktion, die auch der Trainingsraum verwendet.
- **Gemessen, je Spiel und Gehirn:** (1) bleibt der Tipp (Heimsieg/Unentschieden/Auswärtssieg) über alle drei Läufe gleich? (2) wie weit liegen die genannten Prozentzahlen (`p1x2`) auseinander (grösster minus kleinster Wert)?
- **Zusammengefasst je Gehirn:** Anteil der Spiele mit gleichbleibendem Tipp (in Prozent), durchschnittliche und grösste Prozentpunkt-Spanne.
- **Massstab, ob (g) damit als erfüllt gilt (Claudes Vorschlag, Ondo kann ihn ändern, aber VOR dem Lauf, nicht danach):** Tipp bleibt in mindestens 90 % der Fälle gleich, UND die durchschnittliche Spanne liegt bei höchstens 10 Prozentpunkten. Wird das nicht erreicht, gilt (g) als nicht bestanden — mit den echten Zahlen dazu, nicht nur „bestanden/nicht bestanden".
- **„Fertig" heisst konkret:** Alle Läufe (bis zu 8 Spiele × 3 Wiederholungen × aktive Gehirne) sind ohne Fehler durchgelaufen, das Ergebnis liegt als Zahl vor (nicht als Eindruck), und es ist nach obigem Massstab bewertet.
- **Kosten (Arbeitsregel G):** bis zu 48 echte Modellaufrufe (8 Spiele × 3 Läufe × 2 Gehirne), keine Websuche dabei — derselbe, günstige Aufruftyp wie ein normaler Vorhersagelauf, kein neuer Kostenblock wie bei der Websuche.
- **Wer den Lauf tatsächlich auslöst:** Diese Code-Sitzung hat keinen Zugriff auf Ondos API-Schlüssel und kann den Lauf deshalb nicht selbst ausführen — genau wie jede andere echte Vorhersage in dieser App läuft er über Ondos eigenes Gerät. Gebaut wird ein Knopf („Antwortkonsistenz-Test" unter Wettmodul → KI-Log → Daten), Ondo drückt ihn, das Ergebnis erscheint in der App.

→ **✅ Werkzeug GEBAUT (13.9.2026, `beta.html` v19.13.0), genau nach obiger Definition — nichts nachträglich angepasst.** `antwortkonsistenzKandidaten()`, `antwortkonsistenzAuswerten()`, `antwortkonsistenzLauf()`, Knopf `antwortkonsistenzBlock()` unter Wettmodul → KI-Log → Daten. **23 neue Prüfungen** an den echten, herausgeschnittenen Funktionen — Tipp-Ableitung, Spannenberechnung, die 90-%/10-Punkte-Schwelle, Umgang mit fehlgeschlagenen Läufen und zu wenigen Treffern, Sperre gegen Überschneidung mit einem anderen KI-Lauf. `pruefe.py`: ALLES SAUBER. **Noch offen: der echte Lauf selbst** — Ondo drückt den Knopf, das Ergebnis (bestanden/nicht bestanden je Gehirn, mit den echten Zahlen) erscheint danach in der App und wird hier nachgetragen, sobald es vorliegt.

---

---

### Punkt 81 — Schiedsrichter reparieren — nach Ondos eigener, strenger Definition

**Ondos Definition von „repariert" (2.9.2026, bereits im Backlog bei Punkt 64 festgehalten, hier nur referenziert — Punkt 45):** zuverlässige Ergebnisse für alle künftigen Spiele, ohne Gegenprüfung im Chat.
**Ehrlicher Ausgangspunkt, nicht beschönigt:** Der Schiedsrichter hat elf dokumentierte Fehlerarten (`STAND.md`, „Der Schiedsrichter — elf Fehlerarten"). Die 3-von-3-Einigkeitsregel (Backlog-Punkt 68, v19.8.12) ist eine echte, geprüfte Absicherung gegen Fehlerart 11 (schwankende Antworten) — aber nach Ondos eigenem Massstab weiterhin keine Reparatur, weil sie unsichere Fälle parkt statt sie zuverlässig richtig zu lösen. Fehlerart 7 (Heim und Gast vertauscht) hat bis heute keine eigene Absicherung.
**Nächster Schritt, bevor irgendwas gebaut wird:** Vollständige Diagnose — welche der elf Fehlerarten sind durch bestehende Absicherungen tatsächlich entschärft, welche nicht, und was würde jede der noch offenen wirklich brauchen. Kein Versprechen einer schnellen Lösung ohne diese Diagnose (Art. 11) — aber auch keine Weigerung, den Auftrag anzunehmen.

→ **✅ Diagnose durchgeführt (13.9.2026), am Code belegt, nicht vermutet:**
- **Strukturell entschärft, echte Absicherung, kein Formatproblem:** Fehlerart 1–6 (unveränderte,
  bewährte Absicherungen seit v19.0–v19.6).
- **Teilabsicherung, ausdrücklich keine Reparatur:** Fehlerart 9 (erfundene 0:0), 10
  (Verlängerung), 11 (Schwankung) — alle drei prüfen nur, ob eine Antwort in sich stimmig ist
  (Form), nie, ob sie wahr ist (Wahrheit).
- **Weiterhin ganz ohne Absicherung:** Fehlerart 7 (Heim/Gast vertauscht), Fehlerart 8
  (falscher Endstand trotz aller Prüfungen) — nach eigener Aussage im Katalog, weil „alle
  Absicherungen die Form prüfen, nicht die Wahrheit".
- **Wichtigster Fund dieser Diagnose, bisher nirgends so benannt:** Seit Backlog-Punkt 9
  (11.9.2026) fragt der Schiedsrichter **zuerst echte, strukturierte Datenquellen**
  (API-Football, football-data.org) ab, bevor er auf KI-Lesen zurückfällt — Beleg im Code
  (`beta.html`, Kommentar bei der Weg-Auswahl): „kein Halluzinations-Risiko". Eine echte
  Sportdatenbank kann Heim/Gast nicht verwechseln und keinen Endstand erfinden — das trifft
  Fehlerart 7 und 8 strukturell, nicht nur formal. **Die Grenze:** football-data.org deckt nur
  12 grosse Wettbewerbe ab; für alle anderen Ligen (nach bisheriger Beobachtung ein grosser Teil
  von Ondos eigenen Spielen — kleinere/regionale Ligen) bleibt der Schiedsrichter vollständig
  auf KI-Lesen angewiesen, mit demselben Halluzinationsrisiko wie am 22.7.2026.
- **Ehrliche Schlussfolgerung, keine Beschönigung:** „Repariert" nach Ondos eigener Definition
  ist für Spiele **mit** echter Datenquellen-Abdeckung technisch erreichbar (echte Quelle ersetzt
  KI-Raten vollständig). Für Spiele **ohne** Abdeckung ist es nach heutigem Wissen nicht
  erreichbar, ohne eine weitere, echte Datenquelle zu bezahlen oder zu finden — ein Sprachmodell,
  das einen Text über ein Ergebnis liest, bleibt ein Wahrscheinlichkeitsvorgang, egal wie viele
  Regeln die Form dieser Antwort prüfen (Art. 11, keine Grenze wegargumentiert).
~~Konkreter nächster Schritt, noch nicht ausgeführt: Wie gross ist die Lücke wirklich?~~
**🔴 BERICHTIGT 13.9.2026, jetzt mit echten Daten geprüft statt nur geplant (Ondo: „Ja
nachsehen", plus Messdaten-Export, Schiedsrichter-Rohdaten und ChatGPTs Gegenprüfung
mitgeschickt):**
- **Die Lücke ist gross, nicht klein.** Ausgezählt aus 505 echten `kiProtokoll`-Einträgen:
  58 verschiedene Wettbewerbe, der grösste Teil UEFA-Qualifikationsrunden, EFL Cup,
  Testspiele, Regionalliga Bayern, südamerikanische zweite Ligen, MLS Next Pro und weitere
  kleine Ligen — klar ausserhalb der rund 12 grossen Wettbewerbe, die football-data.org
  deckt. Nur ein kleinerer Teil (grob geschätzt ein Viertel bis ein Drittel: Premier League,
  Bundesliga, 2. Bundesliga, Championship, La Liga, Serie A, Ligue 1, Eredivisie) liegt
  überhaupt im möglichen Abdeckungsbereich.
- ~~Noch wichtiger: Diese Abdeckung wurde bisher kein einziges Mal genutzt.~~ **🔴 BERICHTIGT
  13.9.2026, auf Ondos Nachfrage „Du hast doch eine Datei angelegt im Repo für
  Ergebnisabfrage an API Datenbanken was steht dadrin" — das galt nur für EINEN von zwei
  Wegen, nicht für beide:**
  - **Weg 1, im Browser, vom Schiedsrichter selbst aufgerufen** (`apiFootballLauf()`,
    `footballDataLauf()`, `hatApiFootball()`, `hatFootballData()`): Weder in den 505
    Messdaten-Einträgen noch in 401 Schiedsrichter-Rohantworten (30.7.–13.9.2026) kommt
    „api-football.com" oder „football-data.org" auch nur ein einziges Mal als Quelle vor —
    maschinell nachgezählt (`grep -c`), nicht überflogen. Dieser Teil der ursprünglichen
    Aussage bleibt richtig.
  - **Weg 2, bisher übersehen, ganz ausserhalb von `beta.html`:** Ein täglich automatisch
    laufendes GitHub-Actions-Programm — `.github/workflows/schiri-ergebnisse.yml` (Zeitplan
    08:00 UTC, plus von Hand auslösbar) ruft `skripte/schiri-ergebnisse-holen.js` auf. Das
    Programm fragt dieselben zwei echten Datenbanken ab (API-Football für rund 50
    Wettbewerbe aus 16 Ländern plus Pokale/Qualifikationen, football-data.org für die
    12 grossen Wettbewerbe) und speichert die Treffer in `daten/schiri-ergebnisse/JJJJ-MM.json`,
    einer Datei je Monat, ohne einen bereits bekannten Endstand je zu verschlechtern. Dieser
    Weg läuft nachweislich: zwei echte Commits im Repo (11.9. und 12.9.2026, Git-Nutzername
    „Ondo-Control-Automatik"), Inhalt geprüft — 14 echte Spiele im September, u. a. Champions
    League (Bayern–Bodø/Glimt 5:0, Como–RB Leipzig 4:1), Bundesliga (Union Berlin–Schalke 1:3),
    La Liga (Sevilla–Valencia 1:0), Ligue 1 (Rennes–Marseille 1:0), Serie A
    (Venezia–Fiorentina 2:4), Championship (West Ham–Wrexham 6:0), Eredivisie
    (AZ–Willem II 1:1), Brasileirão (Coritiba–Paranaense 3:3). Aktuell ausschliesslich über
    football-data.org befüllt, API-Football liefert derzeit nichts (dokumentierte Sperre im
    Skript selbst).
  - **Der eigentliche Fund: Weg 2 wird von `beta.html` nirgends gelesen.** Maschinell geprüft
    (`grep -n "schiri-ergebnisse|daten/schiri" beta.html`): null Treffer. Das Skript selbst
    behauptet im eigenen Kommentar, „die App liest diese Dateien" — das stimmt nicht, belegt
    am Code, nicht vermutet. Es werden also seit Wochen echte, richtige Ergebnisse für einen
    Teil von Ondos tatsächlichen Wettbewerben gesammelt, die der Schiedsrichter beim
    Prüfen nie zu Gesicht bekommt.
  ~~Kosten einer Anbindung, noch nicht gebaut, nur eingeschätzt … Vorschlag, nicht
  Baubeginn (Art. 8): Diese Anbindung wäre ein echter, im bestehenden Code bereits
  vorbereiteter nächster Schritt für Fehlerart 7/8 … Ondos Entscheidung, ob das jetzt gebaut
  werden soll.~~
  **🔴 BERICHTIGT 13.9.2026, noch am selben Tag — Ondo: „Was das zweite Programm angeht hatten
  wir doch in dieser Sitzung folgende Vorgehensweise festgelegt" / „Ich dachte das wäre schon
  klar und umgesetzt?"** Das oben als „neuer Vorschlag" formulierte Stück war **kein neuer
  Fund** — es duplizierte, ohne es zu bemerken, eine bei **Punkt 9** (Ausbau-Absätze
  11.9.2026) bereits **vollständig dokumentierte, bereits gebaute** Sache. Fehler lag bei
  dieser Diagnose (Fassung 117–120), nicht bei Ondos Erinnerung — Beleg direkt am Code und an
  Ondos eigenen GitHub-Protokollen nachgesehen, nicht vermutet:
  - **Es gibt nicht nur die tägliche Automatik, sondern eine dritte, bereits gebaute Stelle:**
    `apiFootballLauf()`/`footballDataLauf()`/`strukturAbgleich()` in `beta.html`
    (`hatApiFootball()`/`hatFootballData()`, ab Zeile 2147) — **v19.8.24, gebaut und geprüft
    am 11.9.2026**, genau nach der Vorgehensweise, die Ondo in dieser Sitzung mit Claude
    festgelegt hatte: „per Knopfdruck direkt aus der App … mit dem bestehenden Prüflauf
    koppeln … dann fällt das Sperr-Risiko der geteilten Cloud-Adresse weg." Im
    Quellcode-Kommentar selbst wortgleich vermerkt: „Ondos Vorschlag 11.9.2026 … koppeln."
    Diese Kopplung IST in die `wege`-Liste von „Ergebnisse prüfen" eingebaut (Backlog-Punkt
    68) — beide strukturierten Quellen gehen den KI-Läufen automatisch voran, sobald ein
    Schlüssel im eigenen Gerät gespeichert ist. **Das war also längst entschieden und
    gebaut, nicht offen.**
  - **„Seit Wochen" (Fassung 120) war falsch, jetzt am GitHub-Lauf-Verlauf nachgesehen:** Die
    tägliche Automatik existiert seit **11.9.2026** (Workflow angelegt 16:26 UTC, sofort
    per Hand ausgelöst — echter, erfolgreicher Testlauf mit echten, damals schon
    hinterlegten Schlüsseln, Log zeigt reale API-Antworten: „API-Football Fehler … Your
    account is suspended" und „football-data.org: 7 fertige Spiele"), dann ein einziger
    echter Tages-Lauf am **12.9.2026** (planmässig ausgelöst, verspätet um rund 3¾ Stunden —
    GitHub garantiert bei Cron-Läufen keine exakte Uhrzeit). **Zwei echte Tage, keine
    Wochen.** Die 14 Spiele in der Datei sind kein Testlauf von Claude — die Protokolle
    zeigen zwei reale, von GitHub selbst ausgelöste Automatik-Läufe mit echten
    API-Antworten, nicht erfunden oder nachgestellt.
  - **Zu Ondos Datumsfrage („die Datei und die Schlüssel haben wir doch gestern erst
    angelegt"):** Nach den GitHub-Protokollen waren die beiden Schlüssel (`API_FOOTBALL_KEY`,
    `FOOTBALL_DATA_ORG_KEY`, als GitHub-Geheimnis für die Automatik) bereits am **11.9.2026**
    hinterlegt, nicht erst am 12.9. — ein Tag früher als Ondos Erinnerung. Ob an diesem
    Punkt noch etwas Weiteres „gestern" (12.9.) hinzukam, das diesen Eindruck erklärt (z. B.
    ein zweiter, ähnlicher Schritt), ist von hier aus nicht zu sehen — **das weiss ich nicht,
    keine Vermutung (Art. 11).**
  - **Die im letzten Wortlaut vorgeschlagene „Anbindung" (Monatsdatei einlesen) ist bei Punkt
    9 bereits behandelt, nicht übersehen:** dort ausdrücklich als „eigener, andersartiger
    Weg … durch die Knopfdruck-Kopplung weniger dringend geworden" zurückgestellt — eine
    schon getroffene Entscheidung, keine neue offene Frage.
  - **Was nach alldem tatsächlich noch unklar ist, ehrlich als Frage markiert, nicht
    behauptet:** Warum die längst gebaute Knopfdruck-Kopplung in 505 echten
    `kiProtokoll`-Einträgen und 401 echten Rohantworten (30.7.–13.9.) kein einziges Mal als
    Quelle erscheint. Zwei mögliche, einander nicht ausschliessende Gründe, keiner bewiesen:
    (1) die beiden Schlüsselfelder `state.apiFootballKey`/`state.footballDataKey` **im
    Handy selbst** (getrennt von den GitHub-Geheimnissen der Automatik) könnten dort nie
    gespeichert worden sein; (2) API-Football war laut Punkt 9 am 12.9.2026 weiterhin
    gesperrt und football-data.org deckt nur 12 grosse Wettbewerbe ab — bei 58
    verschiedenen Wettbewerben in Ondos echten Spielen bliebe ein „kein Treffer" für die
    meisten davon auch bei funktionierenden Schlüsseln zu erwarten. Nur Ondo kann (1)
    beantworten; diese Sitzung kann sein eigenes Gerät nicht einsehen.
  - **🔴 (1) BEANTWORTET, 13.9.2026 — an einem von Ondo mitgeschickten Bildschirmfoto der
    App belegt, nicht vermutet: Beide Schlüssel SIND im Handy gespeichert.** Der Mehr-Tab
    zeigt „API-Football-Schlüssel gespeichert" und „football-data.org-Schlüssel gespeichert".
    **Vermutung (1) ist damit widerlegt** — fehlende Schlüssel sind nicht die Ursache.
    Zusätzlich am selben Tag geprüft: Weder „api-football.com" noch „football-data.org"
    kommt im vollständigen Messdaten-Export (505 Einträge, Ondo mitgeschickt) oder im
    Rohdaten-Export des Schiedsrichters als `quelle` vor — maschinell nachgezählt (`grep`),
    **null Treffer** in beiden Dateien, derselbe Befund wie zuvor, jetzt aber mit
    ausgeschlossener Schlüssel-Ursache. **Vermutung (2) — Abdeckungslücke bei Ondos 58
    tatsächlichen Wettbewerben — ist damit die deutlich wahrscheinlichere Erklärung**, aber
    weiterhin nicht abschliessend bewiesen: Es könnte auch ein Bug in der Aufruf-Logik selbst
    sein (`apiFootballLauf()`/`footballDataLauf()` werden nie erreicht), das ist von hier aus
    ohne Zugriff auf Ondos laufende App nicht zu unterscheiden (Art. 11).
- **🔴 Zweiter, unabhängiger Fund beim Nachsehen — ein echter, im Code belegter Bug, nicht nur
  eine Ligen-Lücke:** Ondos heutiger Prüflauf zeigte „0 von 10 gefunden" nach 144 Sekunden.
  Am Rohdaten-Export nachvollzogen: `rundeLaufen()` wählt pro Anfrage „höchstens 5 Spiele"
  über `posten.filter(...).slice(0,5)` — **immer die ersten fünf** der Liste. Bleiben diese
  wiederholt ohne Ergebnis, kommen die übrigen fünf in KEINER der bis zu sechs Runden je an
  die Reihe. Genau das stand so in den Rohdaten: vier Spiele („1. FC Köln – SV Werder Bremen",
  „Lazio Rom – AC Mailand", „RC Strasbourg – AS Monaco", „Tottenham Hotspur – FC Everton")
  trugen „kein refRoh gespeichert" — nie versucht, nicht erfolglos versucht.
- **✅ Behoben (13.9.2026, `beta.html` v19.13.1):** Noch nie gefragte Spiele (`gefragt:false`)
  gehen jetzt vor Wiederholungen bereits gefragter — jedes Spiel bekommt zuerst einen Versuch,
  bevor eines einen zweiten bekommt. Eine Zeile Code (`ziel.sort(...)` vor dem `slice(0,5)`),
  keine Änderung an der 3-von-3-Regel oder an sonst einer inhaltlichen Entscheidung. **10 neue
  Prüfungen** an der echten, unveränderten `ergebnissePruefen()` sowie am wortgleich
  herausgeschnittenen Auswahl-Schnipsel, alle bestanden.
- **Zweite, noch offene Vermutung zu „0 von 10" — nicht bewiesen, ehrlich als Vermutung
  markiert (Art. 11):** Selbst die ersten fünf Spiele des heutigen Laufs bekamen trotz
  mehrfacher Wiederholung (bis zu sechs Antworten mit übereinstimmenden Zahlen) keinen
  Vorschlag. Die Einigkeitsregel verlangt mindestens drei brauchbare Läufe in DERSELBEN Runde
  (`refEinigkeit()`, `gut.length<3` → „zuwenig", nichts übernehmen). Schlägt bei drei
  gleichzeitig abgeschickten Anfragen an denselben Anbieter (hier: nur Gemini konfiguriert,
  alle drei Wege dadurch identisch) auch nur eine fehl — etwa durch eine Anfragebegrenzung
  bei gleichzeitigen Anfragen an denselben Schlüssel —, zählt die Runde als „zuwenig", ohne
  dass Ondo davon etwas sieht: Ein Fehlertext wird nur gezeigt, wenn ALLE drei Wege in einer
  Runde fehlschlagen (`fehlerTexte.length===antworten.length`), nicht wenn nur ein Teil
  fehlschlägt. **Nicht bewiesen, weil fehlgeschlagene Anfragen keine Spur in den Rohdaten
  hinterlassen** (nur erfolgreich geparste Antworten landen in `refRoh`) — ein plausibler,
  im Code begründeter Verdacht, keine belegte Tatsache. **Von der Wege-Neuzusammensetzung
  unten unberührt** — diese Vermutung betrifft einen möglichen Fehlschlag einzelner
  KI-Anfragen, nicht die Zahl der abgeschickten Wege; bleibt eigenständig offen.

→ **🔴 Wege-Neuzusammensetzung, 13.9.2026 (`beta.html` v19.13.2), Ondos ausdrücklicher
Auftrag — voller Hergang, nicht nur eine Zeile:**

**Die eigentliche Ursache des „0 von 10"-Musters, mit Codezitat belegt, nicht vermutet.** Seit
dem Ausbau von Backlog-Punkt 9 (`beta.html` v19.8.24, 11.9.2026) baut `rundeLaufen()` die
`wege`-Liste einer Prüfrunde so: zuerst `api-football` und `football-data` (wenn ein Schlüssel
gespeichert ist), dann so viele KI-Wege wie noch fehlen, bis drei Plätze voll sind. Sind beide
Strukturschlüssel gespeichert, belegen sie **immer** zwei der drei Plätze — unabhängig davon,
ob sie für die gerade geprüften Spiele überhaupt etwas finden. Finden beide nichts (der
Regelfall: API-Football ist seit dem 12.9.2026 wegen der geteilten Cloud-Adresse gesperrt,
siehe Backlog-Punkt 9; football-data.org deckt nachweislich nur 12 grosse Wettbewerbe ab, bei
58 verschiedenen Wettbewerben in Ondos echten Spielen trifft das die meisten nicht), bleibt pro
Runde nur **ein einziger** echter Lauf übrig. `pruefAuswerten()` ruft `refEinigkeit(laeufe)`
auf, und die verlangt `gut.length>=3`, bevor überhaupt etwas übernommen wird — bei nur einem
brauchbaren Lauf gilt für jede Runde unweigerlich `basis.fall='zuwenig'`, `p.zustand='fehlt'`.
**Diese Schwelle war damit seit dem 11.9.2026 strukturell nie erreichbar, gleich wie oft ein
Prüflauf wiederholt wurde** — nicht Pech, nicht ein Einzelfall, sondern eine zwingende Folge
der Wege-Zusammensetzung. Belegt an Ondos echten Rohdaten vom 12.9.2026 (mitgeschickter
Rohtext-Export): Gemini fand in **sieben von sieben** Versuchen ein stimmiges, mit Quelle
belegtes Ergebnis für alle zehn an diesem Tag geprüften Spiele — die App meldete trotzdem
durchgehend „nicht gefunden", weil pro Runde eben nur dieser eine Gemini-Lauf zählte und zwei
weitere Plätze an die (erfolglosen) Strukturabfragen gingen.

**Ondos Entscheidung gegen ein automatisches Rückschreiben (13.9.2026), wörtlich sinngemäss:**
Kein automatisches Rückschreiben der App in ein Archiv im Repo — das Risiko eines
Schreibzugriffs vom Browser aus wiegt schwerer als der Nutzen. API-Football und
football-data.org bleiben reine Live-Abfragen vom eigenen Gerät aus, wie heute schon in
`apiFootballLauf()`/`footballDataLauf()`. Die tägliche GitHub-Actions-Automatik
(`schiri-ergebnisse-holen.js`) bleibt unverändert bestehen, wird von `beta.html` weiterhin
bewusst **nicht** gelesen — das war bis heute als offener Punkt geführt (siehe Fassung
119/120 oben), gilt ab jetzt als **bewusste, getroffene Entscheidung**, kein offener Punkt
mehr.

**Die neue Zwei-Phasen-Logik, mit einer konkreten Beispielrechnung aus dem echten Code.**
`rundeLaufen()` fragt nicht mehr alle Wege gleichzeitig ab, sondern in zwei Schritten:
- **Phase 1:** `Promise.all([apiFootballLauf(ziel), footballDataLauf(ziel)])` — beide
  Strukturquellen laufen gleichzeitig für den **ganzen** Spiele-Stapel (bis zu fünf Spiele je
  Runde, unverändert).
- **Phase 2:** Für jedes Spiel im Stapel wird gezählt, ob `api-football` und/oder
  `football-data` dafür einen Treffer lieferten (0, 1 oder 2). Das **schlechteste** Spiel im
  Stapel (`minTreffer`) bestimmt, wie viele KI-Läufe der **ganze** Stapel zusätzlich braucht —
  nicht jedes Spiel einzeln, weil ein KI-Lauf ohnehin den ganzen Stapel in einem Prompt
  beantwortet: `minTreffer===0` → alle drei KI-Wege (2× Gemini, 1× Sonnet), genau wie vor dem
  11.9.2026 · kein Spiel mit 0, aber mindestens eins mit genau 1 → zwei KI-Wege (2× Gemini) ·
  alle Spiele mit 2 → ein KI-Weg (1× Gemini) reicht.
  **Beispiel, mit den drei Codezeilen belegt:**
  ```
  var minTreffer=2;
  ziel.forEach(function(p){
    var n=(hat(afErg,p.id)?1:0)+(hat(fdErg,p.id)?1:0);
    if(n<minTreffer) minTreffer=n;
  });
  var kiZahl = (minTreffer===0) ? 3 : (minTreffer===1 ? 2 : 1);
  ```
  Angenommen ein Stapel mit drei Spielen S0/S1/S2: `football-data` findet S0 (1 Treffer),
  `api-football` findet nichts, S1 wird von beiden gefunden (2 Treffer), S2 wird von keiner
  Quelle gefunden (0 Treffer). Die Schleife läuft `n` für S0=1, S1=2, S2=0 durch;
  `minTreffer` sinkt bei S0 von 2 auf 1, bleibt bei S1 unverändert bei 1 (2 ist nicht kleiner),
  fällt bei S2 auf 0. Ergebnis: `minTreffer=0` → `kiZahl=3` → alle drei KI-Wege laufen für
  den ganzen Stapel, **obwohl S0 und S1 schon Strukturtreffer hatten** — S2 allein zieht den
  ganzen Stapel auf den höchsten Bedarf, kein Spiel wird zurückgelassen. S0 bekommt dadurch am
  Ende 1 Struktur- plus 3 KI-Läufe (vier insgesamt), mehr als die früher feste Drei — **kein
  Fehler**, `refEinigkeit()` wertet ohnehin alle vorhandenen guten Läufe aus, unverändert.
- Ist dagegen jedes Spiel im Stapel von beiden Quellen gefunden (`minTreffer=2` für alle),
  reicht ein einziger Gemini-Lauf — die Rechnung oben liefert dann direkt `kiZahl=1`.

**`pruefAuswerten()` und `refEinigkeit()` ausdrücklich NICHT angefasst** (Ondos Auflage) — die
Drei-Läufe-Schwelle und die Zwei-von-drei-Einigkeitsregel (Ondo, 3.9.2026) gelten exakt wie
vorher. Nur Zahl und Herkunft der Läufe je Spiel ändern sich.

**Eigener Fehler im ersten Entwurf, noch vor der Auslieferung im eigenen Trockentest gefunden
und behoben, offen benannt statt verschwiegen:** Die erste Fassung befüllte die KI-Wege mit
`kiWege.slice(0, kiZahl)`. Ist nur ein KI-Anbieter gespeichert (z. B. Gemini ohne
Sonnet-Schlüssel), hat `kiWege` aber nur zwei Einträge — `slice(0,3)` liefert dann nur diese
zwei, **kappt statt aufzufüllen**. In genau dieser, plausiblen Geräte-Konstellation (ein
Gehirn konfiguriert, kein zweites) wäre die Drei-Läufe-Schwelle **nie wieder** erreichbar
gewesen — derselbe strukturelle Fehler, den dieser Auftrag beheben soll, an neuer Stelle
unabsichtlich neu eingebaut. Der eigene Trockentest (Fall 6, siehe unten) deckte das auf, bevor
etwas ausgeliefert wurde. **Behoben:** Auffüllen mit Wiederholung
(`wege.push(kiWege[wi % kiWege.length])`) — dieselbe Wirkung wie die alte,
jetzt ersetzte `while(wege.length<3) wege.push(wege[wege.length-1])`-Zeile, nur über die
tatsächlich benötigte `kiZahl` statt einer festen Drei.

**Verifiziert:** `node --check` bestanden. **9 neue Prüfungen** an der echten, wortgleich aus
`beta.html` herausgeschnittenen Zwei-Phasen-Logik (kein Nachbau, dieselbe Technik wie bei
früheren Lieferungen — die Promise.all-Klammer wird durch einen synchronen Testaufruf mit
vorgegebenen Struktur-Ergebnissen ersetzt, der restliche Code läuft wortgleich):
1. 0/0/0-Strukturtreffer, beide KI-Anbieter → drei KI-Wege.
2. gemischt 2/1/0 → schlechtestes Spiel (0) zieht den ganzen Stapel auf drei KI-Wege.
3. 1/1/1 → zwei KI-Wege.
4. 2/2/2 → ein KI-Weg.
5. keine Strukturquelle konfiguriert → exakt das alte Vor-11.9.-Verhalten (drei KI-Wege).
6. **nur Gemini, kein Sonnet, keine Strukturquelle** (der selbst gefundene Auffüll-Fall) →
   exakt drei Läufe, alle auf Gemini, `einAnbieter=true`.
6b. derselbe Auffüll-Fall bei `kiZahl=2` → exakt zwei Läufe, nicht einer.
6c. nur Sonnet konfiguriert, keine Strukturquelle → exakt drei Läufe, alle auf Sonnet.
7. beide Strukturquellen UND beide KI-Anbieter konfiguriert, `minTreffer=2` → `einAnbieter`
   bleibt korrekt `false`, weil zwei echte Strukturquellen mitliefen, auch wenn nur ein
   KI-Lauf nötig war.
Alle neun bestanden. `pruefe.py`: ALLES SAUBER. **Keine neuen Sprachschlüssel** (349
unverändert). **Kein Schnitt in der Messreihe** — reine Auswertungslogik, nicht die
Vorhersagen selbst. `APP_VERSION` weiter 18.

**Ausdrücklich NICHT Teil dieser Lieferung** (Ondos Auftrag, Punkt 4/5): `schiri-ergebnisse-holen.js`,
die GitHub-Actions-Datei, die Monatsdateien im Repo — reine Änderung an `beta.html`. Keine neue
Berechtigung, kein neuer Schlüssel, kein Schreibzugriff auf das Repo aus dem Browser.

**🔴 Status ausdrücklich NICHT auf „behoben" gesetzt, auch wenn alle Prüfungen sauber sind
(Ondos ausdrückliche Auflage):** Backlog-Punkt 81 bleibt auf **OFFEN**, mit dem Vermerk „Wege-
Neuzusammensetzung ausgeliefert, Bestätigung durch einen echten Prüfzyklus am Gerät steht aus".
Erst wenn Ondo „Ergebnisse prüfen" tatsächlich laufen lässt und bisher hängengebliebene Spiele
jetzt ein Ergebnis bekommen, gilt dieser Teil des Punktes als bestätigt — die zweite,
unbewiesene Vermutung zu stillen Teilfehlschlägen (oben) bleibt davon unabhängig offen.

→ **🔴 Diagnose, 13.9.2026 (Ondos Auftrag, reine Untersuchung, kein Codeaufwand): warum
football-data.org nie als Quelle in `beta.html` erscheint — CORS-Vermutung GEPRÜFT UND
BESTÄTIGT, mit echten Testabrufen, nicht nur behauptet.**

**Grenze zuerst genannt, nicht verschwiegen (Art. 11):** Diese Sitzung hat keinen Zugriff auf
Ondos gespeicherten `footballDataKey`/`apiFootballKey` — Schritt 2 des Auftrags („mit Ondos
gespeichertem Schlüssel") war damit wörtlich nicht ausführbar. Ersatzweise mit einem
Platzhalter-Token getestet, der ausdrücklich als ungültig erkannt wird (siehe unten) — die
CORS-Frage selbst ist davon unberührt: CORS-Kopfzeilen werden vom Server unabhängig davon
gesetzt, ob ein Token gültig ist, weil die Ablehnung eines Tokens serverseitig erst NACH einer
erfolgreichen CORS-Prüfung passiert.

**Echter Testabruf, football-data.org, `GET https://api.football-data.org/v4/matches?dateFrom=2026-09-12&dateTo=2026-09-12`:**
- Ohne jeden Header: `HTTP 200`, Antwort `{"filters":{"dateFrom":"2026-09-12","dateTo":"2026-09-12","permission":null},"resultSet":{"count":0},"matches":[]}` — anonymer Zugriff liefert leere Treffer, keine Fehlermeldung.
- Mit `Origin: https://ondo-control.github.io` und einem ungültigen Platzhalter-Token: `HTTP 400`, `{"message":"Your API token is invalid.","errorCode":400}` — die Serverantwort selbst bestätigt, dass ein echtes Token die Anfrage weiterbringen würde; das ist keine grundsätzliche Sperre.
- **Der entscheidende Befund liegt in der OPTIONS-Preflight-Antwort**, die ein echter Browser bei jeder Anfrage mit einem eigenen Kopf-Feld wie `X-Auth-Token` automatisch zuerst verschickt:
  ```
  OPTIONS https://api.football-data.org/v4/matches?...
  Origin: https://ondo-control.github.io
  Access-Control-Request-Headers: X-Auth-Token

  HTTP/1.1 204 No Content
  Access-Control-Allow-Methods: GET,OPTIONS
  Access-Control-Allow-Origin: http://localhost
  Access-Control-Allow-Headers: X-Auth-Token, X-Response-Control, X-Authenticated-Client
  ```
  **`Access-Control-Allow-Origin` ist gesetzt, aber fest auf `http://localhost`** — geprüft mit
  drei verschiedenen `Origin`-Werten (Ondos echte Adresse, `https://example.com`, ganz ohne
  Origin-Kopf): **in allen drei Fällen exakt derselbe, unveränderte Wert `http://localhost`**,
  keine Spiegelung des gesendeten Origins. football-data.org lässt Browser-Zugriffe (CORS)
  nachweislich nur von `localhost` zu, also nur für lokale Entwicklung — nicht von Ondos echter
  Adresse `https://ondo-control.github.io`.
- **Fall (a) trifft zu, wortgleich wie im Auftrag umrissen:** Ein echter Browser an Ondos
  Adresse würde diese Preflight-Antwort sehen, den fehlenden Match zwischen gesendetem und
  erlaubtem Origin erkennen und die eigentliche GET-Anfrage **gar nicht erst abschicken** — der
  `fetch()`-Aufruf in `footballDataLauf()` scheitert dadurch mit einem generischen Netzwerkfehler
  (in Chrome/Safari typischerweise „Failed to fetch"), das bestehende `.catch(function(){ return
  []; })` fängt das still ab. **Genau das erklärt, warum football-data.org nie als Quelle
  erscheint, unabhängig von Kontogültigkeit oder Ligen-Abdeckung** — beides wurde in dieser
  Diagnose vorher fälschlich als alleinige Erklärung behandelt (siehe die berichtigten Absätze
  weiter oben in diesem Punkt).

**Zum Vergleich, API-Football, `OPTIONS https://v3.football.api-sports.io/fixtures?date=2026-09-12`:**
  ```
  HTTP/2 204
  access-control-allow-methods: GET, POST, OPTIONS
  access-control-allow-origin: *
  access-control-allow-headers: x-rapidapi-key, x-apisports-key, x-rapidapi-host, content-type, authorization, x-requested-with
  ```
  **`Access-Control-Allow-Origin: *`** — uneingeschränkt, jeder Browser-Ursprung ist erlaubt.
  **Fall (d) getrennt vermerkt: Bei API-Football liegt die Ursache NICHT bei CORS.** Der
  normale `GET`-Testabruf (Platzhalter-Token) liefert `HTTP 403`,
  `{"errors":{"token":"Invalid API key, please check your request and credentials."}}` — ein
  inhaltlicher Fehler (ungültiges Token, deckt sich mit der bei Punkt 9 bereits dokumentierten
  Kontosperre „Your account is suspended"), keine Browser-Blockade. Ohne echten, gültigen
  Schlüssel dieser Sitzung nicht abschliessend von der Kontosperre zu unterscheiden — beide
  Ursachen sind hier ohnehin bereits bekannt und unabhängig von CORS.

**Was diese Diagnose NICHT zeigt, ehrlich benannt (Art. 11):** Ob football-data.org diese
`localhost`-Beschränkung generell für alle Konten setzt oder nur für die kostenlose Stufe —
nicht geprüft, weil dafür ein echtes Konto nötig wäre. Ob ein Wechsel auf einen serverseitigen
Weg (z. B. über die bereits bestehende GitHub-Actions-Automatik, die dieselbe Quelle täglich
erfolgreich abruft, weil sie nicht im Browser läuft und daher nicht der CORS-Regel unterliegt)
gewünscht ist — reine Diagnose, kein Vorschlag zum Bau (Art. 8, ausdrücklicher Auftrag „KEIN
Fix ohne separaten Auftrag").

**Kein Codeaufwand, kein Eingriff an `state`, an der Speicherung, an
`schiri-ergebnisse-holen.js` oder an der GitHub-Actions-Datei** — wie beauftragt. Kosten:
sechs echte, minimale Testabrufe innerhalb des kostenlosen Kontingents, kein Modellaufruf
ausser diesem Bericht selbst.

> **🔴 football-data.org-Platz von Live-Aufruf auf Archivdatei-Lesen umgestellt, 14.9.2026
> (`beta.html` v19.13.3), Ondos ausdrücklicher Auftrag — voller Hergang, nicht nur eine
> Zeile:**
>
> **Anlass:** Die CORS-Diagnose oben zeigt, dass football-data.org Browserzugriffe
> strukturell blockiert (`Access-Control-Allow-Origin: http://localhost`, fest, unabhängig
> vom gesendeten Origin) — `footballDataLauf()` konnte deshalb nie einen echten Treffer
> liefern, unabhängig von Konto oder Ligen-Abdeckung. Die tägliche GitHub-Actions-Automatik
> (`schiri-ergebnisse-holen.js`) sammelt dieselbe Quelle aber bereits erfolgreich in
> Monatsdateien unter `daten/schiri-ergebnisse/JJJJ-MM.json`, weil sie nicht im Browser
> läuft und daher nicht der CORS-Regel unterliegt — genau der Weg, den die Diagnose oben
> bereits als mögliche Richtung nannte, ohne ihn vorzuschlagen (Art. 8).
> `raw.githubusercontent.com` erlaubt Browserabrufe auf öffentliche Repo-Dateien ausdrücklich,
> anders als football-data.org selbst.
>
> **Bauweise:** Neue Funktion `footballDataArchivLesen(ziel)` (Ersatz für `footballDataLauf()`
> als Strukturweg in Phase 1 der Prüfrunde, Zwei-Phasen-Logik aus v19.13.2 selbst
> unangetastet): ermittelt aus `ziel` alle betroffenen Monate (auch bei einem Monatswechsel
> innerhalb desselben Stapels), lädt jede betroffene Monatsdatei per `fetch()` von
> `raw.githubusercontent.com` (kein Header, kein Schlüssel), führt die geladenen Spiele
> zusammen und wendet die bestehende, **unveränderte** `strukturAbgleich()` darauf an — das
> Feldformat der Monatsdateien passt genau auf die Form, die `strukturAbgleich()` als
> „fixtures" erwartet, kein Nachbau der Abgleichlogik nötig. Je Treffer wird `quelle` im
> Nachhinein auf die menschlich öffnbare GitHub-Seite der zuständigen Monatsdatei gesetzt
> (`.../blob/main/daten/schiri-ergebnisse/JJJJ-MM.json`), nicht die rohe Adresse — wie
> beauftragt. Eine fehlende (Datei noch nicht angelegt, HTTP 404), per Netzwerkfehler
> unerreichbare oder kaputte Monatsdatei ergibt für genau diesen Monat ein leeres Ergebnis,
> nie einen Absturz — derselbe Negativlisten-Geist wie bei den anderen Strukturquellen.
> Der interne Weg-Bezeichner für diesen Platz ist von `'football-data'` auf
> `'football-data-archiv'` umbenannt — geprüft und konsequent mitgezogen an beiden Stellen,
> an denen er sonst noch vorkam (der `strukturAnbieter`-Zählung für `einAnbieter` und dem an
> `verarbeite()` übergebenen Modell-Label für `refRoh`/KI-Log). `apiFootballLauf()`,
> `pruefAuswerten()` und `refEinigkeit()` **ausdrücklich unangetastet**.
> `footballDataLauf()` (der alte Live-Aufruf) **bewusst NICHT gelöscht** — als „NICHT
> AUFGERUFEN seit 14.9.2026" markiert stehen gelassen, sofort wieder nutzbar, falls
> football-data.org die CORS-Beschränkung je aufhebt.
> **Ausdrücklich NICHT Teil dieser Lieferung:** `schiri-ergebnisse-holen.js`, die
> GitHub-Actions-Datei, `apiFootballLauf()` — reine Änderung an `beta.html`, wie beauftragt.
>
> **🔴 Eigener Fehler im ersten Entwurf, im eigenen Trockentest gefunden und vor der
> Auslieferung behoben:** Der erste Entwurf zählte `football-data-archiv` UNBEDINGT als
> eigenen `strukturAnbieter` (Begründung: der Archiv-Weg braucht keinen Schlüssel, macht
> also immer einen echten Versuch). Das hätte `einAnbieter` — die echte, von Ondo genutzte
> Warnung „⚠ Nur ein Anbieter verfügbar" — **dauerhaft unerreichbar gemacht**: `alleWege`
> hätte ab sofort bei jeder Runde mindestens zwei verschiedene Werte enthalten
> (`'football-data-archiv'` plus ein KI-Weg), egal wie die App konfiguriert ist. Behoben:
> `football-data-archiv` zählt jetzt nur dann als eigener Anbieter, wenn es in der jeweiligen
> Runde tatsächlich einen Treffer geliefert hat (`fdErg.length`) — `api-football` bleibt
> unverändert am gespeicherten Schlüssel (`hatApiFootball()`), wie beauftragt.
> **Verifiziert:** `node --check` bestanden. Zwei echte Trockentests an den wortgleich
> herausgeschnittenen Funktionen (kein Nachbau): **`footballDataArchivLesen()`, 14 Prüfungen**
> — ein Spiel in der Archivdatei (Treffer, korrekte Tore, korrekte Monatsseite als Quelle) ·
> ein Spiel nicht in der Archivdatei (kein Treffer) · ein Stapel über zwei Monate gleichzeitig
> (beide Dateien abgerufen, je eigene Monatsseite als Quelle) · eine noch nicht angelegte
> Monatsdatei (HTTP 404) · eine kaputte JSON-Datei · ein echter Netzwerkfehler · ein leerer
> Stapel — alle ohne Absturz. **`einAnbieter`-Logik nach dem Fix, 4 Prüfungen** — nur Gemini
> konfiguriert und football-data-archiv ohne Treffer ergibt weiterhin `einAnbieter=true` (die
> Warnung funktioniert) · football-data-archiv MIT Treffer zählt korrekt als eigener Anbieter
> (`einAnbieter=false`) · api-football zählt weiterhin per Konfiguration, auch ohne Treffer ·
> gemischte KI-Wege ohne Strukturtreffer bleiben unverändert. `pruefe.py` danach: ALLES
> SAUBER.
> **Keine neuen Sprachschlüssel** (349 unverändert). **Kein Schnitt in der Messreihe.**
> `beta.html` jetzt v19.13.3.
> **🔴 Status bleibt ausdrücklich OFFEN, nicht auf „behoben" gesetzt:** Bestätigung durch
> einen echten Prüfzyklus am Gerät steht aus, wie schon bei der Wege-Neuzusammensetzung
> (v19.13.2). Erst wenn Ondo „Ergebnisse prüfen" laufen lässt und football-data.org dabei
> tatsächlich Treffer liefert, gilt dieser Teil als bestätigt.

---

---

### Punkt 4 — Daten-Export in die stabile Version

**Nicht zu verwechseln mit „Datensicherung" (gebaut in v19.1).** Die Sicherung schützt vor Datenverlust; dieser Punkt überträgt die Messdaten aus der Beta in die stabile Version. Ohne ihn geht bei der Beförderung alles Gesammelte verloren.
→ *Hier stand bis heute „Unmittelbar vor der Beförderung" — eine reine Reihenfolge-Festlegung, kein technischer Blocker (siehe Antwort an Ondo, 12.9.2026: die Beförderung selbst ist laut letztem Stand vom 31.7. weiterhin gesperrt, Kriterium (f) und (c) offen, siehe Punkt 5).*
→ **🔴 Ondos Entscheidung (12.9.2026):** „Wenn du jetzt Punkt 3 gelöst hast mit dem Trainingsraum, ist für mich Punkt 4 freigeschaltet." Mit der Trainingsraum-Lösung bei Punkt 77 (Zulassungsregel nach Datum, Wiederverwendung von `vorhersageGehirn()`) ist diese Bedingung erfüllt — **Punkt 4 ist damit unabhängig vom Stand der Beförderung freigegeben**, kann jederzeit gebaut werden.
→ **Vor dem Bau geklärt (12.9.2026), Ergebnis: Zielbild statt sofortigem Bau.** Vergleich der beiden Dateien ergab: `OndoControl.html` (Stabil, v17) speichert Vorhersagen/Wetten in einer deutlich einfacheren Form als `beta.html` heute — ohne Markt-Aufschlüsselung, ohne Angabe welches Gehirn geantwortet hat, ohne Trainingsraum, ohne Kombi-Verknüpfung — und enthält aktuell keine echten Daten von Ondo, nur Test-Platzhalter. Zwei Wege zur Wahl: (A) Bei der Beförderung übernimmt die stabile Version den heutigen Code der Beta vollständig — der Export ist dann nur eine Datei-Übergabe, kein Informationsverlust, aber gebunden an den Stand der Beförderung. (B) Ein Export in die heutige, einfachere Stabil-Form, unabhängig von der Beförderung sofort baubar, aber mit echtem Verlust (Märkte, Gehirn-Herkunft, Trainingsraum, Kombi-Verknüpfung gingen verloren). **Ondo hat sich für (A) entschieden** und Punkt 4 auf „wartet auf Beförderung" gesetzt — kein Bauaufwand jetzt, kein Aufwand, der bei einer Beförderung nach Weg (A) zur Wegwerfarbeit würde.
→ **🔴 Ondos Nachfrage (12.9.2026): worauf genau wird gewartet, und wann endet die Wartezeit?**
~~Erste Antwort (12.9.2026, in derselben Sitzung): Kriterium (c) und (f) seien beide offen,
(f) eine ungeprüfte Messfrage.~~ **🔴 BERICHTIGT, noch am selben Tag, nach Ondos berechtigter
Nachfrage, warum derselbe Punkt „tausendmal" wiederkehrt:** Das war falsch. Im Sitzungsverlauf
selbst nachgesehen (nicht aus dem Gedächtnis behauptet — Arbeitsregel H), gefunden: **Ondo hat
Kriterium (f) in dieser selben Sitzung bereits ausdrücklich aufgehoben**, wörtlich: „ich habe
dir schon mal gesagt, dass ich die Regel ‚Kriterium (f)' … wiederaufheben oder umgehen kann,
wie es mir passt und es passt mir jetzt!" — von Claude damals bestätigt: „Kriterium (f) ist
deine eigene Regel, du hebst sie auf" und später nochmals „Kriterium (f): Ist erledigt, du
hast es aufgehoben." **Diese Aufhebung wurde nie in dieses Dokument geschrieben** — deshalb ist
sie beim nächsten Mal (und jetzt ein zweites Mal) aus dem alten, schriftlichen 31.7.-Stand neu
„aufgelebt", obwohl sie im Gespräch längst entschieden war. Das ist der eigentliche Fehler,
nicht Ondos Erinnerung. **Berichtigter Stand: Kriterium (f) gilt als von Ondo aufgehoben, kein
Blocker mehr.** **Kriterium (c)** ist tatsächlich anders gelagert: Claude hat schon einmal
eingeschätzt „die Datenmenge reicht heute für eine Beförderungsentscheidung", ChatGPT stimmte
zu — aber Ondo hat dazu nie ein ausdrückliches „ja, entschieden" gesagt wie bei (f). Bleibt
deshalb ehrlich offen, bis er das tut (kann er jederzeit, ohne Bauaufwand). **Kriterium (g)**
(Antwortkonsistenz durch Wiederholungsläufe) ist ein drittes, eigenes Kriterium, mit (f) NICHT
identisch — am 6.8.2026 von ChatGPT UND Gemini gemeinsam zur Zurückstellung empfohlen, bis
heute nicht getestet, echt offen, nicht von irgendjemandem übergangen. **Ausserdem, ehrlich
nachgetragen statt verschwiegen:** Der Schiedsrichter gilt nach Ondos eigener, strenger
Definition vom 2.9.2026 („zuverlässige Ergebnisse für alle künftigen Spiele, ohne Gegenprüfung
im Chat") weiterhin als NICHT repariert, trotz der 3-von-3-Einigkeitsregel (Backlog-Punkt 68) —
und die siebte Fehlerart („Heim und Gast vertauscht", 29.7.) hat weiterhin keine eigene
Absicherung. Einzelheiten und der volle Fehlerarten-Katalog: `STAND.md`, „Der Schiedsrichter —
elf Fehlerarten". Das betrifft die Beförderung insgesamt, unabhängig von (c)/(f)/(g) — nicht
neu erfunden, nur hier zum ersten Mal an dieser Stelle mit den anderen zusammengeführt.
→ **🔴 Nachtrag 13.9.2026: Auch Kriterium (c) jetzt entschieden.** Ondo: „Wir haben genug
Spiele!!!!" Kein Blocker mehr, sofort geschrieben statt mündlich stehen gelassen. Einzelheiten
und die Zahlen dazu (468 bewertete Aussagen Sonnet, 465 Flash, Stand 4.9.2026): Punkt 5. Was
die Beförderung nach heutigem Stand noch offen hält: nur noch (g) und der Schiedsrichter-/
Fehlerarten-Stand oben — nicht mehr (f), nicht mehr (c).

---

### Punkt 34 — Brier-Score als zweite Kennzahl neben der Kalibrierung

→ **Vorabrechnung von Chat 12 aus dem KI-Log, je 180 bewertete Aussagen:** Sonnet **0,2593**
(schlechter als Raten), Flash **0,2471** (knapp besser). Vergleichswert **0,2500** = wer immer
50 % sagt.
→ **🔴 Berichtigung des Funds:** Er behauptet, die Berichtigung von Punkt F ändere die Zahl
nicht. **Falsch** — Sonnet springt auf **0,2418** und damit von *schlechter als Raten* auf
*besser als Raten*. **Der Brier-Score ist damit ein zusätzliches Argument für die
Berichtigung.**
→ **Zwei-Probleme-Regel erfüllt:** macht die Gehirne trotz unterschiedlicher Entschlossenheit
vergleichbar **und** schliesst die selbst benannte 50-%-Lücke.
→ **Kosten: keine.** Aus vorhandenen Daten rechenbar, keine neue Messung, kein Modellaufruf,
kein Schnitt.
→ **Die Zahlen von 14.8. sind eine Vorabrechnung, kein Ergebnis** — bei 330/327 Aussagen
gerechnet, heute stehen 501/504. Vor der Übernahme in die Dokumente neu gegen die App rechnen.

> **🔴 ENTSCHIEDEN am 7.9.2026 (Ondo, delegiert an Claudes Einschätzung: „wenn du das als
> nützlich findest, dann ja"). Claudes Einschätzung, mit Begründung:** Ja — aus drei Gründen.
> **Erstens** ist der Brier-Score kein Duplikat der bestehenden Kalibrierungsabweichung: Die
> Abweichung mittelt über sechs feste Bänder (1–49 % usw.), der Brier-Score wird je
> Einzelaussage gebildet und leidet deshalb nicht an der „zu wenige Aussagen im Band"-Grenze,
> die STAND.md bei kleinen Bändern (z. B. Sonnets 90–99 %) ausdrücklich benennt. **Zweitens**
> ist er bereits zweimal von Hand gerechnet worden und beide Male aussagekräftig — die
> auffälligste Erkenntnis („kein Gehirn ist nachweislich besser als immer 50 %") steht bisher
> in keinem laufend aktualisierten Dokument, nur in dieser archivierten Fassungsnotiz.
> **Drittens die Kosten:** reine Rechnung aus bereits vorhandenen Daten (`state.kiProtokoll`),
> kein neuer Modellaufruf, kein Geld, keine neue Messung, kein Schnitt in der Messreihe —
> dieselbe Kostenklasse wie die bestehende Kalibrierungs-/Entschlossenheits-Anzeige im
> Finanzen-Tab. **Was heute NICHT entschieden ist:** die genaue Umsetzung (Anzeigeort,
> Rundung, ob als eigene Zeile oder in der bestehenden Kalibrierungstabelle) — das ist ein
> eigener, noch nicht beauftragter Bauschritt.

> **🔴 GEBAUT am 10.9.2026, `beta.html` v19.8.21.** Neue reine Funktion `calcBrierScore(quelle)`
> — eigene, unveränderte Sammelschleife wie `calcKalibrierung()` (dieselbe Datengrundlage:
> `m.p`, `m.status`), rechnet je bewerteter Aussage `(p/100 − Treffer)²` und mittelt über alle
> Aussagen des Gehirns. `calcKalibrierung()` selbst bleibt unangetastet (Arbeitsregel H).
> **Umsetzungsfragen aus dem Beschluss jetzt entschieden:** Anzeigeort — in der bestehenden
> Kalibrierungstabelle (Finanzen-Tab), nicht als eigene Zeile, damit beide Kennzahlen an einem
> Ort stehen (Punkt 45). Rundung — vier Nachkommastellen, wie in den bisherigen Handrechnungen
> (0,2429 usw.), damit alte und neue Werte vergleichbar bleiben.
> **Verifiziert:** `node --check` bestanden. Trockentest an der echten, aus `beta.html`
> herausgeschnittenen Funktion (kein Nachbau), **11 Prüfungen**: von Hand nachgerechnetes
> Beispiel trifft exakt · „immer 50 %, halb richtig" ergibt exakt den App-Vergleichswert 0,25 ·
> hohe Zuversicht mit ausschliesslich richtig liegt nahe 0, mit ausschliesslich falsch nahe 1 ·
> trennt nach Gehirn · zählt nur `status` richtig/falsch, nicht offen · zählt nur `aera==='v19'`,
> nicht das v18-Archiv · fehlendes `p` fällt wie bei `calcKalibrierung()` auf 50 zurück · `p`
> wird auf 1–99 geklemmt, nicht auf einen ausserhalb liegenden Wert gerechnet. `pruefe.py`
> danach: ALLES SAUBER.
> **2 neue Sprachschlüssel** (`calibBrier`, `calibSpread` — Letzterer für Punkt 35, in derselben
> Lieferung mitgezählt, 254 → 256). **Kein Schnitt in der Messreihe** — reine Anzeigefunktion,
> liest nur vorhandene Daten neu aus. `APP_VERSION` weiter 18.

---

### Punkt 35 — Streuungsangabe für die Hauptkennzahl

→ **Nachgerechnet von Chat 12** (Bootstrap, 600 Ziehungen über die 180 Aussagen): Sonnet 7,6 %
mit einem 90-%-Bereich von **3,9 bis 14,7** · Flash 8,1 % mit **4,9 bis 14,5**.
→ **Folge:** Der Unterschied „5 gegen 9" lag **vollständig im Rauschen**. Die Kennzahl ist bei
dieser Datenmenge auf mehrere Prozentpunkte genau, nicht auf einen.
→ **Kosten:** keine für die Entscheidung; die Anzeige in der App wäre eine kleine
Codeänderung ohne Schnitt.

> **🔴 ENTSCHIEDEN am 7.9.2026 (Ondo, delegiert an Claudes Einschätzung).** Ja, aus demselben
> Grund wie bei Punkt 34, mit einem zusätzlichen, konkreten Nutzen: **In `STAND.md` steht bei
> praktisch jedem Messstand von Hand der Satz „die Zahlen sind auf mehrere Prozentpunkte
> genau, nicht auf einen" — eine Absicherung ohne Zahl.** Eine echte Streuungsangabe würde
> diesen wiederkehrenden, handgeschriebenen Vorbehalt durch eine tatsächliche Zahl ersetzen,
> statt ihn bei jedem Messstand neu zu formulieren (Punkt 45 — ein Ort je Tatsache gälte dann
> auch hier). **Kosten wie bei Punkt 34:** keine neue Messung, kein Geld. **Offene
> Umsetzungsfrage, heute nicht entschieden:** ob Bootstrap (wie Chat 12s Nachrechnung) oder ein
> geschlossenes Rechenverfahren (Standardfehler) verwendet wird — das ist eine Detailfrage des
> Bauschritts, nicht der Grundsatzentscheidung.

> **🔴 GEBAUT am 10.9.2026, `beta.html` v19.8.21.** Offene Umsetzungsfrage entschieden:
> **Bootstrap**, nicht Standardfehler — dasselbe Verfahren wie Chat 12s Nachrechnung vom
> 14.8.2026, damit alte und neue Werte vergleichbar bleiben. Neue reine Funktion
> `calcStreuung(quelle)`: 600 Ziehungen mit Zurücklegen aus den bewerteten Aussagen des
> Gehirns, je Ziehung die Kalibrierungsabweichung neu gerechnet (neue, eigene Hilfsfunktion
> `abwAusPunkten()` — `calcKalibrierung()` selbst bleibt unangetastet), 90-%-Bereich als
> 5./95. Perzentil der 600 Werte. Weniger als zwei Punkte: kein Bootstrap möglich, `null` statt
> geraten. Anzeigeort — in derselben Kalibrierungstabelle wie Punkt 34, direkt neben der
> Abweichung.
> **Ehrlich benannt:** Das ist die einzige Rechenfunktion im Projekt, die echten Zufall nutzt,
> wie ein Bootstrap es verlangt — im Unterschied zu jeder anderen, deterministischen
> Anzeigefunktion. Der Trockentest prüft deshalb Kennwerte (gültiger, geordneter Bereich, Nähe
> zum Punktschätzer aus `calcKalibrierung()`), nicht exakte Zahlen — kein Schein-Determinismus
> vorgetäuscht.
> **Verifiziert:** `node --check` bestanden. Trockentest an der echten, aus `beta.html`
> herausgeschnittenen Funktion (kein Nachbau), **9 Prüfungen**: `null` ohne Daten · `null` bei
> nur einem Punkt · liefert ein Ergebnis bei genug Daten · Bereich geordnet (unten ≤ oben) ·
> Bereich nicht negativ · Bereich liegt nah am Punktschätzer aus `calcKalibrierung()` · dieselbe
> Punktzahl wie `calcKalibrierung()` · `calcKalibrierung()` liefert nach Aufruf der neuen
> Funktionen weiterhin dasselbe (Regressionsbeweis, dass sie unangetastet bleibt) ·
> `state.kiProtokoll` bleibt nach allen Aufrufen unverändert. **Fünf Wiederholungen des ganzen
> Trockentests hintereinander, wegen des echten Zufalls in `calcStreuung()`** — alle fünf ohne
> Fehlschlag. `pruefe.py` danach: ALLES SAUBER.
> **Sprachschlüssel: 0 neue in dieser Lieferung** (beide für Punkt 34/35 nötigen Schlüssel
> wurden bereits bei Punkt 34 mitgezählt). **Kein Schnitt in der Messreihe.** `APP_VERSION`
> weiter 18.

---

### Punkt 5 — Beförderungskriterium (c) neu fassen

15 Bewertungen sind statistisch zu wenig, 100 dauern Monate. Vorschlag Claude: Beförderung nach Stabilität und Fehlerfreiheit entscheiden, die Messung läuft danach weiter. **Inhalt gehört in den Blueprint.**
→ *Vermerk 31.7.: Die Beförderung ist derzeit ohnehin gesperrt — Kriterium (f) verlangt Null-Fehler-Toleranz beim Schiedsrichter. Einzelheiten in `PROJEKT-STATUS.md`.* **🔴 BERICHTIGT
12.9.2026: Kriterium (f) wurde noch in derselben Sitzung von Ondo ausdrücklich aufgehoben,
siehe unten — dieser Vermerk vom 31.7. ist seither überholt, stand aber nirgends berichtigt.*
→ ~~Ondos Nachfrage zu Punkt 4 beantwortet (12.9.2026): Was fehlt konkret bis zur
Beförderung? … Nur (c) und (f) sind im aktuellen Stand als offen vermerkt … (f) ist eine
Messfrage, keine Entscheidung … der heutige Fehlerstand ist unbekannt, bis er neu geprüft
wird.~~ **🔴 BERICHTIGT, noch am selben Tag (12.9.2026):** Diese Antwort war falsch. Ondo
fragte zu Recht, warum derselbe Punkt in dieser Sitzung immer wieder als ungeklärt auftaucht.
Im tatsächlichen Sitzungsverlauf nachgesehen (Arbeitsregel H, nicht behauptet): **Ondo hat
Kriterium (f) bereits früher in dieser Sitzung ausdrücklich aufgehoben** — wörtlich: „ich habe
dir schon mal gesagt, dass ich die Regel ‚Kriterium (f)' … wiederaufheben oder umgehen kann,
wie es mir passt und es passt mir jetzt!" Claude bestätigte das damals zweimal: „Kriterium (f)
ist deine eigene Regel, du hebst sie auf" und später „Kriterium (f): Ist erledigt, du hast es
aufgehoben." **Diese Aufhebung wurde nie in ein Dokument geschrieben** — genau deshalb ist sie
beim nächsten Anlauf aus dem alten 31.7.-Schriftstand neu „aufgelebt", ein zweites Mal jetzt.
Fehler lag in der fehlenden Buchführung (Arbeitsregel F), nicht in Ondos Erinnerung.
**Richtiger, aktueller Stand der sieben Kriterien (10.7.2026, `BLUEPRINT-PROTOKOLL.md`):**
- **(f) Schiedsrichter-Validierung, Null-Fehler-Toleranz — von Ondo aufgehoben, kein
  Blocker mehr.**
- **(c) Trefferquoten-Differenz bei ≥15 bewerteten Tipps — 🔴 von Ondo entschieden (13.9.2026):
  „Wir haben genug Spiele!!!!"** Kein Blocker mehr. Beleg zur Grössenordnung (Arbeitsregel H,
  letzter abgelesener Stand 4.9.2026, `STAND.md`): 468 bewertete Aussagen bei Sonnet, 465 bei
  Flash — beide weit über der ursprünglichen 15-Tipps-Grenze. Deckt sich mit Claudes früherer
  Einschätzung „die Datenmenge reicht heute" und ChatGPTs Zustimmung dazu.
- **(g) Antwortkonsistenz durch Wiederholungsläufe — echt offen, eigenständig, nicht mit (f)
  verwechseln.** Am 6.8.2026 von ChatGPT UND Gemini gemeinsam zur Zurückstellung empfohlen
  (nicht von Claude erfunden), bis heute nicht getestet.
- **(a), (b), (d), (e)** wurden seit dem 31.7. nicht neu geprüft — Stand unbekannt, nicht als
  erfüllt angenommen (Art. 11).
**Zusätzlich, ehrlich dazugehörig, nicht Teil der sieben Kriterien selbst:** Der Schiedsrichter
gilt nach Ondos eigener, strengerer Definition vom 2.9.2026 („zuverlässige Ergebnisse für alle
künftigen Spiele, ohne Gegenprüfung im Chat") weiterhin als NICHT repariert — die 3-von-3-
Einigkeitsregel (Backlog-Punkt 68) ist eine echte Absicherung, aber keine Reparatur nach diesem
Massstab. Die siebte Fehlerart „Heim und Gast vertauscht" (29.7.) hat weiterhin keine eigene
Absicherung. Einzelheiten: `STAND.md`, „Der Schiedsrichter — elf Fehlerarten".
**🔴 Nachtrag 13.9.2026: Auch (c) ist jetzt entschieden** — Ondo: „Wir haben genug Spiele!!!!"
Kein Blocker mehr, siehe oben.
**Kein Kalenderdatum wird genannt, weil keins bekannt ist.** Was die Beförderung nach heutigem
Stand tatsächlich noch offen hält: **nur noch (g) als echter, ungetesteter Test**, sowie der
Schiedsrichter- und Fehlerarten-Stand oben — nicht mehr (f) und nicht mehr (c).

---

### Punkt 9 — Echte Quoten automatisch (Knopfdruck gebaut, Zeitsteuerung teilweise gebaut) — Ausbau: eigene Ergebnis-Datenquelle für den Schiedsrichter

> **🔴 Vorfrage zur Quotenabdeckung teilweise beantwortet, 10.9.2026 (per Websuche geprüft, nicht
> nur behauptet):** „The Odds API" (the-odds-api.com) deckt nachweislich League of Ireland und
> Allsvenskan namentlich ab — genau die Ligen, die zuletzt in Ondos eigenen Spielen vorkamen.
> Kostenloses Kontingent: 500 Abrufe/Monat. **Nicht vollständig geprüft:** ob jede einzelne
> Liga, die Ondo je verfolgt, abgedeckt ist — nur eine Stichprobe, keine erschöpfende Liste.
>
> **🔴 Technische Einordnung aufgelöst, mit Beleg statt Vermutung:** Der Knopfdruck-Teil
> braucht KEIN GitHub Actions — ein reiner Browser-Abruf reicht, genau wie die bestehenden
> Gemini-/Anthropic-Aufrufe. GitHub Actions bliebe nur für die Zeitsteuerung nötig, weil die
> auch laufen muss, wenn Ondos Handy aus ist.
>
> **🔴 GEBAUT am 10.9.2026 (Auftrag Ondo), `beta.html` v19.8.23 — nur der Knopfdruck-Teil.**
> Neues Schlüsselfeld `state.oddsKey` (gleiches Muster wie `apiKey`/`geminiKey`, bleibt NUR
> auf dem Gerät). Neue Funktion `oddsLigenLaden()` — lädt die Ligenliste einmalig und hebt sie
> in `state.oddsLigen` auf, um das knappe Kontingent zu schonen, kein automatischer erneuter
> Abruf. Neue reine Funktion `oddsListeAufbereiten(events)` — bereitet die von der API
> gelieferten Ereignisse zu einer kurzen Liste auf, **bewusst ohne automatische Auswahl** eines
> Spiels oder Buchmachers (Ondo sieht die Liste und wählt selbst, dieselbe Arbeitsweise wie bei
> `refRohAbgleich()` — Auswählen ist eine Entscheidung, Ablesen nicht). Neue Funktion
> `oddsAbrufen(ligaKey)` — ruft die Quoten der gewählten Liga ab. Im Wette-Formular: ein
> Liga-Auswahlfeld und ein „Quoten abrufen"-Knopf (nur sichtbar, wenn ein Schlüssel gespeichert
> ist); anklickbare Ergebnisse füllen das Quote-Feld, ohne das restliche, bereits Getippte im
> Formular zu verwerfen (gezielte `innerHTML`-Änderung statt `render()`, dieselbe Überlegung
> wie bei Backlog-Punkt 70).
> **Verifiziert:** `node --check` bestanden. Trockentest an der echten, herausgeschnittenen
> `oddsListeAufbereiten()` (kein Nachbau), **13 Prüfungen**: Quoten korrekt den drei
> Ausgängen zugeordnet · Quelle sichtbar mitgegeben · kein h2h-Markt beim einzigen Buchmacher
> erkannt, kein Absturz · Buchmacher ganz ohne Markt-Daten erkannt · ein Buchmacher ohne
> h2h-Markt wird übersprungen, der nächste mit h2h genommen · fehlende Quote wird als `null`
> geführt, nicht erfunden · reine Funktion, Eingabe bleibt unverändert. **Ausdrücklich nicht
> testbar von hier aus:** der echte Netzwerkabruf selbst — dieselbe Grenze wie bei
> `geminiCall()`/`sonnetSuche()`, kein Zugriff auf einen echten Schlüssel oder Netz in dieser
> Umgebung. `pruefe.py` danach: ALLES SAUBER.
> **11 neue Sprachschlüssel** (`oddsKeyT` bis `oddsQuelle`; 256 → 267). **Kein Schnitt in der
> Messreihe** — reine Werkzeugfunktion, ändert nichts an Auftragstexten oder Bewertung.
> `APP_VERSION` weiter 18.
> **Bewusst nicht gebaut, eigener Schritt:** die Zeitsteuerung (mit einstellbarer Häufigkeit
> und Ausschalter, wie von Ondo verlangt) — die braucht GitHub Actions und einen dort
> abzusichernden Zugriffsschlüssel, nicht Teil dieser Lieferung.
> **🔴 `pruefe.py` selbst angepasst, mit Begründung, nicht stillschweigend (Arbeitsregel M):**
> Punkt 12 des Prüfers vergleicht die erkannten geheimen Eingabefelder gegen eine feste Liste
> — `state.oddsKey` ist ein echtes viertes Schlüsselfeld (`type="password"`, bleibt NUR auf
> dem Gerät, wie die bestehenden drei) und war dort nicht eingetragen, der erste Lauf meldete
> deshalb zu Recht FEHL. **Keine Lockerung der Prüfung** — die eigentliche Schutzlogik (kein
> geheimes Feld in `MESS_FELDER`, zweite Prüfstufe `messGeheimFund()` im Code vorhanden) blieb
> unverändert scharf und wurde für alle vier Felder neu bestanden. Nur die feste Liste der
> *erwarteten* geheimen Felder wurde um `oddsKey` ergänzt — dieselbe Art Nachführung wie bei
> der Sprachschlüsselzahl, keine inhaltliche Aufweichung.

> **🔴 Fund, 11.9.2026 (Ondo, per eigenem Test) — bestätigt, warum eine KI-Suche als Ersatz
> abgelehnt bleibt.** Google-KI-Modus lieferte auf Anfrage scheinbar exakte Tipico-Quoten
> (1: 2,25 · X: 3,60 · 2: 3,00), deckungsgleich mit der echten Tipico-Anzeige. Derselbe Test
> mit Gemini direkt (strenger Auftragstext: Quelle nennen, nichts erfinden) fand die Zahlen
> **nicht**, nannte nur X: 3,60 als belegt und auf Nachfrage gestand Gemini, die erste,
> scheinbar korrekte Antwort **frei erfunden** zu haben. **Der eigentliche Befund:** Ob diese
> Entschuldigung selbst stimmt, ist unbeweisbar — eine KI kann nicht zuverlässig sagen, ob sie
> gerade erfunden hat, auch nicht im Nachhinein. Bestätigt die neunte Fehlerart (erfundene
> Ergebnisse) an einem neuen, konkreten Beispiel — diesmal bei Quoten, nicht Spielständen.
> Kein Codeaufwand, reine Beobachtung, Gegenprüfung mit The Odds API bleibt der richtige Weg.

> **🔴 Ausbau, Auftrag Ondo 11.9.2026: eigene, unabhängige Ergebnis-Datenquelle statt reiner
> KI-Suche, als Antwort auf den Quoten-Fabrikations-Fund oben.** Erst geprüft, dann gebaut,
> in dieser Reihenfolge:
>
> **Geprüft, mit echtem Schlüssel, nicht geraten:** `openfootball/football.json` (Github,
> kostenlos) scheidet aus — Ergebnis-Nachführung für Irland/Schweden/Island seit Mai 2025 tot,
> keine 2026er-Datei. API-Football (kostenlos, 100 Abrufe/Tag) deckt dagegen nachweislich alle
> 16 Stufe-1-Länder (erste/zweite Liga, Pokal), alle Stufe-2-Ligen (League of Ireland,
> Allsvenskan, Úrvalsdeild eingeschlossen), UEFA-Wettbewerbe und Länderspiele **weltweit ohne
> Kontinent-Einschränkung** ab (WM, alle Qualifikationszonen, Afrika-Cup-Qualifikation usw. —
> das deckt den früher diskutierten Gabun-Fall). **Einschränkung, erst beim echten Abruf
> gefunden, nicht in der Beschreibung:** Saison-basierte Abfragen nur für 2022–2024 erlaubt,
> `last`-Parameter gesperrt, Datums-Abfragen nur in einem schmalen Fenster (bestätigt:
> gestern/heute/morgen) — für den eigentlichen Zweck (heutige/nahe Ergebnisse) ausreichend.
> football-data.org (kostenlos, 10 Abrufe/Minute) deckt nur 12 grosse Wettbewerbe ab (WM, CL,
> Bundesliga, Eredivisie, Campeonato Brasileiro Série A, Primera División, Ligue 1,
> Championship, Primeira Liga, EM, Serie A, Premier League) — als zweite, unabhängige
> Gegenprobe für genau diese 12 sinnvoll, kein Ersatz für die kleineren Ligen.
>
> **Entscheidung zur Bauweise (Ondo, 11.9.2026):** Negativlisten-Geist wie beim Schiedsrichter
> selbst — die Liga-Auswahl behauptet keine Vollständigkeit, ein nicht gelisteter Wettbewerb
> fällt einfach auf die bestehende KI-Suche zurück, wird nicht stillschweigend übersprungen.
> Ergebnisse werden **nicht live** im Browser abgerufen (das schmale Zeitfenster reicht dafür
> nicht zuverlässig), sondern **täglich um 08:00 Uhr UTC** durch eine GitHub-Actions-Automatik
> geholt und in eine **Monatsdatei** unter `daten/schiri-ergebnisse/JJJJ-MM.json` geschrieben,
> die der Schiedsrichner künftig direkt liest (dieser Lese-Anschluss ist ein eigener, noch
> nicht gebauter Schritt, bewusst getrennt von dieser Lieferung). Größe geprüft, nicht
> geschätzt: rund 65 Spiele/Tag im Stufen-Bereich, rund 10.000 Zeichen/Tag, rund 300.000
> Zeichen/Monat — GitHub warnt erst ab 50 Millionen, blockiert erst ab 100 Millionen Zeichen je
> Datei. Monatsaufteilung statt einer ewig wachsenden Datei, wie von Ondo vorgeschlagen. Jeder
> Lauf holt „gestern" (jetzt sicher vollständig, auch für die spätesten Spiele an der
> US-Westküste) und „heute" (so weit gespielt) — ein verspätetes Spiel wird am Folgetag
> automatisch nachgetragen, kein Datenverlust.
>
> **Gebaut:** `skripte/schiri-ergebnisse-holen.js` (Node, läuft nur in der Automatik, nie im
> Browser — die Schlüssel bleiben serverseitig) und `.github/workflows/schiri-ergebnisse.yml`
> (täglicher Cron-Lauf, `workflow_dispatch` für Bedarfsläufe). Zwei echte, per Testabruf
> gefundene Fehler noch vor der Auslieferung selbst behoben: (1) ein bereits fertiges
> Spielergebnis wird durch einen späteren, noch unfertigen Treffer aus derselben Quelle nicht
> mehr überschrieben. (2) football-data.org lieferte im echten Test ein Copa-Libertadores-Spiel
> — **weder in den 12 zugesicherten Wettbewerben noch in Stufe 1/2 enthalten.** Eigener Filter
> auf genau die 12 Wettbewerbs-Kürzel ergänzt, damit der Zugang nicht stillschweigend über den
> vereinbarten Bereich hinauswächst.
> **Verifiziert:** `node --check` bestanden, echter Testlauf mit beiden echten Schlüsseln
> durchgeführt (nicht nur Syntax) — football-data.org lieferte echte, korrekt aufbereitete
> Ergebnisse, Datei wurde real geschrieben und geprüft, danach als Testartefakt wieder entfernt
> (die erste echte Datei soll die Automatik selbst erzeugen, belegbar über den Lauf-Verlauf).
> `pruefe.py` danach: ALLES SAUBER.
>
> **🔴 Offene Störung, ungeklärt, nicht von hier aus behebbar:** Während des Testlaufs meldete
> API-Football „Your account is suspended" — bei rund 9 von 100 Tagesabrufen, weit unter jedem
> Kontingent. Ursache unbekannt, das Konto zeigt vermutlich einen Grund
> (dashboard.api-football.com), das kann nur Ondo einsehen. **Bis das geklärt ist, liefert die
> tägliche Automatik nur die 12 football-data.org-Wettbewerbe** — sichtbar an `quelle` in jedem
> Eintrag, kein stiller Ausfall. Sobald API-Football wieder läuft, ergänzt der nächste Lauf die
> restlichen Ligen von selbst nach.
> **🔴 Terminierung, Ondo, 12.9.2026:** Die Sperre „kann erst am Montag behandelt werden" — Ondo
> steht in Kontakt mit dem API-Football-Support, Einzelheiten im dortigen Gesprächsverlauf, nicht
> hier wiederholt (Punkt 45). Bis dahin bleibt der oben beschriebene Zustand unverändert: Der
> Knopfdruck-Ergebnisabgleich und die tägliche Automatik laufen ausschliesslich mit
> football-data.org. Keine Codeänderung nötig — nichts zu tun von dieser Seite, bis Ondo sich
> meldet.
> **Bekannte, offen benannte Wartungslücke:** Die Liga-ID-Liste im Skript ist von Hand aus
> STUFEN (`beta.html`) abgeleitet, nicht automatisch verknüpft — ändert sich STUFEN künftig,
> muss die Liste im Skript von Hand nachgezogen werden, sonst laufen beide still auseinander.
> **Noch nicht gebaut:** die Lese-Funktion für die Monatsdateien selbst (eigener, andersartiger
> Weg, siehe unten — durch die Knopfdruck-Kopplung weniger dringend geworden).

> **🔴 Ausbau, Auftrag Ondo 11.9.2026, `beta.html` v19.8.24: API-Football und football-data.org
> per Knopfdruck mit dem bestehenden Prüflauf gekoppelt.** Anlass: API-Football sperrte die
> GitHub-Automatik wegen geteilter Cloud-Adresse (siehe oben); der Support bestätigte
> schriftlich, dass das strukturell an GitHub Actions selbst liegt, nicht an der Menge. Ondos
> Idee: vom eigenen Gerät aus abrufen, wie beim Quoten-Knopf — dort ist es keine geteilte
> Adresse, also kein Sperr-Risiko.
>
> **Bauweise:** Zwei neue Schlüsselfelder `state.apiFootballKey`/`state.footballDataKey`,
> gleiches Muster wie die bestehenden vier. Im „Ergebnisse prüfen"-Lauf (Backlog-Punkt 68,
> `wege`-Liste) gehen beide strukturierten Quellen jetzt den KI-Läufen voran, wenn ein
> Schlüssel gespeichert ist — fehlt ein Spiel bei beiden (falscher Wettbewerb, keine Angabe),
> füllt die bestehende KI-Suche den verbleibenden Platz, genau wie bisher.
> **`refLaufPruefen()` und `refEinigkeit()` (Backlog-Punkt 68) bleiben unverändert** — neue
> Funktion `strukturAbgleich()` liefert Ergebnisse in exakt demselben Format, das die
> Einigkeitsregel von einem KI-Lauf erwartet; sie sieht keinen Unterschied. Neue reine
> Funktionen `datumIso()` (Datumsformat wandeln) und `strukturAbgleich()` (Team- und
> Datumsabgleich, bewusst ohne Heim/Gast-Vertauschung — das wäre ein Fehler in der Spielliste
> selbst, nicht hier zu heilen), dazu `apiFootballLauf()`/`footballDataLauf()` für den
> eigentlichen Abruf. football-data.org mit demselben Filter auf die 12 zugesicherten
> Wettbewerbe wie bei der GitHub-Automatik (derselbe Fund: die Schnittstelle liefert auch
> Spiele ausserhalb der Liste).
> **Verifiziert:** `node --check` bestanden. Trockentest an der echten, herausgeschnittenen
> `strukturAbgleich()`/`datumIso()`: **18 Prüfungen**, darunter ein echtes 0:0 (wird als
> bestätigt markiert, kein Rateverdacht), ein Spiel drei Tage neben dem Zieldatum (wird NICHT
> als Treffer gewertet), eine echte Verlängerung. Zusätzlicher Trockentest an der echten
> `wege`-Aufbaulogik: **7 Prüfungen**, darunter der Beleg, dass sich ohne die zwei neuen
> Schlüssel **exakt das bisherige Verhalten** ergibt (drei gleiche oder gemischte KI-Läufe,
> `einAnbieter` unverändert). `pruefe.py` danach: ALLES SAUBER.
> **8 neue Sprachschlüssel** (`afKeyT` bis `fdOff`; 267 → 275). **Kein Schnitt in der
> Messreihe.** `APP_VERSION` weiter 18.
> **Bekannte, offen benannte Grenze:** Solange nur ein oder gar kein strukturierter Schlüssel
> gespeichert ist, bleibt die vorherige, reine KI-Lösung unverändert aktiv — kein Rückschritt.
> Solange API-Football gesperrt bleibt, liefert dieser Weg ebenfalls nur football-data.org
> zuverlässig; die KI-Suche bleibt dann öfter der entscheidende dritte Lauf, mit entsprechend
> mehr KI-Aufrufen als im Idealfall.

> **🔴 Ausbau, Auftrag Ondo 14.9.2026: zeitgesteuerte Automatik von einem auf zwei tägliche
> Läufe erweitert (`.github/workflows/schiri-ergebnisse.yml`,
> `skripte/schiri-ergebnisse-holen.js`) — `beta.html` ausdrücklich NICHT angefasst.**
> **Anlass, Ondos Einwand:** Der bisher einzige Lauf um 08:00 Uhr UTC erfasst zuverlässig nur
> Spiele, die am Vortag (UTC) beendet waren. Zwei Lücken blieben dadurch unbeobachtet: (1)
> Champions-League-Spiele mit Verlängerung/Elfmeterschiessen, deren echtes Ende je nach
> Anstosszeit erst deutlich nach Mitternacht UTC liegen kann, und (2) eine bei football-data.org
> nicht dokumentierte, aber beobachtete Verzögerung, mit der Endstände dort erscheinen
> ("scores delayed").
> **Bauweise:** Zweiter Cron-Eintrag `30 23 * * *` neben dem bestehenden `0 8 * * *` in
> `.github/workflows/schiri-ergebnisse.yml` — beide rufen denselben, unveränderten
> `skripte/schiri-ergebnisse-holen.js` auf (`hauptlauf()` holt wie bisher „gestern" und „heute"
> relativ zur jeweiligen Laufzeit, keine eigene Logik für den zweiten Zeitpunkt nötig). Die
> API-Football-Liga-Liste und `FOOTBALL_DATA_ORG_CODES` bleiben unverändert — dieser Ausbau
> ändert nur, WANN gelaufen wird, nicht WAS geholt wird.
> **Dritte Anforderung geprüft statt blind umgesetzt (Ondo: „committet nichts, wenn eine
> Monatsdatei byte-identisch mit ihrem vorherigen Inhalt ist, `zusammenfuehren()` selbst nicht
> ändern"):** Echter Trockentest an der aus dem Skript herausgeschnittenen, unveränderten
> `zusammenfuehren()`/`speichern()` (kein Nachbau) ergab: Diese Anforderung ist bereits
> erfüllt, **ohne jede Codeänderung nötig.** `zusammenfuehren()` sortiert die zusammengeführten
> Einträge deterministisch nach Schlüssel, `speichern()` schreibt sie mit fester
> Einrückung — bei inhaltlich unverändertem Stand entstehen exakt dieselben Bytes wie beim
> vorherigen Lauf. Der bestehende Workflow-Schritt „Änderung committen, falls vorhanden"
> (`git add` + `git diff --cached --quiet`) erkennt das bereits: Ohne Byte-Unterschied gibt es
> keinen gestagten Diff, es wird nichts committet. Getestet: zweimal `speichern()` mit
> inhaltlich identischen, aber neu zusammengeführten Daten aufgerufen — Ausgabedatei danach
> byte-identisch (`Buffer.compare` gleich 0). **Bewusst keine zusätzliche, redundante
> Diff-Prüfung im Skript ergänzt** — das wäre Code ohne Wirkung, nur die Kopf-Kommentare in
> beiden Dateien wurden berichtigt (Arbeitsregel „Berichtigen statt danebenstellen": die alte
> Aussage „läuft täglich um 08:00 Uhr UTC" im Skriptkopf wäre nach diesem Ausbau falsch
> geworden).
> **Verifiziert:** `node --check skripte/schiri-ergebnisse-holen.js` bestanden (Datei
> inhaltlich nur im Kopfkommentar geändert). YAML mit `python3 -c "import yaml; ..."` geprüft,
> `on.schedule` enthält beide Cron-Einträge korrekt. `pruefe.py` danach: ALLES SAUBER.
> **Kein neuer Sprachschlüssel** (reine Workflow-/Skript-Änderung, kein UI-Text). **Kein
> Schnitt in der Messreihe**, keine Änderung an `beta.html`.
> **Kosten:** keine zusätzlichen API-Abrufe pro Tag über die bestehenden zwei (API-Football,
> football-data.org) hinaus — nur ein zweiter Zeitpunkt für denselben täglichen Abruf-Umfang
> („gestern"+„heute"), kein zusätzliches Kontingent-Risiko erkennbar.

> **🔴 Dringender Ausbau, Auftrag Ondo 14.9.2026: API-Football aus dem automatischen
> GitHub-Actions-Lauf entfernt** (`skripte/schiri-ergebnisse-holen.js`) — `beta.html` und der
> Workflow-Zeitplan ausdrücklich unangetastet.
> **Anlass:** API-Football hat Ondos Konto wegen Anfragen über geteilte Cloud-Infrastruktur
> (GitHub Actions) gesperrt — vom Support-Chat am 14.9.2026 (Montag) schriftlich bestätigt,
> ausdrücklich **unabhängig vom Anfragevolumen**, nicht bloss ein Einzelfall. Ondo will beim
> Support um Entsperrung bitten und dabei zusichern, dass API-Football künftig nur noch über
> sein eigenes Gerät läuft (Live-Aufruf in `beta.html`, `apiFootballLauf()`, bereits seit
> 11.9.2026 gebaut) — das musste vor der Zusage wahr sein, nicht nur angekündigt.
> **Bauweise:** `apiFootballHolen()`-Aufruf aus `hauptlauf()` entfernt, `afEintraege` bleibt
> bewusst leer. Die Funktion `apiFootballHolen()` selbst, die Liga-Liste
> `API_FOOTBALL_LIGEN` (78 recherchierte Liga-IDs) und der `API_FOOTBALL_KEY`-Zugriff
> **bewusst NICHT gelöscht**, klar als „NICHT AUFGERUFEN seit 14.9.2026" markiert stehen
> gelassen — echte recherchierte Arbeit, sofort wieder nutzbar bei einem eigenen,
> dedizierten Server-Zugang. Im Workflow (`.github/workflows/schiri-ergebnisse.yml`) bleibt
> das Secret `API_FOOTBALL_KEY` unverändert stehen (unbenutzt, kein Schaden) — kein Eingriff
> dort nötig, wie beauftragt.
> **Verifiziert:** `node --check` bestanden. Echter Trockentest an der unveränderten, aus dem
> Skript herausgeschnittenen `hauptlauf()` (kein Nachbau, `apiFootballHolen()` durch einen
> Spion ersetzt): bestätigt, dass `apiFootballHolen()` nicht mehr aufgerufen wird und die
> geschriebenen Spiele ausschliesslich von `football-data.org` stammen. `pruefe.py` danach:
> ALLES SAUBER.
> **Kein neuer Sprachschlüssel** (reine Skript-Änderung). **Kein Schnitt in der Messreihe.**
> `beta.html` unverändert, bleibt v19.13.2. Der Workflow-Zeitplan (08:00 + 23:30 UTC, siehe
> Ausbau oben) bleibt unverändert — beide Läufe holen künftig nur noch football-data.org.
> **Bekannte Folge, offen benannt:** Solange die Sperre nicht aufgehoben ist, liefert die
> zeitgesteuerte Automatik nur die 12 football-data.org-Wettbewerbe; API-Football bleibt für
> den Schiedsrichter ausschliesslich über den Knopfdruck-Weg am eigenen Gerät verfügbar
> (unverändert seit 11.9.2026). Sobald Ondo vom Support eine Entsperrung erhält, ist dies ein
> neuer, eigener Auftrag — kein automatisches Wiedereinschalten.

---

### Punkt 11 — Rollenmodell in den Blueprint

> **🔴 GEBAUT am 7.9.2026 (Ondo: „wenn du das für richtig hältst, dann ja nach deiner
> Empfehlung").** Neuer Abschnitt 2e im Blueprint — bewusst knapp gehalten, angesichts Ondos
> ausdrücklicher Sorge, zu viele Regeln erschwerten schon die Arbeit: nur die bereits in
> `STAND.md` stehenden Rollen, an einem zweiten, verfassungsnahen Ort, plus die eine noch
> wirksame Konfliktregel (Architekt ≠ unabhängiger Prüfer, betrifft ChatGPT). **Die
> Konfliktregel selbst bleibt bewusst unaufgelöst** — was aus ChatGPTs Doppelrolle folgen
> sollte, ist nicht heute entschieden, nur benannt. Wer die Rollen festlegt: Ondo (Art. 8),
> ausdrücklich im neuen Abschnitt festgehalten. Kein Codeaufwand.

---

### Punkt 23 — Schattenlauf zur Antwortstabilität

→ **⚠ 6.8.:** ChatGPT und Gemini raten übereinstimmend davon ab, diese Kennzahl jetzt zu bauen — ChatGPT unter Verweis auf die Zwei-Probleme-Regel, Gemini mit dem Argument, sie bekämpfe das Symptom statt der Ursache. **Zuerst Punkt 26 (Temperatur), dann neu bewerten.** Bemerkenswert: Gemini rät von seiner eigenen Idee ab.
Ein getrenntes, kleines Skript — **nicht** im Hauptprogramm. Es nimmt einige bereits abgeschlossene Spiele und stellt beiden Gehirnen mehrfach hintereinander denselben Auftragstext. Die Antworten landen in einem reinen Textprotokoll, fern der Kalibrierungsdaten. So bleibt die Hauptmessreihe unberührt.
→ **Anlass:** Am 4.8. antwortete Flash auf dieselbe Paarung zweimal verschieden, Sonnet zweimal gleich.
→ **⚠ Verschärft am 6.8.:** Bei Salzburg – Pafos schwankten **beide** Gehirne — Flash bei allen drei Märkten, Sonnet bei zwei von drei; der Ergebnis-Tipp blieb bei beiden gleich. Damit betrifft Geminis Einwand nicht mehr nur Flash.
→ **Geminis weiterreichende Aussage:** Kalibrierung setzt eine stabile Wahrscheinlichkeitsverteilung voraus. Schwankt ein Gehirn bei identischem Auftrag, ist die Prozentzahl teilweise willkürlich. **Vor jedem Korrekturfaktor braucht es deshalb eine vorgeschaltete Kennzahl für Antwortstabilität.** Das stellt die Hauptkennzahl des Projekts erstmals grundsätzlich infrage.
→ **Kosten: nicht null.** Mehrere Läufe je Spiel verbrauchen echte Anfragen. Vor dem Bauen zu beziffern.
→ *Hängt eng mit dem Temperatur-Fund zusammen: Ein Schattenlauf bei unbekannter Temperatur misst womöglich nur die Standardeinstellung des Anbieters.*

---

### Punkt 50 — Verworfen-und-warum-Liste im Blueprint

> Gemini wollte das ganze Entscheidungs-Protokoll zurück in die Pflichtlektüre, damit ein frischer Chat keine geschlossenen Debatten neu eröffnet. **Das wären 48 KB und die Trennung rückgängig.** Stattdessen eine kurze Liste im Blueprint: was verworfen wurde, je ein Satz warum, Verweis ins Protokoll für Einzelheiten.
>
> **🔴 Entscheidung (Claude, 27.8., von Ondo ausdrücklich delegiert):** nicht gebaut. Die Liste bräuchte bei jeder künftig verworfenen Idee eine eigene Pflege — genau die Art Doku-Aufwand, gegen den Ondo sich wandte —, ohne dass bisher ein echter Fall aufgetreten ist, in dem ein Chat eine geschlossene Debatte neu aufgemacht hätte. Der Nutzen ist unbelegt, die laufenden Kosten sind sicher. **Sollte künftig tatsächlich einmal eine alte Debatte unnötig neu aufgemacht werden, ist das der Beleg, der die Liste doch rechtfertigt** — bis dahin bleibt es bei Blueprint-Protokoll und Backlog als alleinigen Fundorten.

---
## Erledigte Punkte, archiviert am 30.8.2026 (Backlog Fassung 61, Teil 2 des Auftrags von Chat 27)

*Zehn Punkte, alle mit Status GEBAUT/GEKLÄRT/ENTSCHIEDEN/BEANTWORTET/GESCHLOSSEN und ohne Bewährungs-Einschränkung im eigenen Text — Kriterium und Ausnahmen stehen in Fassung 61 des Backlogs und in Regel 4 dort. Wortgleich verschoben, nichts gekürzt. Reihenfolge: aufsteigende Punktnummer.*

---

**2. Erster Lernschritt** · *Idee 6.7., ChatGPT (Lernkette) · Art. 9* · **Status: 🔴 GEBAUT am 27.8.2026 — nur Flash, Wortlaut von Ondo bestätigt**

> **🔴 GEBAUT am 27.8.2026:** Der Vorhersage-Auftrag in `beta.html` (v19.8.3) trägt jetzt, ausschliesslich für Flash, den Absatz: „LEHRE AUS DEINER EIGENEN KALIBRIERUNG: Du ueberschaetzt deine eigene Zuversicht im Bereich 60-69 Prozent deutlich: von 49 Aussagen mit im Schnitt behaupteten 63 Prozent trafen nur 49 Prozent ein. Dasselbe Muster zeigt sich darunter. Nimm diese Abweichung als festen Erfahrungswert in deine eigene Einschaetzung auf." Sonnet bleibt unverändert, wie von beiden Prüfern (4.8.) empfohlen. **Ab hier gemessene Flash-Aussagen sind mit den älteren nicht mehr direkt vergleichbar** — dieselbe Art Schnitt wie bei Punkt F.

Jedes Gehirn bekommt seine eigene Kalibrierung mitgeteilt, Ondo bestätigt die Lehre, dann gilt sie.

Für **Flash** ist die Lehre klar benennbar: 29 Aussagen im Bereich 60–69 %, behauptet 62 %, eingetroffen 45 %.

**Warnung (Claude, verschärft 31.7.):** Für **Sonnet** gibt es insgesamt **fünf** bewertete Aussagen oberhalb von 60 %. Die 87 Aussagen stammen überwiegend aus Testspielen und ausgeglichenen Partien; die sieben CL-Vorhersagen vom 29.7. sind nicht darunter, weil sie nie übernommen wurden. Eine Lehre auf dieser Grundlage misst vor allem, wie schwer die Spiele waren.

**Zweiter Grund zum Verschieben (31.7.):** Ein Lernschritt ist nach Art. 9 eine bestätigte Lehre. Eine Lehre auf ungeklärter Datengrundlage wieder zurückzunehmen ist teurer, als sie später zu geben. Solange Test A offen ist, weiß niemand, was ein Teil dieser Zahlen bedeutet.

→ *Empfehlung Claude: verschieben. **Entscheidung Ondos steht aus.***
→ **⚠ Neu am 6.8.: Die Schwelle ist überschritten.** *(Verlaufsangabe vom 6.8. — der heutige Messstand steht in `STAND.md` und nur dort.)* Nachgerechnet aus dem KI-Log-Text und gegen die App geprüft: **je 135 bewertete Aussagen**. Der belegte Maßstab „rund 100 je Gehirn" ist damit erreicht, und der **erste** Grund zum Verschieben ist weggefallen.
→ **Der zweite Grund besteht fort:** Sonnet hat über 60 % nur **10 von 135** Aussagen. Über Sonnets Verhalten bei Zuversicht wissen wir weiterhin fast nichts.
→ **Flashs Lehre ist jetzt sehr solide belegt:** 49 Aussagen im Bereich 60–69 %, behauptet 63 %, eingetroffen 49 %. Dazu dasselbe Muster nach unten: unter 50 % behauptet 43, eingetroffen 32.
→ Das deckt sich mit der Antwort beider Prüfer vom 4.8.: im ersten Durchgang nur Flash korrigieren. **Ondos Entscheidung steht weiterhin aus.**
→ **Beschlossen (Ondo, 31.7.): als ausdrücklich OFFENE Frage an ChatGPT und Gemini geben.** Bericht gestellt am 4.8., 06:15 Uhr.
→ **Antwort beider Prüfer (4.8.): ja, im ersten Durchgang nur Flash korrigieren, Sonnet unangetastet lassen.** Begründung: Sonnet ist mit 5 % solide; zu mehr Entschlossenheit zu drängen, erzöge ein ehrliches Modell zu falscher Sicherheit. **Entscheidung Ondos steht weiterhin aus** — eine Prüferantwort ist ein Vorschlag, kein Auftrag (Art. 8).
→ **⚠ Zahlenberichtigung (4.8., gefunden von Chat 5):** Der Bericht vom 4.8. behauptet, eine „150er-Schwelle" für den Lernschritt sei mit 174 Aussagen überschritten. **Beides ist falsch.** Eine 150er-Schwelle steht in keiner Projektdatei; belegt ist ausschliesslich „rund 100 **pro Gehirn**" (PROJEKT-STATUS, Abschnitt Richtungswechsel 23.7.). Und 87 + 87 zu addieren ist unsinnig, weil der Lernschritt je Gehirn gilt. **Nach dem belegten Maßstab ist die Schwelle nicht erreicht.** Eine berichtigte Fassung ist den Prüfern nachzureichen.

---

**47. Selbsttest für die App** · *Vorschlag 14.8., Claude · beschlossen 14.8., Ondo · gebaut 24.8.2026, Mistral im Code-Modus (Skript `selbsttest.py`, Branch `mistral`), gegengeprüft von Claude* · **Status: GEBAUT 24.8.2026 — gebaut und verifiziert über Mistrals Code-Modus (Skript `selbsttest.py` auf Branch „mistral"), Ergebnis von Claude gegengeprüft (Funktion `marktUrteil` in `beta.html` stimmt mit dem Testskript überein, beide Testfälle korrekt)**

Vor jeder Codelieferung: Syntaxprüfung von `beta.html`, Sprachschlüssel-Abgleich DE/FR/EN, und feste Rechenproben — eine bekannte Eingabe muss die bekannte Bewertung ergeben.

→ **Warum:** `pruefe.py` prüft nur Dokumente. Nichts prüft, ob die App nach einer Änderung noch läuft. Ein Codefehler fällt heute erst im Betrieb auf.
→ **Kosten:** ein halber Arbeitsblock, kein Geld.
→ **🔴 GEBAUT am 24.8.2026 (Mistral, Code-Modus, Branch `mistral`):** Skript `selbsttest.py` liefert die festen Rechenproben aus diesem Punkt. **Von Claude gegengeprüft:** Die Funktion `marktUrteil` in `beta.html` stimmt mit dem Testskript überein, beide Testfälle liefern das richtige Ergebnis.

---

**48. Struktur- und Reihenfolgebeweis** · *Vorschlag 15.8., ChatGPT und Gemini unabhängig · beschlossen 15.8., Ondo* · **Status: 🔴 GEBAUT am 15.8.2026 (Chat 17)**

> Der Zeilenbeweis zeigt, dass nichts fehlt. Er zeigt nicht, dass der Text noch an seinem Platz steht. `pruefe.py` Abschnitt 9b prüft jetzt zusätzlich, dass jeder Block **am Stück** in **genau einer** Zieldatei steht und dass die **Reihenfolge** erhalten ist. Eine bewusst geänderte Reihenfolge zählt nur, wenn sie **in der Datei selbst** erklärt ist — sonst liesse sich jede Unordnung nachträglich zur Absicht erklären.

---

**49. Messmethodik und Interpretationsgrenzen in `STAND.md`** · *Vorschlag 15.8., ChatGPT · gebaut 27.8.2026, Claude* · **Status: 🔴 GEBAUT am 27.8.2026**

> Ein neuer Chat kann heute aus richtigen Zahlen eine falsche Empfehlung ableiten, weil die Zahlen dastehen und ihre Grenzen nicht. In die Pflichtlektüre gehören: Definition der drei Märkte · wie Brier-Score und Kalibrierung gerechnet werden · was in den Nenner zählt und was nicht · dass geparkte Einträge **kein** Ergebnis haben · welcher Rohdatenstand ausgewertet wurde · der Schnitt bei „beide treffen" · die ungeklärten Anpfiffzeiten. **Und als Kern eine Liste: „Was darf aus diesem Messstand NICHT geschlossen werden?"**
>
> **🔴 GEBAUT am 27.8.2026:** Neuer Abschnitt „Messmethodik und Interpretationsgrenzen" in `STAND.md`, direkt vor „Aktueller Messstand". Jede Aussage darin an einer Codezeile (`maerkteBauen`, `calcKalibrierung` in `beta.html`) oder einem bereits bestehenden Satz belegt (Arbeitsregel H) — keine neue Methode entschieden, nur die bestehende aufgeschrieben.

---

**51. Gepaarter Vergleich Sonnet gegen Flash** · *Vorschlag 15.8., ChatGPT · Voraussetzung „sauberes Entparken" am 27.8. abgeschlossen · gebaut 28.8.2026* · **Status: 🔴 GEBAUT am 28.8.2026 — `beta.html` v19.8.4**

> Zwei getrennt betrachtete Unsicherheitsbereiche sind der schwächere Weg; **überlappende Bereiche beweisen nicht, dass die Gehirne gleich gut sind.** Beide bekommen dieselbe Spielliste — deshalb ist ein Vergleich Spiel für Spiel aussagekräftiger. **Die Rohdaten liegen vor; es braucht keine einzige neue Vorhersage.**
>
> **🔴 Voraussetzung (Ondo, 15.8.): sauberes Entparken durch Claude.** Jeder geparkte Eintrag wird einzeln auf seinen **Grund** geprüft — 45-Minuten-Testspiele, doppelte Vorhersagen, erfundene Paarungen —, maschinell und nachvollziehbar, nicht nach Anzahl. Ondo prüft nichts von Hand nach.
>
> **🔴 GEPRÜFT am 27.8.2026, anhand der Messdaten und des KI-Logs vom selben Tag (54 geparkte Einträge, 27 Spielpaarungen) UND gezielt gegen die Archivdokumente (Backlog-Archiv, Chronik Juli/August, Blueprint-Protokoll, `archiv/PROJEKT-STATUS.md`).** Für 26 der 27 Paarungen steht der Grund bereits dort, nicht neu ermittelt:
> - **15 Paarungen (29./30./31.7., 30 Einträge) — die gesperrte „Prüfbibliothek" der neunten Fehlerart (erfundene 0:0, verschiedene Endstände aus derselben Quelle, dokumentiert im Blueprint-Protokoll 31.7.).** Ausdrücklich „dürfen NICHT übernommen werden" (Chronik 31.7.). **Bleiben dauerhaft geparkt.**
> - **5 Paarungen (7.8., 10 Einträge) — die erfundenen Paarungen (Fund S3).** Vier frei zusammengesetzte, eine falsch datiert. Zu solchen Spielen kann nie ein echtes Ergebnis entstehen. **Bleiben dauerhaft geparkt.**
> - **2 Paarungen (28.7., Crystal Palace–Famalicão und –Lens, 4 Einträge) — Ergebnisse waren am 4.8. gefunden (0:0 bzw. 0:3), aber wegen der „45-Minuten-Frage" bewusst nicht übernommen (Backlog-Archiv, 5.8.).** Verkürztes Vorbereitungsformat, kein gültiger 90-Minuten-Stand. **Bleiben geparkt.**
> - **1 Paarung (2.8., Bohemians – Galway United, doppelt gelistet, 4 Einträge) — Ergebnis war am 4.8. gefunden (1:1), Ondo hat das Spiel aber ausdrücklich ganz herausgenommen:** Bei den beiden Listungen hatte Flash einmal 3 von 3, einmal 1 von 3 richtig; jede Auswahl hätte Flashs Bilanz einseitig verschoben (Chronik 3.–4.8.). **Bleibt dauerhaft geparkt, das ist Ondos eigene Entscheidung, keine offene Frage.**
> - **1 Paarung (9.8., 1. FC Union Berlin – Aris Limassol, 2 Einträge) — bereits in `STAND.md` dokumentiert: dreimal 45 Minuten, zwei Quellen widersprechen sich beim 90-Minuten-Stand.** Echte, unaufgelöste Unklarheit. **Bleibt geparkt.**
> - **1 Paarung (8.8., Leeds United – RB Leipzig, 2 Einträge) — bereits in `STAND.md` dokumentiert: 120-Minuten-Freundschaftsspiel, offizieller Endstand 2:0 (zweites Tor 109. Minute), Stand nach 90 Minuten ist bekannt und gesichert: 1:0.** Verlängerte Formate fallen nicht unter den Ausschluss. **Einzige Paarung, die entparkt wird.**
>
> **Keine Websuche für die 26 anderen Paarungen nötig gewesen — alles bereits an anderer Stelle im Projekt belegt (Arbeitsregel H).** Für keine der 26 wäre ohne neuen Beleg etwas anderes als „bleibt geparkt" verantwortbar gewesen.
>
> **Ausführung (27.8.2026):** `logParkenTag('8.8.2026', false)` in der App entparkt genau diese eine Paarung — geprüft, dass an diesem Tag sonst nichts geparkt ist, der Klick trifft also nur die beiden Leeds-Leipzig-Einträge. **Nach dem Entparken meldet der nächste Prüflauf vermutlich erneut ein Ergebnis für dieses Spiel — vor dem Übernehmen gegen den hier bereits gesicherten 90-Minuten-Stand 1:0 prüfen, nicht ungeprüft übernehmen**, falls die Suche durch die Verlängerung erneut auf 2:0 hereinfällt.
>
> **🔴 BERICHTIGT am 28.8.2026, Fehlerart C4 (Widerspruch nicht danebenstellen, sondern im selben Durchgang berichtigen).** Der Satz „Stand nach 90 Minuten ist bekannt und gesichert: 1:0" oben war die Grundlage fürs Entparken — und ist falsch begründet. Leeds–RB Leipzig lief über zwei Hälften zu je 60 Minuten (dreifach durch Primärquellen bestätigt: Vereinsseite, Sportschau/ARD, Sky Sport — 120 Minuten, zweites Tor 109. Minute, Halbzeit bei Minute 60 mit Stand 1:0). Bei diesem Format gibt es **keine reguläre Marke bei Minute 90** — sie liegt mitten in der zweiten Hälfte, nicht an der Halbzeitgrenze. Der „Stand nach 90 Minuten" ist damit keine gesicherte Grösse, sondern eine Momentaufnahme ohne die Bedeutung, die ihr die Ausführung vom 27.8. gegeben hat. **Die Restarbeit an diesem Punkt hat das am 28.8.2026 aufgedeckt:** Von 18 durch ERGEBNISSE PRÜFEN erzeugten Vorschlägen (ausgelöst über Ondos „Wieder prüfen" vom 8.8.) hat eine externe Gegenprüfung (separater Chat, eigene Websuche je Spiel) 15 als fehlerfrei bestätigt — bereits übernommen — und drei als fehlerhaft verworfen, **nicht übernommen**: NK Celje–Slovan Bratislava, Sabah FC–Hapoel Beer-Sheva FC, und **Leeds United–RB Leipzig**, aus dem oben genannten Grund. **Ondo (28.8.): Leeds–Leipzig bleibt geparkt.** Die beiden anderen Fälle (NK Celje, Sabah FC) gehören nicht zu Punkt 36 — sie sind bei der neuen elften Fehlerart des Schiedsrichters dokumentiert (`STAND.md`).
>
> **🔴 EINDEUTIG BESTÄTIGT am 28.8.2026 (Ondo, bereits Chat 25 mitgeteilt):** Leeds–Leipzig **ist geparkt** — kein offener Ausführungsschritt in der App, kein Widerspruch zur `logParkenTag`-Ausführung vom 27.8. Diese Bestätigung stand nur in einem anderen Chat, nicht in diesem Dokument — genau das führte in einer Übergabe zu einer unnötigen Rückfrage. Lehre daraus: eine Ondo mündlich/in einem anderen Chat gegebene Bestätigung gehört in derselben Antwort ins Dokument, nicht nur ins Gespräch (Arbeitsregel F).
>
> **🔴 GEBAUT am 28.8.2026, `beta.html` v19.8.4.** Neue Funktion `calcGepaartVergleich()` plus Anzeige `gepaartBlock()`, im Tab „Finanzen" direkt unter der bestehenden Kalibrierungsanzeige. `calcKalibrierung`/`maerkteBauen` unverändert, kein Schnitt in der Messreihe.
> **Paarung — vor dem Bauen geprüft, wie von Ondo verlangt:** Kein gemeinsames ID-Feld zwischen einem Sonnet- und einem Flash-Eintrag. Backlog-Punkt 41 betrifft hier nichts: Der dort beschriebene Fehler sitzt in `wettbewerb`/`anpfiff`/`stufe` (über den Listen-Index `paket.liste[idx]` geholt) — `match` dagegen kommt direkt aus der Antwort des jeweiligen Gehirns selbst (`v.match`), unabhängig vom Index. **Gewählter Schlüssel: exakter Text von `match` (getrimmt) + exakter Text von `datum`** — bewusst keine Normalisierung wie bei der Dubletten-Sperre in `spielListeHolen`: das kann Paare übersehen (bei geringfügig anders benannten Spielen, Fehlerart S1), kann aber nie zwei verschiedene Spiele fälschlich zusammenlegen. Kommt derselbe Schlüssel beim selben Gehirn mehrfach vor (z. B. zweiter Lauf am selben Tag, Punkt 37): nicht gepaart, separat als „mehrdeutig" gezählt und in der App ausgewiesen — nicht geraten.
> **Verifiziert:** `node --check` auf den Skriptinhalt bestanden. Zusätzlich ein nicht committeter Python-Nachbau von `calcGepaartVergleich()` mit vier Fixture-Fällen (sauberes Paar mit gemischtem Ergebnis über die drei Märkte · nur einseitiger Eintrag, kein Paar · mehrdeutiger Doppel-Schlüssel · geparkter Eintrag ausgeschlossen) — alle vier bestanden. `pruefe.py` danach: ALLES SAUBER.
> **11 neue Sprachschlüssel** (`gepaart` bis `gepaartMehrdeutig`, DE/FR/EN) — Sprachschlüsselzahl in `STAND.md` von 217 auf 228 angehoben, von `pruefe.py` Abschnitt 13 selbst nachgezählt.
> **Was die Anzeige zeigt, je Markt (1x2/Tore/BTTS):** Anzahl gepaarter Spiele, davon nur Sonnet richtig / nur Flash richtig / beide richtig / beide falsch — reine Zahlen, keine Wertung im Code. Einordnung bleibt `STAND.md` und Ondo vorbehalten, wie verlangt.

---

**52. Der Verlustbeweis braucht ein Ende** · *Fund 16.8., Claude · entschieden 21.8., Claude auf Ondos ausdrückliche Übertragung · geschlossen 27.8.2026, Ondo (verschieben statt löschen)* · **Status: GESCHLOSSEN 27.8.2026 — `PROJEKT-STATUS.md` nach `archiv/PROJEKT-STATUS.md` verschoben**

Der Beweis aus Punkt 48 vergleicht `STAND.md` gegen `PROJEKT-STATUS.md`. **Jede Pflege einer Zeile, die von dort stammt, bricht ihn** — auch eine richtige. Am 16.8. traf es die Zeile mit der letzten Sicherung; sie musste in die Ausnahmeliste. **Die Liste wächst damit mit jeder Pflege, und eine wachsende Ausnahmeliste beweist immer weniger.**

Das Skript sieht selbst vor, dass der Beweis entfällt, sobald das Original nicht mehr im Ordner liegt — „nach der Bewährungszeit gewollt". Wann diese Bewährungszeit endet, hat niemand festgelegt.

→ **Zur Entscheidung:** Wird eine Frist gesetzt, nach der `PROJEKT-STATUS.md` aus dem Ordner genommen wird? **Claude schlägt nichts vor, bevor Ondo den Zweck bestimmt hat** — der Beweis sichert die Trennung vom 15.8., nicht die laufende Pflege.
→ **🔴 GESCHLOSSEN am 27.8.2026 (Ondo entscheidet: verschieben statt löschen):** `PROJEKT-STATUS.md` liegt jetzt unter `archiv/PROJEKT-STATUS.md`. `pruefe.py`s eigener Code sieht das bereits vor — `verlust()`/`struktur()` überspringen den Beweis mit „Original nicht im Ordner — Beweis uebersprungen", sobald die Datei am geprüften Pfad (Repo-Wurzel) fehlt, unabhängig davon, ob sie gelöscht oder nur verschoben wurde. Die zwei stehenden FEHL werden dadurch zu OK. Nichts ist verloren gegangen, nur der Ort hat sich geändert.
→ **🔴 Eingetreten am 21.8.2026 (Chat 20, Lauf um 05:50 Uhr):** Die drei Berichtigungen vom selben Morgen, 05:24 Uhr (Commit `dabf9bb`), haben in `STAND.md` zwei Zeilen gepflegt, die aus `PROJEKT-STATUS.md` stammen — den Klammerzusatz „(Fassung 5, 31.7.)" bei „Master-Dokumente im Repo" und den neuen Leitbild-Vermerk unter „Wetten ist das Pilotmodul". **Seither meldet `pruefe.py` einen unerklärten Verlust (Abschnitt 9) und zwei Blöcke, die nicht mehr am Stück wiedergefunden werden (Abschnitt 9b).** Beide Berichtigungen waren inhaltlich richtig; **gebrochen ist der Beweis, nicht das Dokument.** Aufgefallen ist es erst einen Lauf später, weil `pruefe.py` in der Cloud-Sitzung nicht lag (siehe Punkt 46). **Nichts geändert** — ob die Ausnahmeliste erneut wächst, ist genau die Entscheidung, die dieser Punkt Ondo vorlegt.
→ **Kosten:** keine, solange nicht entschieden wird.
→ **🔴 ENTSCHIEDEN am 21.8.2026 (Claude, auf Ondos ausdrückliche Übertragung): keine Frist.** Die beiden FEHL aus `dabf9bb` bleiben stehen und werden nicht mehr bei jedem Lauf gemeldet. **Begründung:** Der Beweis sichert die Trennung vom 15.8., und die ist bewiesen. Er kann die laufende Pflege nicht überwachen, weil jede richtige Pflege ihn bricht. Fällt er später ganz weg, ist das kein Verlust. **Status: erledigt.**

---

**55. Arbeitsteilung zwischen Chat, Code und Cowork festlegen** · *Frage 16.8., Ondo* · **Status: ENTSCHIEDEN 23.8.2026 (Ondo) — Fassung A**

Ondos Frage: Wer erstellt und prüft künftig die Dateien, wer lädt hoch, wo wird besprochen?

→ **Vorschlag Claude (16.8.):** Besprechen und entscheiden im Chat · erstellen, ändern, prüfen und hochladen im Bereich „Code" · Cowork vorerst nicht, weil Claude es zu wenig kennt, um es einzuordnen.
→ **Der Haken:** siehe Punkt 54.
→ **🔴 Neu am 20.8. (Ondo):** Offen ist zusätzlich, ob eine am Handy begonnene Code-Sitzung **am Tablet fortgesetzt** werden kann, und ob dieselbe Sitzung Dateien **parallel** an beide Orte legen kann — Tablet aus: nur Repo, Tablet an: Repo und Tablet. Prüfung gehört zu Punkt 53, die Entscheidung über die Arbeitsteilung hierher.
→ **🔴 Belegt am 20.8., stützt den Vorschlag:** Chat kann Repo-Dateien über Raw-Links selbst lesen, und der Code-Bereich kann ohne Tablet ins Repo schreiben. Beide Hälften des Vorschlags sind damit technisch möglich.
→ **🔴 Beobachtung 21.8. (Chat 20, Cloud-Sitzung):** Eine Cloud-Sitzung **erbt den Branch, auf dem sie gestartet wurde**, und liest nicht von selbst den aktuellen Stand. **Belegt:** Eine Sitzung las den Stand vom 20.8., 06:20 Uhr und hätte gegen veraltete Zeilennummern geschrieben. **Folge als Auflage: Jede Cloud-Sitzung holt zuerst `main`.**
→ **🔴 Entschieden (Ondo, 23.8.2026), Fassung A:** Chat bespricht und entscheidet, Code baut und schreibt ins Repo. **Cowork bleibt vorerst draussen** — rückholbar, wie Punkt 19, keine endgültige Ablehnung, falls später die Ablage-Werkzeuge von Cowork gebraucht werden.
→ **Kosten:** keine.

---

**56. Nutzungsgrenzen — welche Wege gibt es?** · *Frage 16.8., Ondo · beantwortet 27.8.2026 aus offiziellen Quellen* · **Status: BEANTWORTET 27.8.2026**

Ondos Frage: API, grösseres Abo oder etwas anderes? Was kostet es, brauchen wir es jetzt?

→ **Claude hat am 16.8. ausdrücklich keine Zahlen genannt**, weil sie aus dem Gedächtnis stammen würden.
→ **🔴 Offiziell abgerufen am 27.8.2026** (`support.claude.com`, `claude.com/pricing`): Anthropic veröffentlicht **keine festen Zahlen** für Nachrichten, Stunden oder Tokens je Plan — weder für Pro noch für Claude Code. Belegt: Pro kostet 17 $/Monat (jährlich) bzw. 20 $/Monat (monatlich). Nutzung wird nach **Anmeldeart** gezählt, nicht nach Sitzungstyp — Cloud-/Code-Sitzungen und Chat teilen sich dasselbe Kontingent, damit ist die frühere Vermutung dazu jetzt belegt statt vermutet. Eigener, aktueller Stand ist einsehbar unter „Einstellungen → Nutzung" in der App bzw. mit `/cost` in Claude Code. Nicht-offizielle Drittseiten-Schätzung (unbestätigt, nicht übernommen): grob 40–80 aktive Sonnet-Stunden/Woche für Pro.
→ **Erster echter Messpunkt, von Ondo per Screenshot geliefert (27.8.2026, 10:30 Uhr):** aktuelle 5-Stunden-Sitzung 86 % verbraucht (Reset in 19 Min.) · Wochenlimit „Alle Modelle" 8 % verbraucht (Reset Donnerstag 03:59 Uhr) · Nutzungsguthaben 0 Punkte, Funktion ausgeschaltet.
→ **Laufende Pflege, Ondos Entscheidung (27.8.2026):** Keine eigene Messreihe (zu viele Parameter, unverhältnismässiger Aufwand für den Nutzen). Stattdessen ein einfaches Schätzfeld in `STAND.md`, gelegentlich per Screenshot kalibriert, ohne Automatik oder feste Häufigkeit — der Messpunkt von eben ist der erste Eintrag dort.
→ **Ergänzende ältere Funde, weiterhin gültig:** Die API rechnet nach Verbrauch statt nach Woche und kostet echtes Geld (16.8.) · Das Wochenlimit war am 20.8. morgens **nach sechs Nachrichten** erreicht, am 16.8. stand es noch bei 85 % — der Punkt war damit schon vor der heutigen Antwort dringlich · Auf Pro ist Claude Code laut Quellen Dritter auf Sonnet-Modelle beschränkt (ungeprüft, keine offizielle Quelle gefunden).
→ **Kosten der Untersuchung:** wenige Abrufe, kein Geld.

---

**59. `pruefe.py` Abschnitt 1 meldet zusätzliche Zeitstempel-FEHL trotz gleicher Kopfzeiten** · *Fund 24.8.2026, drei unabhängige Läufe (Claude Code, Mistral, ein dritter Beleg)* · **Status: GEKLÄRT**

Drei unabhängige Läufe (Claude Code 24.8., 12:38 Uhr · Mistral 24.8., 12:52 Uhr · sowie ein dritter Beleg) melden bei gleichlautenden Kopf-Zeitstempeln (`STAND.md`, Backlog, Blueprint — alle „24. August 2026, 09:54 Uhr" bzw. „24.8.2026, 09:54 Uhr") dennoch drei FEHL: STAND-Kopf, Backlog-Kopf, Blueprint-Kopf. Zusätzlich zu den zwei bekannten, akzeptierten FEHL aus Punkt 52 (Abschnitt 9 + 9b). Ergibt fünf FEHL statt der bisher als sauber geltenden zwei.

→ **Ursache noch nicht untersucht** — möglicherweise ein Unterschied zwischen den Datumsformaten („24. August 2026" gegen „24.8.2026"), noch nicht geprüft.
→ **Nächster Schritt:** die genaue Prüfzeile in Abschnitt 1 von `pruefe.py` selbst lesen.
→ **Ursache gefunden (27.8.2026):** Kein Fehler in den Dokumenten oder in `pruefe.py`. Alle drei Kopf-Zeitstempel (STAND, Backlog, Blueprint) stimmen tatsächlich überein. Die drei FEHL entstanden, weil den betroffenen `pruefe.py`-Läufen eine frisch abgelesene Uhrzeit übergeben wurde, obwohl die Aufträge keines der drei Dokumente inhaltlich änderten — in diesem Fall verlangt Arbeitsregel M die ZULETZT GESETZTE Zeit der drei Dokumente, nicht eine frische Ablesung. Fehler lag bei der Auftragsformulierung durch Claude, nicht im Projekt. Kein weiterer Handlungsbedarf.

---

**60. Sprachschlüsselzahl in `STAND.md` stimmt nicht mit tatsächlicher Zählung überein** · *Fund 24.8.2026, Mistral (Backlog-Punkt 47) · geklärt und gebaut 27.8.2026, Claude, Vorschlag aus dem Ondo-Jarvis-Strukturvergleich* · **Status: GEKLÄRT UND GEBAUT 27.8.2026 — 217 war richtig**

`STAND.md` nennt 217 Sprachschlüssel. Ein unabhängiges Prüfskript (Mistral, Backlog-Punkt 47, 24.8.2026) zählte 142 Schlüssel je Sprache (DE/FR/EN), übereinstimmend zwischen allen drei Sprachen. Ursache der Differenz (217 gegen 142) war zunächst nicht geklärt — entweder war die Zählmethode unterschiedlich, oder eine der beiden Zahlen war veraltet.

→ **🔴 GEKLÄRT am 27.8.2026 (Claude, Codezitat statt Vermutung):** `pruefe.py` zählt die Schlüssel jetzt selbst direkt aus dem `I18N`-Block in `beta.html` (neuer Abschnitt 13). Ergebnis, mehrfach mit unterschiedlichen Regeln gegengeprüft: **217, identisch in DE, FR und EN.** `STAND.md` war richtig. Mistrals Zählmethode hat unterzählt — vermutlich hat sie einen Teil der Schlüssel-Syntax nicht erfasst (z. B. Schlüssel direkt nach der öffnenden Klammer der jeweiligen Sprache); die genaue Fehlerursache in Mistrals Skript selbst ist nicht weiter untersucht, das ist nicht mehr nötig, seit `pruefe.py` unabhängig selbst zählt.
→ **🔴 GEBAUT am 27.8.2026:** `pruefe.py` Abschnitt 13 zählt bei jedem Lauf automatisch nach, vergleicht die drei Sprachen gegeneinander und gegen die Zahl in `STAND.md` — eine künftige Abweichung fällt sofort auf, ohne von Hand nachzuzählen. Vorschlag stammt aus einem Strukturvergleich mit `ondo-jarvis` (27.8.2026, unabhängige Sitzung mit Zugriff auf beide Repos), von Chat 25 und Claude unabhängig voneinander befürwortet.
→ **Kosten:** keine, `pruefe.py` läuft ohnehin vor jeder Lieferung.

---

## Erledigte Punkte, archiviert am 2.9.2026 (Backlog Fassung 72, Regel 4 — ohne Chat-Anstoss)

*Zwei Punkte, Status GEBAUT/ENTSCHIEDEN und ohne Bewährungs-Einschränkung im eigenen Text — Kriterium und Ausnahmen stehen in Fassung 61 des Backlogs und in Regel 4 dort. Wortgleich verschoben, nichts gekürzt. Reihenfolge: aufsteigende Punktnummer.*

---

**37. Kein Schutz gegen einen zweiten Vorhersagelauf am selben Tag** · *Fund 9.8., Claude* · **Status: 🔴 GEBAUT am 30.8.2026 (Beschluss Ondo)**

> **🔴 GEBAUT am 30.8.2026:** `vorhersagen()` (`beta.html`, v19.8.7) prüft vor dem Anlegen eines Eintrags, ob dasselbe Gehirn (`herkunft`) für dasselbe Spiel (Namensvarianten über die neue gemeinsame Funktion `normName()`, dieselbe Regel wie bei S1) am selben Tag (`datum`) bereits einen Eintrag im Bestand hat, und überspringt einen echten Doppeleintrag ohne ihn anzulegen. **Geklärt (unten offene Frage „ob ein bewusst zweiter Lauf zulässig ist"):** Es gibt weiterhin keine Begrenzung der Läufe pro Tag — nur echte Duplikate (gleiches Spiel, gleicher Tag, gleiches Gehirn) werden übersprungen, ein zweiter Lauf mit anderen oder zusätzlichen Spielen legt diese normal an. Sonnet und Flash dürfen weiterhin je einen eigenen Eintrag für dasselbe Spiel haben (Prüfung ist je Gehirn, nicht global). Trockentest bestanden (zweiter Lauf desselben Spiels/Tags/Gehirns wird übersprungen; anderes Spiel, anderer Tag oder anderes Gehirn legt normal an). Kein Schnitt in der Messreihe. Keine neuen Sprachschlüssel.
> **Bekannte Grenze, unverändert durch diese Lieferung:** Der historische Fall unten („Red Bull Salzburg" gegen „FC Red Bull Salzburg") wird von `normName()` weiterhin **nicht** als Duplikat erkannt — die Funktion gleicht Gross-/Kleinschreibung, Satzzeichen und Strichvarianten aus, entfernt aber keine Wörter wie „FC".

`vorhersagen()` legt jeden zurückgegebenen Eintrag ungeprüft an. Es gibt **keine Prüfung**, ob ein Spiel für denselben Tag bereits im Log steht.

**🔴 Nachtrag 9.8., mittags — es ist bereits passiert.** Im KI-Log steht am **6. August** dasselbe Spiel zweimal:

```
6.8.2026 18:00 · Red Bull Salzburg - Pafos FC     [UEFA Europa League Qualifikation]
6.8.2026 19:00 · FC Red Bull Salzburg - Pafos FC  [UEFA Europa League]
```

**Ein Spiel, zwei Einträge, zwei verschiedene Anpfiffzeiten.** Der Doppelschutz in `spielListeHolen` vergleicht `String(s.match).toLowerCase().replace(/[^a-z0-9]/g,'')` — das vorangestellte „FC" macht aus `redbullsalzburgpafosfc` ein `fcredbullsalzburgpafosfc`, und die Prüfung schlägt fehl. **Der Punkt ist damit belegt, nicht mehr nur befürchtet, und er betrifft zwei Vorhersagen je Gehirn im Bestand.**

→ **Folge für den Bauvorschlag:** Ein Vergleich auf exakte Zeichengleichheit reicht nicht. Er muss auch Namensvarianten erfassen, oder der Vergleich läuft über Datum und Wettbewerb mit.

Am 9.8. lieferte der erste Lauf nur zwei Spiele. Ondo drückte ein zweites Mal und bekam fünf **andere** — keine Doppeleinträge. **Das war Glück.** Bei gleicher Spielliste stünden dieselben Spiele zweimal im Bestand und zählten zweimal in die Kalibrierung.

→ **Vorschlag zur Vorlage:** Vor dem Anlegen prüfen, ob Spielname und Datum schon vorhanden sind, und den Eintrag dann überspringen. Wenige Zeilen.
→ **Zu klären, bevor gebaut wird:** Ob ein bewusst zweiter Lauf am selben Tag ein zulässiger Anwendungsfall ist — etwa wenn der erste zu wenige Spiele lieferte. Dann wäre Überspringen richtig, Blockieren falsch.
→ **Kein Schnitt.** Betrifft weder den Auftragstext der Gehirne noch den des Schiedsrichters.
→ Hängt zusammen mit Frage 2 („Doppelter Spieleintrag als zehnte Fehlerart?").

---

**67. Kein eigener Branch mehr für Code-Lieferungen — direkt auf `main`** · *Entscheidung Ondo, 30.8.2026* · **Status: 🔴 ENTSCHIEDEN UND EINGEFÜHRT 30.8.2026**

**Ondos Entscheidung im Wortlaut:** Ondo will keine Branches mehr für die laufende Arbeit — nur `main`, direkt. Ausnahme: der Branch `mistral` bleibt unberührt (eigene, bestehende Regel für Mistral, Punkt 62).

→ **Ab sofort:** Jede Code-Lieferung arbeitet direkt auf `main`, kein eigener Branch je Lieferung mehr. `main` bleibt dabei weiterhin nur per `--ff-only` aktualisiert — kein Force, kein Rebase, das ändert sich nicht, nur der Umweg über einen Branch entfällt.
→ **Anlass:** Der bisherige, sitzungseigene Branch `claude/ondo-control-chat-handover-o4v9vz` (PR #1) lag zwischenzeitlich mehrfach hinter `main` zurück — zuletzt bei Commit `4506cd0`, während `main` erst nachträglich per `--ff-only` nachgezogen wurde (Fassung 67). Ein direkter Weg ohne Branch-Umweg macht diese Verzögerung strukturell unmöglich.
→ **Zwei verwaiste Branches als Beleg für das Risiko:** `claude/backlog-stand-update-wgp612` und `claude/ergebnisse-pruefen-28-8-mnq1au` blieben unerklärt stehen, nachdem ihr Inhalt längst in `main` aufgegangen war (siehe Punkt 53, Fund 30.8.2026) — ohne Löschrecht dieser Sitzung (bekannte Rechte-Grenze, HTTP 403) bleiben solche Branches sonst dauerhaft als Altlast liegen.
→ **Kosten:** keine. Eine Umstellung der Arbeitsweise, kein Codeaufwand.

---

## Erledigte Punkte, archiviert am 5.9.2026 (Backlog Fassung 80, Übergabe-Auftrag Ondo)

*Ein Punkt, Status GEBAUT und ohne Bewährungs-Einschränkung im eigenen Text — Kriterium und Ausnahmen stehen in Fassung 61 des Backlogs und in Regel 4 dort. Wortgleich verschoben, nichts gekürzt.*

---

**41. 🔴 Zuordnung der Listenangaben über den Spielnamen statt über die laufende Nummer** · *Spur Chat 13 (12.8.), am 13.8. von Chat 14 am Log BEWIESEN* · **Status: 🔴 GEBAUT am 30.8.2026 (Beschluss Ondo)**

> **🔴 GEBAUT am 30.8.2026:** In `vorhersagen()` (`beta.html`, v19.8.7) werden `wettbewerb`, `anpfiff` und `stufe` nicht mehr über `paket.liste[idx]` (Position), sondern über `paket.liste.find(...)` mit Namensabgleich über die neue gemeinsame Funktion `normName()` nachgeschlagen (dieselbe Regel wie bei der Dubletten-Sperre in `spielListeHolen`, S1, und bei Punkt 37). Kein Treffer in der Liste: Alle drei Felder bleiben leer/`null`, statt dem falschen Spiel zugeschrieben zu werden. Trockentest bestanden (Antwort in anderer Reihenfolge als die Liste findet trotzdem das richtige Spiel; kein Treffer lässt die Felder leer). Kein Schnitt in der Messreihe — ändert nichts am Auftragstext der Gehirne oder an Prozentangaben, Tipps, Märkten. Keine neuen Sprachschlüssel.
> **Bekannte Grenze, unverändert durch diese Lieferung:** `normName()` gleicht Gross-/Kleinschreibung, Satzzeichen und Strichvarianten aus, entfernt aber keine Wörter wie „FC" — der Fall aus Punkt 37 („Red Bull Salzburg" gegen „FC Red Bull Salzburg") wäre auch mit dieser Funktion kein erkannter Treffer.

**Der Befund (Ausgangslage vor dem Bau).** In `vorhersagen()` kommt der Spielname aus der Antwort des Gehirns, aber **Anpfiffzeit, Wettbewerb und Stufe kommen aus der Spielliste an derselben Zählstelle**:

```
vorher.forEach(function(v, idx){
  var match = String(v.match||'');                                  /* aus der Antwort */
  wettbewerb:(paket.liste[idx]&&paket.liste[idx].wettbewerb)||'',   /* aus der LISTE  */
  anpfiff:(paket.liste[idx]&&paket.liste[idx].anpfiff)||'',
  stufe:(paket.liste[idx]&&paket.liste[idx].stufe)||null,
```

Liefert ein Gehirn mehr, weniger oder anders geordnete Vorhersagen als die Liste Spiele hat, hängen Zeit und Wettbewerb am falschen Spiel. **Eine Kennung, die das verhindern würde, gibt es im Auftragstext der Gehirne nicht** — nur der Schiedsrichter arbeitet mit `id`.

**Der Beweis (13.8., aus dem KI-Log ausgezählt).** An vierzehn von fünfzehn Vorhersagetagen stimmen Anpfiffzeit und Wettbewerb bei beiden Gehirnen überein. Am **10. August** weichen vier von sieben Paaren ab. An diesem Tag lieferte Sonnet **neun** Vorhersagen für eine Liste mit **acht** Spielen (Pendikspor doppelt), und der letzte Eintrag hat **gar keine Anpfiffzeit und gar keinen Wettbewerb** — `paket.liste[9]` existiert nicht. Die verschobenen Werte sind eine Vertauschung innerhalb desselben Tages.

**Vorschlag zur Vorlage:** Die Listenangaben nicht über `idx` holen, sondern über den Spielnamen aus der Antwort in der Liste nachschlagen. Findet sich kein passendes Spiel, bleiben Zeit und Wettbewerb leer — sichtbar leer statt falsch belegt.

→ **Kosten:** kein Geld, keine neuen Sprachschlüssel, eine Änderung an einer Stelle im Code.
→ **Kein Schnitt in der Messreihe (Art. J zu prüfen):** Der Punkt ändert weder den Auftragstext der Gehirne noch die Bewertung. Prozentangaben, Tipps und Märkte stammen aus der Antwort des Gehirns selbst und sind unberührt.
→ **⚠ Grenze — was dieser Punkt NICHT löst:** Er erklärt den 10. August. Er erklärt **nicht** den 8. August, an dem sieben von zehn Zeiten falsch waren und **beide Gehirne übereinstimmten**. **Es sind zwei Probleme.** Die Ursache der falschen Zeiten in der Liste selbst bleibt unbekannt (Art. 11).
→ **Aufgenommen erst, nachdem die beschlossenen Punkte 6 und 7 gebaut waren** (Arbeitsregel L).

---

## Erledigte Punkte, archiviert am 10.9.2026 (Backlog Fassung 88, Regel 4 — ohne Chat-Anstoss)

*Fünf Punkte, alle mit Status GEBAUT/BEANTWORTET/GEKLÄRT und ohne Bewährungs-Einschränkung im
eigenen Text — Kriterium und Ausnahmen stehen in Fassung 61 des Backlogs und in Regel 4 dort.
Wortgleich verschoben, nichts gekürzt. Reihenfolge: aufsteigende Punktnummer.*

---

**36. Verlängerte Spielformate schliessen — die andere Hälfte von Weg A** · *Fund 9.8., Claude beim Prüflauf · zweiter Teil gebaut 3.9.2026* · **Status: 🔴 GEBAUT UND ABGESCHLOSSEN am 3.9.2026 (Beschluss Ondo) — beide Hälften stehen**

> **🔴 WIDERSPRUCH IM PUNKT SELBST BEHOBEN, 3.9.2026 (Auftrag Ondo).** Dieser Punkt trug bis heute eine Kopfzeile „GEBAUT" und einen Schlusssatz „Punkt 36 selbst bleibt weiterhin unentschieden" — für einen künftigen Leser nicht auflösbar (Fehlerart C4). Fassung 72 hatte das nur **benannt**, nicht geklärt, weil Regel 4 reines Verschieben erlaubt, keine inhaltliche Entscheidung. Jetzt ist es entschieden und gebaut, und die beiden Aussagen sind in Einklang gebracht.
>
> **Was offen war und was es jetzt ist:** Am 30.8.2026 war nur die **eine** Hälfte gebaut — die Spielliste (`stufeHolen()`) schliesst Sonderformate aus. Offen blieb die Grundsatzfrage, was mit einem Sonderformat geschieht, das dort **durchrutscht** (der belegte Leeds-Fall) und erst beim Ergebnis-Prüfen auffällt. **Ondos Entscheidung vom 3.9.2026:** Der Schiedsrichter erkennt es selbst und der Eintrag wird geparkt.
>
> **🔴 ZWEITER TEIL GEBAUT am 3.9.2026, `beta.html` v19.8.12 — Sonderformat-Erkennung beim Schiedsrichter.** Der Schiedsrichter-Auftragstext in `rundeLaufen()` verlangt jetzt zusätzlich das tatsächlich gespielte Format als Pflichtfeld `format`: `"2x45"` für das Standardformat (ausdrücklich einschliesslich einer regulären Verlängerung von 2x15 und eines Elfmeterschiessens), sonst der abweichende Wert im Klartext (`"2x60"`, `"3x45"`). **Findet ein Lauf keine Formatangabe, bleibt das Feld leer — es wird nicht geraten.** `refLaufPruefen()` wertet das aus: Meldet **ein** Lauf ein Sonderformat, wird der Eintrag **sofort geparkt**, unabhängig von den anderen zwei Läufen der Mehrfachlauf-Absicherung (Punkt 68). **Es wird kein 90-Minuten-Wert erzwungen oder gerechnet** — genau der Punkt, an dem Leeds–RB Leipzig ein „1:0" bekam, das für ein 60/60-Format keine Bedeutung hat. Neuer eigener `parkGrund`-Wert `'sonderformat'` (nicht `'unstable_ref'` — ein Sonderformat ist etwas anderes als ein instabiler Schiedsrichter), sichtbar als Kennzeichen in der Karte und im Log-Text-Export, zusammen mit dem erkannten Format.
> **Trockentest bestanden:** ein Lauf mit `"2x60"` parkt den Eintrag, obwohl die anderen zwei Läufe sich auf 1:0 einig waren · `"3x45"` wird erkannt · `"2x45 + 2x15"` bleibt gültig · ein leeres Formatfeld ist **kein** Sonderformat · kein Ergebnis wird eingetragen.
> **Die Grenze der Wirkung bleibt bestehen und ist durch diesen Bau NICHT beseitigt:** Ein Modell, das das Format nicht kennt, meldet es auch nicht — es lässt das Feld leer, und der Lauf gilt weiter. Die Erkennung ist jetzt an **zwei** Stellen (Spielliste und Schiedsrichter) statt an einer; das senkt die Wahrscheinlichkeit, es schliesst nichts aus (Art. 14).
> **Kein Schnitt in der Messreihe.** Keine neuen Sprachschlüssel für diesen Teil ausser `parkGrundFormat` (mitgezählt bei Punkt 68).

> **🔴 GEBAUT am 30.8.2026:** Der Schiedsrichter-/Spielformat-Auftragstext in `stufeHolen()` (`beta.html`, v19.8.7) schliesst jetzt namentlich Sonderformate aus, statt nur verkürzte: „Nur Spiele im Standardformat (2x45 Minuten, bei Bedarf plus reguläre Verlängerung 2x15 Minuten) werden aufgenommen. Spiele mit abweichender Halbzeit- oder Periodenlänge (z. B. 2x60, 3x45) werden ausgeschlossen." Reguläre Verlängerung bleibt ausdrücklich eingeschlossen — anders als der ursprüngliche Vorschlag „genau 90 Minuten … weder verkürzt noch verlängert" weiter unten, der reguläre Verlängerung mit ausgeschlossen hätte (Ondos Entscheidung weicht davon ab). Gemessen wird weiterhin der Stand nach 90 Minuten plus Nachspielzeit — unverändert. Kein Schnitt in der Messreihe. Keine neuen Sprachschlüssel.
> **Grenze der Wirkung bleibt bestehen** (siehe unten): Das schliesst nur aus, was die Spielliste als Sonderformat erkennt — ein Modell, das das Format nicht kennt, nimmt es trotzdem auf.

Weg A (Beschluss Ondo 6.8.) schliesst aus der Spielliste **verkürzte** Formate aus: „Turniere mit verkuerzter Spielzeit (Vorbereitungsturniere mit 45- oder 60-Minuten-Partien)" und verlangt „Jedes aufgenommene Spiel muss ueber die vollen 90 Minuten gehen."

**Verlängerte Formate fallen nicht darunter.** Leeds – RB Leipzig war am 8.8. auf **120 Minuten** angesetzt, zwei Hälften zu 60 Minuten. Der offizielle Endstand ist 2:0, das zweite Tor fiel in der 109. Minute. Die App misst den Stand nach 90 Minuten und meldete 1:0.

→ **Nicht bestimmbar, ob der Schiedsrichter falsch gelesen hat** (Art. 11). Kein Anbieter veröffentlicht einen Zwischenstand bei Minute 90. Es ist wie beim Como Cup **keine Fehlerart des Schiedsrichters, sondern eine Lücke in der Spielliste**.
→ **Erledigt für diesen Fall:** Beide Leeds-Einträge sind auf Ondos Entscheidung **geparkt**.
→ **Vorschlag zur Vorlage:** Der Satz „Jedes aufgenommene Spiel muss ueber die vollen 90 Minuten gehen" wird zu „genau 90 Minuten plus Nachspielzeit — weder verkürzt noch verlängert". Eine Zeile, keine neuen Sprachschlüssel, kein Geld.
→ **Grenze der Wirkung:** Das schliesst nur aus, was die Spielliste als solches erkennt. Ein Modell, das das Format nicht kennt, nimmt es trotzdem auf. Senkt die Wahrscheinlichkeit, schliesst nichts aus.
→ **🔴 ZWEITER, STÄRKERER FALL (13.8.): 1. FC Union Berlin – Aris Limassol (9.8.), dreimal 45 Minuten.** Der Endstand 3:2 ist gesichert, der **Stand nach 90 Minuten nicht bestimmbar** — der Vereinsbericht legt alle fünf Tore in die ersten 90 Minuten (3:2 nach 90, Halbzeit 2:1), Flashscore nennt dieselben Torschützen mit 44./49./55./90./110. Minute (3:1 nach 90, Halbzeit 1:0). Beide Quellen widersprechen sich auch darin, wer zuerst traf. **Der Eintrag ist geparkt.**
→ **Warum dieser Fall stärker ist als Leeds:** Bei Leeds fehlte nur die Angabe. Hier liegen **zwei gleichwertige Quellen mit unvereinbaren Angaben** vor. Das Spiel ist nicht falsch gefunden, es ist mit der Messregel **nicht messbar**.
→ **Status jetzt: entscheidungsreif.** Es liegen zwei belegte Fälle in fünf Tagen vor.

→ **🔴 Dritte Bestätigung des Leeds-Falls, 28.8.2026 (externe Gegenprüfung im Rahmen der Restarbeit zu Punkt 51, seit 30.8.2026 in `BACKLOG-ARCHIV.md`):** Drei unabhängige Primärquellen — Leeds United (offizielle Vereinsseite), Sportschau/ARD, Sky Sport — bestätigen übereinstimmend: **120 Minuten**, zwei Hälften zu je 60 Minuten, ausdrücklich zu diesem Zweck vereinbart. Endstand 2:0, **zweites Tor in der 109. Minute**, Halbzeit (bei Minute 60) 1:0. **Das ist dasselbe Spiel wie oben, kein dritter Fall** — die neuen Quellen bestätigen nur, was hier bereits seit dem 9.8. steht.
→ **Wichtiger als die Bestätigung: Sie stellt eine Annahme aus Punkt 51 (27.8., seit 30.8.2026 in `BACKLOG-ARCHIV.md`) infrage.** Dort wurde die Paarung entparkt mit der Begründung „Stand nach 90 Minuten ist bekannt und gesichert: 1:0". Bei einem 60/60-Format gibt es aber **keinen regulären Stand nach 90 Minuten** — die Halbzeitmarke liegt bei Minute 60, nicht 45, und Minute 90 fällt mitten in die zweite Hälfte. Der Massstab „Stand nach 90 Minuten", den die App misst, ist auf dieses Format schlicht nicht anwendbar; „1:0" ist kein bewiesener Zwischenstand, sondern eine Momentaufnahme ohne besondere Bedeutung für dieses Format. Einzelheiten und die Berichtigung der Ausführung stehen bei Punkt 51 (seit 30.8.2026 in `BACKLOG-ARCHIV.md`, dort archiviert, Fassung 61).
→ **Entschieden (Ondo, 28.8.2026): Leeds–Leipzig bleibt geparkt, keine Übernahme.** ~~Punkt 36 selbst bleibt weiterhin unentschieden — dieser Fund entscheidet nichts vor, er dokumentiert nur.~~ **🔴 ÜBERHOLT am 3.9.2026:** Dieser Satz stand im Widerspruch zur Kopfzeile „GEBAUT" desselben Punktes (Fehlerart C4, benannt in Fassung 72, geklärt in Fassung 73). Er galt für den Stand vom 28.8.2026, an dem nur die Spielliste geändert war. **Ondo hat den offenen Rest am 3.9.2026 entschieden und er ist gebaut** — siehe den Block „ZWEITER TEIL GEBAUT" am Kopf dieses Punktes. **Leeds–Leipzig selbst bleibt unverändert geparkt; rückwirkend wird nichts neu bewertet.**

---

---

**43. Punkt 29 ist gebaut und nirgends ausgewertet** · *Fund 13.8., Chat 14 in der Abnahme · aufgenommen 14.8. · ausgeführt und beantwortet im Chat, nachgetragen 2.9.2026* · **Status: 🔴 BEANTWORTET / GEKLÄRT am 2.9.2026 — mit ausdrücklicher Grenze: interner Abgleich, keine erschöpfende externe Prüfung**

> **🔴 NACHGETRAGEN am 2.9.2026 (Arbeitsregel F).** Die Antwort war im Chat bereits gegeben und **nie eingetragen** — genau der Fall, gegen den Arbeitsregel F gemacht wurde. Sie wird hier nachgeholt, nicht nachträglich behauptet.
>
> **Der Befund, in drei Teilen:**
> 1. **Am 10.8. selbst gab es mehrere Fälle**, in denen Flash und Sonnet für dasselbe Spiel **unterschiedliche Wettbewerbe oder Anpfiffzeiten** zeigten. **Vor allem Sonnet war betroffen** — das ist genau der Positionsfehler aus Punkt 41 (Zuordnung über die Listenposition statt über den Spielnamen), an diesem Tag am Log bewiesen.
> 2. **Ab dem 11.8. bis zum 30.8. wurde kein einziger Widerspruch mehr zwischen den beiden Gehirnen gefunden.** An drei Stellen extern gegengeprüft — unter anderem NK Celje–Ararat-Armenia (11.8.) und Bayern–Stuttgart (28.8.) — alle geprüften Angaben korrekt.
> 3. **Das passt zeitlich zur eigenen Rolle für die Spielliste** (v19.8.1, geliefert 9.8.2026, 13:55 Uhr): Der Bruch im Fehlerbild liegt unmittelbar danach.
>
> **🔴 Grenze, ausdrücklich (Art. 14):** Das ist ein **interner Abgleich** — Flash gegen Sonnet im eigenen KI-Log —, **keine erschöpfende externe Prüfung**. Extern gegengeprüft wurden drei Stellen, nicht alle Tage. Stimmen beide Gehirne überein und sind trotzdem beide falsch, fällt das in diesem Abgleich nicht auf. **Genau dieser Fall ist am 8.8. belegt** (sieben von zehn Zeiten falsch, beide Gehirne übereinstimmend) und bleibt von diesem Befund unberührt.
> **Was daraus NICHT folgt:** dass die zweite, unbekannte Ursache aus Punkt 41 („der 8. August") geklärt wäre. Sie bleibt unbekannt (Art. 11). Der Befund zeigt, dass die eine Ursache — die Positionsverschiebung — sichtbar zurückgegangen ist, nicht, dass die andere verschwunden ist.
> **Was daraus auch nicht folgt:** dass die Änderung von v19.8.1 die Ursache beseitigt hat. Zeitliche Nähe ist kein Beweis (Arbeitsregel H). Punkt 41 selbst ist erst am 30.8.2026 gebaut worden, also nach dem hier ausgewerteten Zeitraum.
> **Kosten:** keine — die Auswertung ist gelaufen, dieser Eintrag ist reine Buchführung.

Die eigene Rolle für die Spielliste (`rolle:'liste'`, `gemini-flash-latest`) wurde am 9.8. **ausdrücklich als diagnostischer Test** gebaut, nicht als Abhilfe: Läuft die Liste auf dem grösseren Modell und werden die Zeiten richtig, war das Modell die Ursache; bleiben sie falsch, liegt sie woanders. **Beides wäre ein Ergebnis.**

Seither sind mehrere Vorhersagetage vergangen. **Ob die Anpfiffzeiten seit dem 10. August besser geworden sind, steht in keinem Dokument.**

→ **Warum es zählt:** Es ist der einzige noch offene Weg zur **zweiten, unbekannten** Ursache — der, die Punkt 41 ausdrücklich nicht löst.
→ **Was gebraucht wird:** ein frischer KI-Log-Text ab dem 10. August. Claude gleicht die Anpfiffzeiten per Websuche gegen die Wettbewerbe ab, die im Log stehen.
→ **Grenze, vorab benannt (Art. 14):** Ein einzelner sauberer Tag beweist nichts, ein einzelner falscher auch nicht. Es ist zu sagen, was gemessen wurde — und zu sagen, wenn es nicht reicht.
→ **Zusätzliche Grenze:** Mit der Pause kommen keine neuen Tage mehr dazu. Was jetzt im Log steht, ist alles, was es je geben wird.
→ **Kosten:** einige Websuchen, kein Geld, kein Eingriff in Code oder Messreihe.

---

---

**58. Die Sammlung im Chat hat keinen Ablageort** · *Fund 16.8., Claude, auf Ondos Frage* · **Status: BEANTWORTET 23.8.2026 — Nein**

Ondos Frage war, ob `pruefe.py` den Chat prüfen kann, damit Beschlossenes nicht verlorengeht. **Das kann es nicht** — es liest Dateien, nicht Gespräche.

**Der eigentliche Fund liegt darunter:** Was Claude im Lauf eines Arbeitsblocks sammelt, liegt ausschliesslich im Gespräch. Es gibt keinen zweiten Ort. Geht der Speicher zur Neige oder kommt etwas dazwischen, ist alles weg, was nicht in einer Datei steht.

→ **Das ist ein belegbarer Teil der Ursache** für die neunte Fehlerart und für vergessene Zusagen. **Nicht die ganze Ursache** — die ist weiterhin unbekannt (Art. 11).
→ **Zur Entscheidung:** ein mitlaufender Merkzettel als Datei, in den jeder Beschluss sofort wandert? Das wäre wieder eine Lieferung je Beschluss — genau das, was Ondo am 16.8. beanstandet hat. **Der Widerspruch ist ungelöst; Claude legt ihn offen, statt ihn zu überspielen.**
→ **🔴 Möglicher Ausweg, neu am 20.8. (Ondo):** Hat **Claude Code** einen internen Sammelspeicher, in dem anstehende Änderungen bis zum Nachtragen liegen, und kann er sie später auf Befehl oder zu fester Uhrzeit in die Dateien schreiben, dann läge der zweite Ort dort — **ohne Lieferung je Beschluss und ohne Handarbeit**. Das würde den Widerspruch auflösen, statt ihn nur zu benennen. **Ungeprüft.** Prüfung gehört zu Punkt 53.
→ **🔴 WIDERLEGT am 21.8.2026 (Chat 20, Cloud-Sitzung):** Den vermuteten internen Sammelspeicher gibt es nicht — siehe Punkt 53, Frage 2. Eine Plandatei lag im Arbeitsverzeichnis der Sitzung, nicht im Repo, und verschwindet mit der Sitzung. **Der Widerspruch aus diesem Punkt bleibt damit ungelöst.** Der Wortlaut oben bleibt als alte Vermutung stehen.
→ **🔴 Belegter Rückfall am 20.8.:** Chat 19 hat den Übergabebedarf **nicht von selbst gemeldet**, obwohl die Übergaberegel das verlangt — Ondo musste fragen. Derselbe Mechanismus: Was nur im Gespräch liegt, wird nicht ausgelöst.
→ **🔴 Beantwortet (Ondo, 23.8.2026): Nein.** Eine geplante Aufgabe eignet sich nicht als verlässlicher automatischer Weg für die Projekt-Ablage (Belege siehe Punkt 53, neue Funde). Der manuelle Weg (Datei entfernen, über den GitHub-Dialog neu hinzufügen) bleibt der einzige zuverlässige.
→ **Kosten:** keine, solange nicht entschieden wird.

---

---

**69. `pruefListe`/`pruefBilanz` werden nie gespeichert — ein Neuladen verwirft ungeprüfte Vorschläge** · *Fund Ondo, 3.9.2026, nach v19.8.12 · untersucht und bestätigt 3.9.2026 · Auftrag Ondo 4.9.2026, gebaut am selben Tag* · **Status: 🔴 GEBAUT am 4.9.2026, `beta.html` v19.8.13**

**Der Befund (Ondo):** Nach einem Neuladen der App waren die Vorschlagskarten aus „Ergebnisse prüfen" („9 von 30 gefunden", noch nicht übernommen) verschwunden. Stehen geblieben sind nur Einträge, die ohnehin schon dauerhaft markiert sind (z. B. die `refRohAbgleich()`-Widerspruchszeile an bestehenden KI-Log-Einträgen) — die sitzen in `state.kiProtokoll` und sind gespeichert.

**Vermutung bestätigt, mit Codezitat (nicht vermutet — belegt):** `pruefListe` (Zeile 1961), `pruefBilanz` (Zeile 1962) und `pruefStark` (Zeile 1340) sind `var`-Deklarationen auf oberster Skript-Ebene, **ausserhalb** des `state`-Objekts (`state` beginnt Zeile 458). `save()` (Zeile 693–698) schreibt ausschliesslich `JSON.stringify(state)` in `localStorage` — keine der drei Variablen wird je in `state` geschrieben. Vollständiger Scan nach `localStorage.setItem`/`localStorage.getItem` (11 Fundstellen im ganzen Skript): genau ein Speicherschlüssel (`KEY = "ondo-control-v1"`), er transportiert ausschliesslich `state`. Kein `beforeunload`-Handler oder vergleichbarer Mechanismus fängt einen Verlust vor dem Neuladen ab.

**Präzisierung, die zur Vermutung dazugehört:** Das Verhalten ist **nicht neu und nicht durch v19.8.12 verursacht.** Dieselbe Architektur bestand schon, als die v19.8.9-Notiz oben („`pruefListe` wird bei jedem Druck auf 'Ergebnisse prüfen' komplett neu aufgebaut") geschrieben wurde. Ein zweiter Tastendruck auf denselben Knopf und ein blosses Neuladen der Seite lösen exakt denselben Mechanismus aus — beides ist ein Neustart der laufenden JavaScript-Umgebung, bei dem die Zeile `var pruefListe = []` erneut ausgeführt wird. **Neu ist nur das Gewicht des Verlusts, nicht der Verlust selbst** — siehe Kostenabschnitt unten.

**Nebenbefund, wie erbeten geprüft:** `state.vorschlaege` (Zeile 465, initialisiert als leeres Array) ist im ganzen übrigen Code nachweislich **tot** — kein einziger Schreib- oder Lesezugriff ausserhalb der Initialisierung (Suche nach `.vorschlaege` ohne den Zusatz `Info` findet nur diese eine Zeile; `state.vorschlaegeInfo`, ein anderes Feld mit ähnlichem Namen, ist dagegen aktiv in Gebrauch, Zeile 1749/2836, füllt den Hinweistext über den Vorhersage-Vorschlägen). **Woher es stammt, ist nicht belegbar:** `beta.html` selbst kam erst mit Commit `5bc5388` (Fassung 35, 21.8.2026) ins Repository und trug das Feld da bereits — frühere Geschichte liegt ausserhalb der Git-Historie dieses Repos. Die Vermutung, es sei ein Rest aus der v18-„Value-Rechnung"-Phase (Punkt 9/10), ist naheliegend, aber **nicht geprüft und deshalb nicht als Befund geführt** (Art. 11, Arbeitsregel H — belegen statt herleiten).

**Einschätzung, ob eine Persistenz sinnvoll wäre:** Ja, nach Ondos eigener Kostenbegründung. Seit v19.8.12 hängt an jedem Prüflauf ein bezahlter Sonnet-Lauf mit Websuche (Backlog-Punkt 68); ein Verlust vor dem Übernehmen kostet jetzt echtes Geld je Wiederholung, nicht nur einen günstigen bzw. kostenlosen Gemini-Lauf wie zuvor.

**Kosten/Komplexität einer Absicherung (Arbeitsregel G, grobe Richtung, kein Bau):**
- **Kern:** `pruefListe`/`pruefBilanz` (sinnvollerweise auch `pruefStark`) aus globalen `var`s in `state.*`-Felder verschieben. Technisch unkompliziert — der Inhalt ist bereits reine, JSON-taugliche Daten (Zeichenketten, Zahlen, Arrays, flache Objekte), keine Funktionen, keine Zirkelbezüge.
- **Ein Aufwand kommt geschenkt:** Der bestehende `save()`-Aufruf direkt nach `pruefAuswerten()` (eingeführt mit v19.8.12) würde neue Vorschläge automatisch mitsichern, ohne neue Aufrufstelle.
- **Der eigentliche Aufwand und die eigentliche Fehlerquelle:** `pruefAnwenden()` ruft `save()` bisher nur im `art==='log'`-Zweig auf, nicht im `art==='bet'`-Zweig; `pruefIgnorieren()` ruft `save()` gar nicht auf — bisher folgenlos, weil `pruefListe` nie persistiert wurde. Würde `pruefListe` Teil von `state`, bräuchten **beide** Stellen zusätzlich einen `save()`-Aufruf, sonst taucht ein bereits übernommener oder bewusst ignorierter Vorschlag nach einem Neuladen wieder auf — eine neue, subtilere Variante desselben Problems. Zusätzlich müssten rund zehn Lese-/Schreibstellen (`pruefBlock()`, `pruefTextBauen()`, `pruefAnwenden()`, `pruefIgnorieren()`, `abschluss()`, `rundeLaufen()`, `verarbeite()`, `pruefAuswerten()`) konsequent auf `state.pruefListe`/`state.pruefBilanz` umgestellt werden — eine übersehene Stelle wäre der Fehler, den die Änderung gerade beheben soll.
- **Offene Gestaltungsfrage, nicht Teil der Kostenschätzung, sondern zur Entscheidung Ondos:** Soll ein während des Neuladens noch laufender, unfertiger Prüfdurchgang absichtlich verloren bleiben? Der Fund selbst betrifft nur bereits abgeschlossene, aber noch nicht übernommene oder ignorierte Vorschläge — nicht einen mitten im Lauf unterbrochenen.
- **Grobe Einordnung:** niedrig bis mittel. Kein neuer Modellaufruf, keine neue Abhängigkeit, kein Geld für die Änderung selbst — sie **spart** künftig Geld (weniger wiederholte, bezahlte Sonnet-Läufe). Das Risiko liegt ausschliesslich in der Vollständigkeit der Umstellung, nicht in ihrer Schwierigkeit.

> **🔴 GEBAUT am 4.9.2026 (Auftrag Ondo, `beta.html` v19.8.13).** `pruefListe` und `pruefBilanz` sind Teil von `state` (`state.pruefListe`, `state.pruefBilanz`), initialisiert wie `vorschlaege: []` — **keine `seedV`-Migration nötig**, ein altes Save ohne diese Schlüssel behält einfach die frischen Defaults. `pruefStark` bleibt bewusst aussen vor, wie im Auftrag verlangt — sie beschreibt nur den laufenden Prüfdurchgang, keinen Vorschlag, der verloren gehen könnte.
>
> **Alle rund zehn Fundstellen umgestellt** (`state`-Objekt, der Reset in `ergebnissePruefen()`, `pruefAuswerten()`, `abschluss()`, `pruefAnwenden()`, `pruefIgnorieren()`, `pruefTextBauen()`, `pruefBlock()`) — vollständig geprüft mit `grep -n "pruefListe\|pruefBilanz"` gegen den fertigen Stand: keine unqualifizierte Fundstelle mehr übrig, `pruefStark` an allen fünf Stellen unverändert.
>
> **Die im Fund benannte eigentliche Fehlerquelle behoben:** `pruefAnwenden()` rief `save()` bisher nur im `art==='log'`-Zweig auf. Statt zwei separate Aufrufe zu pflegen, **ein** unconditional `save()` nach dem Entfernen aus der Liste — deckt beide Zweige ab. `pruefIgnorieren()` rief bisher **gar kein** `save()` auf, jetzt ergänzt. Zusätzlich ein `save()` am Ende von `abschluss()`: Das bestehende `save()` in `rundeLaufen()` läuft **vor** `abschluss()` im selben Tick und sichert deshalb nie die endgültige Bilanz (Fehlertext, `runden`, `dauerMs`, `einAnbieter` der letzten Runde) — ohne diesen Zusatz bliebe `state.pruefBilanz` nach einem Neuladen auf einem älteren Zwischenstand stehen.
>
> **Offene Gestaltungsfrage aus dem Fund, beantwortet:** Ein während des Neuladens noch laufender Durchgang bleibt bewusst **ohne** eigenes `save()` am Reset (`state.pruefListe=[]; state.pruefBilanz=null;`) — das löst sich von selbst. `pruefAuswerten()` trägt einen Eintrag erst **nach** Abschluss seiner Prüfung in `pruefListe` ein; ein mitten im Lauf unterbrochener Durchgang stand also ohnehin nie darin, nur in noch offenen Promises. Ein Reload mitten im Reset liefert dadurch den zuletzt **gesicherten**, älteren Stand zurück, statt ihn zu verlieren — durch Trockentest bestätigt (siehe unten).
>
> **Nachfrage Ondos beantwortet, mit Zeilenzitat (Belegen statt herleiten):** Ein übernommener Vorschlag wird **nicht** eigens chronologisch neu einsortiert — Ondos eigene Vermutung war richtig. `vorhersagen()` legt jeden neuen Eintrag per `state.kiProtokoll.unshift(eintrag)` an (Zeile 1744); die KI-Log-Anzeige (`wtab==='kilog'`) rendert `neu.map(...)` **ohne erneute Sortierung**, direkt in der Filter-Reihenfolge von `state.kiProtokoll`. `pruefAnwenden()` **verändert nur Felder** am gefundenen Eintrag über `.forEach` mit Id-Abgleich — kein `splice`/`push`/`unshift` auf `state.kiProtokoll`. Der Eintrag bleibt exakt an seiner ursprünglichen Array-Position; es gibt nichts, das ihn „wieder einsortieren" müsste, weil er nie entfernt wurde. **Ehrliche Einschränkung:** Das ist Einfüge-Reihenfolge, kein echter Sortierschlüssel über `e.datum` — fällt im normalen Tagesbetrieb zusammen, ist aber nicht dasselbe. Die Text-Exporte (`logTextBauen()`/`refRohTextBauen()`) sortieren dagegen ausdrücklich nach `datumZahl`, unabhängig von dieser Frage.
>
> **Verifiziert:** `node --check` bestanden. Trockentest bestanden — **19 neue Prüfungen**, an den echten, aus `beta.html` herausgeschnittenen Funktionen (`state`-Initialisierung, `load()`, `save()`, `pruefAnwenden()`, `pruefIgnorieren()`, die volle Referee-Entscheidungskette), mit einem In-Memory-`localStorage`-Stub und einem echt simulierten Neuladen (State zurückgesetzt, `load()` erneut gegen denselben Speicher ausgeführt): ein echter Prüfdurchgang landet in `state.pruefListe` und übersteht das simulierte Neuladen · Übernehmen (`art:'log'`) entfernt den Vorschlag, bewertet den Eintrag, schreibt `localStorage` neu · dasselbe für `art:'bet'` — der bisher fehlende `save()`-Aufruf greift jetzt nachweislich · Ignorieren entfernt und speichert ebenso · nach jedem Übernehmen/Ignorieren bleibt der Eintrag nach simuliertem Neuladen verschwunden · `pruefStark` fehlt im gespeicherten JSON vollständig · der Reset am Rundenanfang verliert bei einem Reload mitten im Lauf nichts. **Die bestehenden 57 Prüfungen aus Punkt 68 erneut ausgeführt, alle weiterhin bestanden** (keine Regression). `pruefe.py`: ALLES SAUBER.
>
> **Keine neuen Sprachschlüssel** (241 unverändert — keine neuen Anzeigetexte, selbst gezählt von `pruefe.py` Abschnitt 13). **Kein Schnitt in der Messreihe.**

---

---

**70. Such- und Filterfunktion im KI-Log** · *Idee 4.9.2026, Ondo · Auftrag Ondo 4.9.2026, gebaut am selben Tag* · **Status: 🔴 GEBAUT am 4.9.2026, `beta.html` v19.8.14**

Bei inzwischen über 400 Einträgen wird die KI-Log-Liste ohne Filter unübersichtlich.
Vorschlag Ondos: Filter nach Datum, Wettbewerb, Status (offen/geparkt/bewertet o. ä.).

> **🔴 GEBAUT am 4.9.2026 (Auftrag Ondo, `beta.html` v19.8.14).** Drei kombinierbare Filter
> (UND-Verknüpfung), rein im Browser, keine neuen Modellaufrufe, keine Kosten — Filter wirken
> nur auf die Anzeige, `state.kiProtokoll` selbst bleibt unangetastet.
>
> **Die tatsächlichen Werte von `e.status`/`e.geparkt`/`e.parkGrund`, mit Codezitat (nicht
> vermutet — belegt):** `e.status` hat im ganzen Skript nur zwei Ausprägungen, `'offen'`
> (`vorhersagen()`) und `'bewertet'` (seedV-Migrationen und `pruefAnwenden()`) — **kein**
> `'richtig'`/`'falsch'` auf Eintrag-Ebene, das gibt es nur pro Markt (`e.maerkte[i].status`).
> `e.geparkt` (boolesch) wird sowohl manuell (`logParken()`/`logParkenTag()`) als auch
> automatisch durch den Schiedsrichter (`parkeEintraege()`, Backlog-Punkt 68) gesetzt;
> `e.parkGrund` (`'unstable_ref'`/`'sonderformat'`) nur beim automatischen Parken, beim
> manuellen bleibt es unbesetzt. **Belegt:** `e.geparkt===true` und `e.status==='bewertet'`
> kommen nie gemeinsam vor — `vorhersageKarte()` zeigt den Park-Knopf ausschliesslich bei
> `e.status==='offen'`, ein bewerteter Eintrag kann über die Oberfläche gar nicht geparkt
> werden. Daraus abgeleitet, fünf Filteroptionen: Alle · Offen (`status==='offen' &&
> !geparkt`) · Geparkt (`geparkt===true`) · Bewertet — alle Märkte richtig · Bewertet —
> mind. ein Markt falsch (die beiden letzten zusammen ergeben genau die "bewertet"-Menge,
> ohne Überschneidung, weil jeder bewertete Eintrag drei entschiedene Märkte hat).
>
> **Umsetzung:** neue reine Funktion `kilogGefiltert(liste, von, bis, wettbewerb, status)` —
> `.filter()` liefert immer ein neues Array, verändert die Eingabeliste nie. Datum nutzt die
> bestehende `datumZahl()` (versteht `TT.MM.JJJJ` und ISO), Wettbewerb-Suche ist ein
> Teilstring-Vergleich über `.toLowerCase()`. Filterzustand (`kilogVon`, `kilogBis`,
> `kilogWettbewerb`, `kilogStatus`) liegt in vier plain globalen `var`s wie `wtab` — bewusst
> **nicht** Teil von `state`, reine Anzeigeeinstellung, setzt sich bei jedem Neuladen zurück.
> Neue Eingabefelder lösen `onchange`, nicht `oninput`, aus — `render()` ersetzt bei jedem
> Aufruf das komplette `innerHTML`, ein `oninput`-Handler würde bei jedem Tastendruck den
> Cursor verlieren. Neue Anzeigefunktion `kilogFilterBlock()` (Kartenstil wie
> `logExportBlock()`) zeigt „`{gezeigt}` von `{gesamt}`" und einen Zurücksetzen-Knopf. Zwei
> bewusste Abgrenzungen: die Tag-für-Tag-Park-Übersicht bleibt auf der ungefilterten Liste
> berechnet (sonst könnte ein Tag nicht mehr vollständig geparkt werden, während gefiltert
> wird), das v18-Archiv (andere Feldstruktur) bleibt vom Filter unberührt.
>
> **Verifiziert:** `node --check` bestanden. Trockentest bestanden — **19 neue Prüfungen** an
> der echten, aus `beta.html` herausgeschnittenen Funktion `kilogGefiltert()` (kein Nachbau):
> Datum von/bis grenzt in beide Richtungen korrekt ein, auch im ISO-Format · leeres Datum
> zeigt alles · Wettbewerb-Suche findet Teiltreffer, ignoriert Gross-/Kleinschreibung · jede
> der fünf Status-Optionen liefert genau die erwartete Teilmenge, "bewRichtig" und
> "bewFalsch" zusammen ergeben ohne Überschneidung exakt die "bewertet"-Menge · alle drei
> Filter gleichzeitig kombiniert korrekt (UND) · Zurücksetzen liefert die volle Liste ·
> Eingabeliste vor/nach mehreren Filteraufrufen bytegleich (JSON-Vergleich) · Rückgabe ist ein
> neues Array, nicht dieselbe Referenz. **Die bestehenden 57 Prüfungen aus Punkt 68 und 19
> aus Punkt 69 erneut ausgeführt, alle weiterhin bestanden** (keine Regression). `pruefe.py`:
> ALLES SAUBER.
>
> **10 neue Sprachschlüssel** (241 → 251, von `pruefe.py` Abschnitt 13 selbst nachgezählt):
> `filterT`, `filterWettbewerbPh`, `filterStatusAlle`, `filterStatusOffen`,
> `filterStatusGeparkt`, `filterStatusBewRichtig`, `filterStatusBewFalsch`, `filterReset`,
> `filterCount`, `filterEmpty` — in DE/FR/EN. Die Datumslabel nutzen die bestehenden
> `logExpFrom`/`logExpTo`, keine Dopplung.

---

## Erledigte Punkte, archiviert am 14.9.2026 (Backlog Fassung 129, Regel 4 — direkt gebaut, keine Bewährungsfrist noetig)

*Ein Punkt, mit Status GEBAUT und ohne Bewährungs-Einschränkung im eigenen Text — reine
Werkzeugarbeit an `pruefe.py` selbst, kein Eingriff an `beta.html`.*

---

**82. `pruefe.py` prüft die Aktueller-Stand-Grösse der vier Pflichtdokumente** · *Auftrag Ondo, 14.9.2026, Phase 2 der Trennung von aktuellem Stand und Geschichte, Schritt 7* · **Status: 🔴 GEBAUT 14.9.2026 — 80.000-Zeichen-Grenze je Pflichtdokument, FEHL mit der tatsächlichen Zeichenzahl bei Überschreitung**

Anlass und Bauweise: siehe „## ⚠ Was Fassung 129 ändert" in `Ondo-Control-Backlog.md` (Phase-2-Fassungsnotiz, deckt alle vier Pflichtdokumente ab, nicht nur diesen Punkt) sowie den Antworttext derselben Lieferung. Kein eigener Vermerk hier, um dieselbe Begründung nicht doppelt zu führen (Punkt 45).

---

## ⚠ Was Fassung 128 ändert (14.9., football-data.org von Live-Aufruf auf Archivdatei-Lesen umgestellt — Backlog-Punkt 81, `beta.html` v19.13.3)

**Anlass:** Ondos Auftrag „football-data.org-Platz von Live-Aufruf auf Archivdatei-Lesen
umstellen (Backlog-Punkt 81, Weg 3 fertigstellen)" — die CORS-Diagnose (Fassung 125) zeigt,
dass football-data.org Browserzugriffe strukturell blockiert; die tägliche GitHub-Actions-
Automatik sammelt dieselbe Quelle aber bereits erfolgreich in öffentlich lesbaren
Monatsdateien.

- **🔴 Neue Funktion `footballDataArchivLesen(ziel)` ersetzt `footballDataLauf()`** als
  Strukturweg in Phase 1 der Prüfrunde — liest die Monatsdateien unter
  `daten/schiri-ergebnisse/` per `fetch()` von `raw.githubusercontent.com` (kein Schlüssel
  nötig), wendet die unveränderte `strukturAbgleich()` darauf an, setzt `quelle` je Treffer
  auf die menschlich öffnbare GitHub-Seite der zuständigen Monatsdatei. Fehlende, per
  Netzwerkfehler unerreichbare oder kaputte Monatsdateien ergeben ein leeres Ergebnis für
  diesen Monat, kein Absturz.
- **Weg-Bezeichner konsequent umbenannt:** `'football-data'` → `'football-data-archiv'`, an
  beiden Fundstellen (Anbieter-Zählung, Modell-Label). `apiFootballLauf()`,
  `pruefAuswerten()`, `refEinigkeit()` unangetastet. `footballDataLauf()` bewusst NICHT
  gelöscht, nur als „NICHT AUFGERUFEN" markiert.
- **🔴 Eigener Fehler im ersten Entwurf, im eigenen Trockentest gefunden und vor der
  Auslieferung behoben:** Ein unbedingter Push in `strukturAnbieter` hätte die echte
  `einAnbieter`-Warnung dauerhaft unerreichbar gemacht (der Archiv-Weg braucht keinen
  Schlüssel, macht also immer einen Versuch). Behoben: zählt nur bei einem echten Treffer in
  der jeweiligen Runde.
- **Verifiziert:** `node --check` bestanden · **18 neue Prüfungen** (14 an
  `footballDataArchivLesen()`, 4 an der `einAnbieter`-Logik) an den echten, wortgleich
  herausgeschnittenen Funktionen, alle bestanden · `pruefe.py`: ALLES SAUBER.
- **Keine neuen Sprachschlüssel** (349 unverändert). **Kein Schnitt in der Messreihe.**
  `beta.html` jetzt v19.13.3.
- **🔴 Status bleibt ausdrücklich OFFEN:** Bestätigung durch einen echten Prüfzyklus am Gerät
  steht aus. Volle Einzelheiten (Beispieldaten, alle 18 geprüften Fälle, der gefundene
  eigene Fehler): Punkt 81.
- **Regel 5 angewandt:** Abschnitt „Was Fassung 123 ändert" wortgleich nach
  `BACKLOG-ARCHIV.md` verschoben.
- **Beschlossen und nicht gebaut: zwei** — **4, 81** *(unverändert in der Zahl.)*

---

## ⚠ Was Fassung 127 ändert (14.9., API-Football aus der automatischen GitHub-Actions-Automatik entfernt — Backlog-Punkt 9, `skripte/schiri-ergebnisse-holen.js`, `beta.html` und Workflow-Zeitplan NICHT angefasst)

**Anlass:** Ondos dringender Auftrag „API-Football aus dem automatischen GitHub-Actions-Lauf
entfernen" — der Anbieter hat Ondos Konto wegen Anfragen über geteilte Cloud-Infrastruktur
(GitHub Actions) gesperrt, vom Support-Chat am selben Tag (Montag) schriftlich bestätigt,
ausdrücklich unabhängig vom Anfragevolumen. Ondo wollte dem Support noch am selben Tag
zusichern können, dass API-Football künftig nur noch über sein eigenes Gerät läuft — das
musste vorher wahr sein, nicht nur angekündigt.

- **🔴 `apiFootballHolen()`-Aufruf aus `hauptlauf()` entfernt.** `afEintraege` bleibt bewusst
  leer, nur noch `footballDataOrgHolen()` liefert Daten für die zeitgesteuerte Automatik.
- **Funktion, Liga-Liste und Schlüssel-Zugriff bewusst NICHT gelöscht:**
  `apiFootballHolen()`, `API_FOOTBALL_LIGEN` (78 recherchierte Liga-IDs) und der
  `API_FOOTBALL_KEY`-Zugriff bleiben stehen, klar als „NICHT AUFGERUFEN seit 14.9.2026"
  markiert — echte recherchierte Arbeit, sofort wieder nutzbar bei einem eigenen,
  dedizierten Server-Zugang. Das Secret `API_FOOTBALL_KEY` im Workflow selbst bleibt
  ebenfalls unverändert stehen (unbenutzt, kein Schaden) — kein Eingriff dort, wie
  beauftragt.
- **`beta.html` und der Workflow-Zeitplan (08:00 + 23:30 UTC, Fassung 126) ausdrücklich
  unangetastet.** API-Football bleibt für den Schiedsrichter weiterhin über den
  Knopfdruck-Weg am eigenen Gerät verfügbar (`apiFootballLauf()`, unverändert seit
  11.9.2026) — nur die zeitgesteuerte, unbeaufsichtigte Automatik verliert diese Quelle.
- **Verifiziert:** `node --check` bestanden. Echter Trockentest an der unveränderten, aus
  dem Skript herausgeschnittenen `hauptlauf()` (kein Nachbau, `apiFootballHolen()` durch
  einen Spion ersetzt): bestätigt, dass `apiFootballHolen()` nicht mehr aufgerufen wird und
  die geschriebenen Spiele ausschliesslich von `football-data.org` stammen. `pruefe.py`:
  ALLES SAUBER.
- **Kein neuer Sprachschlüssel, kein Schnitt in der Messreihe.** `beta.html` unverändert,
  bleibt v19.13.2.
- **Regel 5 angewandt:** Abschnitt „Was Fassung 122 ändert" wortgleich nach
  `BACKLOG-ARCHIV.md` verschoben.
- **Beschlossen und nicht gebaut: zwei** — **4, 81** *(unverändert in der Zahl.)*

---

## ⚠ Was Fassung 126 ändert (14.9., Automatik auf zwei tägliche Läufe umgestellt — Backlog-Punkt 9, `.github/workflows/schiri-ergebnisse.yml` + `skripte/schiri-ergebnisse-holen.js`, `beta.html` NICHT angefasst)

**Anlass:** Ondos Auftrag „Tägliche Automatik auf zwei Läufe pro Tag umstellen (Backlog-Punkt
9)" — Champions-League-Spiele mit Verlängerung/Elfmeterschiessen und football-data.orgs
unbelegte „scores delayed"-Verzögerung waren beim bisher einzigen Lauf um 08:00 Uhr UTC nicht
sicher erfasst.

- **🔴 Zweiter Cron-Eintrag ergänzt:** `.github/workflows/schiri-ergebnisse.yml` läuft jetzt um
  08:00 UTC (unverändert) UND zusätzlich um 23:30 UTC. Beide rufen denselben, unveränderten
  `skripte/schiri-ergebnisse-holen.js` auf — keine eigene Logik für den zweiten Zeitpunkt
  nötig, `hauptlauf()` holt wie bisher „gestern"/„heute" relativ zur jeweiligen Laufzeit.
- **🔴 Dritte Anforderung geprüft statt blind umgesetzt:** Ondos Auflage „committet nichts, wenn
  eine Monatsdatei byte-identisch mit ihrem vorherigen Inhalt ist, `zusammenfuehren()` selbst
  nicht ändern" war schon vor dieser Lieferung erfüllt — echt getestet an der unveränderten,
  herausgeschnittenen `zusammenfuehren()`/`speichern()` (kein Nachbau): Bei inhaltlich
  unverändertem Stand entstehen byte-identische Ausgaben, der bestehende Workflow-Schritt
  (`git add` + `git diff --cached --quiet`) committet dann bereits nichts. **Kein Codeaufwand
  dafür nötig** — bewusst keine redundante Prüfung ergänzt. Volle Einzelheiten bei
  Backlog-Punkt 9.
- **API-Football-Ligenliste, `FOOTBALL_DATA_ORG_CODES` und `beta.html` ausdrücklich
  unverändert** — dieser Ausbau ändert nur, wann gelaufen wird, nicht was geholt wird.
- **Verifiziert:** `node --check` bestanden, YAML-Gültigkeit geprüft (`python3 -c "import
  yaml; …"`, beide Cron-Einträge korrekt erkannt). `pruefe.py`: ALLES SAUBER.
- **Kein neuer Sprachschlüssel, kein Schnitt in der Messreihe.** `beta.html` unverändert,
  bleibt v19.13.2.
- **Regel 5 angewandt:** Abschnitt „Was Fassung 121 ändert" wortgleich nach
  `BACKLOG-ARCHIV.md` verschoben.
- **Beschlossen und nicht gebaut: zwei** — **4, 81** *(unverändert in der Zahl.)*

---

## ⚠ Was Fassung 125 ändert (13.9., Diagnose: CORS erklärt, warum football-data.org nie als Quelle erscheint — Backlog-Punkt 81, kein Codeaufwand)

**Anlass:** Ondos Auftrag „Diagnose: Warum liefert football-data.org nie ein Ergebnis?
(erweitert um CORS)" — reine Untersuchung, ausdrücklich kein Fix in dieser Fassung.

- **🔴 CORS-Vermutung geprüft und bestätigt, mit echten Testabrufen, nicht nur behauptet.**
  Der OPTIONS-Preflight, den ein echter Browser vor jeder Anfrage mit dem Kopf-Feld
  `X-Auth-Token` automatisch verschickt, zeigt bei football-data.org
  `Access-Control-Allow-Origin: http://localhost` — **fest, unabhängig vom gesendeten
  Origin** (dreifach geprüft: Ondos echte Adresse, eine fremde Testadresse, ganz ohne
  Origin-Kopf, immer derselbe Wert). Browser-Zugriffe sind damit nachweislich nur von
  `localhost` erlaubt, nicht von Ondos echter Adresse `https://ondo-control.github.io` — ein
  echter Browser schickt die eigentliche Anfrage deshalb nie ab, `fetch()` scheitert mit einem
  generischen Netzwerkfehler, das bestehende `.catch(){ return []; }` fängt das still ab.
  **Das erklärt, warum football-data.org nie als Quelle erscheint — unabhängig von
  Kontogültigkeit oder Ligen-Abdeckung**, beides vorher fälschlich als alleinige Erklärung
  behandelt.
- **Zum Vergleich, API-Football:** `Access-Control-Allow-Origin: *` — uneingeschränkt, CORS
  ist dort NICHT die Ursache. Der Fehlschlag dort bleibt die bereits bekannte Kontosperre.
- **Grenze offen benannt:** Diese Sitzung hat keinen Zugriff auf Ondos echten Schlüssel,
  Schritt 2 des Auftrags war damit wörtlich nicht ausführbar — die CORS-Frage selbst ist
  davon unberührt, weil CORS-Kopfzeilen unabhängig von der Tokengültigkeit gesetzt werden.
- **Kein Codeaufwand, kein Vorschlag zum Bau** — wie beauftragt (Art. 8). Volle Kopfzeilen und
  Belege bei Backlog-Punkt 81 nachgetragen, nicht hier wiederholt (Punkt 45).
- **Beschlossen und nicht gebaut: zwei** — **4, 81** *(unverändert in der Zahl.)*

---

## ⚠ Was Fassung 124 ändert (13.9., Schiedsrichter-Wege neu zusammengesetzt — Backlog-Punkt 81, `beta.html` v19.13.2)

**Anlass:** Ondos Auftrag „Backlog-Punkt 81, Schiedsrichter-Wege neu zusammensetzen (kein
Archiv-Rückschreiben)" — Ursache und Entscheidung siehe unten, voller Hergang bei Punkt 81.

- **🔴 Ursache gefunden, mit Codezitat belegt:** Seit dem Ausbau von Punkt 9 (v19.8.24,
  11.9.2026) belegten API-Football und football-data.org zwei der drei festen Plätze in jeder
  Prüfrunde, unabhängig vom Treffer. Fanden beide nichts (Regelfall: API-Football gesperrt,
  football-data.org deckt nur 12 von Ondos 58 Wettbewerben ab), blieb pro Runde nur ein echter
  Lauf übrig — `refEinigkeit()` verlangt aber mindestens drei, diese Schwelle war damit
  strukturell nie erreichbar. Belegt im Rohtext vom 12.9.2026: Gemini fand in sieben von sieben
  Versuchen ein stimmiges Ergebnis für alle zehn Spiele, die App meldete trotzdem „nicht
  gefunden".
- **Entschieden (Ondo, 13.9.2026):** kein automatisches Rückschreiben der App in ein Archiv im
  Repo — Schreibzugriffs-Risiko wiegt schwerer als der Nutzen. Beide strukturierten Quellen
  bleiben reine Live-Abfragen vom eigenen Gerät. Die tägliche GitHub-Actions-Automatik bleibt
  unverändert bestehen, `beta.html` liest sie weiterhin bewusst nicht — kein offener Punkt
  mehr, sondern eine getroffene Entscheidung.
- **Gebaut:** `rundeLaufen()` zweiphasig statt gleichzeitig. Phase 1: beide Strukturquellen für
  den ganzen Spiele-Stapel. Phase 2: je Spiel 0/1/2 Strukturtreffer zählen, das schlechteste
  Spiel im Stapel bestimmt, wie viele KI-Läufe der ganze Stapel zusätzlich braucht (0 → drei
  KI-Wege wie vor dem 11.9. · 1 → zwei · 2 → einer reicht). `pruefAuswerten()`/`refEinigkeit()`
  ausdrücklich unverändert.
- **🔴 Eigener Fehler im ersten Entwurf, im eigenen Trockentest gefunden und vor der
  Auslieferung behoben:** Die erste Fassung kappte statt aufzufüllen, wenn nur ein KI-Anbieter
  konfiguriert war (`kiWege.slice(0,kiZahl)` bei zu kurzem `kiWege`) — die Drei-Läufe-Schwelle
  wäre in genau dieser Konstellation nie wieder erreichbar gewesen, derselbe Fehler an neuer
  Stelle. Behoben durch Auffüllen mit Wiederholung.
- **Verifiziert:** `node --check` bestanden · **9 neue Prüfungen** an der echten, wortgleich
  herausgeschnittenen Zwei-Phasen-Logik, alle bestanden · `pruefe.py`: ALLES SAUBER.
- **Keine neuen Sprachschlüssel** (349 unverändert). **Kein Schnitt in der Messreihe.**
  `beta.html` jetzt v19.13.2.
- **🔴 Status bleibt ausdrücklich OFFEN, nicht auf „behoben" gesetzt (Ondos Auflage):**
  Vermerk „Wege-Neuzusammensetzung ausgeliefert, Bestätigung durch einen echten Prüfzyklus am
  Gerät steht aus". Volle Einzelheiten (Beispielrechnung, alle neun geprüften Fälle): Punkt 81.
- **Regel 5 angewandt:** Abschnitt „Was Fassung 119 ändert" wortgleich nach
  `BACKLOG-ARCHIV.md` verschoben.
- **Beschlossen und nicht gebaut: zwei** — **4, 81** *(unverändert in der Zahl — 81 bleibt
  offen, jetzt mit ausgelieferter, aber unbestätigter Lösung.)*

---


## ⚠ Was Fassung 123 ändert (13.9., Ursache für Celje/Sabah von Ondo benannt — Backlog-Punkt 64, kein Codeaufwand)

**Anlass:** Ondo, direkt auf die Fassung-122-Berichtigung: „Celje/Sabah ist wieder geparkt,
weil es Probleme mit dem Speicher gab. Dadurch konnte der ausgewertete Stand nicht gespeichert
werden und Sicherungskopien nicht vernünftig abgespeichert werden / hochgeladen werden. Jetzt
ist das Problem mit dem Speicher gelöst und die Spiele werden im nächsten Prüflauf wieder
ausgewertet."

- **Ursache eingetragen, als Ondos eigene Aussage gekennzeichnet, nicht am Code
  nachgeprüft** (diese Sitzung hat keinen Zugriff auf sein Gerät) — **passt aber lückenlos zur
  bereits dokumentierten Zeitlinie:** `localStorage` lehnte das Speichern bei Ondo nachweislich
  ab (2.726 KB, `beta.html` v19.8.29, im Fenster um den 12.9.2026), der Umstieg auf `IndexedDB`
  (v19.8.30, Backlog-Punkt 76) verlangte danach ausdrücklich das einmalige Einspielen der
  **zuletzt erfolgreich gespeicherten** Sicherung — die die Celje/Sabah-Übernahme vom
  10.9.2026 vermutlich noch nicht enthielt.
- **`STAND.md`, Fehlerart-11-Zeile, und Backlog-Punkt 64 mit der Ursache ergänzt**, ohne den
  bereits stehenden Befund (Export vom 13.9., beide Spiele wieder geparkt) zu löschen —
  Berichtigen statt danebenstellen.
- **Kein Codeaufwand nötig.** Ondo: Beide Spiele werden im nächsten Prüflauf automatisch
  erneut ausgewertet, ohne weiteres Zutun. Nichts an dieser Stelle offen, ausser der
  Bestätigung durch den nächsten Prüflauf selbst.
- **Beschlossen und nicht gebaut: zwei** — **4, 81** *(unverändert in der Zahl.)*

---

## ⚠ Was Fassung 122 ändert (13.9., frischer Messstand von Ondo mitgeschickt — echter Fund zu Celje/Sabah UND zu Backlog-Punkt 81, kein Codeaufwand)

**Anlass:** Ondo schickte zwei Bildschirmfotos der App (KI-Log → Daten, und Mehr), seinen
Messdaten-Export (`ondo-control-messdaten-2026-09-13.json`, erzeugt 13.9.2026 08:28 Uhr laut
eigenem Kopf) und einen Rohdaten-Export des Schiedsrichters, mit dem Auftrag „Aktueller Stand".

- **`STAND.md`, Abschnitt „Aktueller Messstand", vollständig neu abgelesen (Fehlerart C1
  vermieden — keine Zahl hergeleitet):** 505 Vorhersagen (403 → 505), Sonnet 609 bewertete
  Aussagen bei 4 % Abweichung/55 % Trefferquote, Flash 606 bei 3 %/53 %. **Erstmals ein echter
  Messstand statt einer Vorabrechnung** für Brier-Score (Sonnet 0,2418, Flash 0,2452),
  Widerspruchsquote je Markt (Backlog-Punkt 0b) und den Observation Layer (Backlog-Punkt 75
  Teil 3, alle sechs Beobachtungen jetzt „belegt"). Einzelheiten in `STAND.md`.
- **🔴 Echter Fund, am mitgeschickten Export selbst belegt, nicht vermutet: Celje und Sabah
  sind wieder ungelöst — die Aussage „seit 10.9.2026 nicht mehr geparkt" stimmt nicht mehr.**
  Im Export stehen beide Einträge wieder mit `geparkt:true`; Celjes `ergebnisHeim`/`gast` sind
  zwar gesetzt (1:1), aber `status` bleibt „offen" statt „bewertet"; Sabah trägt
  `parkGrund:"unstable_ref"` und gar keinen Endstand. Die `refRoh`-Historie beider Einträge im
  selben Export **endet am 31.8.2026** — kein Lauf vom 10.9.2026 ist darin zu finden, obwohl
  `STAND.md` genau den behauptet. **Ob die Übernahme vom 10.9.2026 nie gespeichert wurde oder
  später rückgängig gemacht wurde, ist nicht bekannt (Art. 11) — beides bleibt offen.**
  `STAND.md`, Fehlerart-11-Zeile, korrigiert mit Durchstreichung, nicht überschrieben.
- **🔴 Zweiter Fund, für Backlog-Punkt 81 relevant: eine der zwei offenen Vermutungen ist jetzt
  widerlegt, die andere bleibt bestehen.** Das mitgeschickte Bildschirmfoto (Mehr-Tab) zeigt
  beide strukturierten Schlüssel als gespeichert: „API-Football-Schlüssel gespeichert" und
  „football-data.org-Schlüssel gespeichert". **Vermutung (1) aus Punkt 81 — die Schlüssel
  könnten nie gespeichert worden sein — ist damit widerlegt.** Trotzdem kommt weder
  „api-football.com" noch „football-data.org" im gesamten Messdaten-Export (505 Einträge) noch
  im Rohdaten-Export als `quelle` vor — maschinell nachgezählt (`grep`), **null Treffer** in
  beiden Dateien. **Vermutung (2) — die geringe Abdeckung bei Ondos tatsächlichen 58
  Wettbewerben — bleibt damit die plausiblere Erklärung, weiterhin nicht abschliessend
  bewiesen.** Einzelheiten bei Punkt 81 nachgetragen.
- **Kein Codeaufwand in dieser Fassung** — reine Buchführung anhand von Ondo selbst
  mitgeschickter, echter Daten. `beta.html` bleibt v19.13.1. `pruefe.py`: ALLES SAUBER.
- **Regel 5 angewandt:** Abschnitt „Was Fassung 117 ändert" wortgleich nach
  `BACKLOG-ARCHIV.md` verschoben.
- **Beschlossen und nicht gebaut: zwei** — **4, 81** *(unverändert in der Zahl — bei 81 ist
  jetzt ein Teilbefund zur offenen Frage nachgetragen, der Punkt selbst bleibt offen.)*

---

## ⚠ Was Fassung 121 ändert (13.9., Berichtigung der eigenen Fassung 120 — die „zweite Quelle" war bei Punkt 9 längst gebaut, kein Codeaufwand)

**Anlass:** Ondo, direkt nach Fassung 120: „Waren die 14 Spiele nicht ein Testlauf von dir?
Bitte in der Sitzung prüfen! […] Ich dachte das wäre schon klar und umgesetzt?" — berechtigter
Widerspruch, am GitHub-Lauf-Verlauf und an Backlog-Punkt 9 selbst nachgeprüft, nicht vermutet.

- **🔴 Eigener Fehler, offen benannt:** Fassung 120 (diese Sitzung, wenige Minuten zuvor)
  präsentierte die tägliche GitHub-Automatik als „bisher übersehene zweite Quelle" und schlug
  vor, eine Anbindung an `beta.html` zu **prüfen** — dabei war die eigentliche, wichtigere
  Anbindung (Knopfdruck-Kopplung beider Quellen an den bestehenden Prüflauf) bereits am
  **11.9.2026** unter **Backlog-Punkt 9** vollständig gebaut, getestet und dokumentiert.
  **Ursache:** Bei der Schiedsrichter-Diagnose (Fassung 117–120) wurde Punkt 81 bearbeitet,
  ohne Punkt 9 zum selben Code vollständig gegenzulesen — ein Verstoss gegen „Ein Ort je
  Tatsache" (Punkt 45): dieselbe Tatsache stand an zwei Stellen, und die neuere widersprach
  der älteren, statt sie zu prüfen.
- **Per GitHub-Actions-Protokoll bestätigt, nicht geraten:** Der Testlauf vom 11.9.2026 (16:26
  UTC) rief echte, live API-Antworten ab (API-Football: „account is suspended", Fehler echt;
  football-data.org: 7 echte fertige Spiele) — kein Testlauf von Claude, kein erfundener
  Inhalt. Zwei echte automatische Läufe insgesamt (11. und 12.9.2026), nicht „seit Wochen"
  wie in Fassung 120 fälschlich behauptet.
- **Volle Berichtigung mit allen Einzelheiten steht bei Backlog-Punkt 81**, dort mit
  Durchstreichung der falschen Fassung-120-Aussagen, nicht überschrieben (Fehlerart C4).
- **Kein Codeaufwand in dieser Fassung** — reine Berichtigung und Buchführung. `beta.html`
  bleibt v19.13.1. `pruefe.py`: ALLES SAUBER.
- **Regel-5-Nachtrag:** Beim Anlegen von Fassung 120 wurde Regel 5 nicht angewandt — der
  Abschnitt „Was Fassung 115 ändert" blieb versehentlich zusätzlich zur Archiv-Kopie im
  Hauptdokument stehen. Jetzt entfernt (Archiv-Kopie war bereits korrekt). Mit dieser Fassung
  zusätzlich turnusgemäss verschoben: „Was Fassung 116 ändert".
- **Beschlossen und nicht gebaut: zwei** — **4, 81** *(unverändert in der Zahl.)*

---

## ⚠ Was Fassung 120 ändert (13.9., zweiter strukturierter Datenweg gefunden — läuft real, wird von `beta.html` nie gelesen — Backlog-Punkt 81, kein Codeaufwand)

**Anlass:** Ondo: „Du hast doch eine Datei angelegt im Repo für Ergebnisabfrage an API
Datenbanken was steht dadrin" — direkt am Repo nachgesehen, nicht aus dem Gedächtnis
beantwortet (Arbeitsregel H).

- **🔴 Fund:** Neben dem im Browser eingebauten, nie genutzten Weg (Fassung 119) gibt es einen
  zweiten, unabhängigen: ein täglich automatisch laufendes GitHub-Actions-Programm
  (`.github/workflows/schiri-ergebnisse.yml` + `skripte/schiri-ergebnisse-holen.js`, seit
  Backlog-Punkt 9) fragt dieselben zwei echten Datenbanken ab und legt Treffer in
  `daten/schiri-ergebnisse/JJJJ-MM.json` ab. Läuft nachweislich — zwei echte Commits
  (11./12.9.2026), 14 echte Spiele im September aus u. a. Champions League, Bundesliga,
  La Liga, Ligue 1, Serie A, Championship, Eredivisie, Brasileirão.
- **🔴 `beta.html` liest diese Datei nirgends** (`grep` auf „schiri-ergebnisse"/„daten/schiri":
  null Treffer) — echte, richtige Ergebnisse werden gesammelt und vom Schiedsrichter nie
  benutzt. Die frühere Aussage „strukturierte Quelle nie genutzt" (Fassung 119) berichtigt,
  nicht überschrieben: sie war nur für den Browser-Weg richtig, nicht vollständig.
- **Vorschlag, nicht Baubeginn (Art. 8):** Diese Daten in `beta.html` einzulesen und mit
  `kiProtokoll` abzugleichen wäre ein echter nächster Schritt für Fehlerart 7/8 bei den
  abgedeckten Wettbewerben. Kosten grob eingeschätzt (Arbeitsregel G): kein neuer Schlüssel,
  aber echter Programmieraufwand für die Zuordnung von Mannschaftsnamen — Ondos Entscheidung,
  ob das gebaut werden soll.
- **Kein Codeaufwand in dieser Fassung** — reine Berichtigung und Buchführung. `beta.html`
  bleibt v19.13.1. `pruefe.py`: ALLES SAUBER.
- **Regel 5 angewandt:** Abschnitt „Was Fassung 115 ändert" wortgleich nach
  `BACKLOG-ARCHIV.md` verschoben.
- **Beschlossen und nicht gebaut: zwei** — **4, 81** *(unverändert in der Zahl.)*

---

---

## ⚠ Was Fassung 119 ändert (13.9., echter Schiedsrichter-Bug gefunden und behoben — Backlog-Punkt 81, `beta.html` v19.13.1)

**Anlass:** Ondo, mit Screenshot und drei Datendateien (Schiedsrichter-Rohantworten,
Messdaten-Export, ChatGPTs Gegenprüfung): „Ja nachsehen. Heutiger Prüflauf hat nicht
funktioniert beim ersten Mal." Screenshot zeigte „0 von 10 gefunden" nach 144 Sekunden.

- **🔴 Echter Bug gefunden, an den echten Rohdaten belegt, nicht vermutet:** `rundeLaufen()`
  wählte pro Anfrage immer dieselben ersten fünf offenen Spiele. Blieben diese wiederholt
  ohne Ergebnis, kamen die übrigen fünf in keiner der bis zu sechs Runden je an die Reihe —
  vier Spiele trugen „kein refRoh gespeichert", nie versucht.
- **✅ Behoben:** noch nie gefragte Spiele gehen vor Wiederholungen bereits gefragter (eine
  Sortierzeile vor dem bestehenden `slice(0,5)`), keine Änderung an der 3-von-3-Regel.
- **🔴 Ligen-Abdeckung nachgezählt (Ondos Auftrag „Ja nachsehen" zur letzten Diagnose):** groß,
  nicht klein — 58 verschiedene Wettbewerbe in 505 echten Einträgen, grösstenteils ausserhalb
  der rund 12 grossen Ligen. Zusätzlich: API-Football/football-data.org wurden in 505
  Messdaten- und 401 Rohdaten-Einträgen kein einziges Mal tatsächlich als Quelle verwendet —
  maschinell nachgezählt. Die frühere, optimistischere Einschätzung dazu berichtigt, nicht
  überschrieben.
- **Zweite Vermutung, ehrlich als offen markiert:** stille Teilfehlschläge bei drei
  gleichzeitigen Anfragen an denselben Anbieter könnten erklären, warum selbst die ersten
  fünf Spiele nie zu einem Vorschlag kamen — nicht bewiesen, da fehlgeschlagene Anfragen
  keine Spur hinterlassen.
- **Verifiziert:** `node --check` bestanden · **10 neue Prüfungen** an der echten,
  unveränderten `ergebnissePruefen()` und am wortgleichen Auswahl-Schnipsel · alle
  bestehenden Suiten erneut gelaufen, alle weiterhin bestanden · `pruefe.py`: ALLES SAUBER.
- **Keine neuen Sprachschlüssel.** Kein Schnitt in der Messreihe. `beta.html` jetzt v19.13.1.
- **Regel 5 angewandt:** Abschnitt „Was Fassung 114 ändert" wortgleich nach
  `BACKLOG-ARCHIV.md` verschoben.
- **Beschlossen und nicht gebaut: zwei** — **4, 81** *(unverändert in der Zahl — 81 bleibt
  offen, die Teilfehlschlag-Vermutung ist noch nicht geklärt.)*

---

## ⚠ Was Fassung 118 ändert (13.9., Schiedsrichter-Diagnose abgeschlossen — Backlog-Punkt 81, kein Codeaufwand)

**Anlass:** Direkt im Anschluss an das Kriterium-(g)-Werkzeug: Ondos Auftrag „Dann
Schiedsrichter reparieren. Das ist dein Job" — Diagnose als erster Schritt, wie bei Punkt 81
angekündigt.

- **🔴 Diagnose durchgeführt, am Code belegt.** Fehlerart 1–6 strukturell entschärft; 9/10/11
  nur teilabgesichert (prüfen Form, nicht Wahrheit); 7/8 weiterhin ganz ohne Absicherung.
- **Wichtigster, bisher nirgends so benannter Fund:** Seit Backlog-Punkt 9 fragt der
  Schiedsrichter echte, strukturierte Datenquellen (API-Football, football-data.org) zuerst ab,
  vor jedem KI-Lesen — das trifft Fehlerart 7 und 8 strukturell, nicht nur formal, aber NUR für
  die rund 12 grossen Wettbewerbe, die football-data.org abdeckt. Für alle anderen Ligen bleibt
  der Schiedsrichter vollständig auf KI-Lesen angewiesen.
- **Ehrliche Schlussfolgerung (Art. 11):** „Repariert" ist für abgedeckte Ligen technisch
  erreichbar, für nicht abgedeckte nach heutigem Wissen nicht, ohne eine weitere Datenquelle zu
  finden oder zu bezahlen — ein Sprachmodell, das einen Text liest, bleibt ein
  Wahrscheinlichkeitsvorgang, unabhängig von der Zahl der Formprüfungen darum herum.
- **Konkreter nächster Schritt, noch nicht ausgeführt:** prüfen, wie gross die Lücke bei Ondos
  tatsächlichen Ligen wirklich ist — Einzelheiten bei Punkt 81.
- **Kein Codeaufwand in dieser Fassung** — reine Diagnose und Buchführung. `beta.html` bleibt
  v19.13.0. `pruefe.py`: ALLES SAUBER.
- **Regel 5 angewandt:** Abschnitt „Was Fassung 113 ändert" wortgleich nach
  `BACKLOG-ARCHIV.md` verschoben.
- **Beschlossen und nicht gebaut: zwei** — **4, 81** *(unverändert in der Zahl.)*

---

## ⚠ Was Fassung 117 ändert (13.9., Kriterium-(g)-Test gebaut — Backlog-Punkt 80, `beta.html` v19.13.0)

**Anlass:** Ondo, direkt im Anschluss an die Klärung von (c): „Antwortkonsistenz (g): Teste.
Aber Du musst klar definieren wann es fertig ist. Dann Schiedsrichter reparieren. Das ist
dein Job." Neue Backlog-Punkte 80 (Kriterium g) und 81 (Schiedsrichter) angelegt.

- **🔴 Backlog-Punkt 80: Definition VOR dem Bau festgehalten, dann gebaut.** Bis zu 8 offene
  Spiele, 3 Wiederholungen je Gehirn, ohne Marktlage (reine Antwort-Schwankung, nicht mit
  Recherche-Schwankung vermengt). Bestanden ab 90 % gleichbleibendem Tipp UND höchstens 10
  Prozentpunkten Spanne im Schnitt — Massstab vor dem ersten Lauf fixiert, damit er nicht
  nachträglich ans Ergebnis angepasst werden kann.
- **`antwortkonsistenzLauf()` gebaut**, wiederverwendet `vorhersageGehirn()` unverändert (wie
  der Trainingsraum) — neuer Knopf unter Wettmodul → KI-Log → Daten.
- **Ehrliche Grenze, sofort benannt:** Diese Code-Sitzung hat keinen Zugriff auf Ondos
  API-Schlüssel und kann den Lauf nicht selbst ausführen — er läuft über Ondos eigenes Gerät,
  wie jede andere echte Vorhersage. Gebaut ist der Knopf, nicht ein fertiges Ergebnis.
- **`state.antwortkonsistenzBericht` in `MESS_FELDER` ergänzt** (Punkt 44) — reine Messdaten.
- **🔴 Backlog-Punkt 81 angelegt: Schiedsrichter reparieren, nach Ondos Auftrag „das ist dein
  Job".** Diagnose läuft, noch kein Codeaufwand in dieser Fassung — Einzelheiten bei Punkt 81.
- **Verifiziert:** `node --check` bestanden · **23 neue Prüfungen** an den echten,
  herausgeschnittenen Funktionen · alle bestehenden Suiten erneut gelaufen, alle weiterhin
  bestanden · `pruefe.py`: ALLES SAUBER.
- **10 neue Sprachschlüssel** (339 → 349). Kein Schnitt in der Messreihe. `beta.html` jetzt
  v19.13.0.
- **Regel 5 angewandt:** Abschnitt „Was Fassung 112 ändert" wortgleich nach
  `BACKLOG-ARCHIV.md` verschoben.
- **Beschlossen und nicht gebaut: zwei** — **4, 81** *(80 zählt nicht mehr mit: das Werkzeug
  ist gebaut, nur der echte Lauf durch Ondo steht noch aus — dieselbe Lage wie beim
  Trainingsraum, dessen Bewährung ebenfalls aussteht. 81 neu: von Ondo in Auftrag gegeben,
  Diagnose läuft, noch nicht gebaut.)*

---

## ⚠ Was Fassung 116 ändert (13.9., Kriterium (c) von Ondo entschieden — kein Codeaufwand)

**Anlass:** Direkt im Anschluss an die Berichtigung zu Kriterium (f) (Fassung 115) hat Ondo
auch Kriterium (c) sofort geklärt: „Kriterium (c) haben wir auch schon diskutiert und geklärt.
Wir haben genug Spiele!!!!"

- **🔴 Backlog-Punkt 5, Status geändert:** von „Idee" auf entschieden — Kriterium (c) ist kein
  Blocker mehr für die Beförderung. Beleg zur Grössenordnung, nicht nur behauptet: 468
  bewertete Aussagen bei Sonnet, 465 bei Flash (Stand 4.9.2026, `STAND.md`), beide weit über
  der ursprünglichen 15-Tipps-Grenze — deckt sich mit Claudes früherer Einschätzung und
  ChatGPTs Zustimmung dazu.
- **Punkt 4 entsprechend nachgeführt:** Von den sieben Beförderungskriterien sind jetzt (f)
  und (c) beide entschieden. Was tatsächlich noch offen hält: **nur noch (g)** (Antwortkonsistenz,
  echt ungetestet, am 6.8. von ChatGPT und Gemini gemeinsam zurückgestellt) sowie der
  Schiedsrichter-/Fehlerarten-Stand (Schiedsrichter nach Ondos eigener Definition weiterhin
  nicht repariert, siebte Fehlerart ungesichert).
- **Kein Codeaufwand in dieser Fassung** — reine Buchführung. `beta.html` bleibt v19.12.0.
  `pruefe.py`: ALLES SAUBER.
- **Regel 5 angewandt:** Abschnitt „Was Fassung 111 ändert" wortgleich nach
  `BACKLOG-ARCHIV.md` verschoben.
- **Beschlossen und nicht gebaut: eins** — **4** *(unverändert in der Zahl.)*

---

## ⚠ Was Fassung 115 ändert (12.9., Berichtigung: Kriterium (f) war schon aufgehoben — Fehlerart C4/fehlende Buchführung, kein Codeaufwand)

**Anlass:** Ondo, berechtigt: „Warum kommen immer wieder dieselben Punkte die wir schon
tausendmal in dieser Sitzung diskutiert haben, gelöst haben und wo du jedes Mal sagst es ist
noch nicht entschieden. […] Soll ich vielleicht die Sitzung wechseln?" — direkt im eigenen
Sitzungsverlauf nachgesehen statt vermutet (Arbeitsregel H).

- **🔴 Fund, mit Zitat belegt:** Ondo hat Kriterium (f) (Schiedsrichter-Null-Fehler-Toleranz)
  bereits früher in dieser Sitzung ausdrücklich aufgehoben — Claude hat das damals zweimal
  bestätigt. **Diese Aufhebung wurde nie in ein Dokument geschrieben.** Fassung 114 (und schon
  einmal davor, mitten in dieser Sitzung, unbelegt in einem Dokument) hat (f) deshalb erneut
  als offene Messfrage behandelt — eine echte, jetzt zweimal belegte Wiederholung eines
  bereits Entschiedenen. **Ursache: fehlende Buchführung (Arbeitsregel F), nicht Ondos
  Erinnerung, und keine Verwechslung durch „zu volle Sitzung"** — die fehlende Zeile im
  Dokument ist konkret benennbar und jetzt behoben, siehe Punkt 4 und Punkt 5.
- **🔴 Berichtigt, nicht überschrieben (Fehlerart C4):** Punkt 4 und Punkt 5 tragen jetzt beide
  den korrigierten Stand — (f) aufgehoben, kein Blocker mehr; (c) echt offen, aber eine
  Entscheidung, keine Wartezeit; (g) echt offen, ein eigenständiges, nie getestetes Kriterium,
  am 6.8. von ChatGPT UND Gemini gemeinsam zurückgestellt; (a)/(b)/(d)/(e) seit 31.7. nicht neu
  geprüft, Stand unbekannt.
- **Zusätzlich ehrlich nachgetragen:** Der Schiedsrichter gilt nach Ondos eigener, strengerer
  Definition vom 2.9.2026 weiterhin als nicht repariert (3-von-3-Regel ist Absicherung, keine
  Reparatur), die siebte Fehlerart „Heim/Gast vertauscht" bleibt ungesichert — beides betrifft
  die Beförderung insgesamt, unabhängig von (c)/(f)/(g).
- **Kein Codeaufwand in dieser Fassung** — reine Berichtigung und Buchführung. `beta.html`
  bleibt v19.12.0. `pruefe.py`: ALLES SAUBER.
- **Regel 5 angewandt:** Abschnitt „Was Fassung 110 ändert" wortgleich nach
  `BACKLOG-ARCHIV.md` verschoben.
- **Beschlossen und nicht gebaut: eins** — **4** *(unverändert in der Zahl.)*

---

## ⚠ Was Fassung 114 ändert (12.9., Punkt 4 auf „wartet auf Beförderung" gesetzt, Beförderungs-Wartezeit für Ondo erklärt — kein Codeaufwand)

**Anlass:** Nach der Erklärung der beiden Wege für Punkt 4 (Zielbild Beta-Format vs. sofortiger,
verlustbehafteter Export in die alte Form) hat Ondo Weg (A) gewählt: „Du kannst es auf ‚wartet
auf Beförderung' setzen." Direkt danach die berechtigte Nachfrage: „Und jetzt musst du mir ganz
klar sagen worauf wir warten und wann genau endet die Wartezeit mit klar definierten Zielen und
Zeiten."

- **🔴 Punkt 4 Status geändert:** von „freigegeben, unabhängig von der Beförderung" auf
  „wartet auf die Beförderung" — kein eigener Bauaufwand mehr, da Weg (A) bedeutet: die
  stabile Version übernimmt bei der Beförderung den Code der Beta unverändert, die
  Messdaten wandern automatisch mit.
- **Ehrliche Antwort auf „worauf warten wir, wann endet es" (Art. 11, kein Rateversuch):**
  Kein Kalendertermin, weil keiner bekannt ist. Zwei konkrete offene Sachen statt einer
  Wartezeit: **Kriterium (c)** (Trefferquoten-Schwelle) ist eine seit 23.7.2026 unentschiedene
  Frage, kein Datensammelproblem — sofort klärbar, keine Bauzeit. **Kriterium (f)**
  (Schiedsrichter-Fehlerquote) ist eine Messfrage, deren letzter echter Test sechs Wochen alt
  ist (30./31.7.2026) — von VOR mehreren seitherigen Schiedsrichter-Verbesserungen. Der
  heutige Fehlerstand ist unbekannt, bis frisch nachgeprüft wird. Fünf weitere Kriterien
  ((a),(b),(d),(e),(g)) wurden seit dem 31.7. ebenfalls nicht neu geprüft — ihr heutiger Stand
  ist ebenso unbekannt, nicht als „erfüllt" angenommen. Einzelheiten bei Punkt 5.
- **Kein Codeaufwand in dieser Fassung** — reine Abstimmung und Buchführung. `beta.html`
  bleibt v19.12.0. `pruefe.py`: ALLES SAUBER.
- **Regel 5 angewandt:** Abschnitt „Was Fassung 109 ändert" wortgleich nach
  `BACKLOG-ARCHIV.md` verschoben.
- **Beschlossen und nicht gebaut: eins** — **4** *(unverändert in der Zahl, Status-Text
  geändert.)*

---

## ⚠ Was Fassung 113 ändert (12.9., Kombi-Wette-Verknüpfung gebaut — Backlog-Punkt 78, `beta.html` v19.12.0)

**Anlass:** Ondo hat Punkt 78 freigegeben („Punkt 78 freigegeben, bauen"), als zweiten von drei
Punkten seiner festgelegten Reihenfolge für diese Sitzung (nach der Trainingsraum-
Nachbesserung, vor Punkt 4).

- **🔴 Backlog-Punkt 78 GEBAUT.** `state.bets[].kiProtokollIds` als Liste — Grundentscheidung,
  von Claude und ChatGPT unabhängig getragen (Fassung 107). Additiv gebaut: die bestehende
  Einzelauswahl (`kiWahlBlock()`) bleibt unverändert, ein neuer Block (`kiWahlKombiBlock()`,
  Kontrollkästchen statt Dropdown) bietet weitere Spiele einer Kombi zusätzlich an, sichtbar
  erst ab zwei offenen Vorhersagen. `addBet()` schreibt das alte Einzelfeld `kiProtokollId`
  weiterhin bei genau einer Verknüpfung (Rückwärtskompatibilität mit bestehendem Code/Test),
  das neue `kiProtokollIds` trägt ab sofort die vollständige Verknüpfung. `lernWetten()`
  zählt eine Kombi als „aus KI", sobald mindestens ein Leg noch existiert.
- **Kleine Nachtrag-Korrektur in derselben Lieferung:** `state.trainingsraumSpiele` (Weg b,
  Backlog-Punkt 77) fehlte in `MESS_FELDER` (Punkt 44) — war bis zur Nachbesserung immer leer,
  trägt jetzt echte Messdaten. Ergänzt.
- **Verifiziert:** `node --check` bestanden · **22 neue Prüfungen** an den echten,
  herausgeschnittenen Funktionen · alle bestehenden Suiten erneut gelaufen, alle weiterhin
  bestanden · `pruefe.py`: ALLES SAUBER.
- **2 neue Sprachschlüssel** (337 → 339). Kein Schnitt in der Messreihe. `beta.html` jetzt
  v19.12.0.
- **Regel 5 angewandt:** Abschnitt „Was Fassung 108 ändert" wortgleich nach
  `BACKLOG-ARCHIV.md` verschoben.
- **Beschlossen und nicht gebaut: eins** — **4** *(78 ist jetzt gebaut, zählt nicht mehr mit.)*

---

## ⚠ Was Fassung 112 ändert (12.9., Trainingsraum-Nachbesserung gebaut — Backlog-Punkt 77, `beta.html` v19.11.0)

**Anlass:** Ondo hat die Screenshots des Trainingsraum-Baus (Fassung 108) geprüft und fünf
Nachbesserungen verlangt (Fassung 109), bevor weitergebaut wird. Reihenfolge für diese
Sitzung, von Ondo festgelegt: „Punkt 4 zum Schluss bauen / Punkt 78 freigegeben, bauen / mit
der Trainingsraum-Nachbesserung (die fünf Punkte oben) weitermachen."

- **🔴 Backlog-Punkt 77, Nachbesserung GEBAUT.** Alle fünf Punkte abgearbeitet:
  1. **Fund behoben:** `hitAI` steht nicht mehr unter „Finanzen".
  2. **Platzierung erneut geändert (Fassung 106/107 zurückgenommen):** `hitAI` und die vier
     Blöcke (Kalibrierung/Beobachtungen/gepaarter Vergleich/Trainingsraum) stehen jetzt unter
     Wettmodul → KI-Log → neuem Unter-Reiter „Daten", nicht mehr unter „Mehr" (das gilt für alle
     Module, nicht nur Wetten — Ondos Richtigstellung).
  3. Weg (a) bestätigt — kein Codebedarf.
  4. **Auswahl statt Automatik gebaut:** `trainingsraumKandidaten()` filtert Weg (a) jetzt
     optional auf einen Zeitraum (`trainVon`/`trainBis`, gleiches Muster wie der KI-Log-Filter);
     Weg (b) hat eine echte Eintragemöglichkeit (`trainingsraumSpielHinzufuegen()`/
     `trainingsraumSpielLoeschen()`) statt der leeren Platzhalter-Datenstruktur. Der Zeitraum
     wirkt ausdrücklich nur auf Weg (a).
  5. **Beantwortet, kein Code:** ein eigenständiges Werkzeug ausserhalb der App wäre nicht
     einfacher — dieselbe Logik müsste dort ohne `state.kiProtokoll` neu gebaut werden.
- **Verifiziert:** `node --check` bestanden · Trainingsraum-Trockentest von 40 auf **59
  Prüfungen** erweitert · alle bestehenden Suiten erneut gelaufen, alle weiterhin bestanden ·
  `pruefe.py`: ALLES SAUBER.
- **12 neue Sprachschlüssel** (325 → 337). Kein Schnitt in der Messreihe. `beta.html` jetzt
  v19.11.0.
- **🔴 Backlog-Punkt 78 von Ondo freigegeben:** „Punkt 78 freigegeben, bauen" — als nächstes
  dran (vor Punkt 4, laut Ondos Reihenfolge).
- **Regel 5 angewandt:** Abschnitt „Was Fassung 107 ändert" wortgleich nach
  `BACKLOG-ARCHIV.md` verschoben.
- **Beschlossen und nicht gebaut: zwei** — **4, 78** *(78 neu dazu: von Ondo freigegeben, noch
  nicht gebaut.)*

---

## ⚠ Was Fassung 111 ändert (12.9., Websuche für echte Vorhersagen gebaut — Backlog-Punkt 79, `beta.html` v19.10.0)

**Anlass:** Ondo hat den Bauauftrag erteilt: „Bau eine Obergrenze für die Suchvorgänge je Lauf
ein" und die offene Strategiefrage gestellt, ob Sonnet und Flash je eigene Suchen bekommen
sollen oder eine gemeinsame.

- **🔴 Backlog-Punkt 79 GEBAUT.** `marktlageHolen()`: EINE gemeinsame Websuche-Recherche für
  die ganze Spielliste, beiden Gehirnen identisch mitgegeben — nicht je Gehirn getrennt.
  Begründung: fairer Vergleich zwischen Sonnet und Flash auf derselben Tatsachengrundlage,
  günstiger als zwei getrennte Suchen, nutzt `sonnetSuche()` unverändert wieder (beim
  Schiedsrichter schon erprobt).
- **Obergrenze `MARKTLAGE_MAX_SUCHEN = 20`** — als `max_uses` an das Anthropic-Websuche-
  Werkzeug durchgereicht, für die ganze Liste, nicht je Spiel. Bei real nachgeprüften 10
  US-Dollar je 1.000 Suchvorgängen (Anthropic) kostet ein Lauf dadurch höchstens rund 0,20
  US-Dollar für die Recherche.
- **Neuer Schalter `state.marktlageAktiv`** unter „Mehr" — Ondo kann die Recherche jederzeit
  selbst abschalten, Standard an.
- **Schnitt in der Messreihe:** Jeder neue `kiProtokoll`-Eintrag trägt `recherchiert:true/false`,
  je Spiel einzeln. `Ondo-Core-Architektur.md`, Abschnitt 1c ergänzt (Fassung 0.11).
- **Regressionsgesichert:** Ein Aufruf von `vorhersageGehirn()` mit nur zwei Argumenten (wie
  jeder Trainingsraum-Aufruf) bleibt byte-identisch zum Stand davor — der Trainingsraum bleibt
  garantiert ohne Recherche, ohne dass dort etwas eigens abgeschaltet werden musste.
- **Verifiziert:** `node --check` bestanden · **15 neue Prüfungen** an den echten,
  herausgeschnittenen Funktionen · die bestehenden 121, 45 und 40 Prüfungen erneut gelaufen,
  alle weiterhin bestanden · `pruefe.py`: ALLES SAUBER.
- **7 neue Sprachschlüssel** (318 → 325). `beta.html` jetzt v19.10.0.
- **Regel 5 angewandt:** Abschnitt „Was Fassung 106 ändert" wortgleich nach
  `BACKLOG-ARCHIV.md` verschoben.
- **Beschlossen und nicht gebaut: eins** — **4** *(79 ist jetzt gebaut, zählt nicht mehr mit.)*

---

## ⚠ Was Fassung 110 ändert (12.9., echte Vorhersagen hatten nie Websuche — Fund, Berichtigung, neuer Punkt 79)

**Anlass:** Im Gespräch über den Trainingsraum kam heraus, dass Ondo davon ausging, die echten
Vorhersagen würden per Websuche recherchieren (Kader, Verletzte, Formstärke). Am Code geprüft:
**das stimmt nicht, seit v19.0 nie.** Ondo hat das zu Recht als echte Lücke in der bisherigen
Dokumentation kritisiert.

- **🔴 STAND.md ergänzt:** „Was aus diesem Messstand NICHT geschlossen werden darf" trägt jetzt
  den Satz, der von Anfang an dort hätte stehen müssen — keine Vorhersage beruht auf Recherche,
  nur auf trainiertem Wissen des Modells.
- **🔴 Ondo-Core-Architektur.md, Abschnitt 2 und 3 berichtigt** (Fassung 0.10): Beide beschrieben
  seit ihrer ersten Fassung ein nie gebautes Ziel (Pflichtprozess mit Quellenprüfung,
  Vertrauensstufen mit Begründungszeilen) als wäre es der aktuelle Stand. Mit Streichung und
  Vermerk richtiggestellt, nicht überschrieben.
- **🔴 Neuer Backlog-Punkt 79 „Websuche für echte Vorhersagen".** Ondos Entscheidung auf zwei
  Fragen: „Ja für beides" — echte Vorhersagen bekommen künftig Websuche, der Trainingsraum
  bleibt ausdrücklich ohne Suche. Noch nicht entworfen (Umfang, Kosten, ob ein Schnitt in der
  Messreihe entsteht) — Claude legt vor dem Bau einen Entwurf vor.
- **Backlog-Punkt 3 (Such-Experiment) ergänzt:** Seine Grundfrage war nie hypothetisch, sondern
  eine reale, unbenannte Lücke — lebt jetzt in Punkt 79 weiter, mit den bisherigen rund 500
  Vorhersagen ohne Suche als „Vorher"-Vergleichsbasis, ohne die in Punkt 3 vorgesehene
  zusätzliche Wartezeit.
- **Kein Codeaufwand in dieser Fassung** — reine Buchführung und Berichtigung. `beta.html`
  bleibt v19.9.0. `pruefe.py`: ALLES SAUBER.
- **Regel 5 angewandt:** Abschnitt „Was Fassung 105 ändert" wortgleich nach
  `BACKLOG-ARCHIV.md` verschoben.
- **Beschlossen und nicht gebaut: zwei** — **4, 79** *(79 neu: „im Grundsatz beschlossen,
  noch nicht entworfen" zählt als beschlossen und nicht gebaut, auch ohne fertigen Entwurf.)*

---

## ⚠ Was Fassung 109 ändert (12.9., Ondos Nachbesserung zu Punkt 77 — Rücksetzpunkt, kein Codeaufwand)

**Anlass:** Ondo hat den Trainingsraum-Bau geprüft und Nachbesserungen verlangt, bevor
weitergebaut wird — ausdrücklich VOR jedem weiteren Schritt zu klären.

- **🔴 Fund von Ondo bestätigt:** Unter „Finanzen" steht weiterhin `hitAI` („KI-Trefferquote"),
  weil diese Karte nie Teil der drei nach „Mehr" verschobenen Blöcke war. Am Code bestätigt:
  jede KI-Kennzahl gehört ausschliesslich zum Modul Wetten.
- **Platzierung erneut geändert:** nicht „Mehr", sondern Wettmodul → KI-Log → neuer
  Unter-Reiter. Fassung 106/107 damit rückgängig zu machen, sobald geklärt.
- **Weg (a) beim Trainingsraum nochmals bestätigt** (bereits ausgewertete Spiele aus
  KI-Log/„Bewertet", keine neuen Vorhersagen) — keine Kursänderung am bereits gebauten Code.
- **Neu verlangt:** eine Auswahl-Möglichkeit (Zeitraum/Wettbewerb) für Weg (a), und eine
  echte Eintragemöglichkeit für Weg (b) statt einer leeren Datenstruktur. Noch nicht
  entworfen.
- **Offene Frage von Ondo:** Trainingsraum als eigenständiges Werkzeug im Repo statt in der
  App? Antwort steht im Chat, nicht hier dokumentiert (keine Entscheidung bisher).
- **🔴 Rücksetzpunkt festgehalten:** Commit `ed14eb7`, `beta.html` v19.9.0, 12.9.2026,
  16:17 Uhr UTC — der Stand vor dieser Nachbesserung. Einzelheiten bei Punkt 77 und in
  `STAND.md`, „Versionen".
- **Kein Codeaufwand in dieser Fassung** — reine Abstimmung und Buchführung, `beta.html`
  bleibt v19.9.0. `pruefe.py`: ALLES SAUBER.
- **Regel 5 angewandt:** Abschnitt „Was Fassung 104 ändert" wortgleich nach
  `BACKLOG-ARCHIV.md` verschoben.
- **Beschlossen und nicht gebaut: eins** — **4** *(unverändert.)*

---

## ⚠ Was Fassung 108 ändert (12.9., Trainingsraum gebaut — Backlog-Punkt 77, `beta.html` v19.9.0)

**Anlass:** Ondo hat den Trainingsraum-Plan freigegeben, mit dem ausdrücklichen Auftrag „nicht
einfach Auftrag erledigen und fertig, sondern vorher wirklich durchdenken, absichern und
zukunftsfähig konzipieren" — und dem Bau ohne weitere Rückfrage zugestimmt, wenn der Plan
tragfähig ist.

- **🔴 Backlog-Punkt 77 GEBAUT.** Vollständiger Plan, Selbstkritik und Architektur-Einordnung in
  `Ondo-Core-Architektur.md`, Abschnitt 1d (neu, Fassung 0.9). Kurzfassung bei Punkt 77 selbst
  (Punkt 45 — nicht doppelt geführt). Kern: `vorhersageGehirn()` unverändert wiederverwendet
  (bereits ohne Websuche), Zulassungsregel nach Trainings-Stichtag gegen Trainingsdaten-
  Kontamination (`TRAININGSRAUM_STICHTAG`, ohne geprüften Wert null zulässige Spiele — Art. 11),
  sofortige Bewertung statt Schiedsrichter-Wartezeit, getrenntes Protokoll
  (`state.trainingsraumProtokoll`) ohne Vermischung mit der echten Messreihe.
- **Zwei echte Fehlerquellen selbst gefunden, vor der Auslieferung behoben** (keine von Ondo
  genannt): `new Date()` auf einem deutschen Datumstext gelesen falsch (behoben durch feste
  ISO-Daten) — und ein Wettlauf-Risiko in der geteilten Variable `zuletztModell.gehirn` bei zwei
  potenziell gleichzeitigen Aufrufern, behoben über das schon vorhandene `modelVersion`-Feld
  plus ein neues Sperr-Flag `kiAnfrageAktiv`.
- **Ein Selbstkritik-Fund beim Bauen selbst, noch vor dem ersten Lauf korrigiert:** Die erste
  Fassung der „schon gesehen"-Regel hätte den Weg-(a)-Vorrat für beide Gehirne fast leergeräumt.
  Korrigiert auf die tatsächliche Leckquelle (nur die letzten sechs eigenen Vorhersagen im
  `fruehere`-Kontext zählen als „schon gesehen", nicht jede je abgegebene).
- **Verifiziert:** `node --check` bestanden · **40 neue Prüfungen** an den echten,
  herausgeschnittenen Funktionen, darunter ein Regressionstest für den Wettlauf-Fund · die
  bestehenden 121 (IndexedDB) und 45 (v19.8.28) Prüfungen erneut gelaufen, alle weiterhin
  bestanden · `pruefe.py`: ALLES SAUBER.
- **12 neue Sprachschlüssel** (306 → 318). Kein Schnitt in der Messreihe. `beta.html` jetzt
  v19.9.0.
- **Regel 5 angewandt:** Abschnitt „Was Fassung 103 ändert" wortgleich nach
  `BACKLOG-ARCHIV.md` verschoben.
- **Beschlossen und nicht gebaut: eins** — **4** *(unverändert — Punkt 77 war „Idee", zählt
  jetzt als gebaut, nicht als beschlossen-und-nicht-gebaut.)*

---

## ⚠ Was Fassung 107 ändert (12.9., Trainingsraum-Lösung gefunden, Punkt 4 freigegeben, ChatGPT-Antworten eingetragen — kein Codeaufwand)

**Anlass:** Ondo hat Punkt 77 (Trainingsraum) berichtigt — Weg (a) meint bereits ausgewertete
Spiele, nicht offene — und verlangt eine Lösung für das dadurch schärfere Problem: beide Wege
brauchen Isolation von Erinnerung UND Websuche, „aufgeben ist keine Option". Ausserdem hat er
ChatGPTs Antworten zu den zwei Rückfragen (Punkt 77, 78) mitgeteilt und erklärt, dass ChatGPT
jetzt vollen Repo-Zugriff hat statt nur GitHub-Pages-Links.

- **🔴 Trainingsraum-Lösung gefunden und im Code belegt (Punkt 77).** Zwei Funde: **Erstens**,
  die heutigen echten Vorhersagen (`vorhersageGehirn()`) laufen bereits ohne Websuche — weder
  der Sonnet- noch der Flash-Aufruf hängt das Suchwerkzeug an (`geminiCall()` tut das nur bei
  `useSearch`, laut eigenem Kommentar „NUR fuer den Schiedsrichter", Zeile 1944). Ein
  Trainingsraum, der dieselbe Funktion wiederverwendet, erbt diese Isolation automatisch — dafür
  muss nichts Neues gebaut werden. **Zweitens**, das Risiko, dass ein Modell ein Ergebnis aus
  seinen Trainingsdaten „kennt", lässt sich durch eine Zulassungsregel nach Datum eingrenzen: nur
  Spiele, deren Datum nachweislich nach dem Trainings-Stichtag der eingesetzten Modellversion
  liegt (bei Spielen aus dem eigenen laufenden Betrieb der App voraussichtlich immer der Fall,
  aber vor dem ersten scharfen Lauf an der offiziellen Modell-Dokumentation zu prüfen, nicht
  geraten — Art. 11). Damit entfällt die von Ondo befürchtete 4-Wochen-Wartezeit vollständig: Der
  Trainingsraum kann auf bereits ausgewertete `kiProtokoll`-Einträge zurückgreifen, deren
  Ergebnis sofort verfügbar ist. Einzelheiten, Bauskizze und offene Punkte (Kader/Verletzte noch
  keine Datenquelle) stehen bei Punkt 77 selbst.
- **🔴 Backlog-Punkt 4 (Daten-Export) von Ondo freigegeben, unabhängig vom Stand der
  Beförderung.** Ondo wörtlich: „Wenn du jetzt Punkt 3 gelöst hast mit dem Trainingsraum, ist
  für mich Punkt 4 freigeschaltet." Mit der Trainingsraum-Lösung oben ist diese Bedingung
  erfüllt. Die bisherige Terminierung „unmittelbar vor der Beförderung" war ohnehin nur eine
  Reihenfolge-Festlegung, kein technischer Blocker — das wurde Ondo in derselben Sitzung erklärt,
  nachdem er gefragt hatte, was Punkt 4 bisher aufhält. Genauer Umfang des Exports noch offen.
- **ChatGPT-Antworten zu Punkt 77 und 78 eingetragen — beide ohne Widerspruch zu Claudes
  Einschätzung.** Zu Punkt 77: ChatGPT bestätigt die Datums-Zulassungsregel unabhängig
  vorgeschlagen. Zu Punkt 78 (Kombi-Wette): ChatGPT bestätigt Claudes Empfehlung (Liste von
  `kiProtokollId`-Werten an einer Wette statt Aufteilung in Teil-Einträge) und schlägt als
  spätere Ausbaustufe eine strukturierte Leg-Liste statt nackter IDs vor.
- **Offene Frage an Ondo, noch nicht entschieden:** Ondo berichtet, ChatGPT habe jetzt vollen
  Repo-Zugriff und lese nicht mehr nur über GitHub-Pages-Links in einem frischen Chat ausserhalb
  des Projektordners — das war der Grund für die heutige Übergaberegel in Blueprint, Abschnitt
  2d. Ob Abschnitt 2d deshalb geändert werden soll, ist eine Verfassungsfrage (Art. 8) und wird
  Ondo direkt vorgelegt, nicht von Claude aus eigener Vermutung entschieden — **Blueprint an
  dieser Stelle unverändert.**
- **Kein Codeaufwand, keine Prüfungen betroffen.** `pruefe.py`: ALLES SAUBER.
- **Regel 5 angewandt:** Abschnitt „Was Fassung 102 ändert" wortgleich nach
  `BACKLOG-ARCHIV.md` verschoben.
- **Beschlossen und nicht gebaut: eins** — **4** *(Status geändert: von Ondo freigegeben statt an die Beförderung gebunden — siehe oben. Punkt 77/78 bleiben „Idee" bis Ondo den Bau ausdrücklich freigibt.)*

---

## ⚠ Was Fassung 106 ändert (12.9., Ondos Entscheidungen zu Historie/Konto, Finanzen-Platzierung, Punkt 3 — `beta.html` v19.8.31)

**Anlass:** Ondo hat vier Punkte aus der letzten Übergabe entschieden: Historie gelöscht → Korrigieren-Feld für Konto/Tipico-Stand; KI-Zahlen sollen nicht unter „Finanzen" stehen, sondern unter „Mehr"; Punkt 3 (Such-Experiment) hat für ihn keinen Mehrwert mehr, dafür ein neuer Vorschlag „Trainingsraum"; die Kombi-Wette-Verknüpfung ist als offene Design-Frage an Claude delegiert.

- **🔴 Korrigieren-Feld gebaut (Auftrag Ondo: „Korrigieren-Feld bauen").** Unter Finanzen stehen jetzt zwei zusätzliche Zahlenfelder — „Eingezahlt gesamt korrigieren" und „Ausgezahlt gesamt korrigieren" — nach demselben Muster wie das bestehende Startbilanz-Feld: Zahl eintragen, `oninput` setzt `state.eingezahlt`/`state.ausgezahlt` direkt, sofort gespeichert. Der bestehende „+HINZUFÜGEN"-Weg (`depAdd()`/`wdAdd()`, addiert nur) bleibt unverändert bestehen, wird durch das neue Feld nur ergänzt, nicht ersetzt. Damit kann Ondo nach dem Löschen der Historie Konto- und Tipico-Stand wieder auf 0 (oder jeden anderen Wert) setzen.
- **🔴 KI-Module von „Finanzen" nach „Mehr" verschoben (Auftrag Ondo: „Wenn es geht dann unter mehr. Diese KI Daten gelten nur zu diesem Modul Wetten und noch für alles").** `kalibBlock()` (Kalibrierung), `beobachtungenBlock()` (Observation Layer, Backlog-Punkt 75 Teil 3) und `gepaartBlock()` (gepaarter Vergleich) standen bisher in `viewFinance()`, direkt unter Ondos persönlichen Zahlen. Jetzt in `viewMore()`, zwischen der Duell-Modus-Karte und der Modellwahl — bei den anderen KI-/Modelleinstellungen, nicht bei den Finanzen. Reine Verschiebung der Anzeige, keine Funktion und keine Rechnung geändert.
- **🔴 Backlog-Punkt 3 (Such-Experiment) auf Ondos Entscheidung überholt.** Ondo: „Wir würden weiterhin eine Endlose Schleife drehen." Im selben Zug neuer **Backlog-Punkt 77 „Trainingsraum"** angelegt (Status: Idee) — Ondos Ersatzvorschlag, Gehirne an bereits ausgewerteten oder vergangenen Spielen ohne Erinnerung/Websuche zu testen. Claudes eigener methodischer Einwand (Risiko, dass ein Modell vergangene Ergebnisse aus Trainingsdaten „kennt" statt blind vorherzusagen) ist beim Punkt vermerkt, noch nicht mit Ondo besprochen — daher hier festgehalten, nicht verschwiegen.
- **🔴 Neuer Backlog-Punkt 78 „Kombi-Wette mit mehreren Vorhersagen verbinden"** (Status: Idee, offene Design-Frage) — Ondo hat die Lösung ausdrücklich an Claude delegiert. Im Code belegt (Art. H): Weder der Foto-Weg (`fotoLesen()`) noch der manuelle Weg (`kiWahlBlock()`) verknüpfen eine Kombi-Wette mit mehr als einer Vorhersage; eine per Foto erfasste Kombi landet sogar komplett ausserhalb der Lernkette. Noch nicht entworfen — eine Lösung braucht zuerst eine Entscheidung über die Datenform (Liste von Vorhersage-IDs je Wette vs. Aufteilung in mehrere Teil-Einträge), das ist eine Architekturfrage, kein reines Anzeigefeld.
- **ChatGPT-Rückfrage vorbereitet** (Auftrag Ondo: „Zu allen oder einige diese Punkte könntest du eine Nachricht für Chatgpt verfassen und deine Meinung einholen") — Punkt 77 (Trainingsraum) und Punkt 78 (Kombi-Verknüpfung) sind die zwei Punkte mit offenem Architektur-Charakter; Nachricht Ondo direkt im Chat mitgegeben, nicht Teil dieses Dokuments.
- **Verifiziert:** `node --check` auf der aus `beta.html` herausgeschnittenen Script-Datei bestanden. Keine neue Rechenlogik (reine Anzeige-Verschiebung und Zahlenfelder nach bestehendem Muster) — deshalb keine neuen automatisierten Prüfungen, dafür Lesekontrolle gegen das bereits geprüfte Startbilanz-Vorbild.
- **3 neue Sprachschlüssel** (`depKorrLabel`, `wdKorrLabel`, `korrHinweis`) in DE/FR/EN.
- **`beta.html` jetzt v19.8.31.**
- **Regel 5 angewandt:** Abschnitt „Was Fassung 101 ändert" wortgleich nach `BACKLOG-ARCHIV.md` verschoben.
- **Beschlossen und nicht gebaut: eins** — **4** *(Punkt 3 ist auf Ondos Entscheidung überholt, zählt nicht mehr mit; 77 und 78 sind Ideen, nicht beschlossen.)*

---

## ⚠ Was Fassung 105 ändert (12.9., Berichtigung zu Fassung 104 — welcher Test wirklich gemacht wurde)

**Anlass:** Ondo hat richtiggestellt: Er hatte nicht nur die Seite neu geladen, sondern **die
Safari-App selbst vollständig geschlossen und neu geöffnet** — der stärkere der beiden
möglichen Tests. Berichtigt in `STAND.md`, mit Streichung und Vermerk statt Überschreiben.
Kein Codeaufwand. **Beschlossen und nicht gebaut: zwei** — **3, 4** *(unverändert.)*

---

## ⚠ Was Fassung 104 ändert (12.9., erste Bewährungsbeobachtung zum Speicherumstieg — reine Buchführung)

**Anlass:** Ondo hat den vorgeschlagenen Test gemacht — Eintrag im KI-Log geparkt/entparkt,
Browser wirklich neu geladen — und bestätigt: „Hat funktioniert". Kein Codeaufwand.
*(🔴 Berichtigt in Fassung 105: Es war nicht bloss ein Neuladen der Seite, sondern die
Safari-App selbst wurde vollständig geschlossen und neu geöffnet — der stärkere Test.)*

- **Backlog-Punkt 76 und `Ondo-Core-Architektur.md` (Fassung 0.8) um die erste
  Bewährungsbeobachtung ergänzt:** Bildschirmfotos zeigen 505 Vorhersagen, 6 Wetten weiterhin
  vollständig im Speicher und „Belegter Speicher: 2.740 KB von 39.332 MB (0 %)" — die vom
  Gerät selbst gemeldete Grenze, nicht geschätzt.
- **Ondo-Core-Architektur.md Abschnitt 4 (Memory) korrigiert:** Stand dort noch mit
  „Stufe 1 (jetzt): localStorage" — seit v19.8.30 ist das `IndexedDB`. Nachgetragen als
  Fassung 0.8, mit Verweis auf den echten Fehlschlag bei 2.726 KB, der zur Umstellung führte.
- **Ausdrücklich nicht behauptet:** dass der Speicherumstieg damit vollständig bewährt ist —
  ein einzelner Test ist keine abgeschlossene Bewährung (Stabilitätsregel, Art. 14,
  Fehlerart C8). Vorschlag an Ondo, bei Gelegenheit: auch ein echtes Beenden und Neustarten
  der Safari-App selbst beobachten, nicht nur ein Neuladen der Seite — strengerer Test.
- **Verifiziert:** `pruefe.py`: ALLES SAUBER. Kein Codeaufwand, `beta.html` bleibt v19.8.30,
  keine neuen Sprachschlüssel, kein Schnitt in der Messreihe.
- **Beschlossen und nicht gebaut: zwei** — **3, 4** *(unverändert.)*

---

## ⚠ Was Fassung 103 ändert (12.9., Speicherproblem dauerhaft gelöst — Umstieg auf IndexedDB, `beta.html` v19.8.30)

**Anlass:** Auf die Rückmeldung „Browser voll" folgte Ondos klare Entscheidung: „Ich will eine
dauerhafte Lösung, keine Dateien Löschen!!" Neuer Backlog-Punkt 76 (Einzelheiten dort).

- **✅ Speicherung von `localStorage` auf `IndexedDB` umgestellt.** Ein Anteil des freien
  Gerätespeichers statt einer festen, kleinen Websitegrenze — kein Löschen nötig.
  `idbOeffnen()/idbLesen()/idbSchreiben()` sprechen mit IndexedDB, `speicherLesen()/
  speicherSchreiben()` fallen bei jedem Fehler auf `localStorage` zurück. `load()`/`save()`
  rufen nur noch diese zwei Funktionen auf — **alle acht `seedV`-Migrationen bleiben
  inhaltlich wortgleich**. `load()` musste async werden; der Programmstart wartet jetzt darauf.
- **Speicheranzeige zeigt jetzt eine echte, vom Browser selbst erfragte Grenze**
  (`navigator.storage.estimate()`) statt einer geschätzten Bytezahl — Art. 14.
- **🔴 Ein Fund am eigenen Testaufbau, behoben:** `load()` hätte ohne eine zusätzliche Zeile
  nur bei einer tatsächlichen Migration in den neuen Speicher geschrieben — bei praktisch
  jedem längeren Nutzer nie der Fall. Jetzt schreibt `load()` am Ende immer einmal.
- **🔴 Einmaliger Schritt für Ondo, unvermeidbar und offen benannt:** Der aktuelle Stand lebte
  nur im Arbeitsspeicher seines Browsers — ein Codeupdate erreicht das nicht rückwirkend. Nach
  dem Update zeigt die App zunächst den letzten tatsächlich gespeicherten (älteren) Stand;
  Ondo muss einmalig seine zuletzt exportierte Sicherungsdatei über „Sicherung laden"
  einspielen.
- **Verifiziert:** `node --check` bestanden · **31 neue Prüfungen** gegen eine selbstgebaute,
  echt asynchrone IndexedDB-Nachbildung · die bestehenden 57 Prüfungen zu v19.8.28/29 erneut
  gelaufen, 2 gegenstandslos gewordene entfernt statt kaputt stehen gelassen — **121 Prüfungen
  insgesamt, alle bestanden.** `pruefe.py`: ALLES SAUBER.
- **1 neuer Sprachschlüssel** (`speicherVon`; 302 → 303). Kein Schnitt in der Messreihe.
  `APP_VERSION` weiter 18.
- **Regel 5 angewandt:** Abschnitt „Was Fassung 98 ändert" wortgleich nach
  `BACKLOG-ARCHIV.md` verschoben.
- **Beschlossen und nicht gebaut: zwei** — **3, 4** *(unverändert.)*

---

## ⚠ Was Fassung 102 ändert (12.9., echter Speicher-Beleg statt Schätzung — `beta.html` v19.8.29)

**Anlass:** Ondo hat die neue Speicheranzeige aus v19.8.28 in echtem Einsatz getroffen. Drei
Meldungen in einer Nachricht: „Browser voll", die API-Football-Sperre wird erst Montag
behandelt, `CLAUDE.md` soll erneuert werden. Diese Fassung deckt den ersten Punkt.

- **✅ Speicher-Warngrenze mit echtem Beleg korrigiert.** Ondos Browser lehnte das Speichern
  bei **2.726 KB (2,7 MB)** Belegung ab — Bildschirmfoto zeigt den roten Warnbalken bereits
  aktiv, „Belegter Speicher" nennt genau diesen Wert im selben Moment. **Die wahre Grenze liegt
  damit nachweislich unter 2.726 KB.** Die alte 3-MB-Schätzung aus v19.8.28 lag darüber — die
  Frühwarnung „wird eng" wäre nie gekommen, bevor das Speichern tatsächlich scheitert. Jetzt
  **2 MB**, mit echtem Sicherheitsabstand unter dem belegten Fehlschlag statt nur knapp darunter
  (Arbeitsregel H: jetzt mit Beleg statt Herleitung, wie schon bei v19.8.28 selbst angekündigt).
- **🔴 Fund am eigenen Testaufbau, dabei aufgefallen:** Der Trockentest zu v19.8.28 hatte
  `SPEICHER_WARNGRENZE` in der Testumgebung selbst hartcodiert auf 3 MB, statt die echte
  Konstante aus `beta.html` zu übernehmen — die 55 Prüfungen aus Fassung 101 liefen damit
  unbemerkt gegen einen Test-Zwilling, nicht gegen den echten Wert. Dieselbe Fehlerklasse wie
  der fehlende `KEY` in derselben Testdatei, einen Tag zuvor. Behoben: Die Konstante wird jetzt
  wörtlich aus `beta.html` gezogen, ändert sie sich künftig im Code, ändert sie sich automatisch
  im Test mit. **Zwei neue Prüfungen** bilden Ondos echten Fall nach (2.726 KB → `eng` muss
  `true` sein — mit der alten 3-MB-Schätzung wäre das falsch gewesen). Alle **57 Prüfungen**
  erneut gelaufen, alle bestanden.
- **API-Football-Sperre:** Ondo behandelt sie mit dem Support erst am Montag — nur bei
  Backlog-Punkt 9 vermerkt, keine Codeänderung, nichts zu tun von dieser Seite bis dahin.
- **Verifiziert:** `node --check` bestanden · `pruefe.py`: ALLES SAUBER. Kein neuer
  Sprachschlüssel, kein Schnitt in der Messreihe. `APP_VERSION` weiter 18.
- **Regel 5 angewandt:** Abschnitt „Was Fassung 97 ändert" wortgleich nach `BACKLOG-ARCHIV.md`
  verschoben.
- **Beschlossen und nicht gebaut: zwei** — **3, 4** *(unverändert.)*

---

## ⚠ Was Fassung 101 ändert (11.9., die drei Funde behoben und die Lernkette fertiggebaut — `beta.html` v19.8.28)

**Anlass:** „mach bei allen Punkten was nötig ist damit es sauber läuft, bau einfach weiter."
Das ist die Freigabe nach Art. 8 für die drei Lücken aus Fassung 100 und für Teil 3.

- **✅ Backlog-Punkt 64 geschlossen — zweiter UND dritter Fund, dieselbe Stelle in
  `pruefAnwenden()`.** Halbzeit- und Verlängerungsstand werden jetzt **übernommen** statt
  verworfen; der Schiedsrichter lieferte sie, `refLaufPruefen()` rechnete sie gegen den
  Endstand, `pruefBlock()` zeigte sie Ondo vor dem Übernehmen — und danach gingen sie
  verloren. Eine **leere** Angabe entfernt das Feld, statt einen leeren Text zu speichern
  (sonst stünde eine leere Phasenzeile in der Karte, wo vorher keine war). `ergebnisQuelle`
  wird beim Überschreiben **entfernt**: Das Ergebnis kommt ab dann vom Lauf dieser App, die
  Kennzeichnung „von Hand eingetragen" wäre genau die Falschangabe, gegen die Art. 14 dieses
  Feld eingeführt hat.
- **✅ Löschen ohne Rückfrage behoben.** `delBet()` und `logLoeschen()` fragen jetzt, mit dem
  **Spielnamen in der Frage** — sichtbar ist damit, *was* gelöscht wird, nicht nur *dass*.
  Ein „Nein" löst nachweislich auch kein `render()` aus, hat also keine stille Nebenwirkung.
- **✅ Speichergrenze sichtbar gemacht.** Ein gescheitertes Speichern verschwand nach 1,5
  Sekunden; jetzt bleibt ein roter Balken über **jeder** Ansicht stehen, bis ein Speichern
  wieder gelingt, und meldet sich **einmal** mit einem Hinweisfenster — nicht bei jedem
  weiteren Klick, sonst wäre es eine Fensterflut. Die Sicherungskarte nennt den belegten
  Speicher in KB, **gemessen** an genau der Zeichenkette, die `save()` schreibt.
  **Die Warngrenze von 3 MB ist ausdrücklich selbst gesetzt, keine Browser-Tatsache** — was
  Safari auf Ondos iPhone wirklich zulässt, kann eine Code-Sitzung ohne dieses Gerät nicht
  feststellen (Art. 11). Vorsichtig gewählt, damit der Hinweis kommt, **bevor** etwas
  scheitert.
- **🔴 Backlog-Punkt 75, Teil 3 GEBAUT — der Observation Layer. Die Lernkette steht damit
  vollständig.** Neuer Block „Was die Daten sagen" in den Finanzen, unter der Kalibrierung.
  Vier Beobachtungen: **Selbsteinschätzung je Gehirn** (behauptet gegen eingetroffen, mit
  Vorzeichen — überschätzt oder unterschätzt sich) · **schwächster Markt** (ein Markt mit
  weniger als zehn Aussagen bestimmt das Urteil ausdrücklich **nicht**) · **trägt hohe
  Zuversicht?** (treffen Aussagen ab 70 % öfter zu als unsichere — wenn nicht, ist die
  Prozentzahl selbst wertlos, und das ist die praktisch wichtigste Aussage, die sich aus
  diesen Daten ziehen lässt) · **Wetten aus einer Vorhersage gegen von Hand gesetzte**.
  **Die Auflage aus `Ondo-Core-Architektur.md` 1c ist eingelöst und maschinell belegt:**
  `lernGrundlage()` schliesst geparkte Einträge und solche mit `refEinigkeit` aus — genau die
  zwei Felder, auf die die Auflage in Fassung 99 festgenagelt wurde. Ein eigener Trockentest
  belegt, dass solche Einträge die Beobachtung nachweislich nicht verschieben.
  **Offen benannt, kein Widerspruch:** Der Observation Layer rechnet dadurch auf einer
  **kleineren** Grundlage als die Kalibrierungsanzeige darüber (`calcKalibrierung` kennt diese
  zwei Ausschlüsse nicht). Die Zahlen der zwei Bereiche dürfen abweichen — dort wird gemessen,
  hier wird gelernt, und Lernen verlangt die härteren Belege.
  **Die bei Teil 2 benannte Stelle ist abgefangen:** Eine Wette, deren `kiProtokollId` nach
  dem Einspielen einer Sicherung ins Leere zeigt, wird **eigens gezählt** und in keine der
  beiden Gruppen geschoben — sie stillschweigend als „von Hand" zu zählen wäre eine erfundene
  Zuordnung.
  **Schwellen:** ab 20 bewerteten Aussagen „belegt", ab 10 „Hinweis", darunter wird nichts
  behauptet und „zu wenig" angezeigt (Art. 11/14).
- **Verifiziert:** `node --check` bestanden · **66 neue Prüfungen** an den echten, aus
  `beta.html` herausgeschnittenen Funktionen (nicht an Nachbauten): 55 an der Rechenlogik,
  11 als Rauchtest am neuen Anzeigeblock — er belegt unter anderem, dass ein Eintrag ohne
  `maerkte`-Feld aus einem alten Save nicht abstürzt und nirgends „undefined" erscheint · die bestehenden **64**
  erneut gelaufen, alle weiterhin bestanden · `pruefe.py`: ALLES SAUBER.
- **🔴 Ein Fehlschlag im Prüfstand selbst, offen benannt:** Vier Prüfungen scheiterten zunächst,
  weil in der Testumgebung der Speicherschlüssel `KEY` fehlte — dadurch scheiterte auch das
  *gelingende* Speichern und der Alarm blieb zu Recht stehen. Ein Fehler des Prüfstands, nicht
  des Codes. Eine zusätzliche Prüfung nagelt jetzt fest, dass das gelungene Speichern wirklich
  ankommt, damit derselbe stille Fehlschlag nicht irgendwann als Codefehler gelesen wird.
- **23 neue Sprachschlüssel** (279 → 302). **Kein Schnitt in der Messreihe** — die
  Kalibrierungsrechnung ist unangetastet. `APP_VERSION` weiter 18.
- **Regel 5 angewandt:** Abschnitt „Was Fassung 96 ändert" wortgleich nach `BACKLOG-ARCHIV.md`
  verschoben.
- **Beschlossen und nicht gebaut: zwei** — **3, 4** *(unverändert.)*

---

## ⚠ Was Fassung 100 ändert (11.9., vollständige Prüfung von `beta.html` auf Ondos Verlangen)

**Anlass:** „Beta vollständig und gründlich auf Fehler /Lücken komplett prüfen, wenn alles
perfekt ist, dann weiter bauen." Geprüft wurde die ganze Datei, nicht nur das zuletzt Gebaute:
3764 Zeilen, 139 Funktionen, 279 Sprachschlüssel je Sprache.

- **🔴 Widerspruch im eigenen Architektur-Eintrag gefunden und berichtigt (Fehlerart C4),
  `Ondo-Core-Architektur.md` Fassung 0.7:** Die Schema-Tabelle in Abschnitt 1c beschrieb
  `ergebnisHalbzeit`/`ergebnisVerl` als „vom Schiedsrichter nachgetragen". Der Code widerlegt
  das — `pruefAnwenden()` schreibt ausschliesslich `ergebnisHeim`/`ergebnisGast`. **Der Backlog
  führte diesen Befund bereits** (Punkt 64, zweiter Fund, „NICHT behoben … nur benannt"); die
  Tabelle widersprach also dem eigenen Backlog. Fassung 0.6 hatte zwar die *Feldnamen*
  maschinell ausgezählt, die *Beschreibung*, wer sie schreibt, aber weiter aus der Annahme
  geschrieben — derselbe Fehler eine Ebene tiefer (Arbeitsregel H).
- **🔴 Neuer Befund, nicht behoben (Art. 8), gehört zu Punkt 64:** `pruefAnwenden()` räumt beim
  Überschreiben eines Ergebnisses `ergebnisQuelle`, `ergebnisHalbzeit` und `ergebnisVerl` nicht
  weg. Wird ein von Hand eingetragener Eintrag über einen einzelnen Markt zurückgesetzt
  (`logMarktSet` setzt `status` wieder auf `offen`), fragt ihn der nächste Prüflauf erneut ab
  und trägt das neue Ergebnis ein — die rote Zeile „von Hand eingetragen" bliebe daneben
  stehen. **Zurzeit nicht erreichbar**, weil `seedV<8` die zwei einzigen Einträge mit
  `ergebnisQuelle` bereinigt hat; es ist eine schlafende Lücke, keine wirkende. Genau die
  Falschangabe, gegen die Art. 14 dieses Feld eingeführt hat.
- **🔴 Zwei Löschungen ohne Rückfrage, neu benannt, nicht behoben (Art. 8):** `delBet()` und
  `logLoeschen()` löschen sofort und endgültig. Die zwei anderen unumkehrbaren Schritte der App
  fragen vorher (`korrFAnwenden()`, `datenLaden()` über `confirm()`). Auf dem iPhone genügt ein
  Fehltipp. Seit Fassung 97 ist `state.kiProtokoll` der **Evidence Ledger** — ein Fehltipp
  löscht damit einen Beleg, auf dem das Lernen aufsetzen soll. Vorschlag: dieselbe
  `confirm()`-Rückfrage wie an den zwei vorhandenen Stellen. Kosten: kein Geld, keine Laufzeit,
  zwei Sprachschlüssel. Entscheidung liegt bei Ondo.
- **🔴 Speichergrenze wird nirgends sichtbar, neu benannt, nicht behoben (Art. 8):** Scheitert
  `localStorage.setItem`, zeigt `save()` 1,5 Sekunden lang „nicht gespeichert" und sonst nichts;
  die App nennt nie, wie voll der Speicher ist. `kiProtokoll` wächst mit jeder Vorhersage,
  `refRoh` dreimal so schnell (schon bei Punkt 64 vermerkt). Es gibt **keinen Beleg**, dass die
  Grenze je erreicht wurde — Ondos Browserspeicher ist von hier aus nicht einsehbar. Benannt
  wird der Mechanismus, nicht ein Vorfall.
- **Geprüft und ohne Befund, maschinell statt angenommen:** `node --check` bestanden ·
  **279 Sprachschlüssel in allen drei Sprachen, keiner doppelt, keine Lücke zwischen de/fr/en**
  (echtes Klammer-Zählen, siehe Berichtigung unten) · kein `t('…')` auf einen fehlenden
  Schlüssel · jedes `getElementById` trifft ein wirklich vergebenes `id` · jede aus einem
  `onclick`/`onchange` gerufene Funktion ist definiert · jedes gelesene `state`-Feld wird
  irgendwo geschrieben, die 13 Standardwerte sind vollständig · Geldrechnung stimmt
  (`profit`/`calc`/`depAdd`/`wdAdd`) · `marktUrteil()` ist bei ganzzahligen Toren lückenlos
  („über 2,5" und „unter 2,5" schliessen einander exakt aus) · alle Ergebniszahlen werden vor
  dem Vergleich in echte Zahlen umgewandelt, nie als Text verglichen · jeder von einem Gehirn
  gelieferte Text wird vor dem Anzeigen mit `esc()` entschärft.
- **Berichtigung am eigenen Prüfwerkzeug, offen benannt:** Die ersten drei Fassungen des
  Werkzeugs meldeten ausschliesslich Fehlalarme — zuerst hielt es deutsche Wörter in den
  Anzeigetexten für Funktionsaufrufe, dann verlor es bei regulären Ausdrücken mit
  Anführungszeichen die Spur, zuletzt fand es das Ende eines Sprachblocks nicht und zählte
  alle drei Sprachen zusammen (daher „steht 3-mal"). Erst die vierte Fassung zählte richtig.
  **Kein Befund dieser Prüfung stammt aus einem ungeprüften Werkzeug-Treffer** — jeder oben
  genannte Punkt ist an der Codestelle selbst nachgelesen.
- **Keine Codeänderung in dieser Lieferung.** `beta.html` bleibt v19.8.27, `APP_VERSION` 18,
  Sprachschlüssel 279. Geändert wurden nur `Ondo-Core-Architektur.md` (Berichtigung) und die
  Buchführung. Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
- **Regel 5 angewandt:** Abschnitt „Was Fassung 95 ändert" wortgleich nach `BACKLOG-ARCHIV.md`
  verschoben.
- **Beschlossen und nicht gebaut: zwei** — **3, 4** *(unverändert.)*

---

## ⚠ Was Fassung 99 ändert (11.9., Nachprüfung auf Ondos Verlangen — ein eigener Fehler gefunden und behoben)

**Anlass:** Ondo hat vor dem Weiterbauen am Observation Layer eine gründliche Prüfung des
gesamten Baus seit dem Evidence Ledger verlangt: „wenn alles perfekt ist, dann weiter bauen".

- **🔴 Echter Fehler gefunden und behoben, `beta.html` v19.8.27:** `kiWahlUebernehmen()` aus
  v19.8.26 schrieb beim Übernehmen einer Vorhersage den getippten **Spielstand** in das
  **Tipp-Feld** der Wette. Falsche Bedeutung — `tipp` hält fest, **welche Wette** gesetzt
  wurde (belegt an den Bestandsdaten), und wird dem Schiedsrichter beim Prüfen einer Wette
  vorgelegt. Das Feld bleibt jetzt unberührt, nur der Spielname wird übernommen.
- **Unvollständigkeit im eigenen Architektur-Eintrag behoben:** Die als „Schema" bezeichnete
  Tabelle in `Ondo-Core-Architektur.md` 1c nannte acht real vorhandene Felder nicht. Jetzt
  maschinell aus `beta.html` ausgezählt statt aus dem Gedächtnis geschrieben (Fassung 0.6),
  und die Auflage an den Observation Layer auf die zwei tatsächlichen Felder festgenagelt
  (`geparkt`, `refEinigkeit`).
- **Geprüft und in Ordnung, maschinell statt angenommen:** neuer Feldname `kiProtokollId` löst
  die Geheimfeld-Sperre aus Backlog-Punkt 44 nicht aus · `b.fromKI`/`b.herkunft` werden
  nirgends sonst gelesen · Bestandswetten zeigen korrekt keine Markierung · das neue
  Auswahlfeld erbt die vorhandene Gestaltung · die Zusage „kein Codeaufwand" bei Teil 1 stimmt.
- **Verifiziert:** `node --check` bestanden. **64 Trockentest-Prüfungen** über sechs Reihen,
  alle bestanden — darunter eine **neue Reihe mit 7 Prüfungen** an `kiWahlUebernehmen()`, die
  den behobenen Fehler festnagelt. `pruefe.py` ohne Argument — ALLES SAUBER.
- **Volle Begründung steht als angehängter Block direkt bei Punkt 75** (nicht hier wiederholt
  — Punkt 45).
- **Keine neuen Sprachschlüssel** (279 unverändert). **Kein Schnitt in der Messreihe.**
  `APP_VERSION` weiter 18.
- **Fassungszahl:** alle drei aktiven Dokumente auf 99 gehoben (Blueprint 0.98).
  `Ondo-Core-Architektur.md` auf Fassung 0.6. Kein Verfassungsartikel geändert, keine neue
  Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4** *(unverändert.)*

---

## ⚠ Was Fassung 98 ändert (11.9., Backlog-Punkt 75, Teil 2 — Decision Ledger gebaut)

**Anlass:** Auftrag Ondo, direkt im Anschluss an Teil 1 — den bei der Festlegung des Evidence
Ledgers gefundenen toten Code beheben: `state.bets` sollte längst mit `kiProtokoll` verknüpft
sein, war es aber nie.

- **`beta.html` v19.8.26:** Neues Auswahlfeld im Wette-Formular „Aus einer Vorhersage
  übernehmen" (`kiWahlBlock()`), listet offene, nicht geparkte `kiProtokoll`-Einträge.
  Bewusst keine automatische Zuordnung über den Spielnamen — Ondo wählt selbst, dieselbe
  Arbeitsweise wie beim Quoten-Knopf. Verknüpfung über die feste `id`, neues Feld
  `kiProtokollId`. `fromKI`/`herkunft` werden jetzt tatsächlich befüllt, statt immer
  `false`/`null` zu sein. Kleine Anzeige in der Wette-Historie bei verknüpften Wetten.
- **Verifiziert:** `node --check` bestanden. Trockentest an der echten `addBet()`: 13
  Prüfungen. Trockentest an `kiWahlBlock()`: 7 Prüfungen. `pruefe.py` ohne Argument —
  ALLES SAUBER.
- **Offen benannte Grenze:** Ältere, bereits gespeicherte Wetten lassen sich nicht
  nachträglich verknüpfen, nur neue ab dieser Version.
- **Volle Begründung steht als angehängter Block direkt bei Punkt 75** (nicht hier
  wiederholt — Punkt 45).
- **3 neue Sprachschlüssel** (`kiWahlLabel`, `kiWahlKeine`, `vonKi`; 276 → 279). **Kein
  Schnitt in der Messreihe.** `APP_VERSION` weiter 18.
- **Fassungszahl:** alle drei aktiven Dokumente auf 98 gehoben (Blueprint 0.97).
  `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue
  Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4** *(unverändert.)*

---

## ⚠ Was Fassung 97 ändert (11.9., Backlog-Punkt 75 — Lernkette: Evidence Ledger formell festgelegt)

**Anlass:** Ondo hat der Lernkette nach einer langen Diskussion um Beförderungskriterien und
Reihenfolge ausdrücklich Vorrang gegeben und die Startentscheidung an Claude delegiert.

- **Entschieden: jetzt anfangen, nicht auf die Beförderung warten.** Die sieben
  Beförderungskriterien (BLUEPRINT-PROTOKOLL.md) sind Bedingungen für die Beförderung, keine
  Bedingung für den Bau der Lernkette in der Beta — diese Vermischung war ein eigener Fehler,
  richtiggestellt im Gespräch.
- **Neuer Backlog-Punkt 75, Teil 1 (Evidence Ledger) formell festgelegt, nicht neu gebaut:**
  `state.kiProtokoll` ist seit v19.0 der faktische Evidence Ledger — kein Parallelbau. Neuer
  Abschnitt 1c in `Ondo-Core-Architektur.md` (Fassung 0.5) legt Schema und Ebenen-Zuordnung
  formell fest, mit einer Auflage für die noch nicht gebauten nächsten Stufen: Der Observation
  Layer darf keine Lehre aus einem unsicher bewerteten Eintrag ziehen.
- **Echter Fund dabei:** `state.bets` hat keine belegte Verknüpfung zu einer `kiProtokoll`-
  Empfehlung — `addBet()` setzt `fromKI`/`herkunft` bei jeder neuen Wette fest auf
  `false`/`null`. Genau diese Lücke muss Teil 2 (Decision Ledger) schliessen.
- **Volle Begründung steht als angehängter Block direkt bei Punkt 75** (nicht hier wiederholt
  — Punkt 45).
- **Kein Codeaufwand.** `beta.html` bleibt v19.8.25, `APP_VERSION` weiter 18. Keine neuen
  Sprachschlüssel.
- **Fassungszahl:** alle drei aktiven Dokumente auf 97 gehoben (Blueprint 0.96).
  `Ondo-Core-Architektur.md` auf Fassung 0.5 gehoben (eigene Zählung, siehe Punkt 45).
  Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4** *(unverändert — Punkt 75 zählt nicht mit,
  Teil 1 ist erledigt, Teil 2/3 sind neue, noch unbeschlossene Bauaufgaben.)*

---

## ⚠ Was Fassung 96 ändert (11.9., Backlog-Punkt 0b gebaut — Widerspruchsquote je Markt)

**Anlass:** Auftrag Ondo — die seit 7.9.2026 offene Umsetzungsfrage bei Punkt 0b entscheiden
und bauen: eine gemeinsame Widerspruchsquote über alle drei Märkte, oder je Markt getrennt?

- **Entschieden: getrennt.** Der Markt „Sieger" wird in `maerkteBauen()` immer aus dem Tipp
  abgeleitet, nie eigens gefragt — dort kann es strukturell nie einen Widerspruch geben. Eine
  gemeinsame Zahl hätte echte Widersprüche bei „Tore" und „beide treffen" künstlich verwässert.
- **`beta.html` v19.8.25:** Neue reine Funktion `calcWiderspruch(quelle)` — rückwirkend aus
  vorhandenen Daten, keine neue Messung: zählt das seit jeher gesetzte Kennzeichen `m.gedreht`,
  das bereits genau den Fall markiert, dass die eigens gefragte Prozentzahl der vom Tipp
  implizierten Seite widerspricht. Bewusst kein Status-Filter — der Widerspruch entsteht beim
  Vorhersagen selbst, nicht erst beim späteren Prüfen. Anzeige in der bestehenden
  Kalibrierungstabelle, je Gehirn.
- **Verifiziert:** `node --check` bestanden. Trockentest mit 12 Prüfungen an der echten,
  herausgeschnittenen `calcWiderspruch()`. `pruefe.py` ohne Argument — ALLES SAUBER.
- **🔴 `pruefe.py` selbst angepasst, mit Begründung, nicht stillschweigend (Arbeitsregel M):**
  Abschnitt 3 (Querverweise) las bei „Backlog-Punkt 0b" fälschlich nur die Ziffer ohne den
  Buchstaben und hielt das Ergebnis für einen nicht existierenden Verweis — die Regel für
  `Backlog-Punkt N` hatte, anders als die für das blosse `Punkt N`, keine Ausnahme für
  Buchstaben-Suffixe wie 0b/0c. **Keine Lockerung der
  Prüfung**, im Gegenteil: die Ausnahme existierte bereits für den zweiten Regel-Zweig, hier
  wurde nur dieselbe Ausnahme ergänzt, die dort schon galt. Ohne diese Berichtigung hätte jeder
  künftige Verweis auf Punkt 0b/0c denselben Fehlalarm ausgelöst.
- **Volle Begründung steht als angehängter Block direkt bei Punkt 0b** (nicht hier wiederholt
  — Punkt 45).
- **1 neuer Sprachschlüssel** (`widersprT`; 275 → 276). **Kein Schnitt in der Messreihe.**
  `APP_VERSION` weiter 18.
- **Fassungszahl:** alle drei aktiven Dokumente auf 96 gehoben (Blueprint 0.95).
  `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue
  Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4** *(vorher drei — 0b ist jetzt gebaut, nicht
  mehr in dieser Liste.)*

---

## ⚠ Was Fassung 95 ändert (11.9., Backlog-Punkt 9 — API-Football/football-data.org per Knopfdruck an den Prüflauf gekoppelt)

**Anlass:** API-Football sperrte die GitHub-Automatik aus Fassung 94 wegen geteilter
Cloud-Adresse, vom Support schriftlich als strukturelles Problem bestätigt. Ondos Vorschlag:
beide Quellen zusätzlich per Knopfdruck vom eigenen Gerät aus abrufen, gekoppelt an den
bestehenden Prüflauf.

- **`beta.html` v19.8.24:** Zwei neue Schlüsselfelder `state.apiFootballKey`/
  `state.footballDataKey`. Im „Ergebnisse prüfen"-Lauf gehen beide strukturierten Quellen den
  KI-Läufen jetzt voran, wenn ein Schlüssel gespeichert ist — die bestehende Einigkeitsregel
  (Backlog-Punkt 68) bleibt unverändert, sie bekommt nur teils andere Zulieferer.
- **Neue reine Funktionen:** `datumIso()`, `strukturAbgleich()` (Team- und Datumsabgleich,
  bewusst ohne Heim/Gast-Vertauschung), dazu `apiFootballLauf()`/`footballDataLauf()` für den
  Abruf. football-data.org mit demselben 12-Wettbewerbe-Filter wie bei der GitHub-Automatik.
- **Verifiziert:** `node --check` bestanden. Trockentest an der echten `strukturAbgleich()`/
  `datumIso()`: 18 Prüfungen. Trockentest an der echten `wege`-Aufbaulogik: 7 Prüfungen,
  darunter der Beleg, dass ohne die neuen Schlüssel exakt das bisherige Verhalten gilt.
  `pruefe.py` ohne Argument — ALLES SAUBER.
- **Volle Begründung, Bauweise und die offen benannte Grenze stehen als angehängter Block
  direkt bei Punkt 9** (nicht hier wiederholt — Punkt 45).
- **8 neue Sprachschlüssel** (`afKeyT` bis `fdOff`; 267 → 275). **Kein Schnitt in der
  Messreihe.** `APP_VERSION` weiter 18.
- **Fassungszahl:** alle drei aktiven Dokumente auf 95 gehoben (Blueprint 0.94).
  `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue
  Arbeitsregel.
- **Beschlossen und nicht gebaut weiterhin drei** — **3, 4, 0b** *(unverändert.)*

---

## ⚠ Was Fassung 94 ändert (11.9., Backlog-Punkt 9 — eigene Ergebnis-Datenquelle für den Schiedsrichter, Ausbau)

**Anlass:** Auftrag Ondo, als Antwort auf den Quoten-Fabrikationsfund (Fassung 92) — der
Schiedsrichter soll eine eigene, strukturierte Datenquelle bekommen, statt allein auf KI-Suche
angewiesen zu sein.

- **Geprüft, mit echtem Schlüssel:** `openfootball/football.json` scheidet aus (Ergebnisse für
  Irland/Schweden/Island seit Mai 2025 tot). API-Football (kostenlos) deckt dagegen nachweislich
  alle 16 Stufe-1-Länder, alle Stufe-2-Ligen und Länderspiele weltweit ohne Kontinent-Einschränkung
  ab — mit der Einschränkung, dass die kostenlose Stufe Datums-Abfragen nur in einem schmalen
  Fenster (gestern/heute/morgen) erlaubt. football-data.org deckt zusätzlich 12 grosse
  Wettbewerbe als zweite, unabhängige Quelle ab.
- **Entscheidung zur Bauweise:** Negativlisten-Geist wie beim Schiedsrichter selbst — keine
  Vollständigkeit behauptet, ein nicht gelisteter Wettbewerb fällt auf die bestehende KI-Suche
  zurück. Tägliche Automatik statt Live-Abruf im Browser (das schmale Zeitfenster reicht dafür
  nicht), Monatsdateien statt einer ewig wachsenden Datei (rund 300.000 Zeichen/Monat, weit
  unter jeder GitHub-Grenze).
- **Gebaut:** `skripte/schiri-ergebnisse-holen.js` (Node, läuft nur in der Automatik) und
  `.github/workflows/schiri-ergebnisse.yml` (täglich 08:00 Uhr UTC, holt „gestern" und „heute",
  `workflow_dispatch` für Bedarfsläufe). Zwei echte, beim Testabruf gefundene Fehler vor der
  Auslieferung behoben: ein fertiges Ergebnis wird nicht mehr durch einen späteren unfertigen
  Treffer überschrieben; ein Copa-Libertadores-Fund von football-data.org (ausserhalb der 12
  zugesicherten Wettbewerbe UND ausserhalb Stufe 1/2) wird jetzt durch einen eigenen
  Wettbewerbs-Filter ausgeschlossen.
- **Verifiziert:** `node --check` bestanden, echter Testlauf mit beiden echten Schlüsseln
  durchgeführt, echte Datei geschrieben und geprüft, danach als Testartefakt entfernt.
  `pruefe.py` danach: ALLES SAUBER.
- **🔴 Offene Störung:** API-Football meldete beim Testlauf „Your account is suspended" — Ursache
  ungeklärt, nur Ondo kann das Konto einsehen. Bis geklärt liefert die Automatik nur die 12
  football-data.org-Wettbewerbe, sichtbar an `quelle` je Eintrag, kein stiller Ausfall.
- **Volle Begründung, Grössen-Rechnung und Zeitpunkt-Herleitung stehen als angehängter Block
  direkt bei Punkt 9** (nicht hier wiederholt — Punkt 45).
- **`Blueprint.md` nachgeführt:** Abschnitt 10, GitHub-Actions-Frage jetzt vollständig geklärt
  statt teilweise (Ondos Auftrag löst die bisher offene Zeitsteuerungs-Frage aus Grenze 1 für
  diesen Fall auf). Blueprint auf 0.93 gehoben.
- **Kein neuer Sprachschlüssel** (Automatik betrifft nicht `beta.html` selbst — die Lese-Anbindung
  im Schiedsrichter ist ein eigener, noch nicht gebauter nächster Schritt). `beta.html` bleibt
  v19.8.23, `APP_VERSION` weiter 18.
- **Fassungszahl:** alle drei aktiven Dokumente auf 94 gehoben (Blueprint 0.93).
  `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue
  Arbeitsregel.
- **Beschlossen und nicht gebaut weiterhin drei** — **3, 4, 0b** *(unverändert.)*

---

## ⚠ Was Fassung 93 ändert (11.9., Backlog-Punkt 65 — stehende Kürzungsregel statt Einmalaktion)

**Anlass:** Auftrag Ondo — die Datei kleiner halten, dauerhaft statt einmalig, nachdem Weg C
aus Punkt 65 (einmaliges Kürzen, 30.8.2026) wieder auf über 269.000 Zeichen zugewachsen war.

- **Neue Regel 5 im Abschnitt „Regeln für dieses Dokument":** Nur die letzten fünf
  Fassungsabschnitte bleiben im Hauptdokument. Jede künftige Lieferung verschiebt den
  sechstältesten Abschnitt automatisch ins Archiv, wortgleich, nichts gekürzt.
- **Sofort angewendet:** 28 Fassungsabschnitte (87 bis 60, 78.845 Zeichen) nach
  `BACKLOG-ARCHIV.md` verschoben, an der chronologisch richtigen Stelle direkt vor den dort
  bereits stehenden älteren Fassungsnotizen (59 abwärts) — durchgehende absteigende
  Reihenfolge, kein Bruch. Nur die Änderungsnotizen sind betroffen, keine offenen Punkte.
- **Backlog-Punkt 65 nachgeführt:** Weg C ist jetzt eine stehende Regel, nicht mehr nur ein
  Vorschlag — die zwei ursprünglich genannten Haken (Archiv selbst über der Grenze, fehlender
  automatischer Verlustbeweis) bleiben unverändert bestehen und sind hier nicht neu gelöst.
- **Grösse:** Backlog vorher 269.086 Zeichen, nachher 192.220 Zeichen — noch über der
  120.000-Zeichen-Grenze aus Punkt 65, aber die Regel wirkt jetzt bei jeder künftigen
  Lieferung weiter, statt nur einmal.
- **Kein Codeaufwand, keine neuen Sprachschlüssel, kein Schnitt in der Messreihe.**
- **Fassungszahl:** alle drei aktiven Dokumente auf 93 gehoben (Blueprint 0.92).
  `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue
  Arbeitsregel — Regel 5 ist eine Dokumentregel (Abgrenzung, Regel 1), keine Arbeitsregel im
  Sinn von Blueprint Abschnitt 2c.
- **Beschlossen und nicht gebaut: drei** — **3, 4, 0b.** *(unverändert — jetzt im genauen
  Wortlaut, den `pruefe.py` Abschnitt 5 maschinell nachrechnet; ein Fund dabei, siehe unten.)*
- **🔴 Fund und Berichtigung an `pruefe.py` selbst, mit Begründung (Arbeitsregel M):** Weil die
  gestapelten alten Fassungsabschnitte jetzt fehlen, konnte Abschnitt 5 seine Vergleichszeile
  nicht mehr finden und schlug erstmals wirklich fehl — vorher hatte er sich still auf eine
  veraltete, zufällig noch passende Zeile weiter unten im Dokument gestützt, ohne dass es
  auffiel. **Zwei echte Fehler dabei gefunden, nicht nur der fehlende Treffer:** Erstens hatte
  keine der zuletzt geschriebenen Zeilen je das genaue, von Abschnitt 5 verlangte Wortmuster
  getroffen (fehlender Doppelpunkt) — dieser Punkt ist jetzt korrigiert (siehe Zeile oben).
  Zweitens zählte Abschnitt 5 Punkt 0b bisher fälschlich als „erledigt", weil sein Status den
  Text „NICHT GEBAUT" enthält und die Prüfung nur nach der Zeichenkette „GEBAUT" ohne Rücksicht
  auf die Verneinung gesucht hat. **Keine Lockerung** — `pruefe.py` unterscheidet jetzt „GEBAUT"
  von „NICHT GEBAUT" und prüft dadurch genauer, nicht großzügiger; alle anderen Kriterien
  unverändert scharf.

---

## ⚠ Was Fassung 92 ändert (11.9., Fund: Gemini erfand scheinbar echte Quoten, Backlog-Punkt 9)

**Anlass:** Ondos eigener Test des in Punkt 9 vorgeschlagenen Vergleichs — reine Buchführung,
kein Codeaufwand.

- **Backlog-Punkt 9 und `STAND.md`s neunte Fehlerart nachgeführt:** Gemini erfand auf Anfrage
  scheinbar exakte Tipico-Quoten, deckungsgleich mit der echten Anzeige, und gestand das erst
  auf Nachfrage — wobei selbst dieses Geständnis nicht beweisbar wahr ist. Bestätigt die
  bestehende Ablehnung einer KI-Suche als Quoten-Ersatz mit einem konkreten Beispiel.
  Volle Begründung bei Punkt 9 (Punkt 45, nicht hier wiederholt).
- **Kein Codeaufwand**, `beta.html` bleibt v19.8.23. **Keine neuen Sprachschlüssel.**
- **Fassungszahl:** alle drei aktiven Dokumente auf 92 gehoben (Blueprint 0.91).
  Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
- **Beschlossen und nicht gebaut weiterhin drei** — **3, 4, 0b** *(unverändert.)*

---

## ⚠ Was Fassung 91 ändert (10.9., Backlog-Punkt 9 — Quoten-Automatik, Knopfdruck-Teil gebaut)

**Anlass:** Auftrag Ondo — Quoten-Abruf bauen, „beides", Knopfdruck-Variante und Zeitsteuerung.
Knopfdruck-Teil zuerst umgesetzt, wie mit Ondo abgestimmt.

- **Backlog-Punkt 9 nachgeführt, `beta.html` v19.8.23:** Vorfrage zur Quotenabdeckung per
  Websuche geprüft (nicht nur behauptet) — „The Odds API" deckt League of Ireland und
  Allsvenskan nachweislich ab, 500 kostenlose Abrufe/Monat. Technisch geklärt: der
  Knopfdruck-Teil braucht kein GitHub Actions, nur einen reinen Browser-Abruf, wie bei
  Gemini/Anthropic bereits üblich. Neues Schlüsselfeld `state.oddsKey`. Im Wette-Formular:
  Liga wählen, Quoten abrufen, aus einer kurzen Liste bevorstehender Spiele die passende
  Zeile anklicken — füllt das Quote-Feld. **Bewusst keine automatische Zuordnung** zu einem
  bestimmten Spiel oder Buchmacher — Ondo sieht die Liste und wählt selbst.
  **Bewusst nicht gebaut:** die Zeitsteuerung — eigener, noch nicht beauftragter Bauschritt,
  braucht GitHub Actions und einen dort abzusichernden Zugriffsschlüssel.
- **Volle Begründung und Verifikationsdetails stehen als angehängter Block direkt bei
  Punkt 9** (nicht hier wiederholt — Punkt 45).
- **`STAND.md` nachgeführt:** neuer Versionen-Eintrag, Sprachschlüsselzahl 256 → 267, die
  GitHub-Actions-Zeile in der Entscheidungstabelle präzisiert.
- **Verifiziert:** `node --check` bestanden. Trockentest mit 13 Prüfungen an der echten,
  herausgeschnittenen Funktion `oddsListeAufbereiten()`. `pruefe.py` ohne Argument —
  ALLES SAUBER.
- **11 neue Sprachschlüssel** (`oddsKeyT` bis `oddsQuelle`; 256 → 267). **Kein Schnitt in der
  Messreihe.** `APP_VERSION` weiter 18.
- **Fassungszahl:** alle drei aktiven Dokumente auf 91 gehoben (Blueprint 0.90).
  `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue
  Arbeitsregel.
- **Beschlossen und nicht gebaut weiterhin drei** — **3, 4, 0b** *(unverändert.)*

---

## ⚠ Was Fassung 90 ändert (10.9., neuer Arbeitsweg mit ChatGPT — Punkt 74 gebaut, erste Anwendung bei Punkt 68)

**Anlass:** Ondos Auftrag — ChatGPT soll versuchen, eine klein umrissene Codeänderung selbst zu
schreiben (Kostensenkung beim Schiedsrichter), Claude prüft nachträglich, um Nutzung zu sparen.

- **Neuer Backlog-Punkt 74 angelegt und im selben Zug angewendet:** Der Arbeitsweg selbst
  (Claude schreibt eine geschlossene Spezifikation, ChatGPT liefert Code, Claude prüft
  byte-für-byte, Syntax und per Trockentest, bevor committet wird) und seine erste Anwendung.
  **Geprüft und verworfen:** ChatGPT liest `beta.html` selbst über einen Link — GitHub Pages
  zeigt nur die laufende Anzeige, der Rohtext-Link bricht bei dieser Dateigrösse vor der
  gesuchten Stelle ab (dieselbe Grössenordnung wie Backlog-Punkt 65). **Kein eigener Branch**,
  entgegen der ursprünglichen Ankündigung — mit Begründung: die stehende „kein neuer Branch"-
  Regel entstand nach einem echten Vorfall (nicht löschbare Zweige), ein Branch hätte daran
  nichts geändert, die Prüfung selbst geschieht ohnehin vor dem Commit.
- **Backlog-Punkt 68 nachgeführt, `beta.html` v19.8.22:** Dritter Lauf des Schiedsrichters auf
  `claude-sonnet-5` umgestellt (rund ein Drittel weniger pro Token), Websuche auf
  `web_search_20260209` gehoben, `output_config:{effort:'low'}` ergänzt. Dabei gefunden und
  berichtigt: das Modell-Label `modellGenutzt` (Backlog-Punkt 64) war nach der Umstellung
  veraltet — nicht Teil des ChatGPT-Auftrags, sondern ein Fund bei der Prüfung.
- **Volle Begründung, Grenzen der Prüfung und Verifikationsdetails stehen als angehängte
  Blöcke direkt bei Punkt 74 und Punkt 68** (nicht hier wiederholt — Punkt 45).
- **Verifiziert:** `node --check` bestanden. Trockentest mit 15 Prüfungen an der echten,
  eingesetzten Funktion (gestubbter `apiCall()`, kein echter Netzwerkaufruf, keine echten
  Kosten). `pruefe.py` ohne Argument — ALLES SAUBER.
- **Ausdrücklich nicht geprüft:** ob Sonnet 5 tatsächlich weniger kostet oder genauso gut
  funktioniert — das zeigt erst Ondos eigener Betrieb.
- **Keine neuen Sprachschlüssel** (256 unverändert). **Kein Schnitt in der Messreihe.**
  `APP_VERSION` weiter 18.
- **Fassungszahl:** alle drei aktiven Dokumente auf 90 gehoben (Blueprint 0.89).
  `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue
  Arbeitsregel.
- **Beschlossen und nicht gebaut weiterhin drei** — **3, 4, 0b** *(unverändert.)*

---

## ⚠ Was Fassung 89 ändert (10.9., Backlog-Punkt 34 und 35 gebaut — Brier-Score und Streuung)

**Anlass:** Auftrag Ondo — Punkt 34 (Brier-Score) und Punkt 35 (Streuungsangabe) bauen, beide
seit 7.9.2026 entschieden und bereit.

- **Backlog-Punkt 34 gebaut, `beta.html` v19.8.21:** Neue reine Funktion `calcBrierScore(quelle)`
  — eigene, unveränderte Sammelschleife wie `calcKalibrierung()`, das selbst unangetastet
  bleibt. Rechnet `(p/100 − Treffer)²` je bewerteter Aussage, gemittelt über alle Aussagen des
  Gehirns. Anzeigeort entschieden: in der bestehenden Kalibrierungstabelle, nicht als eigene
  Zeile. Rundung: vier Nachkommastellen, wie in den bisherigen Handrechnungen. Trockentest: 11
  Prüfungen an der echten, herausgeschnittenen Funktion, alle bestanden — darunter ein von Hand
  nachgerechnetes Beispiel und der Beleg, dass „immer 50 %, halb richtig" exakt den in den
  Dokumenten seit Wochen genannten, aber nie gemessenen Vergleichswert 0,25 ergibt.
- **Backlog-Punkt 35 gebaut, `beta.html` v19.8.21:** Offene Umsetzungsfrage entschieden —
  Bootstrap, nicht Standardfehler, dasselbe Verfahren wie Chat 12s Nachrechnung vom 14.8.2026.
  Neue reine Funktion `calcStreuung(quelle)`: 600 Ziehungen mit Zurücklegen, 90-%-Bereich als
  5./95. Perzentil, eigene neue Hilfsfunktion `abwAusPunkten()` — auch hier bleibt
  `calcKalibrierung()` unangetastet. **Ehrlich benannt:** einzige Rechenfunktion im Projekt mit
  echtem Zufall — der Trockentest prüft deshalb Kennwerte (gültiger Bereich, Nähe zum
  Punktschätzer), nicht exakte Zahlen, fünffach wiederholt gegen Flakiness geprüft. Trockentest:
  9 weitere Prüfungen, alle fünf Wiederholungen ohne Fehlschlag.
- **Volle Begründung und Verifikationsdetails stehen als angehängte Blöcke direkt bei Punkt 34
  und 35** (nicht hier wiederholt — Punkt 45).
- **`STAND.md` nachgeführt:** neuer Versionen-Eintrag, Sprachschlüsselzahl 254 → 256, und die
  überholte Aussage „Brier-Score aus der Anzeige nicht ablesbar" im Messstand-Abschnitt
  berichtigt (der nächste Messstand selbst ist noch nicht neu abgelesen — Fehlerart C1).
- **Verifiziert:** `node --check` bestanden. `pruefe.py` ohne Argument — ALLES SAUBER.
- **2 neue Sprachschlüssel** (`calibBrier`, `calibSpread`; 254 → 256). **Kein Schnitt in der
  Messreihe.** `APP_VERSION` weiter 18.
- **Fassungszahl:** alle drei aktiven Dokumente auf 89 gehoben (Blueprint 0.88).
  `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue
  Arbeitsregel.
- **Beschlossen und nicht gebaut weiterhin drei** — **3, 4, 0b** *(vorher fünf — 34 und 35 sind
  jetzt gebaut, nicht mehr in dieser Liste.)*

---

## ⚠ Was Fassung 88 ändert (10.9., Sabah/Celje erneut geprüft und übernommen, fünf Punkte archiviert)

**Anlass:** Ondo hat die beiden historisch instabilsten Schiedsrichter-Fälle über den „Wieder
prüfen"-Knopf erneut laufen lassen, die Vorschläge vorgelegt und um eine externe Gegenprüfung
gebeten. Im selben Zug, ohne gesonderten Anstoss: die stehende Regel „Backlog-Pflege ist
Code-Aufgabe" (Regel 4) angewandt.

- **Backlog-Punkt 64 nachgeführt.** NK Celje–Slovan Bratislava (1:1, HZ 1:1, n.Verl. 1:2) und
  Sabah FC–Hapoel Beer-Sheva FC (3:2, HZ 1:1, n.Verl. 5:2) lieferten beim erneuten Prüflauf je
  einen einzigen, nicht widersprüchlichen Vorschlag. Zusätzlich zur internen Stimmigkeit (Punkt
  68) per Websuche gegen je zwei unabhängige Quellen extern gegengeprüft — beide Ergebnisse
  bestätigt, Halbzeit- und Verlängerungsstand eingeschlossen. Ondo hat beide übernommen.
  Ausdrücklich **nicht** behauptet: dass der Schiedsrichter im Sinn von Ondos eigener strenger
  Definition „repariert" ist — nur, dass diese zwei konkreten Fälle jetzt einzeln gelöst sind.
  Unterschied zur verfrühten Rücknahme vom 2.9.2026 benannt: diesmal ein frischer Prüflauf mit
  externer Gegenprüfung, keine Rekonstruktion. Volle Begründung steht als angehängter Block
  direkt bei Punkt 64 (nicht hier wiederholt — Punkt 45).
- **Backlog-Punkt 68 nachgeführt:** die jetzt überholte Aussage „Sabah und Celje bleiben
  unverändert geparkt" durch einen Verweis auf Punkt 64 ersetzt.
- **Fünf Punkte nach Regel 4 archiviert** (`BACKLOG-ARCHIV.md`, aufsteigende Nummer: 36, 43,
  58, 69, 70) — alle mit Status GEBAUT/BEANTWORTET/GEKLÄRT, ohne Bewährungs-Einschränkung im
  eigenen Text und ohne Bindung an eine noch offene Untersuchung. Wortgleich verschoben, nichts
  gekürzt. **Bewusst nicht archiviert, im Zweifel stehen gelassen:** 46/54/61 (Bewährung steht
  ausdrücklich aus) · 68 (Bewährung läuft) · 71/72 (Schritt 3 von Punkt 72 offen) · 11 (eine
  Konfliktregel bleibt ausdrücklich unaufgelöst) · E (Wirkung „zeigt erst der nächste
  Prüflauf") · 64 selbst (zentrale, weiterhin gelesene Fundstelle zur elften Fehlerart) · 50
  (ausdrückliche Auflage „bleibt sichtbar, nicht gestrichen").
- **Kein Codeaufwand.** `beta.html` bleibt v19.8.20.
- **Fassungszahl:** alle drei aktiven Dokumente auf 88 gehoben (Blueprint 0.87).
  `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue
  Arbeitsregel.
- **Beschlossen und nicht gebaut weiterhin fünf** — **3, 4, 0b, 34, 35** *(unverändert.)*

---

## ⚠ Was Fassung 87 ändert (10.9., erste Bewährungsbeobachtung zu Backlog-Punkt 68)

**Anlass:** Ondo, eine Woche nach dem Bau der Mehrfachlauf-Absicherung (3.9.2026), direkte
Aussage aus der App: „Seit dem 3.9. wurden keine Spiele geparkt außer das Spiel am 5.9. was
verschoben ist."

- **Backlog-Punkt 68 nachgeführt, kein Codeaufwand.** Der 5.9.-Fall (Sligo Rovers – Galway
  United) ist keine Instabilität im Sinn dieses Punktes, sondern eine von Ondo von Hand
  vorgenommene Parkung wegen einer extern belegten Spielverlegung (14.9.2026, per WebSearch
  gegengeprüft, mit Einschränkung wegen blockierter Sport-Datenseiten). Damit hat die
  automatische Uneinigkeitsregel (`parkeEintraege()`, `parkGrund:'unstable_ref'`) in der
  ersten vollen Betriebswoche seit dem 3.9.2026 kein einziges Mal ausgelöst — ein echter,
  positiver erster Datenpunkt.
- **Ehrlich eingeschränkt (Art. 14, Stabilitätsregel):** Das beweist nicht, dass der
  Schiedsrichter „repariert" ist — eine Woche ist eine kurze Beobachtung, und ob die in
  dieser Woche übernommenen 3/3- und 2/3-Werte extern nachgeprüft richtig waren, ist nicht
  untersucht und hier nicht behauptet. Sabah FC – Hapoel Beer-Sheva FC und NK Celje – Slovan
  Bratislava bleiben unverändert geparkt (beide vor Punkt 68) und warten weiter auf Ondos
  eigenen erneuten Prüfversuch — kein Code nötig.
- **Anlass für die Nachfrage:** Ondo hatte Rohdaten des Schiedsrichters zur Durchsicht
  angeboten; eine erste Auswertung war fehlerhaft (Zuordnung von Ergebnissen ohne
  Mannschaftsnamen auf falsche Einträge), selbst korrigiert vor der Vorlage. Die Rohdaten
  taugen für eine vollständige Liste „welche Spiele wegen Instabilität geparkt waren" nicht
  zuverlässig — nur Wettbewerb+Datum-Kombinationen ohne weiteres Spiel am selben Tag sind
  daraus verlässlich lesbar. Reiner Chat-Befund, nicht als eigener Punkt aufgenommen.
- **Beschlossen und nicht gebaut weiterhin fünf** — **3, 4, 0b, 34, 35** *(unverändert.)*

---

## ⚠ Was Fassung 86 ändert (7.9., Backlog-Punkt 73 zurückgesetzt — vierter Fehlschlag in Folge)

**Anlass:** Kandidat 4 (`min-width:0` direkt am Input, v19.8.19) wurde am echten iPhone geprüft
und widerlegt. Ondos Auftrag, unmittelbar und ohne weitere Rückfrage: „Zurücksetzen."

- **`beta.html` v19.8.20 — `kilogFilterBlock()`s Datumsfeld-Reihe vollständig auf den Stand vor
  Backlog-Punkt 73 zurückgesetzt**, nach der am selben Tag vorab vereinbarten Rücksetz-Regel.
  `display:flex;gap:10px` am Container, `flex:1;min-width:0` an beiden Feld-Divs,
  `min-width:0;text-align:center` an beiden Inputs — **byte-für-byte derselbe Aufbau wie
  `logExportBlock()`s seit v19.8.14 unveränderte Datumsreihe**, mit Trockentest belegt (25
  Prüfungen, darunter ein Normalisierungs-Vergleich, der exakte Übereinstimmung zeigt). Alle
  vier Kandidaten sind damit rückgängig gemacht. Die harmlose Zentrierungsregel aus Kandidat 1
  bleibt bewusst stehen — sie war nie Teil des Problems.
- **Ehrlich benannt: Der ursprüngliche Überlauf-Fehler besteht damit wieder** — keine neue
  Regression, sondern die bewusste Rückkehr zum Ausgangspunkt, nachdem vier unabhängig
  begründete CSS-Ansätze (Zentrierung, Grid, Felder untereinander, `min-width:0` am Input) am
  echten Gerät alle gescheitert sind. Volle Begründung steht als angehängter Block direkt bei
  Punkt 73 (nicht hier wiederholt — Punkt 45).
- **Kein fünfter CSS-Versuch ohne neuen Auftrag.** Zwei Wege bleiben unverbraucht, falls Ondo
  das Thema wieder aufnimmt: `overflow:hidden` an den Feld-Containern (nie ausprobiert) oder
  der native Datumspicker ganz ersetzt (grösserer Eingriff, ändert Bedienung, nicht nur Layout).
- **Verifikation:** `node --check` bestanden · Trockentest 25 Prüfungen, alle bestanden ·
  `pruefe.py` ohne Argument — ALLES SAUBER.
- **Keine neuen Sprachschlüssel** (254 unverändert). **Kein Schnitt in der Messreihe.**
  `APP_VERSION` weiter 18.
- **Fassungszahl:** alle drei aktiven Dokumente auf 86 gehoben (Blueprint 0.85).
  `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue
  Arbeitsregel.
- **Beschlossen und nicht gebaut weiterhin fünf** — **3, 4, 0b, 34, 35** *(unverändert.)*

---

## ⚠ Was Fassung 85 ändert (7.9., drei weitere Entscheidungen, Punkt 73 Kandidat 4 gebaut)

**Anlass:** Ondo hat im selben Chat drei weitere offene Punkte entschieden und für Punkt 73
den vorgeschlagenen Kandidaten 4 in Auftrag gegeben, mit einer vorab vereinbarten
Rücksetz-Regel für den Fall eines weiteren Fehlschlags.

- **Backlog-Punkt 73, Kandidat 4 gebaut, `beta.html` v19.8.19** — `min-width:0` jetzt direkt
  an beiden `<input type="date">`-Elementen, auf Ondos eigenen Vorschlag. Der entscheidende
  Fund kam von Ondo selbst: Die Textfelder Wettbewerb/Mannschaft in derselben Karte, mit
  identischer CSS-Behandlung, laufen nicht über — nur `type="date"` ist betroffen. Volle
  Begründung und Verifikation stehen als angehängter Block direkt bei Punkt 73 (nicht hier
  wiederholt — Punkt 45). **Rücksetz-Regel vorab vereinbart:** Wirkt auch das nicht, wird die
  Datumsfeld-Reihe vollständig auf die Flexbox-Struktur zurückgesetzt, die sie vor Punkt 73
  hatte — kein fünfter CSS-Versuch, kein weiterer Rückfrage-Zyklus. Trockentest: **29
  Prüfungen**, alle bestanden.
- **„Fail Safe" ENTSCHIEDEN: ja, ein Satz im Blueprint.** Eingetragen als **Arbeitsregel N**
  (Blueprint 0.83, Abschnitt 2c), mit dem realen Anlass vom 3./4.8.2026 (14 Flash-Modelle
  automatisch durchprobiert, weil ein erschöpftes Kontingent fälschlich als „unbekannter
  Fehler" behandelt wurde) und dem geprüften Befund, dass die blinde Wechsel-Logik im
  heutigen Code nicht mehr existiert — die Regel gilt vorsorglich für die Zukunft.
- **Rollenmodell ENTSCHIEDEN: „wenn du das für richtig hältst, dann ja nach deiner
  Empfehlung".** Eingetragen als **Blueprint, Abschnitt 2e** — bewusst minimal, wie empfohlen:
  nur die bereits in `STAND.md` stehenden Rollen plus die eine noch wirksame Konfliktregel
  (Architekt ≠ unabhängiger Prüfer, betrifft ChatGPT), keine neue Hierarchie, keine weiteren
  Unterregeln. Backlog-Punkt 11 als gebaut vermerkt.
- **GitHub Actions TEILWEISE GEKLÄRT.** Ondos gezielte Nachfrage — verletzt eine durch
  Knopfdruck ausgelöste Aktualisierung die „kein Server"-Regel? — mit Nein beantwortet: Ein
  Knopfdruck ist die von Grenze 1 verlangte Aufforderung, keine Umgehung davon. Eine
  zeitgesteuerte, unbeaufsichtigte Ausführung bleibt davon ausdrücklich ausgenommen und
  weiterhin offen. Eingetragen in Blueprint, Abschnitt 10, mit einer ungeprüften technischen
  Einordnung (ob dafür überhaupt GitHub Actions nötig wäre, oder ein reiner Browser-Abruf bei
  Knopfdruck genügt). Backlog-Punkt 9 entsprechend ergänzt, bleibt offen — die Vorfrage
  „deckt ein kostenloser Quotendienst Ondos Spiele ab?" ist weiterhin unbeantwortet.
- **`STAND.md`, Entscheidungstabelle bereinigt:** „Fail Safe" und „Rollenmodell" entfernt
  (keine offenen Entscheidungen mehr), „GitHub Actions" umformuliert (teilweise geklärt,
  zeitgesteuerte Variante bleibt offen).
- **Keine neuen Sprachschlüssel** (254 unverändert). **Kein Schnitt in der Messreihe.**
- **Verifikation:** `node --check` bestanden · `pruefe.py` ohne Argument — ALLES SAUBER.
- **Fassungszahl:** alle drei aktiven Dokumente auf 85 gehoben (Blueprint 0.84).
  `Ondo-Core-Architektur.md` unverändert. **Eine neue Arbeitsregel (N), ein neuer
  Blueprint-Abschnitt (2e) — beide auf Ondos ausdrückliche Entscheidung, kein
  Verfassungsartikel geändert.**
- **Beschlossen und nicht gebaut weiterhin fünf** — **3, 4, 0b, 34, 35** *(unverändert;
  Punkt 73 zählt nicht mit, da fortlaufend in Bearbeitung, nicht „beschlossen und liegen
  gelassen").*

---

## ⚠ Was Fassung 84 ändert (7.9., vier offene Entscheidungen geklärt, kein Codeaufwand)

**Anlass:** Ondo hat vier der in `STAND.md`s Entscheidungstabelle offen geführten Punkte
entschieden (30, 34, 35, 0b), im selben Zug wie die Rückmeldung, dass auch Kandidat 3 zu
Punkt 73 nicht wirkt (siehe eigener, gesonderter Punkt 73 unten — hier nur Buchführung, kein
Code).

- **Punkt 30 (Freundschaftsspiele) ENTSCHIEDEN: bleiben drin, kein Ausschluss.** Ondos
  Begründung im Wortlaut: „Die Gehirne sollen in der Lage sein, mit solchen Variablen zu
  rechnen." Punkt liegt vollständig geschlossen in `BACKLOG-ARCHIV.md` (dort schon vorher,
  jetzt mit Abschlussvermerk).
- **Punkt 34 (Brier-Score) und Punkt 35 (Streuungsangabe) ENTSCHIEDEN: werden gebaut** — Ondo
  hatte die Nützlichkeitsfrage an Claude delegiert; Claudes Einschätzung ist „ja" zu beiden,
  mit Begründung bei den Punkten selbst. **Beide von `BACKLOG-ARCHIV.md` nach hier
  verschoben, wortgleich** — eine Bauaufgabe ist kein abgeschlossener Punkt im Sinn von
  Regel 4, sie gehört in den aktiven Bestand, nicht ins Archiv. Die konkrete Umsetzung
  (Anzeigeort, Rechenverfahren) ist ein eigener, noch nicht beauftragter Bauschritt.
- **Punkt 0b (Widersprüche messen) ENTSCHIEDEN: Wiederaufnahme ja.** Dabei ein Widerspruch im
  Punkt selbst gefunden und behoben (Kopfzeile „zurückgestellt" gegen Schlusssatz
  „Entscheidung Ondos steht aus" — `STAND.md`s Tabelle hatte genau das schon als offen
  benannt). **Neuer Fund vor dem Bau:** Der ursprüngliche Zurückstellungsgrund (Punkt A,
  Ambiguität bei „beide treffen") ist für diesen einen Markt seit v19.8.0 behoben — das
  Gehirn wird dort direkt gefragt, nicht mehr aus dem Tipp abgeleitet. Ob dieselbe Ambiguität
  beim Markt „Über/Unter 2,5 Tore" nie bestand oder weiterhin besteht, ist **nicht geprüft** —
  offen als Umsetzungsfrage (vermutlich Widerspruchsquote je Markt getrennt, nicht als eine
  gemeinsame Zahl), nicht als Grundsatzfrage.
- **`STAND.md`, Tabelle „Entscheidungen, die bei Ondo liegen" bereinigt:** Die vier Zeilen (30,
  34, 35, 0b) entfernt — keine offenen Entscheidungen an Ondo mehr. Verbleibend: 3 (Such-
  Experiment, ruht weiterhin auf eigenen Wunsch), Befund A, „Fail Safe", GitHub Actions,
  Schiedsrichter-Grundsatzfrage, Kriterium (c), Rollenmodell — zu den letzten drei hat Claude
  im selben Chat erklärende Antworten gegeben, ohne dass Ondo bereits entschieden hätte.
- **Beschlossen und nicht gebaut jetzt fünf** — **3, 4, 0b, 34, 35** *(vorher zwei: 3, 4)*.
- **Kein Codeaufwand**, `beta.html` bleibt v19.8.18 (Punkt 73 wartet auf Ondos Entscheidung
  zu Kandidat 4, siehe eigener Punkt). `node --check` nicht nötig.
- **Verifikation:** `pruefe.py` ohne Argument — ALLES SAUBER.
- **Fassungszahl:** alle drei aktiven Dokumente auf 84 gehoben (Blueprint 0.83).
  `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue
  Arbeitsregel.

---

## ⚠ Was Fassung 83 ändert (7.9., Backlog-Punkt 73 — Kandidat 3, Ondos eigene Wahl)

**Anlass:** Ondo hat am echten iPhone bestätigt: Kandidat 2 (CSS-Grid, v19.8.17) hat weder das
Herausragen noch ein zusätzlich beobachtetes Überlappen der beiden Datumsfelder behoben — der
zweite Fehlschlag in Folge. Zur Wahl gestellt: eine kleine Zusatzänderung (`overflow:hidden`)
oder eine sichtbar grössere, strukturell sicherere Änderung (Felder untereinander statt
nebeneinander). **Ondo hat sich für Letzteres entschieden.**

- **Kandidat 3 gebaut, `beta.html` v19.8.18:** Die Datumsfeld-Reihe in `kilogFilterBlock()`
  steht jetzt untereinander statt nebeneinander — dasselbe Muster wie die Felder
  Wettbewerb/Mannschaft in derselben Karte. Kein eigenes `width` mehr am Input nötig
  (`input,select{width:100%}` gilt bereits global), `min-width:0` an den Containern entfällt
  (ausserhalb eines Flex-/Grid-Kontexts wirkungslos). Volle Begründung, warum das strukturell
  sicherer ist als beide vorigen Kandidaten (kein Nachbar mehr, mit dem ein Feld um Breite
  konkurrieren müsste), steht als angehängter Block direkt bei Punkt 73 (nicht hier
  wiederholt — Punkt 45).
- **`logExportBlock()` weiterhin bewusst nicht mitgeändert** — bleibt die einzige seit v19.8.14
  unveränderte Vergleichsgrundlage für Ondos nächste Prüfung am Gerät.
- **Sichtbare Folge, nicht verschwiegen:** Die Filterkarte wird zwei Zeilen höher. Ondo hat
  diesen Weg in Kenntnis dieser Folge gewählt.
- **Verifikation:** `node --check` bestanden · Trockentest mit **32 Prüfungen** an der echten,
  im Wortlaut aus `beta.html` herausgeschnittenen `kilogFilterBlock()`, mit `logExportBlock()`
  weiterhin als Kontrollwert — alle bestanden · `pruefe.py` ohne Argument — ALLES SAUBER.
- **Nebenbei, auf Ondos Angebot, exploratorisch geprüft, nicht Teil dieser Codelieferung:** Ein
  von Ondo hochgeladener Rohtext-Export des Schiedsrichters (122 KI-Log-Einträge, 30.8.–
  7.9.2026) wurde ausgewertet, um die wachsende Liste unbewerteter Vorhersagen einzuordnen.
  **Befund, mit Zahlen belegt:** Nach Bereinigung der im Export mehrfach angehängten
  Wiederholungen (derselbe Prüflauf wird an jedem betroffenen Eintrag gespeichert) bleiben 24
  echte, unterschiedliche Prüfläufe mit 120 Einzelergebnissen — davon 109 gefunden und
  ausgewertet (91 %), 6 nicht gefunden (5 %, alle an derselben Listenposition „S12", darunter
  belegt Sligo Rovers–Galway United, 5.9.2026, League of Ireland), 5 noch laufend. **Kein
  einziger Widerspruch zu einem bereits übernommenen Ergebnis gefunden** — deckt sich mit
  Ondos eigener Beobachtung (36 geprüfte Spiele über zwei Läufe, alle richtig). **Ausdrücklich
  nicht erklärt:** Warum die „Ergebnisse prüfen"-Ansicht in einem einzelnen Lauf nur 13 von 40
  gefunden hat. Der Rohtext-Export deckt nur den Zeitraum 30.8.–7.9.2026 ab; die
  Park-Übersicht zeigt aber unbewertete Einträge bis zurück zum 28.7.2026 — deutlich ausserhalb
  dieses Fensters. **Als Vermutung gekennzeichnet, nicht als Befund:** Die schlechte Trefferquote
  des einzelnen grossen Prüflaufs dürfte eher am Alter/an der Kleinheit der Wettbewerbe der
  seit Wochen unbewerteten Altbestände liegen als an einem neuen Fehler in der aktuellen
  Tagesprüfung — nicht geprüft, nur naheliegend. **Nicht ins Backlog oder in `STAND.md`
  übernommen** — reiner Chat-Befund auf Zuruf, kein Bau, keine Entscheidung; wird nachgetragen,
  falls Ondo das wünscht.
- **Keine neuen Sprachschlüssel** (254 unverändert). **Kein Schnitt in der Messreihe.**
- **Fassungszahl:** alle drei aktiven Dokumente auf 83 gehoben (Blueprint 0.82).
  `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue
  Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert.)*

---

## ⚠ Was Fassung 82 ändert (6.9., main nachgezogen — Vorfall zu Punkt 67 festgehalten, kein Codeaufwand)

**Anlass:** Auftrag Ondo. Die Lieferung zu Punkt 73 (Fassung 81, `beta.html` v19.8.17) lag auf
dem Branch `claude/kilog-date-fields-overflow-1lc1vx` statt auf `main`. **Ondo hat das nicht
erlaubt und wusste nichts von einem neuen Branch.** Backlog-Punkt 67 (seit 2.9.2026 in
`BACKLOG-ARCHIV.md`) verlangt direkt auf `main`, `--ff-only`, einzige Ausnahme `mistral`.

- **`main` per `--ff-only` nachgezogen, ohne Konflikt.** `main` stand unverändert auf
  `f1ec414`, der Branch genau einen Commit darüber (`0b66be0`) — der Schnellvorlauf war
  möglich, es war kein Merge-Commit und kein Rebase nötig. **Die Anweisung für den Fehlerfall
  („anhalten, nicht automatisch mergen oder rebasen") kam nicht zum Tragen**, weil sich `main`
  seit der Lieferung nicht bewegt hatte.
- **`STAND.md` ergänzt, neuer Abschnitt „Push ausschliesslich auf `main` — Vorfall vom
  6.9.2026"** im Bereich zur Cloud-/Code-Arbeitsweise. **Abweichung vom Wortlaut des Auftrags,
  ausdrücklich gemeldet statt stillschweigend gelöst:** Der Auftrag nennt „den Abschnitt zu
  Backlog-Punkt 67 (main-Push-Regel)" in `STAND.md` — **einen solchen Abschnitt gibt es dort
  nicht.** Punkt 67 ist am 2.9.2026 (Fassung 72) vollständig nach `BACKLOG-ARCHIV.md`
  gewandert und war in `STAND.md` nie eigens abgebildet. Statt zu raten oder die Ergänzung
  wegzulassen, steht sie am sachlich nächstliegenden Ort, mit einem Verweis auf den Fundort
  des Punktes selbst (Punkt 45, ein Ort je Tatsache).
- **Drei Dinge festgehalten, wie beauftragt:** der Vorfall selbst · dass eine Sitzung Zweige
  anlegen, aber nicht löschen kann (HTTP 403, Rechte-Grenze, Löschen bleibt Ondos Handarbeit
  auf github.com) · **dass GitHub Pages ausschliesslich `main` liest** — eine Lieferung auf
  einem anderen Branch erreicht Ondos Browser nicht, unabhängig vom Ergebnis jeder Prüfung.
  Das ist der eigentliche Grund, warum der Vorfall kein Formfehler ist: Eine geprüfte Datei,
  die niemand laden kann, ist keine Lieferung.
- **Ursache benannt, ohne Ausrede (Art. 14):** Die Sitzung war von aussen auf diesen Branch
  festgelegt worden und durfte nach dieser Vorgabe auf keinen anderen pushen. **Das hebt Punkt
  67 nicht auf** — nach Artikel 8 kommen Aufträge ausschliesslich von Ondo. Richtig wäre
  gewesen, **vor** dem Push anzuhalten und zu fragen. Dass die Sitzung den abweichenden Branch
  im Antworttext gemeldet und um Entscheidung gebeten hat, ist kein Ersatz dafür: gemeldet ist
  nicht genehmigt.
- **Stehende Regel aufgenommen (Ondo, 6.9.2026), in `STAND.md` im Wortlaut:** Push
  ausschliesslich auf `main`, `--ff-only`. Kein neuer Branch, ausser `mistral`. Bei einem
  Konflikt anhalten und fragen, nicht selbst entscheiden. **Keine neue Arbeitsregel im Sinn
  von Blueprint-Abschnitt 2c** — Punkt 67 ändert sich inhaltlich nicht, es wird nur ein
  Vorfall festgehalten und die bestehende Regel geschärft.
- **Kein Codeaufwand**, `beta.html` bleibt unverändert bei v19.8.17, kein `node --check` nötig.
  Sprachschlüssel unverändert bei 254. Kein Schnitt in der Messreihe.
- **Offen geblieben, nicht in diesem Auftrag enthalten:** Der Branch
  `claude/kilog-date-fields-overflow-1lc1vx` bleibt auf GitHub stehen, bis Ondo ihn von Hand
  löscht — inhaltlich unbedenklich, weil sein einziger Commit jetzt vollständig in `main`
  enthalten ist. Er ist damit der **vierte** verwaiste Zweig neben den drei aus Fassung 69.
- **Verifikation:** `git log` auf `main` zeigt den Schnellvorlauf · `pruefe.py` ohne Argument —
  ALLES SAUBER.
- **Fassungszahl:** alle drei aktiven Dokumente auf 82 gehoben (Blueprint 0.81).
  `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue
  Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert.)*

---

## ⚠ Was Fassung 81 ändert (6.9., Backlog-Punkt 73 — Kandidat 2 für die Datumsfelder im KI-Log-Filter)

**Anlass:** Auftrag Ondo — der tatsächliche Fehler ist ein anderer als der bis zum 5.9.2026
verfolgte. Nicht die Zentrierung ist das Problem, sondern die Breite: In `kilogFilterBlock()`
ragt das rechte Datumsfeld („bis") über den Kartenrand hinaus, bei **leeren** Feldern, am
echten iPhone beobachtet und mit Bildschirmfoto belegt. Der Auftrag verlangte in fester
Reihenfolge: erst vollständig lesen, dann nach einem strukturellen Unterschied zwischen
Filter- und Exportkarte suchen, und nur bei ausbleibendem spezifischerem Fund umbauen.

- **Zwei Funde aus Schritt 2, beide mit Codezitat belegt — die volle Begründung steht als
  angehängter Block direkt bei Punkt 73, nicht hier wiederholt (Punkt 45).** Kurz: **(A)** Die
  im Auftrag erwogene „abweichende Kartenbreite zwischen Wetten- und Mehr-Tab" scheidet aus —
  `logExportBlock()` steht seit v19.8.15 (Punkt 71) nicht mehr im Mehr-Tab, sondern im
  KI-Log-Reiter „Werkzeuge"; der Mehr-Tab zeigt `messExportBlock()`, das gar keine
  Datumsfelder hat. Beide Reihen liegen im selben Container, in derselben `.wrap`, in
  derselben `.card` — es gibt keinen Breitenunterschied. **(B)** Der einzige inhaltliche
  Unterschied ist der Feldwert: `logExportBlock()` belegt beide Felder fest mit `heute`,
  `kilogFilterBlock()` liest `kilogVon`/`kilogBis`, die als leerer String initialisiert sind.
  Das deckt sich genau mit Ondos „beobachtet bei LEEREN Feldern". **Als Vermutung
  gekennzeichnet, nicht als Befund** (Art. 11) — dass ein leeres Datumsfeld auf iOS durch
  seinen Platzhalter breiter wird, ist von hier aus nicht messbar.
- **Schritt 3 trotzdem wie beauftragt ausgeführt, mit Begründung:** Fund B ist spezifischer
  als die erwogene Kartenbreite, **führt aber zu keiner anderen Abhilfe** — gegen eine zu
  grosse intrinsische Mindestbreite ist `minmax(0,1fr)` der Riegel, gleich woher sie kommt.
  Die Datumsfeld-Reihe in `kilogFilterBlock()` ist von Flexbox auf CSS-Grid umgestellt
  (`beta.html` v19.8.17). `min-width:0` bleibt an den Container-Divs stehen, weil ein
  Grid-Item von sich aus `min-width:auto` hat.
- **`logExportBlock()` bewusst NICHT mitgeändert** (Auftrag Schritt 4): Dieselbe Ursache liegt
  dort nach Fund B nicht belegt vor (die Felder sind nie leer), und eine unveränderte Stelle
  ist die **Vergleichsgrundlage** für Ondos Prüfung am Gerät.
- **Keine ungefragte Zusatzänderung (Art. 8):** Kein Eingriff an `kilogGefiltert()`, an `state`
  oder an der Datenhaltung. Auch die naheliegende Vorbelegung der Filterfelder ist
  **unterlassen** — sie würde das Verhalten des Filters ändern und ist nicht beauftragt.
- **Verifikation:** `node --check` bestanden · Trockentest **30 Prüfungen, alle bestanden**, an
  der echten, im Wortlaut aus `beta.html` herausgeschnittenen `kilogFilterBlock()`, mit
  `logExportBlock()` als Kontrollwert · `pruefe.py` ohne Argument — ALLES SAUBER. **Ein
  Fehlschlag im ersten Trockentestlauf war ein Messfehler der Prüfung selbst** — vor der
  Änderung an der Prüfung die tatsächliche Ausgabe belegt, die Prüfung präziser gemacht statt
  gelockert (Fehlerart C6 vermieden).
- **Trockentest-Bericht, wie im Auftrag verlangt: Keine bestehende Prüfung berührt diese
  Anzeigefunktion.** Auf `main` liegt keine committete Trockentest-Datei; `selbsttest.py`
  (Punkt 47) liegt nur auf `mistral` und prüft keine Anzeigefunktion. Trotzdem ausgeführt:
  Syntax und Rechenproben bestanden, **Sprachschlüssel-Abgleich fehlgeschlagen — vorbestehend,
  durch Gegenprobe gegen den unveränderten `origin/main`-Stand als Nicht-Regression belegt**.
  Sein Regex erkennt in der heutigen `beta.html` nur 67 statt 254 Schlüssel je Sprache.
  Dieselbe Art Werkzeuglücke wie in Punkt 66. **Nur festgehalten, nichts geändert** — die
  Datei liegt auf `mistral`, ohne Auftrag nicht anzufassen.
- **Sprachschlüssel:** unverändert bei 254 — reine Anzeigeänderung ohne neue Beschriftung.
  **Kein Schnitt in der Messreihe.** `APP_VERSION` weiter 18.
- **🔴 Punkt 73 bleibt 🔴 OFFEN**, Vermerk „Kandidat Nr. 2 ausgeliefert, Bestätigung am echten
  Gerät steht aus" — **ausdrücklich nicht auf behoben gesetzt**, obwohl alle Prüfungen sauber
  durchlaufen. Diese Umgebung hat keinen Safari-/WebKit-Renderer und kann die sichtbare
  Wirkung nicht selbst beobachten (Art. 14).
- **Fassungszahl:** alle drei aktiven Dokumente auf 81 gehoben (Blueprint 0.80).
  `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue
  Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert.)*

---

## ⚠ Was Fassung 80 ändert (5.9., Dokumente pflegen und Übergabe — reine Buchführung, kein Codeaufwand)

**Anlass:** Auftrag Ondo — vollständiger Durchgang durch Backlog und `STAND.md` nach
offenen, unbeantworteten oder vergessenen Punkten, Punkt 73 erneut geöffnet (Ondo hat am
echten iPhone keine sichtbare Wirkung bestätigt), Dokumente pflegen, Übergabe an den
Nachfolgechat vorbereiten. **Ausdrücklich keine inhaltliche Klärung der gefundenen offenen
Fragen in dieser Sitzung** — sie gehen als Auftrag an den Nachfolgechat, nicht als gelöste
Sache. Die vollständige Fundliste steht in der Übergabemappe, nicht hier wiederholt
(Punkt 45).

- **Backlog-Punkt 73 erneut geöffnet:** Ondo bestätigt, die iOS-Zentrierungsregel zeigt auf
  seinem echten iPhone keine sichtbare Wirkung, trotz syntaktisch korrektem Code. Nicht in
  dieser Sitzung untersucht oder neu gebaut — als offene Fehlerstelle mit unbearbeiteten
  Vorschlägen für die nächsten Schritte festgehalten.
- **Backlog-Punkt 41 archiviert** (`BACKLOG-ARCHIV.md`, neue Sammlung vom 5.9.2026):
  GEBAUT am 30.8.2026, keine Bewährungs-Einschränkung im eigenen Text, kein offener
  Verweis mehr aus einer aktiven Überschrift — nach Regel 4 archivierbar. Wortgleich
  verschoben, nichts gekürzt.
- **`STAND.md`, Tabelle „Entscheidungen, die bei Ondo liegen" berichtigt:** Die Zeilen zu
  Punkt 36 und Punkt 37 sind entfernt — beide sind längst gebaut (37 seit 30.8.2026 sogar
  bereits archiviert), keine offenen Entscheidungen mehr. Die Fundstelle bei Punkt 3
  („Backlog, Prio 1") ist auf „Backlog" berichtigt — die Überschrift „Prio 1" existiert seit
  Fassung 77 nicht mehr; der Verweis zeigte seither ins Leere.
- **Zwei gezielt geprüfte Fragen, keine davon hier geklärt:** (a) Ob `refEinigkeit`- und
  `refRohAbgleich()`-Warnzeile an derselben Karte gleichzeitig erscheinen können, ist
  bereits beantwortet — im Code-Kommentar von `vorhersageKarte()` selbst (`beta.html`):
  „Beide koennen beim selben Eintrag gleichzeitig erscheinen und widersprechen sich nicht."
  Keine offene Frage. (b) Backlog-Punkt 65 trägt weiterhin die widersprüchlichen Zahlen
  „12.289" gegenüber „12.299" für dieselbe fehlende Zeichenmenge — obwohl die Fassung-71-
  Änderungsnotiz behauptet, das sei bereits „mit Streichung und Vermerk berichtigt"
  worden. Diese Berichtigung wurde nie tatsächlich in Punkt 65 selbst eingetragen. Nicht
  hier entschieden, welche Zahl stimmt — als offene Korrektur an den Nachfolgechat
  gegeben.
- **Alle vier Pflichtdokumente sowie `CLAUDE.md` gegen die Punkt-65-Grenze geprüft** (`wc
  -c`, Stand dieser Lieferung): `STAND.md` 98.708 Byte, `Blueprint.md` 65.027 Byte,
  `Ondo-Core-Architektur.md` 12.088 Byte, `CLAUDE.md` 9.806 Byte — alle vier unter der
  120.000-Grenze. **Dieses Dokument selbst liegt bei rund 203.000 Byte, deutlich über der
  Grenze**, trotz der Archivierung von Punkt 41 — Punkt 65 bleibt unentschieden (Weg A/B/C),
  wird durch das Wachstum aber dringlicher.
- **`CLAUDE.md` (Backlog-Punkt 54) erneut erneuert**, weil sich Backlog und `STAND.md` seit
  der letzten Erzeugung geändert haben — Hash-Tabelle auf den tatsächlich committeten Stand
  dieser Lieferung berechnet.
- **Sprachschlüssel:** unverändert bei 254 — reine Dokumentpflege, kein Codeaufwand ausser
  der bereits beschriebenen Buchführung.
- **Verifikation:** `pruefe.py` ohne Argument — ALLES SAUBER. Kein `node --check` nötig,
  `beta.html` unverändert.
- **Fassungszahl:** alle drei aktiven Dokumente auf 80 gehoben (Blueprint 0.79).
  `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue
  Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert.)*

---

## ⚠ Was Fassung 79 ändert (4.9., Karten einklappen — Punkt 72 Schritt 2 —, iOS-Datumsfelder, CLAUDE.md erneuert)

**Anlass:** Auftrag Ondo, drei Teile in einer Lieferung, jeder einzeln verifiziert: Karten
einklappen (Backlog-Punkt 72, Schritt 2 des KI-Log-Redesigns), die iOS-Zentrierung der
Datumsfelder, und die fällige Auffrischung von CLAUDE.md.

- **Backlog-Punkt 72, Schritt 2 gebaut, `beta.html` v19.8.16:** Karten in den drei
  KI-Log-Reitern Offen/Bewertet/Archiv starten eingeklappt, zeigen dabei weiterhin Spielname,
  Datum, Gehirn-Symbol, Ergebnis-Tipp und alle Warn-Markierungen; antippen zeigt den vollen
  Inhalt. Volle Begründung und Verifikationsergebnis stehen als angehängter Block direkt bei
  Punkt 72 (nicht hier wiederholt — Punkt 45).
- **Neuer Backlog-Punkt 73 gebaut:** die iOS-Zentrierung der Datumsfelder, mit einer eigenen,
  nebenwirkungsfreien CSS-Regel behoben — sichtbare Wirkung auf echtem iOS von Ondo zu
  bestätigen, da diese Umgebung keinen WebKit-Renderer hat.
- **`CLAUDE.md` (Backlog-Punkt 54) erneuert:** aus den vier vollständig gelesenen
  Pflichtdokumenten neu geschrieben, zwei Abschnitte gestrafft, jetzt 185 statt 209 Zeilen,
  Hash-Tabelle auf den tatsächlich committeten Stand dieser Lieferung berechnet.
- **Sprachschlüssel:** unverändert bei 254 — keiner der drei Teile fügt neue Anzeigetexte
  hinzu, von `pruefe.py` Abschnitt 13 selbst nachgezählt.
- **Verifikation:** `node --check` bestanden · Trockentest: 20 neue Prüfungen an
  `vorhersageKarte()`, plus die bestehenden 57 (Punkt 68), 19 (Punkt 69), 19 (Punkt 70) und
  19 (Punkt 71) erneut ausgeführt, alle weiterhin bestanden · `pruefe.py` ohne Argument —
  ALLES SAUBER.
- **Fassungszahl:** alle drei aktiven Dokumente auf 79 gehoben (Blueprint 0.78).
  `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue
  Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert.)*

---

## ⚠ Was Fassung 78 ändert (4.9., Backlog-Punkt 71 gebaut — KI-Log in vier Reiter, Schritt 1 von 3)

**Anlass:** Auftrag Ondo — Backlog-Punkt 71 umsetzen: KI-Log in vier Reiter (Offen/
Bewertet/Archiv/Werkzeuge), Schritt 1 eines mehrteiligen Redesigns, nur Struktur, keine
Optik-Änderung.

- **Backlog-Punkt 71 gebaut, `beta.html` v19.8.15:** vier Reiter statt einer langen Seite.
  Volle Begründung, die belegte Vierteilung der Einträge und das Verifikationsergebnis
  stehen als angehängter Block direkt bei Punkt 71 (nicht hier wiederholt — Punkt 45).
- **Neuer Backlog-Punkt 72** angelegt: hält das dreiteilige Redesign-Vorhaben fest (1.
  Struktur — Punkt 71, gebaut · 2. Karten einklappen — offen · 3. Optik/Logo — offen),
  Schritt 2/3 ohne Bauauftrag.
- **Sprachschlüssel:** 4 neu, 1 entfernt (nachweislich ungenutztes `logEmpty`, ersetzt durch
  die vereinfachte, einheitliche Leermeldung `filterEmpty`), 2 bestehende Schlüssel mit
  gekürztem Wert bei gleichem Namen — macht 251 − 1 + 4 = 254, selbst gezählt von `pruefe.py`
  Abschnitt 13.
- **Verifikation:** `node --check` bestanden · Trockentest: 19 neue Prüfungen an
  `kilogGefiltert()`/der Vier-Wege-Zerlegung, plus die bestehenden 57 (Punkt 68), 19 (Punkt
  69) und 19 (Punkt 70) erneut ausgeführt, alle weiterhin bestanden · `pruefe.py` ohne
  Argument — ALLES SAUBER.
- **Fassungszahl:** alle drei aktiven Dokumente auf 78 gehoben (Blueprint 0.77).
  `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue
  Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert.)*

---

## ⚠ Was Fassung 77 ändert (4.9., Backlog-Punkt 70 gebaut — Filter im KI-Log, Punkt 41 umgeordnet)

**Anlass:** Auftrag Ondo — Backlog-Punkt 70 (Such- und Filterfunktion im KI-Log) umsetzen,
dazu reine Buchführung zu Punkt 41.

- **Backlog-Punkt 70 gebaut, `beta.html` v19.8.14:** Drei kombinierbare Filter (Datum
  von/bis, Wettbewerb-Teilstring case-insensitiv, Status aus fünf aus den tatsächlichen
  Codewerten abgeleiteten Optionen), rein im Browser, wirken nur auf die Anzeige. Volle
  Begründung, Codezitat der tatsächlichen `e.status`/`e.geparkt`/`e.parkGrund`-Werte und
  Verifikationsergebnis stehen als angehängter Block direkt bei Punkt 70 (nicht hier
  wiederholt — Punkt 45).
- **Buchführung Backlog-Punkt 41 (reine Einordnung, kein Bau):** Die Überschrift
  „🔴 Prio 1 — als Nächstes dran" ist entfernt — Punkt 41 war seit 30.8.2026 gebaut, ihr
  einziger Inhalt, die Einordnung war seither nicht mitgewandert. Punkt 41s Inhalt bleibt
  unverändert stehen, nur ohne diese Überschrift darüber.
- **`STAND.md`:** Zeile zu Punkt 41 aus der Tabelle „Entscheidungen, die bei Ondo liegen"
  entfernt (keine offene Entscheidung mehr) · neuer Eintrag `v19.8.14` unter „Versionen" ·
  Sprachschlüsselzahl von 241 auf 251 nachgeführt (10 neue Schlüssel, von `pruefe.py`
  Abschnitt 13 selbst nachgezählt).
- **Verifikation:** `node --check` bestanden · Trockentest: 19 neue Prüfungen an
  `kilogGefiltert()`, plus die bestehenden 57 (Punkt 68) und 19 (Punkt 69) erneut
  ausgeführt, alle weiterhin bestanden · `pruefe.py` ohne Argument — ALLES SAUBER.
- **Fassungszahl:** alle drei aktiven Dokumente auf 77 gehoben (Blueprint 0.76).
  `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue
  Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert.)*

---

## ⚠ Was Fassung 76 ändert (4.9., Messstand nachgeführt — reine Dokumentation)

**Anlass:** Auftrag Ondo — Messstand in `STAND.md` mit den Zahlen vom 4.9.2026 nachführen.
Kein Codeaufwand, keine Backlog-Punkte betroffen.

- **`STAND.md`, Abschnitt „Aktueller Messstand" vollständig ersetzt** (Punkt 45 — ein Fakt,
  ein Ort, nicht daneben stehen lassen): Sonnet 468 bewertete Aussagen bei 3 % Abweichung
  und 54 % Trefferquote, Flash 465 bei 7 % und 50 %. Bestand unverändert 403
  Vorhersagen/6 Wetten — von Ondo selbst erklärt: die seither übernommenen Spiele waren
  bereits bestehende, offene Einträge, keine neuen. Gepaarter Vergleich jetzt 161 gepaarte
  Spiele (154 je Markt, dieselbe unerklärte Lücke wie zuvor, in anderer Grösse). KI-Trefferquote
  gesamt 52 % (486/933).
- **Erst angehalten, dann nachgeliefert (Arbeitsregel M):** Der erste Versuch, die vom
  Auftrag gelieferten Zahlen einzusetzen, liess `pruefe.py` FEHL melden — die
  Stufen-Verteilung je Gehirn fehlte, `pruefe.py` Abschnitt 8 verlangt sie mit einer Summe,
  die exakt die neue Kopfzahl ergibt. Nichts ausgeliefert, die Meldung im Wortlaut gezeigt,
  angehalten. Ondo hat die fehlenden Stufen nachgereicht (sein eigener Auslassungsfehler,
  nicht Claudes); beide Summen unabhängig nachgerechnet (Sonnet 78+295+61+32+0+2=468,
  Flash 74+212+147+25+5+2=465), erst danach eingesetzt.
- **Dabei zwei eigene Formulierungsfehler im ersten Versuch gefunden und behoben, ohne den
  Prüfer aufzuweichen (Fehlerart C6 vermieden):** Alte Vergleichszahlen als `(402/399)` bzw.
  „82 von 402" geschrieben — sieht für `pruefe.py`s Nenner-Heuristik wie eine neue,
  unpassende Bruchzahl aus. Umformuliert, nicht die Prüfung gelockert.
- **Neuer Befund, festgehalten:** Sonnet hat zum ersten Mal eine bewertete Aussage ab 80 %
  (zwei Aussagen, Stufe 90–99 %, beide eingetroffen) — löst die in mehreren vorigen
  Messständen stehende Aussage „Sonnet hat weiterhin KEINE bewertete Aussage ab 80 %" ab.
  Bei nur zwei Aussagen ausdrücklich **keine** Schlussfolgerung daraus gezogen (zu kleine
  Stichprobe).
- **`STAND.md`:** Fassungszahl allein geändert bei Datensicherung — Zeile zur letzten
  bestätigten Sicherung (4.9.2026, 09:33 Uhr) nachgeführt.
- **Verifikation:** `pruefe.py` ohne Argument — ALLES SAUBER. Kein Code betroffen, kein
  `node --check` nötig.
- **Fassungszahl:** alle drei aktiven Dokumente auf 76 gehoben (Blueprint 0.75).
  `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue
  Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert.)*

---

## ⚠ Was Fassung 75 ändert (4.9., Backlog-Punkt 69 gebaut, Nachfrage beantwortet, zwei Idee-Punkte)

**Anlass:** Auftrag Ondo — Backlog-Punkt 69 umsetzen (`pruefListe`/`pruefBilanz` speichern),
dazu eine Nachfrage zur chronologischen Einsortierung und zwei neue Idee-Punkte, nicht gebaut.

- **Punkt 69 gebaut, `beta.html` v19.8.13.** `pruefListe`/`pruefBilanz` sind Teil von `state`,
  keine `seedV`-Migration nötig. `pruefStark` bewusst aussen vor (Ondos Vorgabe). Alle rund
  zehn Fundstellen umgestellt, erschöpfend geprüft. Zwei bisher fehlende `save()`-Aufrufe
  ergänzt (`pruefAnwenden()`s `bet`-Zweig, `pruefIgnorieren()` vollständig), dazu ein
  `save()` am Ende von `abschluss()` für die endgültige Bilanz. Der Reset am Rundenanfang
  bekommt bewusst **kein** eigenes `save()` — löst sich von selbst, siehe Punkt 69.
- **Nachfrage beantwortet, mit Zeilenzitat:** Ein übernommener Vorschlag braucht keine
  gesonderte chronologische Einsortierung — er wird nie aus `state.kiProtokoll` entfernt,
  nur an Ort und Stelle verändert. Einzelheiten bei Punkt 69.
- **Zwei neue Punkte, nur Idee, nicht gebaut:** **70** (Such- und Filterfunktion im KI-Log)
  und **71** (eigener Reiter für offene Spiele, Rest als Archiv — ausdrücklich mit eigenem
  Plan und eigener Freigabe, nicht neben Punkt 69 gebaut).
- **Verifikation:** `node --check` bestanden. Trockentest: 19 neue Prüfungen plus die
  bestehenden 57 aus Punkt 68 erneut bestanden (keine Regression), alle an den echten,
  aus `beta.html` herausgeschnittenen Funktionen. `pruefe.py`: ALLES SAUBER.
- **Keine neuen Sprachschlüssel** (241 unverändert). **Kein Schnitt in der Messreihe.**
- **Fassungszahl:** alle drei aktiven Dokumente auf 75 gehoben (Blueprint 0.74).
  `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue
  Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert.)*

---

## ⚠ Was Fassung 74 ändert (3.9., Fund gemeldet und geprüft — `pruefListe` wird nie gespeichert, kein Bau)

**Anlass:** Chat 28 leitete Ondos Meldung weiter — nach einem Neuladen der App waren gefundene, noch nicht übernommene Schiedsrichter-Vorschläge verschwunden. Ausdrückliche Auflage: nur untersuchen und berichten, nichts an `beta.html` bauen.

- **Vermutung geprüft und bestätigt, mit Codezitat:** `pruefListe`/`pruefBilanz`/`pruefStark` sind `var`-Deklarationen ausserhalb von `state`; `save()` schreibt ausschliesslich `state` in `localStorage`. Ein Neuladen und ein zweiter Tastendruck lösen denselben, bereits seit der v19.8.9-Notiz dokumentierten Mechanismus aus — **neu ist nur das Gewicht des Verlusts** (seit v19.8.12 hängt an jedem Prüflauf ein bezahlter Sonnet-Lauf), nicht der Verlust selbst.
- **Nebenbefund geprüft:** `state.vorschlaege` ist nachweislich totes Feld (kein Zugriff ausserhalb der Initialisierung). Herkunft (vermutlich v18-„Value-Rechnung"-Rest) **nicht belegbar** — `beta.html` kam erst mit Fassung 35 (21.8.2026) in dieses Repo, frühere Geschichte fehlt. Als Vermutung gekennzeichnet, nicht als Befund.
- **Neuer Backlog-Punkt 69** mit vollständiger Kosten-/Komplexitätseinschätzung einer möglichen Absicherung angelegt — Status „Fund — Ondo vorzulegen, NICHT gebaut". **Kein Codeaufwand**, `beta.html` bleibt v19.8.12.
- **Regel-4-Prüfung durchgeführt (Backlog-Pflege ohne Chat-Anstoss):** Die seit Fassung 73 neu hinzugekommenen Punkte gegen die zwei Archivierungs-Kriterien geprüft. **Keiner qualifiziert:** Punkt 68 trägt wörtlich „Bewährung steht aus" · Punkt 0c ist nur teilweise gebaut, die ursprüngliche Idee bleibt ausdrücklich offen · Punkt 36 ist zwar in sich abgeschlossen, bleibt aber eng an die weiterhin ungeklärte elfte Fehlerart gebunden (dieselbe Behandlung wie bei Punkt 64) — im Zweifel stehen gelassen. **Kein Punkt archiviert.**
- **Grösse zur Kenntnis genommen, nicht behoben:** `Ondo-Control-Backlog.md` liegt bei rund 160.000 Zeichen, weiterhin über der 120.000-Zeichen-Grenze aus Punkt 65 — ein Abruf im Chat-Bereich bricht weiterhin vorzeitig ab. Ursache unverändert: viele abgeschlossene Punkte stehen mit voller Begründung im Haupttext, nicht die gestapelten Fassungsnotizen (die wurden mit Weg C schon einmal verschoben). Die Wahl zwischen den in Punkt 65 genannten Wegen bleibt Ondos Entscheidung.
- **Fassungszahl:** alle drei aktiven Dokumente auf 74 gehoben (Blueprint 0.73). `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert.)*

---

## ⚠ Was Fassung 73 ändert (3.9., Schiedsrichter robuster — Punkt 36 abgeschlossen, neuer Punkt 68, Zeitmessung)

**Anlass:** Ondos Auftrag vom 3.9.2026 in vier Teilen. Der Schiedsrichter entschied bis heute mit **einem** Lauf allein; ein Gedächtnis für frühere Läufe gibt es nicht (belegt: `pruefListe=[]` bei jedem Tastendruck). Gegen die Fehlerarten 7 bis 11 war nichts gebaut.

- **Teil 1 gebaut, `beta.html` v19.8.12 — Punkt 36 abgeschlossen.** Der **Schiedsrichter**-Auftragstext bekommt die Pflicht, das tatsächlich gespielte Format zu melden (Pflichtfeld `format`). Meldet **ein** Lauf ein Sonderformat, wird der Eintrag **sofort geparkt** — kein 90-Minuten-Wert wird erzwungen oder gerechnet, unabhängig von den anderen zwei Läufen. Neuer `parkGrund`-Wert `'sonderformat'`, sichtbar in Karte und Log-Text-Export. `stufeHolen()` bleibt unverändert; dies ergänzt die dortige Erkennung und fängt auf, was durchrutscht (Leeds-Leipzig).
- **Teil 2 gebaut — neuer Punkt 68, Mehrfachlauf-Absicherung.** Statt einem Lauf je Runde **drei, gleichzeitig abgeschickt** (`Promise.all`), damit sich die Wartezeit nicht verdreifacht. Zwei über Gemini, einer über den bestehenden Sonnet-Rückfallpfad (`claude-sonnet-4-6`) — mindestens einer also auf einem anderen Modell. Einigkeitsregel: 3/3 übernehmen ohne Markierung · genau zwei gleich übernehmen **mit** sichtbarer Markierung `e.refEinigkeit='2von3'` · alle drei verschieden **parken** (`parkGrund:'unstable_ref'`). Dazu vier feste Prüfungen im Code, ohne Modell.
- **Teil 3 gebaut — Quellenprüfung als NEGATIVliste** (Ergänzung zu Punkt 0c, jetzt gebaut statt nur Idee). Ausdrücklich **keine** Positivliste und keine Rangfolge unter den übrigen Quellen.
- **Teil 4 (Diagnose, kein Backlog-Punkt): Zeitmessung eingebaut, aber nur die Nachher-Zahl.** Eine Code-Sitzung hat keine API-Schlüssel und keinen Browser mit Ondos Daten — sie kann keinen echten Prüflauf messen und hat deshalb **keine Vorher-Zahl geschätzt** (Art. 11/14, Entscheidung Ondos vom 3.9.2026). Die App misst ab jetzt selbst und zeigt die Dauer eines Prüflaufs (in der Bilanz) und eines Vorhersage-Laufs an. **Beide Zahlen entstehen erst in Ondos App und sind noch nicht abgelesen.**
- **Vier Entscheidungen Ondos vom 3.9.2026 vorab eingeholt**, statt sie zu raten: (1) nur die Nachher-Zahl · (2) ein Lauf mit einer Quelle von der Negativliste bleibt sichtbar, zählt aber **nicht** als Beleg · (3) weniger als drei brauchbare Läufe → nichts übernehmen, erneut fragen, **nicht** parken · (4) drei einige Läufe mit nur einer Quelle → übernehmen und als „3 Läufe, 1 Quelle" markieren.
- **Verifikation:** `node --check` bestanden. Trockentest bestanden — **57 Prüfungen, alle bestanden**, und zwar an den **echten, aus `beta.html` herausgeschnittenen Funktionen**, nicht an einem Nachbau. `pruefe.py`: ALLES SAUBER.
- **7 neue Sprachschlüssel** (`refEinig2von3`, `refQuellenZahl`, `refVerworfen`, `parkGrundFormat`, `refEinAnbieter`, `refDauer`, `balGeparkt`) — Sprachschlüsselzahl 234 → **241**, von `pruefe.py` Abschnitt 13 selbst gezählt.
- **Kein Schnitt in der Messreihe** — der Schiedsrichter ist Messwerkzeug, nicht Messgegenstand (dieselbe Begründung wie bei Punkt 26 und 64).
- **Nicht angetastet, wie im Auftrag verlangt:** `state.seedV<7`, `state.seedV<8`, der `refRoh`-Export, `refRohAbgleich()`, die Vorhersage-Läufe der Gehirne, `bttsWort`/`bttsMismatch`, `stufeHolen()`. Keine rückwirkende Neubewertung von Sabah oder Celje — beide bleiben geparkt.
- **🔴 Fund am Prüfwerkzeug, dabei aufgefallen, NICHT behoben:** `pruefe.py` Abschnitt 3 sucht Querverweise mit **zwei** Mustern — `Punkt (\d+)(?![\da-c])` und `Backlog-Punkt (\d+)`. **Nur das erste hat den Zusatz, der einen Buchstaben nach der Ziffer ausschliesst.** Steht im Text das Wort „Backlog-Punkt" unmittelbar vor einer der Buchstaben-Nummern (0a, 0b, 0c), liest der Prüfer daraus einen Verweis auf eine **nackte Null als Punktnummer**, die es nicht gibt, und meldet FEHL — obwohl der Punkt existiert. Genau das ist beim Schreiben dieser Fassung **dreimal** passiert: erst in der Blueprint-Zeile, dann zweimal **in diesem Fundvermerk selbst** — einmal, weil er die kurze Schreibweise als Beispiel zitierte, und einmal, weil er die falsch gelesene Nummer in Anführungszeichen wiedergab. Ein Fundvermerk, der seinen eigenen Fund auslöst, ist selbst der beste Beleg dafür, wie leicht die Lücke zu treffen ist. **Der Prüfer wurde bewusst nicht entschärft** (eine Prüfung zu lockern, damit der eigene Text durchgeht, wäre Fehlerart C6); statt dessen sind beide Stellen umformuliert — im Blueprint auf „Punkt 0c des Backlogs". **Die Lücke bleibt und kehrt wieder**, sobald jemand die kurze Schreibweise wieder benutzt. Dieselbe Art Werkzeuglücke wie in Punkt 66 und wie die Funde in Fassung 69 und 70: der Prüfer prüft eine Schreibweise, nicht eine Tatsache. Nur festgehalten, kein Vorschlag, keine Entscheidung.
- **Fassungszahl:** alle drei aktiven Dokumente auf 73 gehoben (Blueprint 0.72). `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert.)*

---

## ⚠ Was Fassung 72 ändert (2.9., Regel 4 nachgeholt — Backlog-Pflege ohne Chat-Anstoss, auf Ondos Nachfrage)

**Anlass:** Ondo hat gefragt, ob die stehende Regel 4 („Code prüft und archiviert den Backlog künftig selbstständig, ohne Anstoss durch Chat") in dieser Sitzung angewandt wurde. **Antwort, ehrlich zuerst gegeben: Nein, nicht laufend** — obwohl in dieser Sitzung selbst mehrere Punkte mit genau den relevanten Status-Wörtern (GEBAUT, BEANTWORTET/GEKLÄRT) bearbeitet wurden. Nachgeholt, statt offen gelassen.

- **Alle Punkte mit Status GEBAUT/GEKLÄRT/ENTSCHIEDEN/BEANTWORTET/GESCHLOSSEN systematisch gegen die zwei Kriterien aus Regel 4 geprüft** (keine Bewährungs-Einschränkung im eigenen Text · an keine offene Untersuchung gebunden): 46, 54, 58, 63, 64, 67, 41, 36, 37, E, 43, 50.
- **Zwei Punkte archiviert, nach `BACKLOG-ARCHIV.md` verschoben:**
  - **37** (Kein Schutz gegen einen zweiten Vorhersagelauf am selben Tag) — GEBAUT 30.8.2026, die im Text offen gebliebene Frage („Zu klären, bevor gebaut wird…") ist im selben Punkt durch den GEBAUT-Block ausdrücklich beantwortet, kein Bewährungsvorbehalt, keine offene Untersuchung.
  - **67** (Kein eigener Branch mehr, direkt auf `main`) — ENTSCHIEDEN UND EINGEFÜHRT 30.8.2026, reine Ablaufregel ohne jeden Vorbehalt.
- **Zehn Punkte bewusst NICHT verschoben, mit Begründung:**
  - **46, 54** — tragen wörtlich „Bewährung steht aus".
  - **E** — trägt „mit Rückfall-Zusage" (Ondos Auflage „Funktioniert es nicht, wird eine andere Lösung gesucht oder der Schritt rückgängig gemacht") — sinngemäss dieselbe Einschränkung wie „Bewährung steht aus".
  - **58** — der eigentliche Fund („Der Widerspruch ist ungelöst") bleibt im selben Punkt ausdrücklich offen. Dieselbe Begründung wie schon bei der Archivierung vom 30.8.2026 (Fassung 61); nichts hat sich daran geändert.
  - **64** — die Celje/Sabah-Fälle warten ausdrücklich weiter auf die Reparatur des Schiedsrichters (siehe Rücknahme vom 2.9.2026) — direkt an eine offene Untersuchung (elfte Fehlerart) gebunden.
  - **41** — der Punkt selbst benennt „es sind zwei Probleme", die zweite Ursache der falschen Anpfiffzeiten bleibt unbekannt (Art. 11) und ist an die noch nicht abschliessend geklärte Untersuchung aus Punkt 43 gebunden.
  - **36** — der Punkt selbst sagt im letzten Satz „Punkt 36 selbst bleibt weiterhin unentschieden": Nur die Auftragstext-Änderung ist gebaut, die Grundsatzfrage nicht. **Nur festgehalten, nicht verändert** (Regel 4 erlaubt reines Verschieben, keine inhaltliche Klärung): Ein Punkt, dessen Kopfzeile „GEBAUT" sagt und dessen Schlusszeile „bleibt unentschieden" — das ist für einen künftigen Leser leicht misszuverstehen. Keine Entscheidung dazu getroffen, nur benannt.
  - **63** — Status ist „Idee — noch nicht gebaut", keine Erledigt-Kategorie, zählt nicht.
  - **43** — heute erst in dieser Sitzung angelegt (Fassung 69). Kein Bewährungsvorbehalt im Wortlaut, aber der Punkt bindet sich selbst an die noch unbeantwortete zweite Ursache aus Punkt 41 (Art. 11) — und ein am selben Tag anlegter Punkt sofort wieder zu archivieren, widerspricht dem Zweck der Regel (Bewährung im Sichtbaren). **Im Zweifel stehen gelassen.**
  - **50** — Ondos ausdrückliche Ausnahme („bleibt sichtbar"), unverändert seit Fassung 61.
- **Verlustbeweis von Hand geführt** (dieselbe Methode wie bei Punkt 65/Weg C, kein automatischer `pruefe.py`-Abschnitt dafür): Länge, Enthaltensein und Zeilen-Multimenge von (gekürzter Backlog + beide verschobenen Blöcke) gegen den Originaltext geprüft — identisch.
- **Querverweise geprüft:** Alle gefundenen Erwähnungen von „Punkt 37" und „Punkt 67" ausserhalb ihrer eigenen Einträge sind reine Nennungen ohne „siehe dort für Details" — bleiben unverändert, lösen sich über `pruefe.py` Abschnitt 3 weiterhin auf (Backlog und Archiv werden gemeinsam durchsucht), dieselbe Konvention wie bei Fassung 61.
- **Kein Codeaufwand**, `beta.html` bleibt v19.8.11. `pruefe.py`: ALLES SAUBER.
- **Fassungszahl:** alle drei aktiven Dokumente auf 72 gehoben (Blueprint 0.71). `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue Arbeitsregel. **Reine Anwendung der bereits am 30.8.2026 beschlossenen Regel 4** — keine neue inhaltliche Entscheidung über offene Punkte (Art. 8 unberührt, wie Regel 4 selbst festhält).
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert.)*

---

## ⚠ Was Fassung 71 ändert (2.9., Rechenfehler in Fassung 70 selbst berichtigt — vom Nachfolgechat gefunden)

**Anlass:** Der Nachfolgechat (Chat 28) hat beim Gegenlesen der Nachlieferung einen Widerspruch im selben Absatz von Fassung 70 gemeldet: „132.289 Zeichen, 12.289 über der Grenze" stand neben „nachgeliefert worden (12.299 Zeichen)" — zwei verschiedene Zahlen für dieselbe Sache. Chat 28 hat sich zurecht geweigert, selbst zu entscheiden, welche richtig ist, und die Prüfung an eine Code-Sitzung verwiesen (Art. 11, keine Rategenauigkeit).

- **Nachgerechnet gegen den historischen Commit (`2ae6682`, der Stand zum Zeitpunkt der Meldung):** Der wahre Bruchpunkt liegt bei Zeichen 120.000, mitten im Wort „Wie un". **Richtig ist 12.289** (132.289 − 120.000) — dieselbe Zahl, die im selben Absatz bereits einmal richtig stand. Die 12.299 waren ein eigener Messfehler dieser Sitzung: gezählt ab dem **Anfang der Anker-Zeile** (Zeichen 119.990), nicht ab dem **wahren Bruchpunkt** — zehn Zeichen Differenz, genau die Länge von `| **Wie un`, die der Nachfolger durch die Überlappungszeile ohnehin schon hatte.
- **Fassung 70s Absatz mit Streichung und Vermerk berichtigt, nicht stillschweigend überschrieben** (Arbeitsregel „Berichtigen statt danebenstellen") — die falsche Zahl bleibt sichtbar durchgestrichen, mit Erklärung der Ursache.
- **Zweite, kleinere Klärung im selben Zug (von Chat 28 als Randbemerkung genannt, nicht als Fehler):** „rund ein Zehntel der Pflichtlektüre fehlte" bezog sich auf den Backlog allein, nicht auf alle vier Dokumente zusammen — wie bereits beim ersten Beleg von Punkt 65 („rund ein Fünftel fehlt"). Wortlaut ergänzt, damit das nicht missverständlich bleibt.
- **Bestätigt, nicht verändert:** Chat 28s Einschätzung „Weg C wirkt, hält aber nicht" ist richtig und durch die Fassungen 61–69 selbst belegt — keine Korrektur nötig.
- **Kein Codeaufwand**, `beta.html` bleibt v19.8.11. `pruefe.py`: ALLES SAUBER.
- **Fassungszahl:** alle drei aktiven Dokumente auf 71 gehoben (Blueprint 0.70). `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert.)*

---

## ⚠ Was Fassung 70 ändert (2.9., Leselängen-Grenze ein drittes Mal belegt, veraltete Sprachschlüsselzahl berichtigt)

**Anlass:** Der Nachfolgechat hat bei der Übergabe von selbst gemeldet, dass sein Backlog-Abruf mitten im Wort abbricht — genau der Fall aus Punkt 65. Beim Nachliefern des fehlenden Teils ist eine veraltete Zahl darin aufgefallen.

- **Punkt 65 ergänzt, dritte unabhängige Bestätigung — diesmal von aussen gemeldet und im Repo nachgerechnet.** Der Nachfolger nannte den letzten empfangenen Text im Wortlaut (`| **Wie un`); nachgemessen liegt diese Stelle bei **exakt Zeichen 120.000**. Der Backlog stand bei **132.289 Zeichen**, **12.289 über der Grenze** — rund ein Zehntel des Backlogs fehlte (Bezug auf diese eine Datei, nicht auf alle vier Pflichtdokumente zusammen — wie schon bei der ersten Bestätigung von Punkt 65, „rund ein Fünftel fehlt"). **Rückfall gegenüber Fassung 60:** Weg C hatte auf 108.699 Zeichen gekürzt, die Fassungen 61 bis 69 sind wieder darüber gewachsen. Weg C wirkt, hält aber nicht. ~~Der fehlende Rest ist nach Weg B nachgeliefert worden (12.299 Zeichen mit überlappender Nahtstelle).~~ **🔴 BERICHTIGT (Fassung 71, 2.9.2026, gefunden vom Nachfolgechat):** Die 12.299 waren falsch gerechnet — nicht vom wahren Bruchpunkt (Zeichen 120.000, mitten im Wort „Wie un") aus gezählt, sondern vom Anfang der Anker-Zeile (Zeichen 119.990), die der Nachfolger durch die Überlappung ohnehin schon hatte. Richtig ist **12.289 Zeichen** — dieselbe Zahl wie oben (132.289 − 120.000), kein zweiter, abweichender Wert. Der fehlende Rest ist nach Weg B nachgeliefert worden, mit einer zusätzlichen Zeile Überlappung zur Nahtprüfung. **Keine Entscheidung getroffen** — die Wahl zwischen A, B und C liegt weiterhin bei Ondo.
- **🔴 Veraltete Zahl im fehlenden Teil berichtigt (Fehlerart C3 — Folgewirkung woanders nicht geprüft):** Die Tabelle „Technische Schuld" nannte **229 Sprachschlüssel, Stand 28.8.2026**; richtig sind seit v19.8.9 **234**. Die Zahl ist **nicht** auf den neuen Wert gesetzt, sondern durch einen Verweis auf `STAND.md` ersetzt worden — sie war hier ein zweiter Ort für dieselbe Tatsache (Punkt 45) und wäre sonst erneut unbemerkt gealtert. **Gefunden, weil der fehlende Teil vor dem Nachliefern durchgesehen wurde**, nicht durch den Prüflauf.
- **Zweiter Fund am Prüfwerkzeug, nicht behoben:** `pruefe.py` Abschnitt 6 hat die falsche Zahl nicht gefangen. Er prüft das Muster `**Sprachschlüssel: N**`; die Tabellenzelle schrieb die Zahl anders (`(229 Schlüssel × 3 Sprachen …)`). **Der Prüfer prüft eine Schreibweise, nicht eine Tatsache** — dieselbe Art Lücke wie in Punkt 66 und wie der Fund zur festen Bestandszahlen-Liste in Fassung 69. Nur festgehalten, kein Vorschlag, keine Entscheidung.
- **Kein Codeaufwand** (kein neuer `beta.html`-Stand, `beta.html` bleibt v19.8.11). `pruefe.py`: ALLES SAUBER.
- **Fassungszahl:** alle drei aktiven Dokumente auf 70 gehoben (Blueprint 0.69). `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert.)*

---

## ⚠ Was Fassung 69 ändert (2.9., Sabah/Celje-Rücknahme, neuer Messstand, Punkt 43 nachgetragen, Aufräumen)

**Anlass:** Diese Chat-Sitzung endet. Ondo hat vor der Übergabe an einen neuen Chat fünf Teile beauftragt — der dringlichste ist die Rücknahme einer verfrühten Eintragung.

- **Teil 1 gebaut, `beta.html` v19.8.11 — Rücknahme.** Ondos Klarstellung: „Der Schiedsrichter ist repariert" heisst, **er liefert ab sofort nur noch richtige, zuverlässige Ergebnisse für alle künftigen Spiele, ohne Gegenprüfung im Chat.** Diese Bedingung ist nicht erfüllt, die elfte Fehlerart besteht unverändert — die manuelle Eintragung vom 30.8.2026 (Punkt 64, Nachfrage Teil 3) war verfrüht und übergeht die eigene Auflage aus Punkt 64. Neue Migration `state.seedV<8` setzt beide Spiele vollständig zurück (Endstand, Halbzeit, Verlängerung und `ergebnisQuelle` entfernt, Märkte und Eintrag wieder `offen`, `geparkt` wieder `true`, `parkGrund` wieder `'unstable_ref'`). Anker ist `e.ergebnisQuelle==='extern_manuell'` statt eines Datums — die Datumsfrage, die diesen Punkt zweimal in die Irre geführt hat, ist damit für die Rücknahme gegenstandslos. `state.seedV<7`, `refRohAbgleich()` und der `refRoh`-Export **nicht angetastet**; `e.refRoh` bleibt vollständig erhalten.
- **🔴 Abweichung vom Wortlaut des Auftrags, per Rückfrage geklärt (Art. 11):** Der Auftrag nannte nur Sabah und hielt NK Celje–Slovan Bratislava für „bereits geparkt". Der Code belegt das Gegenteil — `seedV<7` entparkt und bewertet **beide**. Vor der Änderung rückgefragt statt geraten; **Ondo hat am 2.9.2026 entschieden, beide zurückzunehmen.** Punkt 64 und `STAND.md` sind entsprechend berichtigt, mit Streichung und Vermerk, nicht stillschweigend.
- **Teil 2 gebaut:** Der Abschnitt „Aktueller Messstand" in `STAND.md` ist **vollständig ersetzt** durch die Ablesung vom 2.9.2026 (403 Vorhersagen, Sonnet 402 bei 6 %, Flash 399 bei 5 %, gepaarter Vergleich, Wett-Saldo). Der nie eingetragene Zwischenstand vom 30.8.2026 (399/396) ist zusammen mit dem alten 14.8.-Stand (330/327) in die Zeile „Vorherige Stände" gewandert. **Ausdrücklich vermerkt:** Diese Zahlen enthalten die beiden zurückgenommenen Spiele noch — sie fallen erst heraus, wenn Ondo v19.8.11 lädt.
- **Teil 3 nachgetragen:** Punkt 43 (Auswertung der Anpfiffzeiten seit dem 10.8.) ist als **beantwortet/geklärt** eingetragen, mit der ausdrücklichen Grenze „interner Abgleich, keine erschöpfende externe Prüfung". Die Antwort war im Chat gegeben und nie eingetragen — Arbeitsregel F.
- **Teil 4, Aufräumen:** **PR #1 war bereits geschlossen** (nicht gemergt, Stand 31.8.2026) — nichts zu tun, nur festgestellt. **Drei** verwaiste Branches statt der zwei genannten (`claude/ondo-control-chat-handover-o4v9vz` kommt hinzu, die Spitze von PR #1), alle drei per `git merge-base --is-ancestor` als vollständig in `main` enthalten belegt; Löschung **nicht erneut versucht** (Rechte-Grenze HTTP 403, bereits zweifach belegt). **Muster-Korrektur ausgeführt:** zwei eindeutige, kleine Stellen in `MUSTER_Ondo-Control_Uebergabe.md` berichtigt (veraltete `pruefe.py`-Zeile, fehlender `archiv/`-Pfad).
- **Teil 5:** Übergabemappe und Abnahme für einen **neuen Chat** erstellt — volle Übergaberegel mit Kontrollfragen, **nicht** die abgeschwächte Code-Fassung aus Punkt 61. Beide ausdrücklich **nicht** ins Repo, nur als Text in der Antwort.
- **Verifikation:** `node --check` bestanden. Trockentest der neuen Migration, 16 Prüfungen, alle bestanden. `pruefe.py`: ALLES SAUBER (76 Einzelprüfungen).
- **🔴 Fund am Prüfwerkzeug, dabei aufgefallen, nicht behoben:** `pruefe.py` Abschnitt 8 führt eine feste Liste überholter Bestandszahlen (180, 207, 135, 87, 224, 204, 190, 414) und meldet FEHL, sobald eine davon im Messstand-Abschnitt auftaucht. Beim neuen Messstand hat er die **135** beanstandet — das ist hier aber Flashs Anzahl in der Stufe 60–69 %, ein gültiger aktueller Wert, nicht der alte Bestand vom 6.8. **Der Prüfer wurde bewusst NICHT entschärft** (das wäre Fehlerart C6, ein Prüfer, der seinen Sollwert vom Geprüften bekommt); statt dessen ist die doppelte Zahl aus der Einordnungszeile entfernt worden — sie steht ohnehin schon in der Verteilungszeile (Punkt 45). **Die Kollision kehrt wieder**, sobald ein anderer gültiger Wert zufällig einer alten Bestandszahl gleicht. Nur festgehalten, kein Vorschlag, keine Entscheidung — dieselbe Art Werkzeuglücke wie in Punkt 66.
- **Keine neuen Sprachschlüssel** (Sprachschlüsselzahl unverändert 234, von `pruefe.py` Abschnitt 13 selbst gezählt). **Kein Schnitt in der Messreihe**, aber ein Sprung in den Kennzahlen, sobald v19.8.11 geladen wird.
- **Fassungszahl:** alle drei aktiven Dokumente auf 69 gehoben (Blueprint 0.68). `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert.)*

---

## ⚠ Was Fassung 68 ändert (30.8., main auf vollständigen Stand gebracht, zwei Branches geklärt, neue Arbeitsweise)

**Anlass:** Ondo will keine Branches mehr für laufende Arbeit — nur `main`, direkt (Ausnahme: `mistral`, Punkt 62).

- **Teil 1 gebaut:** `main` stand seit dem ersten Merge (`f795796`) zurück, während der Arbeitsbranch bei `4506cd0` (Fassung 67, v19.8.10) stand — drei Lieferungen (36/37/41/64-Nachfrage, refRoh-Export, Celje/Sabah-Berichtigung) hatten `main` nie erreicht. Jetzt per `--ff-only` nachgezogen, ohne Konflikt. `main` geprüft: Fassung 67, v19.8.10, `pruefe.py`: ALLES SAUBER.
- **Teil 2 geklärt:** `claude/backlog-stand-update-wgp612` und `claude/ergebnisse-pruefen-28-8-mnq1au` waren unerklärt. Beleg (`git merge-base --is-ancestor`): beide vollständig in `main` enthalten, keine fehlende Arbeit, kein Konflikt. Löschung versucht, wie erwartet an der bekannten Rechte-Grenze gescheitert (HTTP 403, siehe Punkt 53) — beide Branches bleiben stehen, Ondo müsste sie von Hand löschen.
- **Teil 3 entschieden und festgehalten:** Neuer Backlog-Punkt 67 — ab sofort direkt auf `main`, kein eigener Branch mehr je Lieferung. `--ff-only` bleibt, kein Force, kein Rebase.
- **Kein Codeaufwand** (kein neuer `beta.html`-Stand), `node --check` trotzdem bestanden (nichts geändert). `pruefe.py`: ALLES SAUBER.
- **Fassungszahl:** alle drei aktiven Dokumente auf 68 gehoben (Blueprint 0.67). `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue Arbeitsregel (reine Ablaufentscheidung, wie schon bei Backlog-Regel 4).
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert.)*

---

## ⚠ Was Fassung 67 ändert (30.8., Berichtigung: Celje/Sabah-Daten waren vertauscht)

**Anlass:** Ondo hat die Klarstellung nachgereicht — bei der Rückfrage in Fassung 66 ist ihm selbst ein Fehler unterlaufen, keine Falschmeldung dieser Sitzung. Mehrfach extern gegengeprüft (ESPN, UEFA.com, Sofascore, TNT Sports, Flashscore, plus das KI-Log selbst): **Sabah FC–Hapoel Beer-Sheva FC = 25.8.2026, NK Celje–Slovan Bratislava = 26.8.2026** — seit v19.8.5 (28.8.2026) durchgehend umgekehrt dokumentiert und kodiert.

- **Dringlichste Frage beantwortet, mit Codezitat:** In der `seedV<6`-Migration (`beta.html`, Zeile 548–550) müssen Datum UND beide Stichwörter gleichzeitig zutreffen; Celjes Stichwörter (`celje`,`bratislava`) können nie mit Sabahs (`sabah`,`beer`) kollidieren. Eine **Vertauschung zwischen den zwei Spielen war strukturell ausgeschlossen** — die einzig mögliche Fehlwirkung eines falschen Datums war **Nicht-Zuordnung** (kein Datenschaden, die Zuweisung lief ins Leere). Diese Code-Sitzung hat keinen Zugriff auf Ondos Browser-`localStorage` und kann daher kein „vorher/nachher" an den echten Daten belegen.
- **Berichtigung gebaut, `beta.html` v19.8.10:** Neue, robustere Migration `state.seedV<7` — neue Gate-Nummer statt Änderung an `seedV<6` (die könnte bei Ondo schon gelaufen sein; eine Änderung an derselben Nummer würde dort nie mehr ausgeführt). Akzeptiert für beide Spiele sowohl 25. als auch 26.8.2026, verlangt zusätzlich `e.geparkt===true` (nur ein von Ondo selbst geparktes Spiel kommt infrage), Stichwörter bleiben die eindeutige Unterscheidung. Alter `seedV<6`-Block bleibt unverändert stehen (Codehistorie), nur mit Berichtigungsvermerk versehen.
- **STAND.md korrigiert:** Fehlerart-11-Zeile und die „Versionen"-Einträge zu v19.8.5 und v19.8.9 — Daten mit Streichung und Vermerk berichtigt, nicht stillschweigend überschrieben.
- **Verifikation:** `node --check` bestanden. Trockentest bestanden: echte Daten (Sabah 25.8./Celje 26.8.) korrekt zugeordnet · bereits bewerteter Eintrag nicht überschrieben · nicht geparktes Spiel nicht angefasst · unbeteiligtes geparktes Spiel an drittem Datum unberührt · unbeteiligtes Spiel mit anderen Stichwörtern am selben Datum unberührt · Sabah und Celje vertauschen sich nie, auch bei gleichem Datum. `pruefe.py`: ALLES SAUBER.
- **Keine neuen Sprachschlüssel.** Kein Schnitt in der Messreihe.
- **Fassungszahl:** alle drei aktiven Dokumente auf 67 gehoben (Blueprint 0.66). `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert.)*

---

## ⚠ Was Fassung 66 ändert (30.8., Nachfrage zu Punkt 64, drei weitere Teile)

**Anlass:** Ondo hat über den neuen `refRoh`-Export die Celje/Sabah-Läufe ausgewertet und extern nachgeprüft — Sabahs Endstand nach 90 Minuten war falsch. Drei Teile: Auswahlmechanismus klären (Codezitat), Widersprüche sichtbar machen statt unkommentiert einen Wert zu zeigen, die zwei Spiele mit verifiziertem Stand eintragen.

- **Teil 1 beantwortet:** Kein Auswahlmechanismus — `pruefListe` wird bei jedem Tastendruck neu aufgebaut, frühere Läufe werden ersatzlos verworfen, nicht verglichen (Codezitat in Punkt 64).
- **Teil 2 gebaut:** Neues Feld `geparst` an `refRoh`-Läufen mit bestätigtem Ergebnis, neue Funktion `refRohAbgleich(e)`, Warnzeile in der KI-Log-Karte bei widersprechenden Läufen (90-Minuten-Stand oder Verlängerung). Grenze: ältere Läufe ohne `geparst` zählen nicht mit.
- **Teil 3 gebaut:** Celje (~~25.8.~~ **richtig: 26.8., siehe Fassung 67**, 1:1) und Sabah (~~26.8.~~ **richtig: 25.8., siehe Fassung 67**, 3:2) extern verifiziert und per einmaliger Migration (`state.seedV<6`) eingetragen, Herkunft ehrlich gekennzeichnet (`ergebnisQuelle:'extern_manuell'`), `parkGrund` entfernt, fliessen normal in die Kalibrierung ein.
- **Dabei selbst gefunden und im selben Zug berichtigt:** ein Widerspruch in `STAND.md`s Fehlerart-11-Zeile (die zuvor genannten „extern belegten Werte" waren tatsächlich zwei der App-eigenen, unzuverlässigen Läufe).
- **Zweiter Widerspruch per Rückfrage geklärt, nicht selbst aufgelöst:** Die Anfrage nannte Celje/Sabah-Daten umgekehrt zur bisherigen Dokumentation — vor der Codeänderung rückgefragt (Art. 11), Ondo hat die bisherige Dokumentation bestätigt. **🔴 Berichtigung, selber Tag (Fassung 67):** Diese Bestätigung war selbst ein Irrtum, kein Falschbericht dieser Sitzung — die bisherige Dokumentation war die ganze Zeit vertauscht (seit v19.8.5), siehe Fassung 67.
- **Verifikation:** `node --check` bestanden. Trockentest bestanden (widersprechende Läufe, übereinstimmende Läufe, zu wenig Vergleichsbasis, Verlängerungs-Widerspruch, Migration trifft genau die richtigen zwei Spiele, überschreibt nichts bereits Bewertetes). `pruefe.py`: ALLES SAUBER.
- **3 neue Sprachschlüssel** (`refWiderspruch`, `refRunsVon`, `ergebnisManuell`). Kein Schnitt in der Messreihe. Sprachschlüsselzahl 231 → 234.
- **Fassungszahl:** alle drei aktiven Dokumente auf 66 gehoben (Blueprint 0.65). `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert.)*

---

## ⚠ Was Fassung 65 ändert (30.8., Nachfrage zu Punkt 64 — refRoh lesbar gemacht)

**Anlass:** Seit v19.8.5 (Punkt 64) speichert die App den rohen Schiedsrichter-Antworttext (`e.refRoh`), aber ohne Ansicht oder Export — Ondo bat um eine kleine, zusätzliche Ausgabe dafür.

- **Punkt 64 ergänzt (nicht neu angelegt), `beta.html` v19.8.8:** Neuer Knopf im selben Kartenbereich wie „Log als Text", nutzt denselben Zeitraum. Gibt zu den ausgewählten Einträgen zusätzlich `e.refRoh` aus, falls vorhanden — sonst „kein refRoh gespeichert" statt leerem Text. Kein Zugriff auf Schlüsselfelder.
- **2 neue Sprachschlüssel** (`refRohBtn`, `refRohEmpty`) — mehr als die angefragte „evtl. eine Knopfbeschriftung", ausdrücklich gemeldet: ein zweiter Schlüssel für die übersetzbare Fallback-Meldung.
- **Verifikation:** `node --check` bestanden. Trockentest bestanden (Eintrag mit `refRoh`, Eintrag ohne, leerer Zeitraum). `pruefe.py`: ALLES SAUBER.
- **Kein Schnitt in der Messreihe.** Sprachschlüsselzahl 229 → 231.
- **Fassungszahl:** alle drei aktiven Dokumente auf 65 gehoben (Blueprint 0.64). `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert.)*

---

## ⚠ Was Fassung 64 ändert (30.8., drei Backlog-Punkte gebaut — Auftrag Ondo)

**Anlass:** Ondo hat Backlog-Punkte 36, 37 und 41 entschieden und in einer Lieferung in Auftrag gegeben.

- **Punkt 36 gebaut:** Schiedsrichter-/Spielformat-Auftragstext schliesst jetzt namentlich Sonderformate aus (2x60, 3x45 u. ä.) statt nur verkürzte Formate; reguläre Verlängerung (2x15) bleibt ausdrücklich erlaubt. Gemessen wird weiterhin Stand nach 90 Minuten plus Nachspielzeit.
- **Punkt 37 gebaut:** `vorhersagen()` überspringt einen Eintrag, wenn dasselbe Gehirn für dasselbe Spiel (Namensvarianten wie bei S1) am selben Tag bereits einen Eintrag hat. Keine Begrenzung der Läufe pro Tag, nur Duplikate werden übersprungen.
- **Punkt 41 gebaut:** `wettbewerb`/`anpfiff`/`stufe` werden über den Spielnamen aus der Liste nachgeschlagen statt über `paket.liste[idx]`. Kein Treffer: Felder bleiben leer/`null`.
- **Neue gemeinsame Funktion `normName()`** in `beta.html` (v19.8.7): fasst die bisher in `spielListeHolen` lokale Namensnormalisierung (S1) an einer Stelle zusammen, jetzt auch von Punkt 37 und Punkt 41 verwendet. Kein Verhaltensunterschied gegenüber der bisherigen `schluessel()`-Funktion in `spielListeHolen`.
- **Bekannte, unveränderte Grenze bei allen drei Namensvergleichen (S1, Punkt 37, Punkt 41):** `normName()` gleicht Gross-/Kleinschreibung, Satzzeichen und Strichvarianten aus, entfernt aber keine Wörter wie „FC" — der historische Fall „Red Bull Salzburg" gegen „FC Red Bull Salzburg" (Punkt 37) bleibt damit ein nicht erkanntes Duplikat. Durch Trockentest bestätigt, nicht neu — unverändert durch diese Lieferung.
- **Verifikation:** `node --check` auf dem extrahierten Skript bestanden. Trockentest bestanden: Punkt 37 (zwei Läufe desselben Spiels/Tages/Gehirns → zweiter übersprungen; anderes Spiel/Tag/Gehirn → nicht übersprungen) und Punkt 41 (Antwort in anderer Reihenfolge als die Liste → richtiges Spiel gefunden; kein Treffer → Felder leer/`null`). `pruefe.py`: ALLES SAUBER.
- **Kein Schnitt in der Messreihe bei allen dreien.** Keine neuen Sprachschlüssel (Sprachschlüsselzahl unverändert 229, gegen die Änderung geprüft).
- **Fassungszahl:** alle drei aktiven Dokumente auf 64 gehoben (Blueprint 0.63). `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert.)*

---

## ⚠ Was Fassung 63 ändert (30.8., 31. Fundstelle nachgetragen — Ondos eigenes Gegenlesen)

**Anlass:** Ondo hat Commit `a939a86` selbst über die vollen Commit-Hash-Links gegengelesen (zweites, echt unabhängiges Gegenlesen nach ChatGPT) und eine weitere Stelle gefunden, die die als „vollständig" bezeichnete Nachsuche zu Fassung 62 übersehen hatte.

- **`STAND.md`, Abschnitt „Versionen", „Beta zuvor: v19.8.3":** „Backlog-Punkte E und 2 gebaut." — Punkt 2 ist archiviert, Punkt E nicht. Berichtigt auf „Backlog-Punkte E und 2 gebaut (Punkt 2 seit 30.8.2026 in `BACKLOG-ARCHIV.md`, Punkt E unverändert im Backlog)" — **bewusst nicht Ondos vorgeschlagener Wortlaut „E und 2 (seit 30.8.2026 in BACKLOG-ARCHIV.md) gebaut"**, weil der die Klammer über beide Punkte spannt und damit fälschlich nahelegen würde, auch Punkt E sei archiviert. Abweichung vom vorgeschlagenen Wortlaut, mit Begründung, nicht stillschweigend.
- **`Blueprint.md` unabhängig neu abgesucht, wie aufgetragen** — nicht die eigene Fundliste von Fassung 62 bestätigt, sondern neu gesucht. Dabei ein eigener Methodenfehler gefunden: Das erste Suchmuster erkannte Genitiv-Formen wie „Punkt 51s" nicht (keine Wortgrenze zwischen Ziffer und folgendem Buchstaben). Mit korrigiertem Muster erneut über alle drei Dokumente gesucht — **keine weitere, bisher unentdeckte Lücke gefunden**, alle Genitiv-Stellen lagen zufällig im selben Satz wie eine bereits korrekte Angabe.
- **Backlog-Punkt 66 ergänzt** (nicht neu angelegt): Der eigene Methodenfehler ist ein zweiter, unabhängiger Beleg dafür, dass manuelle bzw. ad-hoc-skriptgestützte Nachsuche bei drei Dokumenten und zehn Nummern an Grenzen stösst — Mensch (Ondo, `STAND.md`) und Skript (diese Sitzung, `Blueprint.md`) übersahen je eine andere Art von Lücke. Stützt den in Punkt 66 stehenden, nicht gebauten Vorschlag stärker, ändert aber nichts an der Kostenentscheidung.

- **Fassungszahl:** alle drei aktiven Dokumente auf 63 gehoben (Blueprint 0.62). `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert.)*

---

## ⚠ Was Fassung 62 ändert (30.8., Fundort-Angaben nachgetragen — ChatGPTs Gegenlesen zu PR #1)

**Anlass:** ChatGPTs Gegenlesen zu PR #1 (Fassung 58–61) ergab „Freigabe — nein": Mehrere Querverweise auf die zehn in Fassung 61 archivierten Punkte nannten die Punktnummer, ohne zu sagen, dass der Punkt jetzt in `BACKLOG-ARCHIV.md` steht. `pruefe.py` Abschnitt 3 fängt das nicht — es prüft nur, OB die Nummer irgendwo existiert, nicht OB die Fundstelle mitgenannt wird.

- **Vier von ChatGPT konkret zitierte Stellen korrigiert** (alle in `Ondo-Control-Backlog.md`): „Was der ausgefallene Lauf gekostet hat, steht bei Punkt 52" · „Hängt zusammen mit Punkt 55" · „dieselbe Grenze wie bei Punkt 51" · der übersprungene Verlustbeweis „(Punkt 52)".
- **Vollständig neu abgesucht, wie aufgetragen** — nicht nur der Backlog, auch `STAND.md` und `Blueprint.md`, jede Erwähnung der zehn Nummern (2, 47, 48, 49, 51, 52, 55, 56, 59, 60), auch beiläufige. **26 weitere Stellen gefunden**, darunter fünf allein zu Punkt 47 — beim ersten Durchgang komplett übersehen. Alle 30 (4 + 26) tragen jetzt eine Fundort-Angabe. Aufteilung: Backlog 13 Zeilen, `STAND.md` 5 Zeilen, `Blueprint.md` 12 Zeilen (drei Zeilen mit zwei Nummern in einem Satz tragen die Angabe zweimal).
- **Bewusst einbezogen: auch Blueprints datierte Änderungsnotizen** (z. B. „Was Fassung 0.24 ändert (15.8.2026)"), nicht nur laufender Text. Begründung: Ein Leser, der einer Punktnummer folgt, trifft dasselbe Auffindbarkeitsproblem unabhängig davon, wie alt der Satz ist, in dem sie steht — das Datum der Aussage ändert nichts daran, wo der Punkt heute steht.
- **Neuer Backlog-Punkt 66 aufgenommen** (Fund, nicht zu bauen): `pruefe.py` prüft Existenz, nicht Fundort-Angabe — echte Werkzeuglücke, mit einem nicht umgesetzten Vorschlag und offen benannten Schwierigkeiten.
- **Kein Inhalt sonst geändert.** Keine weitere inhaltliche Korrektur, reine Fundort-Ergänzung.

- **Fassungszahl:** alle drei aktiven Dokumente auf 62 gehoben (Blueprint 0.61). `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert — Punkt 66 ist Fund, keine Entscheidung.)*

---

## ⚠ Was Fassung 61 ändert (30.8., Backlog archiviert — Teil 2 von Chat 27s Auftrag)

**Anlass:** Chat 27 hat einen Auftrag zur Backlog-Pflege übermittelt (Teil 1: PR statt direktem Vorwärtsschieben nach `main` — Teil 2 dieser Fassung; Teil 3: Backlog-Pflege wird dauerhafte Code-Aufgabe, siehe Regel 4 oben).

**Zehn erledigte Punkte nach `BACKLOG-ARCHIV.md` verschoben** (23.995 Zeichen), nach Ondos Kriterium: Status GEBAUT/GEKLÄRT/ENTSCHIEDEN/BEANTWORTET/GESCHLOSSEN **und keine Bewährungs-Einschränkung im Punkt selbst**. Verschoben: **2** (Erster Lernschritt) · **47** (Selbsttest für die App) · **48** (Struktur- und Reihenfolgebeweis) · **49** (Messmethodik und Interpretationsgrenzen) · **51** (Gepaarter Vergleich Sonnet gegen Flash) · **52** (Der Verlustbeweis braucht ein Ende) · **55** (Arbeitsteilung Chat/Code/Cowork) · **56** (Nutzungsgrenzen) · **59** (`pruefe.py`-Zeitstempel-FEHL geklärt) · **60** (Sprachschlüsselzahl geklärt).

**Nicht verschoben, mit Begründung:**
- **46, 54** — Status trägt wörtlich „Bewährung steht aus".
- **61** — „noch nicht bewährt".
- **E** — „Ob es wirkt, zeigt erst der nächste Prüflauf", dazu Ondos Rückfall-Auflage; ausserdem eine noch offene Teil-Entscheidung (Geminis Antwort übernehmen oder nicht).
- **64** — GEBAUT, aber die Celje/Sabah-Markierung bleibt ausdrücklich an die Reparatur des Schiedsrichters (elfte Fehlerart) gebunden — im Zweifel nicht verschoben, wie aufgetragen.
- **58** — BEANTWORTET, aber der eigentliche Fund („Der Widerspruch ist ungelöst") bleibt im selben Punkt ausdrücklich offen.
- **50, 62** — Ondos ausdrückliche Ausnahmen (bleibt sichtbar · auf dem Prüfstand).

**Ein Querverweis berichtigt:** Punkt 36 (bleibt offen, Prio 1) verwies mit „Einzelheiten … stehen bei Punkt 51" auf einen jetzt archivierten Punkt — Verweis um den Fundort ergänzt, damit er nicht ins Leere zeigt. Alle anderen gefundenen Verweise auf verschobene Punkte sind reine Erwähnungen ohne „siehe dort für Details" und bleiben unverändert; sie lösen sich über `pruefe.py` Abschnitt 3 weiterhin auf, weil dessen Punktprüfung Backlog und Archiv gemeinsam durchsucht.

**Verlustbeweis von Hand geführt:** Jeder verschobene Block wurde wortgleich im vorherigen Commit-Stand nachgewiesen; Backlog minus verschobene Blöcke ergibt exakt den neuen Dateikörper (byte-genau geprüft). Kein neuer `pruefe.py`-Abschnitt dafür — dieselbe, bereits in Punkt 65 und Fassung 60 offen benannte Lücke.

**Grösse:** Backlog vorher 108.699 Zeichen (Fassung 60), nachher **88.442** Zeichen.

- **Fassungszahl:** alle drei aktiven Dokumente auf 61 gehoben (Blueprint 0.60). `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert. **Eine neue, dauerhafte Zuständigkeitsregel** (Regel 4 oben) — keine Arbeitsregel im Sinn von Abschnitt 2c des Blueprints, sondern eine Pflegeregel dieses Dokuments.
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert.)*

---

## ⚠ Was Fassung 60 ändert (30.8., Backlog gekürzt — Weg C, Punkt 65)

**Anlass:** Backlog-Punkt 65 (die 120.000-Zeichen-Grenze im Chat-Bereich) nannte drei Wege. Ondo hat **Weg C** beauftragt: die gestapelten Abschnitte „Was Fassung N ändert" ins Archiv verschieben, nach dem Vorbild von Punkt 18.

- **Verschoben:** Die Fassungsabschnitte 24 bis 59 (36 Abschnitte, 50.570 Zeichen) stehen jetzt in `BACKLOG-ARCHIV.md`, oberhalb von Fassung 23 — die Reihenfolge bleibt absteigend durchgehend erhalten, kein Bruch zwischen Fassung 59 und Fassung 23.
- **Verlustbeweis, von Hand geführt, nicht durch einen neuen `pruefe.py`-Abschnitt:** Der ursprüngliche Backlog-Text (Commit `35ad71f`) wurde aus `Kopf + verschobener Block + Rest` byte-genau rekonstruiert und gegen das Original verglichen — identisch bis auf diesen einen neuen Absatz. **Offen, wie schon beim ursprünglichen Split von Punkt 18:** `pruefe.py` prüft diese zweite Trennung nicht automatisch nach, dieselbe Lücke wie bei `PROJEKT-STATUS.md` (Punkt 52, seit 30.8.2026 in `BACKLOG-ARCHIV.md`) und bereits in Punkt 65 selbst als Haken benannt. Ein dauerhafter, automatischer Beweis wäre eine eigene Codeänderung an `pruefe.py` und ist hier bewusst **nicht** mitgeliefert — Weg C hat nur die Kürzung verlangt.
- **Nur Änderungsnotizen sind verschoben, keine offenen Punkte.** Punkt 1 bis 65 stehen unverändert im Backlog — „Nur offene Punkte" gilt weiterhin für den eigentlichen Inhalt dieser Datei.
- **Grösse:** Backlog vorher 156.999 Zeichen (Fassung 59), nachher 108.699 Zeichen.
- **🔴 Neuer Fund, nicht Teil von Weg C, nur dabei aufgefallen:** Selbst ganz ohne Änderungsnotizen wiegt der Backlog rund 106.400 Zeichen — vor allem, weil abgeschlossene Punkte (GEBAUT/GEKLÄRT/ENTSCHIEDEN, z. B. 47, 48, 49, 51, 52, 58, 59, 60, 64, E, 2) mit ihrer vollen Begründung im Haupttext stehen bleiben, statt wie „Nur offene Punkte" es nahelegt ins Archiv zu wandern. **Kein Vorschlag, keine Entscheidung — nur benannt, damit der jetzt gewonnene Spielraum nicht als dauerhafte Lösung missverstanden wird.**

- **Fassungszahl:** alle drei aktiven Dokumente auf 60 gehoben (Blueprint 0.59). `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert.)*

---

## ⚠ Was Fassung 59 ändert (30.8., drei Nachträge aus der Übergabe an Chat 27)

**Anlass:** Teil E der Übergabemappe an Chat 27 (29.8.2026) nannte drei Berichtigungen als offen. Auf Ondos Auftrag „Nachtragen" jetzt nachgeholt — zwei vollständig, eine nur teilweise, mit offenem Vermerk statt stillschweigender Lücke.

- **`STAND.md`, „Entscheidungen, die bei Ondo liegen", Punkt 3:** „durch die Pause blockiert" war seit dem 27.8. (Backlog Fassung 45) überholt. Berichtigt auf „beschlossen, ruht auf Ondos Wunsch (27.8.), nicht mehr blockiert".
- **Backlog, „Technische Schuld", Zeile „Sprachdateien von Hand":** 217 → **229**, mit Verweis auf `pruefe.py` Abschnitt 13 statt auf ein Handzähldatum.
- **`CHRONIK-2026-08.md`, Übergabe-Protokoll: NICHT vollständig nachtragbar.** Die Tabelle endete bei Chat 19 → Chat 20 (20.8.2026). **Berichtigung an der eigenen Zusage aus der Übergabemappe:** Dort stand, „die fehlenden Zeilen" würden ergänzt — das war zu optimistisch, ohne vorherige Prüfung zugesagt. Tatsächlich lässt sich für Chat 20 → 21 bis Chat 25 → 26 **keine einzige Kontrollfragen-Zahl aus dem Repo belegen** (Art. 11). Eingetragen sind stattdessen: eine Lückenzeile mit dem, was belegbar ist (Backlog-Punkt 61 zur Chat-Zählungs-Verwirrung im selben Fenster), und die neue, vollständig belegte Zeile Chat 26 → Chat 27 (9 von 9).

- **Fassungszahl:** alle drei aktiven Dokumente auf 59 gehoben (Blueprint 0.58). `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert.)*

---

## ⚠ Was Fassung 58 ändert (30.8., Fund: harte Leselängen-Grenze im Chat-Bereich bei rund 120.000 Zeichen)

**Anlass:** Bei der Übergabe an Chat 27 (29.8.2026) hat eine Code-Sitzung gemessen, dass ein Raw-Link-Abruf im Chat-Bereich **exakt bei 120.000 Zeichen** abbricht — zweifach mit unterschiedlicher angehängter Zahl geprüft, derselbe Abbruch an derselben Stelle. Der Backlog selbst, eines der vier Pflichtdokumente, lag mit 150.591 Zeichen darüber; Chat 27 fehlte dadurch ein Fünftel der Pflichtlektüre, ohne dass eine Fehlermeldung erschien. Der fehlende Teil wurde als separate Datei nachgeliefert und hat die Übergabe gerettet — das behebt aber nichts strukturell.

- **Neuer Backlog-Punkt 65 aufgenommen** (Fund, keine Entscheidung): Drei Wege benannt, jeder mit Kosten (Arbeitsregel G). **Ondo entscheidet, welcher Weg gegangen wird — keiner ist bisher gewählt.**
- **Betrifft nur den Chat-Bereich.** Eine Sitzung im Code-Bereich liest Dateien direkt aus dem Repository, ohne dieses Abrufwerkzeug — dort tritt die Grenze nicht auf. Gefunden hat sie folgerichtig eine Code-Sitzung.
- **Kein Backlog-Punkt-Status geändert**, ausser der Aufnahme von Punkt 65 selbst. Reiner Fund, wie bei den Punkten 53/58/59 üblich.

- **Fassungszahl:** alle drei aktiven Dokumente auf 58 gehoben (Blueprint 0.57). `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert — Punkt 65 ist Fund, keine Entscheidung, zählt daher nicht zu dieser Liste.)*

---

## ⚠ Was Fassung 57 ändert (29.8., Rückberichtigung Chat 25/26, Nutzungsdaten-Ablesung 22:52 Uhr, drei neue Selbstauskünfte)

**Anlass:** Ondo hat Fassung 56 selbst korrigiert: Die dort vorgenommene Trennung Chat 25 / Chat 26 war falsch — er hatte den Selbstauskunft-Prompt versehentlich noch im alten Chat-Fenster (Chat 25) abgeschickt. Die „21:43-Uhr-Auskunft" war also Chat 25s eigener Endstand, keine zweite Sitzung. Der allererste Stand aus Fassung 55 (15→17 Prompts, eine Sitzung) war die ganze Zeit richtig.

- **`STAND.md`:** (d) wieder zusammengeführt (15→17 Prompts, Chat 25, Endstand). (f) als entfallen markiert, nicht gelöscht — mit Vermerk, worauf sich das bezieht. Zweite Berichtigung direkt neben der ersten eingetragen (nicht überschrieben), mit der Lehre, dass auch eine Ondo-Korrektur geprüft werden kann, sobald neue Belege vorliegen.
- **Richtwert-Prüfung aus Fassung 55** entsprechend nachgerechnet: sechs statt sieben Selbstauskünfte — Ergebnis unverändert, 23,8 KB/Prompt bleibt stehen.
- **Neue Ablesung:** 29.8.2026, 22:52 Uhr — 12 % (5-Stunden-Fenster) / 54 % (Wochenlimit), ersetzt die vom 28.8., 21:43 Uhr vollständig. Wochenlimit-Anstieg über Nacht: 47 %→54 % (7 Punkte).
- **Drei neue Selbstauskünfte zum 29.8.:** (h) Chat 26, echte gesamte Sitzung 28.–29.8. (24 Nachrichten, 22 Sonnet + 2 Opus, Aufwand hoch bis sehr hoch, eigene Schätzung 700–900 KB gegen rechnerische 524 KB aus dem Richtwert), (i) unabhängiger, projektfremder Chat (2 Prompts, Opus/Hoch + Sonnet/Mittel, geschätzt 260–420 KB, ausdrücklich für den Kontingent-Zusammenhang mitgezählt), (j) diese Code-Sitzung für diesen Auftrag.

- **Fassungszahl:** alle drei aktiven Dokumente auf 57 gehoben (Blueprint 0.56), Datum auf 29.8.2026 vorgerückt. `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert.)*

---

## ⚠ Was Fassung 56 ändert (28.8., abends, Berichtigung: Chat 25 und Chat 26 fälschlich zusammengelegt)

**Anlass:** Ondos Rückfrage zu Fassung 55 — dort stand, die 21:43-Uhr-Selbstauskunft „Ondos Chat-Sitzung" sei dieselbe Sitzung wie die bereits bestehende Auskunft (d), nur später fortgeführt (15→17 Prompts). **Das war falsch.** (d) ist Chat 25, bis zur Übergabe an Chat 26. Die 21:43-Uhr-Auskunft ist Chat 26 — eine eigene, neue Sitzung, hervorgegangen aus der Übergabe, die in dieser Sitzung selbst dokumentiert ist (Übergabemappe und Abnahme). Der Fehler entstand aus blosser Textähnlichkeit der Tätigkeitsbeschreibung, ohne die bereits belegte Chat-25→26-Trennung zu prüfen (Arbeitsregel H: belegen statt herleiten).

- **`STAND.md`:** (d) auf den ursprünglichen Chat-25-Stand zurückgesetzt (15 Prompts, bis zur Übergabe). Neuer, eigenständiger Punkt (f): Chat 26, 17 Prompts, Stand 21:43 Uhr, ausdrücklich als eigene Sitzung gekennzeichnet. Die bisherige eigene Sitzungs-Auskunft rückt von (f) auf (g).
- **Richtwert-Prüfung entsprechend nachgerechnet:** sieben Selbstauskünfte (a)–(g) statt sechs. Ergebnis unverändert — keine einzige stuft sich selbst als „Mittel" ein, der Richtwert (23,8 KB/Prompt) bleibt unverändert.
- **Berichtigungsvermerk** direkt bei (d)/(f) in `STAND.md` eingetragen, nicht stillschweigend überschrieben.

- **Fassungszahl:** alle drei aktiven Dokumente auf 56 gehoben (Blueprint 0.55). `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert.)*

---

## ⚠ Was Fassung 55 ändert (28.8., abends, Nutzungsdaten-Ablesung 21:43 Uhr, Sitzungs-Selbstauskünfte nachgeführt, Richtwert überprüft)

**Anlass:** Neue Ablesung von Ondo (28.8., 21:43 Uhr), ersetzt die vom selben Tag 13:33 Uhr vollständig. Dazu eine neue Selbstauskunft dieser Sitzung seit dem 13:33-Uhr-Auftrag sowie eine nachgetragene Aktualisierung von Ondos eigener Chat-Sitzung, und die im Auftrag verlangte Überprüfung des Richtwerts.

- **`STAND.md`, Nutzungslimit-Abschnitt:** Ablesung 13:33 Uhr (85 % / 33 %) vollständig ersetzt durch 21:43 Uhr (49 % / 47 %). Neuer Vermerk: drei verschiedene 5-Stunden-Sitzungsfenster liefen am 28.8. nacheinander; das Wochenlimit stieg um 21 Prozentpunkte (26 %→47 %) über den ganzen Tag, verteilt auf alle heutigen Sitzungen.
- **Sitzungs-Selbstauskunft (d)** (Ondos Chat-Sitzung, „Vorgänger von Chat 26") auf den 21:43-Uhr-Stand aktualisiert (15→17 Prompts) — **als Aktualisierung derselben Sitzung erkannt und korrigiert, nicht als neuer, siebter Eintrag doppelt gezählt**: Der ursprüngliche Auftragstext hätte das als eigenen Punkt eingetragen, die Beschreibung deckte sich aber praktisch wörtlich mit (d).
  > **🔴 BERICHTIGT, Fassung 56, noch am selben Abend:** Das war falsch — (d) ist Chat 25, die 21:43-Uhr-Auskunft ist Chat 26, eine eigene neue Sitzung (Übergabe in dieser Sitzung dokumentiert). Aus Textähnlichkeit hergeleitet statt belegt. Beide stehen jetzt als eigene Punkte (d) und (f) in `STAND.md`.
- **Neue Selbstauskunft (f):** diese Code-Sitzung, 12 Prompts seit dem 13:33-Uhr-Auftrag bis einschliesslich dieses Auftrags, Aufwand sehr hoch, grob 400–700 KB geschätzt.
- **Richtwert überprüft, nicht ersetzt:** Alle sechs Selbstauskünfte gegeneinander geprüft — keine stuft sich selbst als „Mittel" ein, sie liegen an den Extremen. Ein Durchschnitt darüber würde keinen neuen „Mittel"-Wert ergeben, sondern unvergleichbare Aufwandsstufen vermischen. **23,8 KB/Prompt (Stand 27.8.) bleibt deshalb unverändert.**

- **Fassungszahl:** alle drei aktiven Dokumente auf 55 gehoben (Blueprint 0.54). `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert.)*

---

## ⚠ Was Fassung 54 ändert (28.8., Nachfrage zu Punkt 64 — Modellversion bei refRoh ergänzt)

**Anlass:** Ondos Nachfrage, ob `refRoh` (Punkt 64, Fassung 53) auch festhält, welches Schiedsrichter-Modell tatsächlich geantwortet hat — Hintergrund: `gemini-flash-latest` ist ein beweglicher Alias.

- **Befund:** Nein, bisher nicht. Geprüft und belegt: Die Gemini-API liefert dafür ein eigenes Feld `modelVersion` (die aufgelöste Version, nicht der Alias) — Beleg über `ai.google.dev`.
- **`beta.html` v19.8.6:** `modelVersion` wird jetzt durchgereicht und landet als `modell` an jedem neuen `refRoh`-Eintrag. Bei Gemini die aufgelöste Version oder `null` (nicht geraten, falls sie fehlt), bei Sonnet als Rückfallpfad der feste Modellname. Nur künftige Läufe, keine rückwirkende Ergänzung.
- **Verifiziert:** `node --check` bestanden, drei Fixture-Fälle im Python-Nachbau bestanden, `pruefe.py` ALLES SAUBER.

- **Fassungszahl:** alle drei aktiven Dokumente auf 54 gehoben (Blueprint 0.53). `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert.)*

---

## ⚠ Was Fassung 53 ändert (28.8., Punkt 64 gebaut — rohe Schiedsrichter-Antwort mitgeschrieben, Celje/Sabah markiert)

**Anlass:** Ondo hatte Punkt 64 bereits in Chat 25 unter der Bedingung „wenn alles passt" entschieden — hier zum ersten Mal im Backlog nachgetragen (Arbeitsregel F) und im selben Zug gebaut.

- **`beta.html` v19.8.5:** `verarbeite()` schreibt die volle rohe Schiedsrichter-Antwort jeder Runde an jeden betroffenen `kiProtokoll`-Eintrag (`e.refRoh`, Array), unabhängig vom Status. `save()` läuft jetzt nach jeder Runde, nicht erst bei Übernahme — sonst wären Antworten wie bei Celje/Sabah (nie übernommen) verloren gegangen.
- **Celje/Sabah markiert:** neues Feld `parkGrund`, Migration in `load()` (`seedV<5`, gleiches Muster wie die v18-Archiv-Markierung), Stichwort+Datum-Abgleich statt exaktem Text (Grenze offen benannt, Einzelheiten bei Punkt 64). Sichtbar im Log, damit Ondo die Markierung selbst nachprüfen kann. Kein Entparken, keine Neubewertung jetzt — erst nach Reparatur des Schiedsrichters.
- **1 neuer Sprachschlüssel** (`parkGrundInstabil`) — Sprachschlüsselzahl in `STAND.md` 228 → 229.
- **Verifiziert:** `node --check` bestanden, drei Fixture-Fälle im nicht committeten Python-Nachbau bestanden, `pruefe.py` ALLES SAUBER.

- **Fassungszahl:** alle drei aktiven Dokumente auf 53 gehoben (Blueprint 0.52). `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(unverändert — Punkt 64 war „Idee", nicht „beschlossen", zählt daher nicht zu dieser Liste.)*

---

## ⚠ Was Fassung 52 ändert (28.8., Punkt 51 gebaut — gepaarter Vergleich Sonnet gegen Flash)

**Anlass:** Backlog-Punkt 51 war beschlossen, Voraussetzung seit 27.8. erfüllt. Ondo hat sich für eine feste Funktion in der App entschieden.

- **`beta.html` v19.8.4:** neue Funktion `calcGepaartVergleich()` und Anzeige `gepaartBlock()` im Tab „Finanzen", direkt unter der Kalibrierungsanzeige. Für jedes Spiel, das beide Gehirne bewertet haben, je Markt die Anzahl nur-Sonnet/nur-Flash/beide-richtig/beide-falsch. Reine Zahlen, keine Wertung im Code.
- **Paarung über exakten Spielnamen + Datum**, nicht über den Listen-Index — vor dem Bauen gegen Backlog-Punkt 41 geprüft, betrifft dieses Feld nicht (Einzelheiten bei Punkt 51). Mehrdeutige Fälle (Doppel-Läufe) werden nicht gepaart, sondern separat ausgewiesen.
- **`calcKalibrierung`/`maerkteBauen` unverändert**, kein Schnitt in der Messreihe, keine gespeicherte Vorhersage angefasst.
- **11 neue Sprachschlüssel** (DE/FR/EN) — Sprachschlüsselzahl in `STAND.md` 217 → 228.
- **Verifiziert:** `node --check` bestanden, vier Fixture-Fälle in einem nicht committeten Python-Nachbau bestanden, `pruefe.py` ALLES SAUBER.

- **Fassungszahl:** alle drei aktiven Dokumente auf 52 gehoben (Blueprint 0.51). `Ondo-Core-Architektur.md` unverändert. Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
- **Beschlossen und nicht gebaut: zwei** — **3, 4.** *(Punkt 51 verlässt die Liste, weil gebaut.)*

---

## ⚠ Was Fassung 51 ändert (28.8., Beteiligtenkreis aktualisiert — Ondos Entscheidung)

**Anlass:** Ondo hat am 28.8.2026 entschieden, wer weiter am Projekt beteiligt ist. Keine Empfehlung, sondern umgesetzt. Nichts gelöscht — historische Einträge bleiben stehen, geändert wird nur, was den heutigen Zustand beschreibt, mit datierten Vermerken.

- **Gemini scheidet aus** (mangelnder Nutzen). **DeepSeek** war ohnehin nie Beteiligter hier, nur zur Klarstellung vermerkt.
- **Beteiligt ab jetzt:** Ondo (Entscheider) · Claude (Entwickler und Archivar) · ChatGPT (Architekt und Prüfer) · Mistral (auf dem Prüfstand).
- **`STAND.md`:** Rollen-Zeile aktualisiert, datierter Vermerk zu Gemini ergänzt · „Gegenprobe mit Gemini" als gegenstandslos markiert · „alle vier" → „alle drei" Prüfer bei Berichten · Abschnitt „Dateizugriff": ChatGPTs eigener GitHub-Zugriff vermerkt, GitHub-Pages-Weg bleibt als Rückfallweg, Sperrvermerk für Übergabemappen ausdrücklich als weiterhin (eher verschärft) geltend bestätigt.
- **Backlog Punkt 62 (Mistral):** Prüfstand-Status, Ondos Absicht (Schulung in eigenem Projekt, mögliches lokales Modell später) als Absicht vermerkt, dazu Claudes Einordnung — ein lokales Modell hat keine Websuche, käme nicht als Gehirn oder Schiedsrichter infrage, wohl aber als Prüfer für Dokumente/Code/Skripte.
- **Backlog Punkt 11 und Blueprint Abschnitt 10 (Rollenmodell):** Geminis Doppelrolle-Konfliktregel als gegenstandslos vermerkt; die andere Konfliktregel (Architekt ≠ unabhängiger Prüfer) bleibt offen und betrifft jetzt ChatGPT.
- **Backlog Punkt E, Blueprint Abschnitt 10 und die Vormerk-Tabelle:** Vermerk, dass die offene 0:0-Sachfrage trotz Geminis Ausscheiden unverändert gültig bleibt.

- **Fassungszahl:** alle drei aktiven Dokumente auf 51 gehoben (Blueprint 0.50). `Ondo-Core-Architektur.md` unverändert, nicht betroffen. Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
- **Beschlossen und nicht gebaut: drei** — **3, 4, 51.** *(unverändert — diese Fassung ändert keinen Punkt-Status.)*

---

## ⚠ Was Fassung 50 ändert (28.8., Leeds-Leipzig-Parkstatus eindeutig gemacht, Chat-26-Übergabe abgenommen)

**Anlass:** Die Übergabemappe an Chat 26 formulierte „Leeds–Leipzig bleibt geparkt" mehrdeutig — sie liess offen, ob das ein bereits bestätigter Zustand oder eine noch ausstehende Handlung ist, und Chat 26 hat diese Lücke bei der Übergabe zu Recht aufgegriffen. Ondo hatte den Parkstatus bereits gegenüber Chat 25 bestätigt; diese Bestätigung stand nur in jenem Gespräch, nicht im Dokument.

- **Punkt 51 (und der Fassung-48-Kurzeintrag bei Punkt 36) eindeutig gemacht:** Leeds–Leipzig **ist geparkt**, von Ondo bestätigt, kein offener Ausführungsschritt in der App. Lehre eingetragen: eine Ondo-Bestätigung aus einem anderen Chat gehört in derselben Antwort ins Dokument (Arbeitsregel F), nicht nur ins Gespräch.
- **Übergabe an Chat 26 geprüft und abgenommen:** Alle neun Kontrollfragen aus Teil B korrekt beantwortet — Einzelheiten in der separaten Abnahme-Datei (nicht im Repo, wie vorgeschrieben).
- **Kein neuer Backlog-Punkt-Status geändert.**

- **Fassungszahl:** alle drei aktiven Dokumente auf 50 gehoben (Blueprint 0.49). Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
- **Beschlossen und nicht gebaut: drei** — **3, 4, 51.** *(unverändert.)*

---

## ⚠ Was Fassung 49 ändert (28.8., neue Nutzungsdaten-Ablesung und fünf Sitzungs-Selbstauskünfte)

**Anlass:** Branch `claude/ergebnisse-pruefen-28-8-mnq1au` nach `main` gemergt (Fassung 48 damit auf `main`). Danach neue Nutzungsdaten-Ablesung von Ondo (28.8.2026, 13:33 Uhr) und fünf gesammelte Sitzungs-Selbstauskünfte in `STAND.md` eingetragen.

- **`STAND.md`, Abschnitt „Nutzungslimit-Schätzung":** Ablesung vom 27.8., 23:08 Uhr (34 % / 26 %) vollständig ersetzt durch die vom 28.8., 13:33 Uhr (85 % / 33 %, Nutzungsguthaben 0 Punkte, Funktion aus). Vermerk ergänzt: Der Anstieg des Wochenlimits von 26 % auf 33 % über den 28.8. verteilt sich auf mehrere Sitzungen, nicht auf eine einzelne.
- **Fünf Sitzungs-Selbstauskünfte (a–e)** direkt darunter eingetragen, ausdrücklich als Selbsteinschätzungen gekennzeichnet, keine gemessenen Werte (Art. 14): zwei geringe (gestrige Code-Sitzung, Job-Recherche Haiku 4.5), eine sehr aufwendige (externe Prüfung der 18 Ergebnisse, rund 30 Websuchen), eine hoch bis sehr hoch (Vorgänger-Chat von Chat 26, über 200 KB grob geschätzt), und diese Code-Sitzung selbst (ebenfalls hoch bis sehr hoch, grob geschätzt eher über 200 KB, nicht unabhängig gegengeprüft).
- **Kein Backlog-Punkt-Status geändert.** Reine Nutzungsdaten-Pflege, wie schon bei Fassung 47.

- **Fassungszahl:** alle drei aktiven Dokumente auf 49 gehoben (Blueprint 0.48). Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
- **Beschlossen und nicht gebaut: drei** — **3, 4, 51.** *(unverändert.)*

---

## ⚠ Was Fassung 48 ändert (28.8., Restarbeit zu Punkt 51 — drei geparkte Spiele extern gegengeprüft, elfte Fehlerart des Schiedsrichters, neue Untersuchung zu Punkt 26)

**Anlass:** Ondo hatte am 8.8.2026 über „Wieder prüfen" 18 Vorschläge aus ERGEBNISSE PRÜFEN erzeugt. Eine unabhängige externe Prüfung (separater Chat, eigene Websuche je Spiel) hat alle 18 gegengeprüft: 15 waren fehlerfrei und sind bereits übernommen, drei waren fehlerhaft und wurden NICHT übernommen — NK Celje–Slovan Bratislava, Sabah FC–Hapoel Beer-Sheva FC, Leeds United–RB Leipzig.

- **Punkt 36:** Leeds–RB Leipzig ist bei dieser Prüfung erneut aufgetaucht — dreifach durch Primärquellen belegt (Vereinsseite, Sportschau/ARD, Sky Sport): 120 Minuten, zweites Tor in der 109. Minute. **🔴 Berichtigt, kein neuer dritter Fall:** Es ist dasselbe Spiel, das seit dem 9.8. als ERSTER Beleg in diesem Punkt steht — nicht ein zusätzlicher, dritter Fall. Wichtiger: Die Annahme aus Punkt 51 vom 27.8. („Stand nach 90 Minuten ist bekannt und gesichert: 1:0") ist mit diesem Fund fraglich geworden — bei 60/60 Minuten gibt es keine reguläre 90-Minuten-Marke, die Halbzeit liegt bei Minute 60. Einzelheiten und die Berichtigung stehen bei Punkt 51. **Ondo (28.8.): Leeds–Leipzig ist geparkt, keine Übernahme — bereits bestätigt (auch Chat 25 mitgeteilt).** Kein offener Ausführungsschritt in der App. Punkt 36 selbst bleibt unentschieden.
- **Punkt 51 berichtigt:** Die Ausführung vom 27.8. („Einzige Paarung, die entparkt wird") hat sich mit dem heutigen Fund als voreilig herausgestellt — siehe dort.
- **Neue, elfte Fehlerart des Schiedsrichters** in `STAND.md` aufgenommen: NK Celje–Slovan Bratislava und Sabah FC–Hapoel Beer-Sheva FC liefen je dreimal bei Temperatur 0 und ergaben je drei verschiedene Endstände; keiner der sechs Läufe traf den extern belegten Wert. Bezug zum ersten, schwächeren Einzelfall vom 13.8. (Apollon Limassol–SK Brann, bereits Fehlerart 10).
- **Code-Untersuchung (nichts gebaut, nur belegt, Art. 8):** Die rohe Schiedsrichter-Antwort wird nirgends gespeichert — nur die daraus geparste Endstands-Angabe erreicht `pruefListe`. Codebeleg: `beta.html`, `geminiCall` (Zeile ~1141/1145, Text `txt` wird nur zurückgegeben, nie in `state` geschrieben), `parseJsonBlock` (Zeile 1167ff., verwirft den Rest des Texts), `verarbeite` (Zeile 1529ff., übernimmt nur geparste Felder). Temperatur 0 ist unbedingt für **jeden** Aufruf mit `rolle:'ref'` gesetzt (Zeile 1082, keine Ausnahme im Code gefunden). Der Modellname `gemini-flash-latest` ist laut Googles eigener Dokumentation ein beweglicher Alias, der bei jeder neuen Freigabe ausgetauscht wird (Ankündigungsfrist zwei Wochen bei Breaking Changes); ein fest benennbares, nicht-bewegliches Modell existiert derzeit (`gemini-3.7-flash`, GA/stabil) und liesse sich ohne Codeänderung über das bestehende Modell-Dropdown auswählen — Kosten/Folgen bei Punkt 64 und im Chat-Bericht, **nicht umgestellt.**
- **Neuer Punkt 64 aufgenommen** (Idee, nicht gebaut): rohe Schiedsrichter-Antwort mitschreiben.

- **Fassungszahl:** alle drei aktiven Dokumente auf 48 gehoben (Blueprint 0.47). Kein Verfassungsartikel geändert, keine neue Arbeitsregel.
- **Beschlossen und nicht gebaut: drei** — **3, 4, 51.** *(unverändert — Punkt 64 ist neue Idee, keine Entscheidung; die Berichtigung bei 36/51 ändert an deren Status nichts.)*

---

## ⚠ Was Fassung 47 ändert (27.8., Nutzungslimit-Ablesung und Richtwert)

**Neue Ablesung (Ondo, 23:08 Uhr):** 5-Stunden-Sitzung 34 %, Wochenlimit 26 %. Ondos Einordnung, festgehalten in `STAND.md`: Da die Woche heute begann, entspricht das Wochenlimit an diesem Tag praktisch dem Tagesverbrauch über alle drei heute gelaufenen Sitzungen (dieser Chat, Jarvis-Vergleichs-Sitzung, Chat 25). Aus den drei Sitzungen zusammengetragen: rund 42 Prompts, rund 1 MB bewegter Text — als grober Richtwert festgehalten, ausdrücklich keine Formel.

- **Fassungszahl:** alle drei aktiven Dokumente auf 47 gehoben (Blueprint 0.46). Kein Blueprint-Inhalt geändert.
- **Beschlossen und nicht gebaut: drei** — **3, 4, 51.** *(unverändert.)*

---

## ⚠ Was Fassung 46 ändert (27.8., Fehlerart C3 in STAND.md berichtigt)

**Fund von Chat 25**, bei der Gegenprüfung des Übergabeberichts zu Fassung 45: Der neue Abschnitt „Messmethodik" bzw. der Bau von Punkt E und Punkt 2 hatte zwei ältere Zeilen in STAND.md, Abschnitt „Entscheidungen, die bei Ondo liegen", überholt gemacht, ohne dass das im selben Durchgang geprüft wurde — Fehlerart C3 (neuer Abschnitt geschrieben, Folgewirkung an anderer Stelle im Dokument nicht geprüft).

- **Gestrichen:** Zeile „2 — Erster Lernschritt — beide Prüfer raten, zunächst nur Flash zu korrigieren" — Punkt 2 ist seit Fassung 45 gebaut, keine offene Entscheidung mehr.
- **Gestrichen:** Zeile „Echtes 0:0 — Wie unterscheidet der Auftragstext ein echtes 0:0 von 'nicht gefunden'? Muss vor Punkt E beantwortet sein" — laut dem Backlog-Eintrag zu Punkt E war das bereits am 8.8. von Gemini selbst beantwortet, und Punkt E ist seit Fassung 45 gebaut.
- Sonst nichts an dem Abschnitt geändert.

- **Fassungszahl:** alle drei aktiven Dokumente auf 46 gehoben (Blueprint 0.45).
- **Beschlossen und nicht gebaut: drei** — **3, 4, 51.** *(unverändert — diese Berichtigung betraf nur die Ondo-Entscheidungsliste in STAND.md, keinen Backlog-Status.)*

---

## ⚠ Was Fassung 45 ändert (27.8., zweiter Prio-1-Batch: E, 2 gebaut, 3 berichtigt, 50 entschieden, 51 geprüft)

**Vier Punkte auf einmal bewegt, alle mit Ondos ausdrücklicher Entscheidung oder Delegation:**

- **Punkt E gebaut:** Schiedsrichter-Auftrag bestätigt jetzt anhand von Wettbewerb+Datum+Teams, statt frei zu suchen; plus Geminis 0:0-Vorsichtsregel. `beta.html` auf v19.8.3. Ondos Auflage: nicht wirkt es, wird es zurückgenommen oder ersetzt.
- **Punkt 2 gebaut:** Flash bekommt seine Kalibrierungs-Lehre im Auftragstext mitgeteilt (Wortlaut von Ondo bestätigt), Sonnet unverändert. Ebenfalls v19.8.3.
- **Punkt 3 berichtigt:** Die Behauptung „Pause bricht den zweiten Teil" war seit dem 25.8. widerlegt (neue Vorhersagen laut KI-Log vorhanden). Ondos Entscheidung trotzdem: vorerst ruhen lassen.
- **Punkt 50 entschieden (Claude, delegiert):** nicht gebaut — Pflegeaufwand ohne belegten Nutzen.
- **Punkt 51 geprüft:** Alle 54 geparkten Einträge einzeln auf ihren Grund geprüft, 26 von 27 Paarungen bereits in Archivdokumenten belegt (keine Websuche nötig). Nur eine Paarung (Leeds–Leipzig, 8.8.) wird entparkt, mit genauer Klick-Anleitung für die App.

- **Fassungszahl:** alle drei aktiven Dokumente auf 45 gehoben. `beta.html` auf v19.8.3 (Beta-Version-Eintrag in STAND.md aktualisiert).
- **Beschlossen und nicht gebaut: drei** — **3, 4, 51.** *(E und 2 verlassen die Liste, weil gebaut. 50 verlässt die Liste, weil entschieden. Das ist die massgebliche Stelle für diese Zahl; ältere Vorkommen weiter unten sind Verlauf.)*

---

## ⚠ Was Fassung 44 ändert (27.8., Widerspruch in Punkt E berichtigt)

**Fehlerart C4 behoben: Punkt E enthielt zwei sich widersprechende Aussagen zum selben Sachverhalt.** Ein Satz vom 8.8. („NICHT MEHR BLOCKIERT") sagt, Gemini habe die eigene Rückfrage vom 4.8. selbst beantwortet (Zustand vor Ziffer). Ein älterer, nie berichtigter Satz stand trotzdem weiter als „Offene Rückfrage von Gemini, bisher unbeantwortet" daneben. Berichtigt: die Frage ist beantwortet, nicht mehr offen — offen ist nur noch Ondos Entscheidung, ob Geminis Antwort gegen ChatGPTs Widerspruch übernommen wird.

- **Fassungszahl:** alle drei aktiven Dokumente auf 44 gehoben. Kein Blueprint-Inhalt geändert, keine Versionsänderung dort nötig.
- **Beschlossen und nicht gebaut: sechs** — **E, 2, 3, 4, 50, 51.** *(unverändert — Punkt E ist weiterhin nicht gebaut, nur sein Text war widersprüchlich.)*

---

## ⚠ Was Fassung 43 ändert (27.8., erster Prio-1-Punkt seit dem Aufräumtag)

**Punkt 49 gebaut: neuer Abschnitt „Messmethodik und Interpretationsgrenzen" in `STAND.md`, direkt vor „Aktueller Messstand". Jede Aussage an Code oder bestehendem Satz belegt, keine neue Methode entschieden.**

- **Fassungszahl:** alle drei aktiven Dokumente auf 43 gehoben. Kein Blueprint-Inhalt geändert, keine Versionsänderung dort nötig.
- **Beschlossen und nicht gebaut: sechs** — **E, 2, 3, 4, 50, 51.** *(Punkt 49 verlässt die Liste, weil er jetzt gebaut ist.)*

---

## ⚠ Was Fassung 42 ändert (27.8., nach dem Ondo-Jarvis-Vergleich)

**Punkt 60 geklärt und gebaut: 217 Sprachschlüssel war die richtige Zahl, Mistrals Zählung hatte unterzählt. `pruefe.py` zählt jetzt selbst nach (neuer Abschnitt 13). Neuer Punkt 63 aufgenommen (nicht gebaut). Ein Beleg zur offenen GitHub-Actions-Verfassungsfrage im Blueprint ergänzt.**

- **Anlass:** Ein Strukturvergleich zwischen Ondo Control und dem Schwesterprojekt `ondo-jarvis`, in einer eigenen Sitzung mit Zugriff auf beide Repos erstellt, von Chat 25 und Claude unabhängig bewertet.
- **Fassungszahl:** alle drei aktiven Dokumente auf 42 gehoben, Blueprint auf 0.41.
- **Beschlossen und nicht gebaut: sieben** — **E, 2, 3, 4, 49, 50, 51.** *(unverändert — Punkt 60 war GEFUNDEN, nicht beschlossen, und Punkt 63 ist neue Idee, keine Entscheidung.)*

---

## ⚠ Was Fassung 41 ändert (27.8., Sammel-Batch)

**Sechs offene Verwaltungspunkte in einem Zug geschlossen, auf Ondos ausdrücklichen Wunsch: `pruefe.py`-Kopfprüfung auf Fassungszahl umgestellt (kein Zeitstempel mehr nötig) · Punkt 52 geschlossen (`PROJEKT-STATUS.md` nach `archiv/` verschoben) · Punkt 53 zurückgestellt · Punkt 56 beantwortet · Übergaberegel für den Code-Bereich abgeschwächt (neuer Punkt 61) · Mistral-Zusammenarbeit als eigener Punkt nachgetragen (Punkt 62). Prioritätsgruppe „Chats und Arbeitsstruktur" damit im Kern abgeschlossen.**

- **Fassungszahl statt Zeitstempel:** `STAND.md`, Backlog und Blueprint tragen ab jetzt dieselbe Ganzzahl im Kopf (hier: 41), `pruefe.py` Abschnitt 1 vergleicht nur noch diese drei Zahlen untereinander — kein Kommandozeilen-Argument mehr nötig. Behebt Punkt 59 strukturell, nicht nur dokumentiert als Ausnahme.
- **Beschlossen und nicht gebaut: sieben** — **E, 2, 3, 4, 49, 50, 51.**

---

## ⚠ Was Fassung 40 ändert (27.8., morgens)

**Punkt 59 geklärt: Kein Fehler im Projekt — die drei Zeitstempel-FEHL entstanden, weil betroffenen `pruefe.py`-Läufen eine frisch abgelesene Uhrzeit übergeben wurde, obwohl die Aufträge keines der drei Kopf-Dokumente inhaltlich änderten. `CLAUDE.md` neu erzeugt.**

- **Zeitstempel:** alle aktiven Dokumente auf die Ablesung 08:01 Uhr gehoben, Blueprint auf 0.39 gehoben — nur der Kopf, kein Inhalt ausser der Klärung von Punkt 59 im Backlog.
- **Beschlossen und nicht gebaut: sieben** — **E, 2, 3, 4, 49, 50, 51.**

---

## ⚠ Was Fassung 39 ändert (24.8., nachts)

**Punkt 53: Der Fund vom 23.8. zum Feld „Anweisungen" berichtigt (Arbeitsregel H) — der dort verwendete Lesezugang über `github.com/.../blob/...` wurde noch in derselben Nacht widerlegt, das Feld ist seither wieder leer.**

- **Zeitstempel:** alle aktiven Dokumente auf die Ablesung 09:54 Uhr, Blueprint auf 0.38 gehoben — nur der Kopf, kein Inhalt ausser der Berichtigung im Backlog. **Ausdrücklicher Vermerk:** Diese Zeit stammt aus einer Werkzeug-Systemuhr, nicht von Ondo persönlich abgelesen — Abweichung von Arbeitsregel M mit Ondos ausdrücklicher Zustimmung in dieser einen Nacht (24.8., spät). Für künftige Aufträge gilt die Regel unverändert.
- **Beschlossen und nicht gebaut: sieben** — **E, 2, 3, 4, 49, 50, 51.**

---

## ⚠ Was Fassung 38 ändert (23.8., abends)

**Punkt 53: acht neue Funde ergänzt — ein zuverlässiger Lesezugang über `github.com/OWNER/REPO/blob/main/DATEI` gefunden, geplante Aufgaben als verlässlicher Weg für die Ablage-Synchronisierung ausgeschlossen. Punkt 55 entschieden (Fassung A: Chat entscheidet, Code baut, Cowork vorerst draussen). Punkt 58 beantwortet: Nein.**

- **Zeitstempel:** alle aktiven Dokumente auf die Ablesung 20:26 Uhr, Blueprint auf 0.37 gehoben. Anlass ist eine inhaltliche Änderung im Backlog, nicht nur ein Zeitangleich.
- **Beschlossen und nicht gebaut: acht** — **E, 2, 3, 4, 47, 49, 50, 51.**

---

## ⚠ Was Fassung 37 ändert (23.8., vormittags)

**Punkt 53: Frage 6 (paralleles Ablegen) dreifach durch Versuch bestätigt, mit einem funktionierenden manuellen Sync-Weg (GitHub -> Projekt-Wissensablage) ergänzt. Neuer, unerforschter Fund zu projektgebundenen "geplanten" Aufgaben vermerkt.**

- **Zeitstempel:** alle aktiven Dokumente auf die Ablesung 10:54 Uhr, Blueprint auf 0.36 gehoben — nur der Kopf, kein Inhalt.
- **Beschlossen und nicht gebaut: acht** — **E, 2, 3, 4, 47, 49, 50, 51.**

---

## ⚠ Was Fassung 36 ändert (22.8., vormittags)

**Punkt 53: Frage 3 vollständig bestätigt (Zeitplan- und API-Teil), Frage 6 beantwortet (Nein — kein Werkzeug erreicht die Projekt-Wissensablage). Vier neue Funde ergänzt: iPhone-App ohne Routinen-Menü · `fire_trigger` funktioniert nur bei sitzungseigenen Routinen · möglicher Ausweg für Punkt 58 vermerkt · Raw-Link mit Commit-Kennung umgeht Zwischenspeicherung. Die Untersuchung von Punkt 53 ist damit abgeschlossen.**

- **Zeitstempel:** alle aktiven Dokumente auf die Ablesung 11:30 Uhr, Blueprint auf 0.35 gehoben — nur der Kopf, kein Inhalt.
- **Beschlossen und nicht gebaut: acht** — **E, 2, 3, 4, 47, 49, 50, 51.**

---

## ⚠ Was Fassung 35 ändert (22.8., morgens)

**Punkt 53: Fragen 4 und 5 durch Versuch bestätigt, Frage 3 teilweise bestätigt (Chat 21). Offen bleiben Frage 6 und der API-Teil von Frage 3. Zwei Nebenfunde ergänzt: Zweige lassen sich anlegen, aber nicht löschen (Rechte-Grenze); der Routinen-Assistent kann fremde Konnektoren übernehmen.**

- **Zeitstempel:** alle aktiven Dokumente auf die Ablesung 08:55 Uhr, Blueprint auf 0.34 gehoben — nur der Kopf, kein Inhalt.
- **Beschlossen und nicht gebaut: acht** — **E, 2, 3, 4, 47, 49, 50, 51.**

---

## ⚠ Was Fassung 34 ändert (21.8., abends)

**Punkt 54 ist gebaut: `CLAUDE.md` liegt im Repo, dazu ein Auslöser bei Sitzungsstart. Der Status von Punkt 52 ist an die Entscheidung aus Fassung 33 angeglichen.**

- **🔴 Punkt 54 GEBAUT (21.8., Chat 21, Cloud-Sitzung):** `./CLAUDE.md`, unter 200 Zeilen, geschrieben aus den vier vollständig gelesenen Pflichtdokumenten. Es wiederholt keine Kennzahl und keine Liste, sondern nennt den Fundort (Punkt 45). Dazu der zweite beschlossene Baustein: ein Hook in `.claude/settings.json`, der bei jedem Sitzungsstart `.claude/hooks/claude_md_frisch.py` aufruft. Das Skript vergleicht den Git-Blob-Hash der vier Dokumente mit der Tabelle am Ende von `CLAUDE.md` und **erinnert nur** an eine Erneuerung. **Bewährt ist nichts davon** (Stabilitätsregel), und `CLAUDE.md` bleibt Kontext, keine erzwungene Einstellung.
- **Punkt 52, Statuszeile angeglichen:** Die Kopfzeile trug weiterhin „Idee — Entscheidung Ondos steht aus", während am Ende desselben Punktes seit Fassung 33 „Status: erledigt" stand. **Fehlerart C4**, im selben Durchgang berichtigt statt danebengestellt. Die Entscheidung selbst ist unverändert: keine Frist, die zwei FEHL aus `dabf9bb` bleiben stehen.
- **Warum diese Fassung überhaupt:** Sobald `CLAUDE.md` im Repo liegt, wäre „beschlossen und nicht gebaut" für Punkt 54 falsch. Die Zahl unten ändert sich dadurch von neun auf acht; sie steht nur hier (Punkt 45).
- **Zeitstempel:** alle drei aktiven Dokumente auf die Ablesung 18:11 Uhr, Blueprint auf 0.33 gehoben — nur der Kopf, kein Inhalt.
- **Beschlossen und nicht gebaut: acht** — **E, 2, 3, 4, 47, 49, 50, 51.**

---

## ⚠ Was Fassung 33 ändert (21.8., nachmittags)

**`pruefe.py` liegt ab heute im Repo. Muster für Übergabemappe und Abnahme angelegt. Drei kleinere Punkte von Claude entschieden, auf Ondos ausdrückliche Übertragung.**

- **Entscheidung Ondos (21.8.):** `pruefe.py` wird ins Repo aufgenommen. Vorher wurde das ganze Skript durchgesehen — keine Schlüssel, keine PIN, kein Gerätepfad, keine Messdaten. Die Auflage vom 16.8. ist damit gegenstandslos und in `STAND.md` mit Vermerk berichtigt. **Folge:** Eine Cloud-Sitzung kann Arbeitsregel M ohne Handarbeit erfüllen.
- **Muster angelegt:** `MUSTER_Ondo-Control_Uebergabe.md` und `MUSTER_Ondo-Control_Abnahme.md`, leer, im Repo. Die ausgefüllten Dateien gehören weiterhin nicht hinein.
- **Nebenfund dabei:** Abschnitt 11 von `pruefe.py` prüft die Mappe auf drei Pflichtbestandteile, die in der Mappe vom 21.8. fehlten. Die Prüfung lief nie an, weil nie eine Mappe im Ordner lag. Sie prüft jetzt ersatzweise das Muster.
- **Punkt 52 entschieden (Claude, 21.8., auf Ondos Übertragung):** keine Frist. Die zwei FEHL bleiben stehen und werden nicht mehr bei jedem Lauf gemeldet.
- **Punkt 53:** der fünfte Fund vom 21.8. eingetragen.
- **Antwortschlüssel:** keine Formänderung, dafür eine Zeile in Teil A. Einzelheiten in `STAND.md`.
- **Beschlossen und nicht gebaut: neun** — **E, 2, 3, 4, 47, 49, 50, 51, 54.**

---

## ⚠ Was Fassung 32 ändert (21.8., morgens)

**Punkt 53 zu drei von sieben Fragen live geprüft — NICHT erledigt. Der vermutete Ausweg aus Punkt 58 ist widerlegt. Vier neue Funde einer Cloud-Sitzung. Ein Verweis im Blueprint berichtigt. Ein ausgefallener Prüflauf hat zwei Beweise gebrochen.**

- **Punkt 53, live geprüft am 21.8. durch eine Cloud-Sitzung (Chat 20), Commit `dabf9bb`:** Frage 1 (Projektdokumente selbst fortschreiben) **JA, bewiesen** — bewährt ist es damit nicht · Frage 2 (interner Sammelspeicher) **NEIN, bewiesen** · Frage 7 (Sitzungsspeicher) beantwortet: Claude Code meldet ein Volllaufen **nicht von selbst**, bei Überlauf wird ältere Konversation zusammengefasst. **Die Fragen 3, 4 und 5 bleiben UNGEPRÜFT** — sie wurden aus Kenntnis der Umgebung beantwortet, nicht durch Versuch, und Ondos Auflage verlangt Versuch. **Frage 6 wurde gar nicht erst gestellt** — Chat hat sieben Fragen zu sechs zusammengezogen, **Fehlerart C5**, von Claude selbst gemeldet. **Status bleibt „Idee".**
- **Punkt 58:** Der am 20.8. von Ondo vermutete Ausweg über einen internen Sammelspeicher von Claude Code ist **widerlegt**. **Der Widerspruch aus Punkt 58 bleibt ungelöst.**
- **Vier neue Funde vom 21.8. (Chat 20):** Eine Cloud-Sitzung erbt den Branch, auf dem sie gestartet wurde, und liest nicht von selbst den aktuellen Stand — **Auflage: jede Cloud-Sitzung holt zuerst `main`** (bei Punkt 55) · `pruefe.py` liegt nicht im Repo, eine Cloud-Sitzung findet es nicht und kann Arbeitsregel M nicht von sich aus erfüllen, Aufnahme ins Repo ist **Ondos Entscheidung** (bei Punkt 46) · zwei Verweise im Blueprint auf die Archivdatei `PROJEKT-STATUS.md`, einer davon berichtigt (Beobachtungspunkte).
- **🔴 Punkt 52 ist eingetreten:** Die Berichtigungen vom 21.8., 05:24 Uhr haben in `STAND.md` zwei aus `PROJEKT-STATUS.md` stammende Zeilen gepflegt; seither meldet `pruefe.py` einen unerklärten Verlust und zwei Blöcke ausser der Reihe. **Die Berichtigungen waren richtig — gebrochen ist der Beweis, nicht das Dokument.** Nichts geändert; die Entscheidung liegt bei Ondo.
- **Blueprint 0.31:** Im Text der Arbeitsregel F steht für die laufende Pflicht jetzt `STAND.md` statt `PROJEKT-STATUS.md`, mit dem Zusatz „(bis 15.8. in `PROJEKT-STATUS.md`, seither Archiv)". Die zweite, rein rückblickende Fundstelle bleibt unverändert.
- **Arbeitsregel M:** `pruefe.py` ist vor dieser Lieferung gelaufen — aber erst, nachdem Ondo es von Hand in die Cloud-Sitzung hochgeladen hatte. **Von sich aus kann eine Cloud-Sitzung die Regel nicht erfüllen.**
- **Beschlossen und nicht gebaut: neun** — **E, 2, 3, 4, 47, 49, 50, 51, 54.**

---

## ⚠ Was Fassung 31 ändert (20.8., mittags)

**Punkt 53 zur Hälfte bewiesen — NICHT erledigt. Ondos sieben neue Fragen eingetragen. Ein Rückfall Claudes vermerkt.**

- **Punkt 53, Teilbefund:** Live bewiesen bei ausgeschaltetem Tablet — eine Cloud-Sitzung im Code-Bereich schreibt ohne jedes eigene Gerät ins Repo. Ebenfalls geklärt: „Fernsteuerung" und „Dispatch" sind gerätegebunden und scheiden für Ondos Vorgabe aus. **Der Kern des Punktes bleibt offen** — Ondos sieben Fragen vom 20.8. stehen dort im Wortlaut, samt der Auflage, sie durch Versuch zu klären statt durch Nachschlagen. **Status bleibt „Idee".**
- **Punkte 55, 56, 58 ergänzt:** Sitzungsfortsetzung Handy↔Tablet und paralleles Ablegen zu 55 · Ondos Wochenlimit nach sechs Nachrichten und die Bestätigung, dass Cloud-Sitzungen am selben Kontingent zehren, zu 56 · der mögliche Ausweg über einen internen Sammelspeicher von Claude Code zu 58.
- **🔴 Rückfall Claudes, von Ondo gefunden (20.8.):** Chat 19 hat den Übergabebedarf nicht von selbst gemeldet, obwohl die Übergaberegel das ausdrücklich verlangt. Ondo musste danach fragen. Ausserdem hat Chat 19 zweimal geliefert statt einmal und dabei einmal ohne Rückfrage geschrieben — dieselben zwei Fehler, die schon Chat 18 begangen hat. **Beide in der Übergabemappe an Chat 20 als stehende Warnung vermerkt.**
- **Zum Testbranch:** `claude/readme-datum-hinzufuegen-bis926` war reine Prüfung. Der Beweis steht hier, nicht im Branch. **Kein Pull Request erstellt, `main` unberührt**; der Branch kann gelöscht werden.
- **Beschlossen und nicht gebaut: neun** — **E, 2, 3, 4, 47, 49, 50, 51, 54.**

---

## ⚠ Was Fassung 30 ändert (20.8., morgens)

**Punkt 54 untersucht und beschlossen. Raw-Link-Block dauerhaft in Teil A der Übergabemappe verankert.**

- **Punkt 54:** Name, Ort und Umfang von `CLAUDE.md` geklärt anhand der offiziellen Dokumentation. Ondo hat beide vorgeschlagenen Bausteine beschlossen — Selbsterzeugung durch Claude Code, plus ein Auslöser bei Sitzungsstart, der nur bei geänderten Pflichtdokumenten an eine Erneuerung erinnert. Gebaut wird das nicht im Chat, sondern auf dem Tablet oder in einer Cloud-Sitzung. Einzelheiten bei Punkt 54.
- **Raw-Link-Block:** In `STAND.md`, Abschnitt „Chat-Übergabe ist Claudes Pflicht, nicht Ondos", jetzt ausdrücklich festgehalten: Teil A jeder Übergabe enthält den Raw-Link-Block für alle vier Pflichtdokumente, als Text der Nachricht, nicht als Anhang. Begründung und Fund von Chat 19 direkt dort vermerkt.
- **Nebenbefund, gehört zu Punkt 53, dort nicht abschliessend behandelt:** Ein Testabruf am 16.8. hat bestätigt, dass ein Raw-Link, der als Text der Nachricht steht, im Chat-Bereich abrufbar ist — ein Link, der nur im Text einer angehängten Datei steht, dagegen nicht. Ausserdem: Der Code-Bereich der Claude-App kann laut offizieller Dokumentation Cloud-Sitzungen starten, die unabhängig von jedem eigenen Gerät auf das Repo zugreifen — zu unterscheiden von „Fernsteuerung", die an ein eingeschaltetes Gerät gebunden bleibt. Live am 16.8. bestätigt: Die vorhandene Sitzung „Ondo Control: Code 1" ist als Fernsteuerung gekennzeichnet, keine Cloud-Sitzung. Einrichtung einer Cloud-Sitzung steht noch aus, Ondo prüft das auf seinem Gerät.
- **Zeitsprung vermerkt:** Zwischen dem Beginn dieser Chat-Sitzung (16.8.) und dieser Lieferung liegen laut frisch abgelesener Uhr tatsächlich vier Tage (20.8.). Kein Fehler, nur festgehalten, weil Zeitangaben in diesem Projekt nie geschätzt werden.
- **🔴 Beschlossen und nicht gebaut: neun** — **E, 2, 3, 4, 47, 49, 50, 51, 54.**

---

## ⚠ Was Fassung 29 ändert (16.8., nachmittags)

**🔴 Widerspruch zum ersten Hochladen berichtigt. Ondo hat entschieden: Die Gruppe „Chats und Arbeitsstruktur" geht für diesen Chat vor Arbeitsregel L.**

- **Der Befund:** Punkt 46 trug seit der Übergabe an Chat 19 zwei sich widersprechende Angaben zum ersten Hochladen — „noch nicht stattgefunden" in der Statuszeile hier und im entsprechenden Abschnitt von `STAND.md`, „hat funktioniert" in Chat 18s Abnahme an Chat 19. `STAND.md` trug beide Angaben sogar im selben Abschnitt nebeneinander. **Fehlerart C4**, wörtlich: eine neue Aussage wurde neben eine ältere, widersprechende gestellt, statt sie im selben Durchgang zu berichtigen.
- **Berichtigt:** Das erste Hochladen vom Tablet hat am 16.8. stattgefunden und funktioniert. **Beleg:** Ondo bestätigt, Repo, Tablet und Projektkopien seien seither auf demselben Stand — gezeigt am GitHub-Screenshot, Commits auf `main` zuletzt vor 3 Stunden. **Bewährt ist Punkt 46 damit weiterhin nicht** — ein geglückter erster Versuch ist kein Nachweis von Zuverlässigkeit.
- **Klargestellt:** Das Hochladen von Hand entfällt nur für den Weg zu GitHub. Der Projektordner der App läuft weiterhin von Hand — dafür steht Punkt 53.
- **🔴 Entscheidung Ondo (16.8., nachmittags):** Auf die Frage, ob die Gruppe „Chats und Arbeitsstruktur" für diesen Chat vor Arbeitsregel L geht — Ondos Antwort: „Vorrang hat Chat und Arbeitsstruktur." Der nächste beschlossene Punkt (47) wartet damit für diesen Chat; Claude hat ihn nicht von sich aus zurückgestellt.
- **🔴 Beschlossen und nicht gebaut: acht** — **E, 2, 3, 4, 47, 49, 50, 51.**

---

## ⚠ Was Fassung 28 ändert (16.8., vormittags)

**🔴 Punkt 46 ist gebaut. Claude Code arbeitet auf dem Surface Go.**

- **Was steht:** die Desktop-App mit dem Bereich „Code" · Git 2.55.0 · Python 3.14.7 · ein frisch von GitHub geholter Ordner `Claude-Ondo-Control-Repo`, der mit dem Verzeichnis verbunden ist.
- **Der Abgleich war sauber.** Ondos Handkopie und das Verzeichnis waren bei allen vierzehn gemeinsamen Dateien Byte für Byte gleich. **Damit ist zugleich belegt, dass der Raw-Link diesem Chat eine veraltete Zwischenkopie geliefert hat und nicht das Repo veraltet war.**
- **Was aussteht:** Das erste Hochladen vom Tablet hat noch nicht stattgefunden. Punkt 46 gilt als gebaut, nicht als bewährt. **🔴 Berichtigt in Fassung 29:** Das erste Hochladen hat inzwischen stattgefunden und funktioniert. Weiterhin richtig bleibt: Punkt 46 gilt nicht als bewährt.
- **🔴 Drei Angaben in Punkt 46 waren falsch** und sind dort mit Vermerk berichtigt, nicht überschrieben: das Terminalfenster, die 16 GB für die Desktop-App und „unter 1 GB Platte".
- **Ein neuer Fund, noch offen:** Liegt `pruefe.py` außerhalb des Repo-Ordners, meldet sein Abschnitt 2 die eigene Datei als fehlend. Zu klären, bevor das Tablet zum ersten Mal eine Datei ausgibt.
- **Sechs neue Punkte aus Ondos Fragen vom 16.8.: 52 bis 58.** Alle mit Status Idee. Punkt 53 und 54 tragen Ondos Vorgaben im Wortlaut.
- **🔴 Neue Gruppe „Chats und Arbeitsstruktur" ganz oben, auf Ondos Anweisung vom 16.8.:** 54 · 53 · 55 · 56 · 58 · 57. Sie steht **vor Prio 1 und damit vor allen App-Punkten**. Punkt 52 bleibt bei den App-nahen Punkten stehen, weil er das Prüfskript betrifft und nicht die Arbeitsstruktur.
- **Damit ist offen, ob Punkt 47 wartet.** Er ist beschlossen und der nächste in der alten Reihenfolge, gehört aber zur App. **Die Entscheidung liegt bei Ondo; Claude hat nichts von sich aus zurückgestellt.**
- **🔴 Beschlossen und nicht gebaut: acht** — **E, 2, 3, 4, 47, 49, 50, 51.**

---

## ⚠ Was Fassung 27 ändert (15.8., spätabends)

**🔴 `STAND.md` enthielt eine am 14.8. widerlegte Aussage — gefunden über das Kontrollexamen von Chat 18.**

- **Der Befund:** Im Abschnitt „Die Spielliste" stand weiterhin, die Verzerrung durch geparkte Einträge treffe **nur eines** der beiden Gehirne, dazu die überholten Zahlen 50 von 190. Die Rohdaten-Auswertung vom 14.8. hatte beides berichtigt: **beide Gehirne betroffen, 54 geparkt, Bestand 330/327.** Berichtigt mit Vermerk, nicht überschrieben.
- **Die Ursache liegt bei der Trennung.** Der Abschnitt wurde am 15.8. unverändert übernommen. **„Nichts löschen, nur verschieben" sichert die Vollständigkeit, nicht die Gültigkeit** — und `STAND.md` soll nur Gültiges enthalten.
- **Chat 18 hat den Fehler nicht gemacht, sondern sichtbar gemacht.** Er hat korrekt wiedergegeben, was dastand.
- **`pruefe.py` prüft jetzt ganz `STAND.md` auf überholte Zahlen**, nicht nur den Messstand-Abschnitt.
- **🔴 Punkt 49 ist damit belegt, nicht mehr nur empfohlen.** ChatGPTs Warnung war richtig: Ein neuer Chat leitet aus richtig gelesenen Dokumenten eine falsche Aussage ab, wenn die Grenzen nicht danebenstehen. **Punkt 49 wird trotzdem nicht vorgezogen** — die Reihenfolge bleibt (Ondo, 15.8.).
- **🔴 Beschlossen und nicht gebaut: neun** — **E, 2, 3, 4, 46, 47, 49, 50, 51.**

---

## ⚠ Was Fassung 26 ändert (15.8., abends)

**🔴 Punkt 48 ist gebaut. Vier neue Punkte aufgenommen. Drei Entscheidungen Ondos berichtigen Annahmen, die Claude gemacht hatte.**

- **Punkt 48 gebaut:** `pruefe.py` Abschnitt 9b beweist zusätzlich zur Vollständigkeit die **Struktur und die Reihenfolge**. Der Zeilenbeweis zeigte nur, dass nichts fehlt — nicht, dass der Text noch dort steht, wo er hingehört. **ChatGPT und Gemini haben diese Lücke unabhängig voneinander gefunden; Claude hatte sie nicht gesehen.** Der neue Beweis fand sofort zwei Befunde, einer davon echt.
- **🔴 Der 20. August ist keine Frist (Ondo, 15.8.).** Claude hat ihn zweimal als Termin behandelt und daraus eine Dringlichkeit abgeleitet. **Eine Zeitspanne sagt nicht, wie viele Messungen nötig sind.** Punkt 3 wird nicht nach Ablaufdatum entschieden.
- **🔴 Die Reihenfolge der Arbeiten bleibt, wie sie ist (Ondo, 15.8.).** Neue Punkte werden aufgenommen, nicht vorgezogen. **Zuerst werden die Probleme mit Chats und Nutzungsgrenzen gelöst** — Punkt 46 —, damit später überhaupt besser gearbeitet werden kann. Punkt 48 war die einzige Ausnahme, weil er einen Beweis absichert, auf den sich alles Weitere stützt.
- **🔴 Entparken ist Claudes Arbeit, nicht Ondos (Ondo, 15.8.).** Ondo hat die wahren Parkgründe zweimal selbst aufgedeckt — 45-Minuten-Testspiele, doppelte Vorhersagen —, weil Claude nur die Anzahl geprüft hatte, nicht den Grund. **Vor jedem Entparken wird jeder Eintrag einzeln auf seinen Grund geprüft, maschinell und nachvollziehbar.** Wird das geleistet, dürfen die geeigneten Spiele entparkt werden.
- **🔴 Beschlossen und nicht gebaut: neun** — **E, 2, 3, 4, 46, 47, 49, 50, 51.**

---

## ⚠ Was Fassung 25 ändert (15.8., nachmittags)

**🔴 Punkt 18 ist fertig. Backlog und Blueprint sind getrennt.**

- **Der Backlog enthält nur noch offene Punkte** (43 KB statt 164 KB). Erledigtes, alte Fassungsnotizen, Prüfläufe und Prüferantworten stehen in `BACKLOG-ARCHIV.md`.
- **Der Blueprint enthält nur noch, was gilt** (28 KB statt 76 KB): Verfassung, Charta, Arbeitsregeln, Übergaberegel, Grenzen, Architektur, offene Fragen. Das Entscheidungs-Protokoll steht in `BLUEPRINT-PROTOKOLL.md`.
- **Pflichtlektüre beim Start: 116 KB statt 452 KB.** `STAND.md` 35 · Backlog 43 · Blueprint 28 · Ondo-Core 12. **Verfassung und Arbeitsregeln bleiben Pflicht** — sie wandern ausdrücklich nicht ins Archiv.
- **Nichts gelöscht, nur verschoben.** `pruefe.py` Abschnitt 9 beweist alle drei Trennungen gegen die Originale.
- **`pruefe.py` ist Fassung 2 und chatübergreifend.** Die von Hand gepflegte Zusagenliste des jeweiligen Chats ist ersatzlos weg. An ihre Stelle treten Prüfungen, die ihren Sollwert aus den Dokumenten ziehen — darunter der Abgleich der Status jedes Punktes gegen die Liste der offenen Punkte. Genau dieser Fehler ist Chat 15 unterlaufen.
- **Beschluss Ondo 15.8.: künftig alle Fangfragen im Kontrollexamen**, keine feste Zahl. Die beschlossene Kürzung auf „vier" war nicht abgezählt — die Mappe vom 15.8. kennzeichnet fünf.
- **Beschlossen und nicht gebaut — die massgebliche Zahl steht im neuesten Fassungsabschnitt oben.**

---

## ⚠ Was Fassung 24 ändert (15.8., mittags)

**🔴 Punkt 18 ist zur Hälfte gebaut und Punkt 45 ist gebaut. Arbeitsregel L ist erfüllt.**

- **`PROJEKT-STATUS.md` ist getrennt.** Aus 199 KB wurden `STAND.md` (34 KB), `CHRONIK-2026-08.md` und `CHRONIK-2026-07.md`. **Nichts gelöscht, nur verschoben** — der Beweis läuft maschinell in `pruefe.py`, Abschnitt 10, und sein Sollwert kommt aus dem Original.
- **🔴 Punkt 18 ist NICHT vollständig.** Der zweite Teil — den Backlog in offene Punkte und ein Erledigt-Archiv trennen — steht noch aus. **Er ist der nächste Arbeitsblock.**
- **Punkt 45 gebaut:** `pruefe.py` Abschnitt 11 schlägt an, sobald eine Standsangabe zweimal in `STAND.md` vorkommt. Eine Doppelung war da und ist beseitigt — die Sprachschlüsselzahl stand in „Versionen" **und** im Arbeitsablauf; im Arbeitsablauf steht jetzt ein Verweis.
- **Neu in `STAND.md`: eine vollständige Liste der Entscheidungen, die bei Ondo liegen.** Sechzehn Punkte, jeweils mit Fundstelle, ohne den Inhalt zu wiederholen. Sie war bisher über Backlog, Blueprint und die Übergabemappen verstreut.
- **Drei Funde gegen Chat 16, alle belegt:** Der Backlog ist Fassung 23, nicht 24 — `pruefe.py` verlangte eine Fassung 24, die es nicht gab, und kann deshalb nicht „ALLES SAUBER" gemeldet haben · die Protokollzeile Chat 16 → Chat 17 fehlte in der Buchführung · die neuen Blueprint-Einträge standen in falscher Reihenfolge, und die Zeile „auf 0.21 gehoben" trug den 14.8. statt den 15.8.
- **🔴 Beschlossen und nicht gebaut: sechs** — **E, 2, 3, 4, 46, 47.** Das ist die massgebliche Stelle für diese Zahl; andere Dokumente verweisen hierher, statt sie zu wiederholen.

---

## ⚠ Was Fassung 23 ändert (14.8., spätabends)

**🔴 Die Rohdaten sind zum ersten Mal ausgewertet. Punkt 44 hat im Echtbetrieb geliefert.**

- **Punkt 34 (Brier-Score) und Punkt 35 (Streuungsangabe) sind GERECHNET** — aus den Rohdaten, nicht mehr aus dem Log geschätzt. Sonnet 0,2429 (2,3–8,7 % Abweichung), Flash 0,2497 (4,7–12,4 %). **Bei keinem Gehirn ist bewiesen, dass es besser ist als „immer 50 %".** Beide Punkte bleiben als **Bauaufgabe** offen: gerechnet ist nicht gebaut.
- **Die Verzerrung durch geparkte Einträge ist gemessen — und die bisherige Beschreibung war falsch.** Sie betrifft **beide** Gehirne, nicht nur eines. Berichtigt in `PROJEKT-STATUS.md`, Fund 2.
- **Gegenprobe bestanden:** Jede angezeigte Zahl der App ist erstmals aus den Rohdaten reproduziert.
- **Sicherung 14.8., 22:53 Uhr.** Beschlossen und nicht gebaut: unverändert acht.

---

## ⚠ Was Fassung 22 ändert (14.8., abends)

**🔴 Punkt 44 ist GEBAUT — `beta.html` v19.8.2, 22:36 Uhr. Arbeitsregel L ist erfüllt.**

- **Messdaten-Export ohne Schlüssel steht.** Neue Karte unter „Mehr", Text- und Dateiausgabe, ohne API-Schlüssel und ohne PIN. **Positivliste statt Sperrliste**, dazu eine zweite Prüfstufe auf den echten Daten. Alles ausgegeben, einschliesslich v18-Archiv (Entscheidung Ondo). Kein Schnitt in der Messreihe. Sprachschlüssel 211 → **217**.
- **Punkt 8 und Punkt 46 sind ZUSAMMENGELEGT** — es war derselbe Vorschlag. Punkt 46 führt ihn weiter, Punkt 8 verweist dorthin. **Die von Punkt 8 seit dem 9. Juli genannte Kostenangabe fehlte in Punkt 46 und ist ergänzt:** die Arbeit zehrt am Wochen-Limit des Pro-Abos.
- **Vier weitere Funde gegen Chat 15**, alle bestätigt: Blueprint führte Punkt 18 noch als offen · „drei Regeländerungen" sind zwei Änderungen und eine Bestätigung · drei veraltete Zahlen im Abschnitt „Aktueller Messstand" · **Punkt 18 fehlte in der Liste der beschlossenen, nicht gebauten Punkte.**
- **🔴 Beschlossen und nicht gebaut: acht** — **E, 2, 3, 4, 18, 45, 46, 47.** Das ist die massgebliche Stelle für diese Zahl; andere Dokumente verweisen hierher, statt sie zu wiederholen (Punkt 45, vorweggenommen).
- **`pruefe.py` auf Chat 16 umgestellt** — Abschnitt 7 vollständig ersetzt, Abschnitt 4b erweitert, neuer Abschnitt 9 zur Schlüsselprüfung.

---

## ⚠ Was Fassung 21 ändert (14.8., nachmittags)

**🔴 Die Grundsatzbesprechung. Fünf Beschlüsse, feste Reihenfolge: 44 → 18 + 45 → 46 → 47.**

- **Punkt 44 NEU und BESCHLOSSEN** — Messdaten-Export ohne Schlüssel. **Erster Bauauftrag des nächsten Chats.**
- **Punkt 18 ENDLICH ENTSCHIEDEN** — Dokumente trennen in Stand und Chronik. Lag seit dem 31.7. als unentschiedene Idee.
- **Punkt 45 NEU und BESCHLOSSEN** — ein Ort je Tatsache.
- **Punkt 46 NEU und BESCHLOSSEN** — Claude Code auf dem Surface Go, als Versuch.
- **Punkt 47 NEU und BESCHLOSSEN** — Selbsttest für die App.
- **Regeländerungen beschlossen**, wirksam erst nach Punkt 18: Lesepflicht schrumpft auf `STAND.md` plus offene Punkte, Kontrollexamen von neun auf vier Fragen.
- **Punkt 43 ausgewertet** — der 13. August ist sauber, zehn von zehn Anpfiffzeiten. Hinweis, kein Beweis.
- **Beschlossen und nicht gebaut: jetzt acht** (E, 2, 3, 4, 44, 45, 46, 47). **Arbeitsregel L in diesem Chat nicht erfüllt.**

---

**44. Messdaten-Export ohne Schlüssel** · *Vorschlag 14.8., Claude · beschlossen 14.8., Ondo* · **Status: 🔴 GEBAUT am 14.8.2026, 22:36 Uhr, `beta.html` v19.8.2 (Chat 16)**

Ein zweiter Knopf neben „Daten sichern", der **nur** Vorhersagen und Wetten ausgibt — **ohne API-Schlüssel, ohne PIN**. Der bestehende Sicherungsknopf bleibt unangetastet.

→ **Warum zuerst:** Die Messdaten liegen an genau einem Ort. Die vorhandene Sicherungsdatei enthält die Schlüssel und kann das Gerät nicht verlassen. **Das ist das größte Risiko im ganzen Projekt** — größer als jeder offene Fehler.
→ **Was es zusätzlich löst:** Claude bekommt zum ersten Mal die Rohdaten. Brier-Score, Unsicherheitsbereiche und die Rechnung zur Verzerrung durch geparkte Einträge werden damit erst möglich — drei offene Artikel-14-Lücken. Keine Bildschirmfotos mehr, keine abgetippten Zahlen.
→ **Bauhinweise:** Nur ausgeben, nichts speichern, nichts rechnen, nichts an ein Gehirn schicken. Vor der Lieferung ist zu prüfen, dass in der Ausgabe **kein** Schluesselfeld vorkommt — maschinell, nicht durch Hinsehen. Textknopf wie bei Log und Prüfliste, damit es vom iPhone aus verschickt werden kann.
→ **Kosten:** ein Baublock in `beta.html`, kein Geld, kein Modellaufruf, **kein Schnitt in der Messreihe**. Nächste Lieferung heißt v19.8.2.

**🔴 GEBAUT am 14.8.2026, 22:36 Uhr (Chat 16).** Fünf Stellen geändert: `CODE_VERSION` auf v19.8.2 · sechs neue Sprachschlüssel in DE/FR/EN (211 → **217**) · der Codeblock mit `MESS_FELDER`, `messGeheimFund`, `messDatenBauen`, `messTextBauen`, `messDatei` · die Anzeigefunktion `messExportBlock` · der Aufruf im Mehr-Tab unter der Datensicherung.

**Positivliste statt Sperrliste.** Ausgegeben wird ausschliesslich `kiProtokoll`, `bets`, `regeln`, `startSaldo`, `eingezahlt`, `ausgezahlt`, `korrekturF`, `letzteSicherung`, dazu ein Kopf mit Anzahl und eine Schlusszeile. Eine Sperrliste kennt nur Vorhergesehenes — der Bautyp, der am 4.8. dreimal gescheitert ist.

**Zwei Prüfstufen, keine holt ihren Sollwert vom Geprüften (C6).** `messGeheimFund` läuft über das erzeugte Ergebnis und schlägt an bei Feldnamen mit `key`, `pin`, `token`, `secret`, `passw` und bei Werten mit `sk-ant-` oder `AIza`. Dann wird **nichts** ausgegeben. `pruefe.py` Abschnitt 9 prüft die Positivliste zusätzlich gegen die drei Eingabefelder der Einstellungen.

**Entscheidung Ondo 14.8.: alles ausgeben, einschliesslich v18-Archiv.** Kein Zeitraum- und kein Aera-Filter — eine Sicherung mit Datumsbereich wäre keine Sicherung.

**Geprüft:** `node --check` sauber · 217 Schlüssel in DE/FR/EN identisch · **Trockentest mit drei Fällen**, darunter zwei, die beide Prüfstufen zum Anschlagen bringen. Einzelheiten in `PROJEKT-STATUS.md`, Abschnitt „Der 14. August", Unterpunkt 17.

**Was er NICHT löst (Art. 14):** Er erzeugt keine Sicherung von selbst. Solange Ondo den Knopf nicht drückt und die Ausgabe nicht ablegt, liegen die Daten weiterhin an einem Ort.

---

**45. Ein Ort je Tatsache** · *Vorschlag 14.8., Claude · beschlossen 14.8., Ondo* · **Status: 🔴 GEBAUT am 15.8.2026 (Chat 17)**

> **Gebaut als Abschnitt 11 in `pruefe.py`.** Er schlägt an, sobald die Sprachschlüsselzahl, die letzte Sicherung oder die Beta-Version mehr als einmal in `STAND.md` steht, und er verlangt, dass die Zahl der offenen Punkte dort **gar nicht** steht. **Eine Doppelung wurde gefunden und beseitigt:** die Sprachschlüsselzahl stand in „Versionen" und im Arbeitsablauf.

Jede Kennzahl steht künftig an **genau einer** Stelle. Überall sonst wird darauf verwiesen statt sie zu wiederholen. `pruefe.py` bekommt eine Prüfung, die anschlägt, sobald eine Standsangabe zweimal vorkommt.

→ **Warum:** Alle vier Buchführungsfehler des 13.8. waren derselbe Fehler — eine Stelle geändert, die anderen nicht. Die Sprachschlüsselzahl stand an vier Stellen, die letzte Sicherung an drei.
→ **Der Kern:** Das behebt die Fehlerart nicht durch mehr Sorgfalt, sondern dadurch, **dass es nichts mehr zu vergessen gibt**. Sorgfalt hat bisher nicht gereicht, bei keinem Chat.
→ **Kosten:** Teil von Punkt 18, keine zusätzlichen.

---

## ⚠ Was Fassung 20 ändert (14.8., früh)

- **🔴 `CODE_VERSION` ist entschieden** — von Claude, auf Ondos ausdrückliche Delegation. Sie ist ein reines **Lieferkennzeichen** und wird bei jeder Lieferung hochgezählt. Der Schnitt in der Messreihe wird am **Fehlen** des Feldes `codeVersion` erkannt, nicht an seinem Wert. Nicht rückwirkend umnummeriert; die nächste Codelieferung heißt **v19.8.2**. Eingetragen im Blueprint 0.17.
- **🔴 Ondos Entscheidung: Die Sammlung wird nach dem nächsten Prüflauf pausiert.** Genug Daten. **Folge: Punkt 3 (Such-Experiment) ist blockiert, nicht erledigt** — sein zweiter Teil verlangt neue Vorhersagen mit Websuche. Ondo vorzulegen.
- **Vier Buchführungsfehler des 13.8. geheilt:** Sprachschlüsselzahl **211 statt 201** · `CODE_VERSION` · Drei-Ebenen-Trennung im Blueprint an zwei Stellen noch als offen · Sicherungsangabe sechs Tage alt. Alle vier vom Nachfolger gefunden, alle vier vom abgebenden Chat bestätigt.
- **`pruefe.py` erweitert** um Abschnitt **4c**: Standsangaben werden gegen die jüngste Angabe derselben Art im selben Dokument geprüft. Dazu ist die **Ablesezeit des Messstands von der Schreibzeit entkoppelt**.
- **Punkt 29 ist gebaut und nirgends ausgewertet** — als eigener Punkt festgehalten, siehe unten. Der einzige noch offene Weg zur zweiten, unbekannten Ursache der falschen Anpfiffzeiten.
- **Beschlossen und nicht gebaut: weiterhin vier** (E, 2, 3, 4). **Arbeitsregel L ist für diesen Chat noch nicht erfüllt** — dieser Block ist Buchführung und Werkzeugpflege.

---

## ⚠ Was Fassung 19 ändert (13.8., abends)

- **🔴 Die rückwirkende Berichtigung ist beschlossen und ausgeführt.** Sie stand seit dem 5. August offen. Gebaut als zweistufiger Knopf in `beta.html`, umkehrbar über `fAlt`, einmalig über `state.korrekturF`. 28 Aussagen geändert — 16 bewertete und 11 geparkte vom Typ A, dazu Motherwell vom Typ B.
- **Wirkung:** Sonnets Trefferquote 52 → 55 Prozent. **Die Kalibrierungsabweichung bleibt bei 4 %** — der Fehler wurde verschoben, nicht beseitigt.
- **Neue stehende Regel (Punkt 42):** Vor jedem Entparken wird der **Grund** des Parkens geprüft, nicht die Anzahl.
- **Beschlossen und nicht gebaut: weiterhin vier** (E, 2, 3, 4).

---

## ⚠ Was Fassung 18 ändert (13.8., nachmittags)

- **Punkt 41 neu:** Zuordnung der Listenangaben über den Spielnamen statt über die laufende Nummer. **Die Ursache ist am KI-Log bewiesen**, die Abhilfe ist Ondo vorzulegen.
- **Punkt 6 gebaut** — Drei-Ebenen-Trennung, eingetragen in `Ondo-Core-Architektur.md` 0.4. Lag 21 Tage beschlossen und ungebaut.
- **Punkt 7 gebaut** — Übergaberegel in einer Fassung für ChatGPT, eingetragen in `Blueprint.md` 0.16, Abschnitt 2d. Lag 14 Tage beschlossen und ungebaut.
- **Punkt 36 erweitert und auf entscheidungsreif gesetzt** — zweiter, stärkerer Fall (Union – Aris, dreimal 45 Minuten).
- **Beschlossen und nicht gebaut: jetzt vier statt sechs** (E, 2, 3, 4). Arbeitsregel L ist für diesen Chat erfüllt.

---

## ⚠ Was Fassung 17 ändert (9.8., mittags)

- **🔴 Punkt 29 ist GEBAUT.** `beta.html` **v19.8.1**, 13:55 Uhr. Die Spielliste hat eine eigene Rolle und läuft auf `gemini-flash-latest`; die Stufe wird je Eintrag mitgeschrieben. **Zweiter Punkt nach Arbeitsregel L an einem Tag.** Bilanz: **40 Punkte, 9 gebaut, 6 beschlossen und nicht gebaut** (E, 2, 3, 4, 6, 7).
- **🔴 Punkt 27 ist in seiner bisherigen Form ÜBERHOLT.** Entscheidung Ondo: nicht das Prüffenster erweitern, sondern die Ursache suchen. Der Vorschlag hätte den 8.8. nicht erkannt — dort gab es keine Häufung auf einer runden Uhrzeit und trotzdem sieben falsche Zeiten von zehn.
- **Punkt 37 ist belegt, nicht mehr nur befürchtet.** Am 6.8. steht `Red Bull Salzburg - Pafos FC` (18:00) und `FC Red Bull Salzburg - Pafos FC` (19:00) im Log — ein Spiel, zwei Einträge, zwei Zeiten. Der Vergleichsschlüssel scheitert am vorangestellten „FC".
- **Neuer Punkt 38 — Sonnet als wählbares Modell für Schiedsrichter und Spielliste** (Entwurf Ondo, mit Kontrollkästchen). Zurückgestellt, weil er heute kein Problem löst.
- **Der Laufzeitpunkt je Eintrag wurde vorgeschlagen und NICHT gebaut** — Ondo hat die zugrundeliegende Vermutung widerlegt.

---

## ⚠ Was Fassung 16 ändert (9.8., früh)

- **Neuer Punkt 36 — verlängerte Spielformate.** Weg A schliesst **verkürzte** Formate aus (45/60 Minuten). Verlängerte sind nicht ausgeschlossen. Leeds – RB Leipzig ging am 8.8. über 120 Minuten; die Aussage der App und der offizielle Endstand gehen dadurch auseinander. **Spiegelbild des Como-Cup-Falls.**
- **Neuer Punkt 37 — kein Schutz gegen einen zweiten Vorhersagelauf.** `vorhersagen()` prüft nicht, ob ein Spiel für denselben Tag schon im Log steht. Am 9.8. ist es nur gut gegangen, weil der zweite Lauf andere Spiele lieferte.
- **Punkt 35 (Streuungsangabe) ist im Alltag bestätigt.** Sonnets Abweichung fiel an einem Tag von 8 % auf 5 %, Flashs stieg auf 6 % — der Vorsprung hat sich umgedreht. Der Sprung liegt im vorhergesagten Bereich 3,9 bis 14,7.
- **Punkt 26 hat einen dritten fehlerfreien Lauf.** Kein falscher Halbzeitstand am 8.8. Drei Läufe sind kein Urteil.
- **Punkt 30 hat erstmals Zahlen:** Von sechs Freundschaftsspielen am 8.8. waren **alle sechs** auffindbar. Die Befürchtung, sie seien schlechter dokumentiert, ist an diesem Tag nicht eingetreten. Ein Tag ist kein Urteil — aber „erst zählen, dann entscheiden" hat begonnen.

---

## ⚠ Was Fassung 15 ändert (9.8., nachts)

- **🔴 Punkt F ist GEBAUT.** `beta.html` **v19.8.0**, geliefert am 9.8.2026 um 04:15 Uhr. Beide Stellen geändert, Ursache statt Wirkung. **Damit ist der erste Punkt nach Arbeitsregel L abgearbeitet.** Bilanz: **39 Punkte, 8 gebaut, 6 beschlossen und nicht gebaut** (E, 2, 3, 4, 6, 7).
- **Die offene Prüffrage bei Punkt F ist beantwortet:** Die App speicherte die Version **nicht** je Vorhersage. Sie tut es ab v19.8.0 im neuen Feld `codeVersion`. Das vorhandene `aera` war zu grob.
- **Reihenfolge festgelegt: Schnitt → Prüflauf → Berichtigung**, jeweils mit eigener Sicherung. Im Blueprint 0.13 protokolliert.
- **Ondos Einwand hat den Bau vereinfacht:** Er schlug vor, für die Berichtigung nur die betroffenen Einträge einzeln zu markieren, statt eine Regel über den ganzen Bestand laufen zu lassen. Damit entfällt die Gefahr, dass eine Berichtigung neue, richtige Einträge beschädigt — Claudes Hauptargument für das Versionsfeld war damit entkräftet. Das Feld ist trotzdem gebaut, weil es die Grenze zwischen alter und neuer Frage eindeutig macht; das Datum wäre am 8.8. mehrdeutig gewesen.

---

## ⚠ Was Fassung 14 ändert (8.8., abends)

*Drei Funde aus einem frischen Claude-Chat, den Ondo geöffnet hat — **nicht von Chat 12 selbst gefunden**. Nach Arbeitsregel H nachgerechnet statt übernommen.*

- **Neuer Punkt 34 — Brier-Score.** Die Kalibrierung allein lässt sich durch Ausweichen auf 50 % schönen; der Brier-Score nicht. Vorabrechnung: Sonnet 0,2593, Flash 0,2471, Vergleichswert 0,2500. **Chat 12 hat den Fund an einer Stelle berichtigt:** Die Berichtigung von Punkt F ändert die Zahl sehr wohl — Sonnet springt auf 0,2418.
- **Neuer Punkt 35 — Streuungsangabe.** Die Hauptkennzahl ist auf mehrere Prozentpunkte genau, nicht auf einen. Der wochenlang berichtete Vorsprung „5 gegen 9" lag im Rauschen.
- **Geparkte Einträge als systematische Verzerrung** in den Messstand aufgenommen: Sonnets einzige Aussagen ab 80 % sind geparkt und werden nie bewertet.
- **Punkt 18 („Dokumente auf Diät") als Hinweis erhöht:** zwölf Chats in fünf Wochen; er bestimmt vermutlich die Übergabefrequenz.

---

## ⚠ Was Fassung 13 ändert (8.8.)

*Geschrieben von Chat 12. **Anmerkung zur Fassungsnummer:** Die Änderungen des 8. August wurden zunächst als sechs einzelne „Nachträge zu Fassung 12" angehängt, statt eine neue Fassung zu eröffnen. Das widerspricht der Handhabung der Fassungen 5 bis 12, bei denen jeder wesentliche Schritt eine eigene Nummer bekam. **Von Ondo beanstandet und hier berichtigt.** Die einzelnen Nachträge bleiben am Fuss des Dokuments als Aufzeichnung stehen; die drei vom Abend des 7.8. gehören weiterhin zu Fassung 12.*

- **🔴 Punkt F ist vollständig vermessen.** 15 betroffene bewertete Sonnet-Aussagen, netto **+9** (94/180 = 52 % statt 85/180 = 47 %), Flash unverändert. **Zwei Fehlerarten, nicht eine.** Auslöser ist die **Null im Tipp**, nicht das Kennzeichen `gedreht`. **Befund A ist widerlegt:** Sonnet ist nicht überzuversichtlich. Punkt F um den vollständigen Bauvorschlag und die Berichtigungsfrage ergänzt — **beschlossen, gemessen, auf Ondos Anweisung nicht gebaut.**
- **Punkt E ist nicht mehr blockiert.** Gemini hat seine eigene Rückfrage vom 4.8. beantwortet und eine Formulierung geliefert; ChatGPT widerspricht. **Entscheidungsreif.**
- **Punkt 27 auf entscheidungsreif** — viertes Auftreten falscher Anpfiffzeiten, zweiter Tag in Folge mit gleichmässig einer Stunde (App 12:00, tatsächlich 13:00, per Websuche belegt).
- **Punkt 28 vollständig entschieden:** Prüfer bekommen frische Chats ausserhalb des Projektordners.
- **Neue Punkte 29, 30, 31, 32, 33** — eigene Rolle für die Spielliste · Freundschaftsspiele · Core-Vertrag nicht gebaut (`askBrain` existiert nicht) · „gefunden" gegen „bestätigt" trennen · Doppel-Codebasis bei der Beförderung.
- **Bilanz des Verzeichnisses: 39 Punkte, 7 gebaut, 7 beschlossen und nicht gebaut** (F, E, 2, 3, 4, 6, 7), ältester vom 25. Juli.
- **Arbeitsregel L (Bauen vor Aufnehmen)** von Ondo beschlossen, eingetragen im Blueprint 0.11.

---

## ⚠ Was Fassung 12 ändert (7.8.)

- **v19.7.8 geliefert und hochgeladen.** Drei Punkte in einem Rundgang: Weg A (Spiellänge) · Punkt 25 (Vorschläge als Text) · Punkt 26 (Temperatur des Schiedsrichters auf 0,0). Keiner davon rührt den Auftragstext der Gehirne an — **kein Schnitt in der Messreihe.**
- **Die Spiellänge ist entschieden: Weg A.** Ein Satz in der bestehenden Verbotsliste der Spielliste, der Formate mit verkürzter Spielzeit ausschließt. Gefragt wird nach dem Format, nicht nach Minuten.
- **Prüflauf vom 7.8. früh: zehn von zehn Endständen richtig**, alle selbst per Websuche gegengeprüft. Der dritte fehlerfreie Lauf in Folge, gemessen am Endstand.
- **Aber: dritter Tag in Folge mit einem falschen Halbzeitstand** — und zwar im ersten Lauf **mit** Temperatur 0. Die Null hat es nicht behoben.
- **🔴 Neu und schwerwiegend: Die Spielliste hat am 7.8. Spiele erfunden.** Fünf Paarungen, die es nicht gibt oder die schon vorbei sind. Siehe eigener Abschnitt.
- **Punkt A hat geliefert:** Bei „beide treffen" widerspricht **Sonnet in drei von fünf Fällen** dem eigenen Anzeigewert, **Flash in null von fünf**. Punkt F ist damit nicht mehr Vermutung, sondern gemessen.
- **Ein Befund über Geminis Leseverhalten** ist eingetragen — es meldete Vollständigkeit und brach bei rund drei Vierteln ab.
- **Neuer Punkt 28:** Prüfern künftig nur die geänderten Stellen schicken, nicht die ganze Datei. **Am Abend des 7.8. von Ondo als Arbeitsregel K beschlossen** und um einen festen Zusammenhangsblock ergänzt.
- **Nachträge vom Abend des 7.8.:** Der Zeitfehler ist ein **gleichmäßiger Versatz von genau einer Stunde** bei fünf von fünf Spielen — damit ist die Erklärung „britische Ortszeit" **widerlegt**, die Ursache bleibt unbekannt. Dazu die **Berichtigung zum FA Cup**: Einzelne Partien der Extra-Vorrunde liefen bereits am Freitag.

---

## 🔴 Neue Beobachtung (7.8.): Die Spielliste hat Spiele erfunden

Der Vorhersagelauf vom 7.8. lieferte fünf Spiele, alle mit dem Vermerk „UEFA Conference League Qualifikation" und dem Datum 7.8.2026.

**Die dritte Qualifikationsrunde wurde am 6. August gespielt, das Rückspiel folgt am 13. August. Am 7. August findet in diesem Wettbewerb nichts statt.** (Quelle: UEFA, Terminübersicht der Conference-League-Qualifikation.)

Gegen den bestätigten Spielplan des 6.8. gehalten:

| In der App | Tatsächlich |
|---|---|
| Rapid Wien – SK Brann | Rapid Wien spielte bei Paide Linnameeskond (6.8.); Brann spielte gegen Apollon Limassol (5.8.) |
| Sparta Prag – FC Vaduz | Vaduz spielte bei Inter Turku (6.8.); Sparta Prag ist in dieser Runde nicht vertreten |
| Panathinaikos – NK Osijek | Panathinaikos spielte gegen CSKA 1948 Sofia (5.8.) |
| AZ Alkmaar – FK Vojvodina | beide in dieser Runde nicht vertreten |
| Ajax Amsterdam – Shelbourne | echte Paarung, aber **am 6.8. um 20:00 Uhr bereits gespielt** |

→ **Vier frei zusammengesetzte Paarungen und eine abgelaufene.** Das ist eine neue Fehlerart: nicht eine falsche Anpfiffzeit, nicht ein verkürztes Format, sondern **Spiele, die es nicht gibt.**
→ **Warum das gefährlich ist:** Zu solchen Spielen kann nie ein Ergebnis entstehen. Und der Schiedsrichter hätte danach gesucht — im schlechtesten Fall hätte er Endstände anderer Spiele gefunden und zugeordnet.
→ **Alle zehn Vorhersagen (fünf Spiele, zwei Gehirne) wurden geparkt** (Ondo, 7.8.). Sie gehen nicht in die Messung ein.
→ **Ursache unbekannt.** Ob die Liste das Datum verschiebt, aus dem Gedächtnis Paarungen bildet oder beides, ist offen. **Nichts gebaut. Erst beobachten, ob es sich wiederholt.**
→ **Nachtrag vom selben Tag:** Nach dem Parken lief die Suche erneut und lieferte **fünf belegte Spiele** (drei EFL-Cup-Erstrundenpartien, Club Brugge – Kortrijk, Bochum – Hertha; Quellen Sky Sports und ESPN). **Erst vier von fünf erfunden, dann fünf von fünf echt — Ursache des Unterschieds unbekannt.**
→ **Neuer Zeitfehler im zweiten Lauf:** Middlesbrough – Wrexham beginnt 20:00 Uhr **britischer** Zeit (21:00 deutscher), die App zeigt 20:00. Die englischen Spiele stehen in Ortszeit. **Drittes verschiedenes Muster an drei Tagen in Folge** — neun Stunden starr (5.8.), null bis drei Stunden ungleich (6.8.), eine Stunde durch Ortszeit (7.8.). Gemeinsam ist nur die Richtung: zu früh. **Ursache unbekannt, nichts gebaut.**
→ **Zur Frage nach dem FA Cup (Ondo, 7.8.):** Der neue Satz schließt ihn **nicht** aus. Stufe 1 verlangt ausdrücklich nationale Pokalwettbewerbe, und die drei EFL-Cup-Spiele belegen, dass Pokale durchkommen. **Die Extra Preliminary Round beginnt erst am Samstag, 8.8.2026** — und startet mit reinen Amateurvereinen, die die ältere Regel seit v19.6 ausschließt. Keine Entscheidung nötig.
→ **Nachtrag vom Abend des 7.8.:** Abgleich der fünf Spiele gegen ein gespeichertes Abbild von OneFootball (deutsche Zeiten) ergibt **fünf von fünf um genau eine Stunde zu früh** — Middlesbrough 21:00 statt 20:00, Wycombe / Wolverhampton / Brügge 20:45 statt 19:45, Bochum 20:30 statt 19:30. **Damit ist die Erklärung „britische Ortszeit" widerlegt: Bochum – Hertha ist ein deutsches Spiel und ebenso verschoben. Ursache weiter unbekannt.** Erster **gleichmäßiger** Versatz seit dem 5.8. Nichts gebaut.
→ **Berichtigung zum FA Cup:** Die Auskunft, er habe am 7.8. noch nicht begonnen, war **falsch** — einzelne Partien der Extra-Vorrunde liefen bereits am Freitag (Thornbury – Brislington, Sheffield FC – Parkgate, je 20:30). Richtig bleibt der zweite Teil: Die beteiligten Vereine sind Non-League und werden von der älteren Amateur-Regel seit v19.6 ausgeschlossen, nicht vom neuen Satz.
→ *Einordnung zu Weg A: In dieser Liste stand kein Turnier mit verkürzter Spielzeit. Das ist **kein Beleg**, dass der neue Satz wirkt — solche Formate wären an diesem Tag ohnehin unwahrscheinlich gewesen. Der Test steht aus.*

---

## 🆕 Neue Beobachtung (7.8.): Bei „beide treffen" widerspricht nur Sonnet sich selbst

Punkt A schreibt seit v19.7 das ausdrückliche Wort des Gehirns mit. Im Lauf vom 7.8. trat der Widerspruch dreimal auf, gekennzeichnet mit „≠ Anzeige oben".

| Spiel | Anzeige | Wort des Gehirns |
|---|---|---|
| AZ Alkmaar – Vojvodina (Sonnet) | Beide treffen: Ja, 72 % | **nein** |
| Sparta Prag – Vaduz (Sonnet) | Beide treffen: Ja, 78 % | **nein** |
| Ajax – Shelbourne (Sonnet) | Beide treffen: Ja, 75 % | **nein** |

**Sonnet: drei Widersprüche in fünf Vorhersagen. Flash: null in fünf.**

Im zweiten Lauf desselben Tages (Club Brugge und Wolverhampton, beide Sonnet) wiederholte es sich. **Über beide Läufe des 7.8.: Sonnet fünf von zehn, Flash null von zehn.**

→ **Der Befund bleibt gültig, obwohl die Spiele erfunden waren.** Er betrifft, wie das Gehirn antwortet, nicht ob das Spiel existiert.
→ **Folge für Punkt F:** Die Zweideutigkeit des Auftragstextes ist damit gemessen, nicht mehr vermutet — und sie trifft nur ein Gehirn. Punkt F bleibt beschlossen und ungebaut; er ist ein Schnitt und braucht eine eigene Lieferung mit frischer Sicherung davor.

---

## 🔎 Prüflauf vom 7. August, früh — zehn von zehn im Endstand

Geprüft wurden die zehn Vorhersagen vom 6.8. Alle zehn Endstände von Claude per Websuche gegengeprüft, keiner von Hand nachgeschlagen.

- **Zehn von zehn Endständen richtig.** Sieben Europa-League- und drei Conference-League-Spiele, alle Wettbewerbszuordnungen korrekt.
- **Neun von zehn Halbzeitständen richtig.** Falsch: **Lech Poznań – KÍ Klaksvík**, gemeldet 1:0, tatsächlich 0:0. Der Endstand 1:0 stimmt.
- **Auf die Messung wirkt sich das nicht aus** — alle drei Märkte werden aus dem Endstand gerechnet. Der Halbzeitstand dient nur der Plausibilitätsprüfung.
- **Die Prüfung konnte es nicht fangen**, weil 1:0 zur Pause und 1:0 am Ende in sich stimmig sind. Das ist ihre Grenze, keine Schwäche.
- **Dritter Tag in Folge mit falschem Halbzeitstand** (5.8., 6.8., 7.8.) — und der 7.8. war der **erste Lauf mit Temperatur 0** beim Schiedsrichter. **Ein Lauf ist kein Urteil** (Arbeitsregel B), aber die Erwartung „weniger Streuung beim Ablesen" ist im ersten Test nicht eingetreten.
- **Zwei Endstände waren zunächst nicht belegbar** (Braga – Dinamo Minsk, CFR Cluj – Tromsø). Claude hat sie ausdrücklich als *nicht bestätigt* gemeldet statt sie durchzuwinken; Ondo lieferte Belege nach. Beide waren richtig, einschließlich Halbzeitstand.
- **Kleinigkeit:** Zwei von zehn Quellenangaben lauteten `sportdaten-spiegel.de` mit Bindestrich statt `sportdaten.spiegel.de`. Eine Quellenangabe, die überprüfbar sein soll, muss stimmen. Beobachten, nichts bauen.

---

**28. Prüfern nur die geänderten Stellen schicken, nicht die ganze Datei** · *Idee 7.8., Claude · zugestimmt Ondo 7.8. · **als Arbeitsregel K beschlossen Ondo 7.8., abends*** · **Status: BESCHLOSSEN — Arbeitsregel K, eingetragen im Blueprint 0.9, Abschnitt 2c**

Beide Prüfer lesen ganze Dateien nachweislich unvollständig: ChatGPT über Suchtreffer, Gemini von vorn bis etwa drei Viertel. Beide melden das nicht von sich aus zuverlässig.

→ **Vorschlag:** Bei jeder Lieferung bekommen die Prüfer künftig nur die geänderten Stellen — mit Zeilennummer, altem und neuem Text und einer Begründung — dazu zwei bis drei geschlossene Fragen.
→ **Warum:** kürzer, prüfbar, und der Abbruch kann gar nicht mehr auftreten. Ihr Wert liegt im Urteil über eine klar gestellte Frage, nicht im vollständigen Lesen.
→ **Kosten:** keine.

**⚠ Lücke, gefunden durch Ondos Rückfrage am 7.8. abends — der Punkt war in dieser Form unbrauchbar.** Ondo fragte, ob er die Berichtsdatei in einen **neuen** Prüfer-Chat hochladen kann, ohne dass dieser die Dokumente gelesen hat. Antwort: nein. Ein Zeilendiff setzt stillschweigend voraus, dass der Prüfer den Gegenstand schon kennt. In einem frischen Chat kennt er ihn nicht — nicht die Umstellung zum Messgerät, nicht die Rollen der Gehirne, nicht die Bedeutung der Kalibrierung. Er würde raten.

→ **Zweite Hälfte, deshalb ergänzt:** Jeder Bericht beginnt mit einem festen **Zusammenhangsblock** von etwa einer halben Seite. Inhalt jedes Mal dasselbe Gerüst: was das Projekt ist und dass es misst statt zu beraten · die vier Beteiligten und ihre Rollen · die Hauptkennzahl · der Messstand in wenigen Zahlen · welche Version stabil und welche Beta ist · und ausdrücklich, was **nicht** Thema ist. Danach erst die geänderten Stellen, zuletzt die zwei bis drei geschlossenen Fragen.
→ **Ein Format für beide Prüfer, nicht zwei.** Gemini kann Links grundsätzlich nicht abrufen (Punkt 12, beantwortet am 4.8.), bei ihm muss der Zusammenhang in der Datei stehen. ChatGPT könnte verweisen, findet aber nur, wonach es sucht. Zwei Formate zu pflegen kostet mehr, als es einbringt.
→ **Zwei Bedingungen gegen den Beschluss vom 30.7.** („handgeschriebene Projektzusammenfassungen in Übergaben sind zu unterlassen"): Der Block wird bei **jedem** Bericht neu aus den Dokumenten geschrieben, nie aus dem Gedächtnis, und **jede Zahl darin steht auch im Bericht selbst**, damit ein Widerspruch sofort auffällt.
→ **Nicht als feste Datei ins Repo.** Eine solche Datei würde altern, ohne dass es jemand merkt — genau das ist ChatGPTs eigener Mappe am 30.7. passiert, sie war an sechs Stellen veraltet.
→ **Kosten der Ergänzung: keine.** Kein Geld, kein API-Aufruf, kein Eingriff in Auftragstext, Kalibrierung oder Messreihe. Aufwand eine halbe Seite je Bericht auf Claudes Seite; für Ondo ändert sich nichts.
→ **✅ ENTSCHIEDEN am 8.8. (Ondo): Prüfer bekommen frische Chats ausserhalb des Projektordners.** Begründung Ondos: In fortgeführten Chats greifen sie auf alte Angaben und alte Ideen zurück. Zweiter Grund, der bei Rückfragen zählt: In einem fortgeführten Chat verteidigt ein Prüfer seine eigene frühere Antwort. **Folge:** Der Zusammenhangsblock ist damit nicht mehr optional, sondern die einzige Grundlage, die der Prüfer hat — und Rückfragen dürfen die frühere Antwort nicht nennen.
→ **Erste Anwendung:** der Bericht nach dem Prüflauf vom Abend des 7.8.

---

## 🔍 Befund über Gemini (7.8.): meldet Vollständigkeit und bricht ab

Zu `beta.html` v19.7.8 schrieb Gemini, der Quellcode sei „vollständig geladen und analysiert" — und schloss denselben Beitrag mit der Feststellung, das Dokument breche bei `<div id="pruefStatus">` ab.

**Die Datei bricht nicht ab.** Sie ist 121.379 Zeichen lang, endet ordentlich und enthält 89 Funktionen; `pruefStatus` steht in Zeile 1480 von 2045. **Gemini hat rund 74 Prozent gelesen.**

→ **Zwei Begriffe seiner Beschreibung sind in keiner Projektdatei belegt:** „Local System Seed v4" (in der Datei steht `state.seedV = 2`, die Startbefüllung der Wettscheine) und „Duell-Protokoll-System". Beide **nicht** in die Dokumente übernommen — Arbeitsregel H, angewandt auf fremde Beiträge.
→ **Und eine Auslassung:** Punkt 26, die Temperatur 0, steht in Zeile 820 — mitten im gelesenen Teil — und wird nicht erwähnt, obwohl es Geminis eigener Vorschlag war.
→ **Muster, jetzt bei beiden Prüfern belegt:** ChatGPT liest über Suchtreffer und übersieht, wonach es nicht sucht (6.8.). Gemini liest von vorn und hört auf, meldet aber Vollständigkeit (7.8.). **Daraus folgt Punkt 28.**

---

## ✅ Gebaut in v19.7.8 (7.8.2026)

Drei Punkte in einem Rundgang, auf Ondos ausdrücklichen Wunsch. Begründung: Ein echter Nutzungstest war zum Lieferzeitpunkt für keinen der drei möglich, einzeln so wenig wie gemeinsam.

- **Weg A — Spiellänge.** Ein Satz in der bestehenden Verbotsliste im Auftragstext der Spielliste: keine Turniere mit verkürzter Spielzeit, jedes Spiel muss über die vollen 90 Minuten gehen, im Zweifel nicht aufnehmen. **Ausgeschlossen wird das Format, nicht nach Minuten gefragt** — das ist die leichtere Frage, weil der Wettbewerbsname ohnehin mitgeliefert wird. Löst Punkt „Spiellänge" aus der Beobachtung vom 5.8.
- **Punkt 26 — Temperatur des Schiedsrichters.** Eine Zeile in `geminiCall`: `if(opts.rolle==='ref') body.generationConfig = { temperature: 0 };`. Trockentest bestanden: bei `rolle:'ref'` steht 0, bei `rolle:'gehirn'` und ohne Rolle bleibt der Standardwert. **Offene Grenze:** Läuft der Schiedsrichter ausnahmsweise über Sonnet — nur ohne Gemini-Schlüssel — greift die Null nicht. Bewusst nicht angefasst.
- **Punkt 25 — Vorschläge als Text.** Unter „Ergebnisse prüfen" erscheint ein Textblock **über** den Übernehmen-Knöpfen: eine Zeile je Vorschlag mit Endstand, Halbzeit, gefundenem Datum, Wettbewerb, Quelle und den Warnungen der App. Reine Ausgabe — nichts gespeichert, nichts gerechnet, nichts an ein Gehirn geschickt. Ondos Vorschlag vom 6.8.
- **Zwei neue Sprachschlüssel**, damit **201 in DE, FR und EN** — maschinell abgeglichen, identisch. Syntax-Check bestanden.
- **`APP_VERSION` steht weiterhin auf 18.** Bewusst nicht mitgeändert, siehe Technische Schuld.

---

## ⚠ Was Fassung 11 ändert (6.8., nachmittags)

- **Der Bericht vom 6.8., 09:05 Uhr ist an beide Prüfer gegangen.** Beide haben geantwortet.
- **Beide Prüfer sagen Ja zur Spiellänge** und **Ja zur zehnten Fehlerart.** Damit sind beide Punkte entscheidungsreif. **Ondos Entscheidung steht aus.**
- **Beide Prüfer raten übereinstimmend davon ab, jetzt eine Kennzahl für Antwortstabilität zu bauen** (Punkt 23) — und beide nennen dieselbe Ursache: die nicht gesetzte Temperatur.
- **Neuer Punkt 26:** Temperatur des Schiedsrichters auf 0,0 setzen. Geminis Fund, und der erste Temperatur-Eingriff, der die laufende Messreihe **nicht** schneidet.
- **Übergabe an ChatGPT vollzogen** — vier von fünf, mit einem Befund über seine Arbeitsweise.
- **Ein Befund über Gemini** ist eingetragen: Seine erste Antwort berief sich auf Quellen, die es im Projekt nicht gibt.

---

## 📋 Prüferantworten vom 6. August

**Beide Prüfer haben den Bericht vom 6.8., 09:05 Uhr beantwortet.** Gemini erst im zweiten Anlauf, siehe unten.

### Frage 1 — Spiellänge in der Spielliste führen?

**ChatGPT: Ja.** Es löse nicht nur den Como-Fall, sondern verhindere grundsätzlich, dass Spiele bewertet werden, die nicht zur Definition des Messinstruments passen. Damit sei die Zwei-Probleme-Regel erfüllt.

**Gemini: Ja.** Die Erfassung verhindere die fehlerhafte Bewertung von Sonderformaten und schütze die Marktstatistik.

→ **Beide Ja. Entscheidungsreif. Ondos Entscheidung steht aus.**

### Frage 2 — Doppelter Spieleintrag als zehnte Fehlerart?

**ChatGPT: Ja.** Mehrfach beobachtet, und er verändert Messdaten — also keine Unschönheit der Oberfläche, sondern eine eigene Fehlerquelle.

**Gemini: Ja**, unter Bestätigung seiner Antwort vom 4.8. Doppelte Einträge verzerrten die Stichprobe; die Fehlerart mache spätere Bereinigungen nachvollziehbar.

→ **Beide Ja, Gemini zum zweiten Mal. Entscheidungsreif. Ondos Entscheidung steht aus.**

### Die offene Frage — was misst die Kalibrierung noch, wenn dieselbe Frage verschiedene Prozentzahlen liefert?

**ChatGPT berichtigt die Prämisse, und die Berichtigung ist richtig.** Die Kalibrierung misst weiterhin, ob Prozentangaben langfristig zur Wirklichkeit passen — sie misst nur nicht mehr ausschließlich das Modell, sondern zusätzlich die Streuung des Verfahrens. Eine große Stichprobe mittelt die Streuung heraus, aber sie verschwindet dadurch nicht, sie wird nur statistisch kleiner. Eine Kennzahl für Antwortstabilität sei fachlich sinnvoll, nach der Zwei-Probleme-Regel aber **noch nicht ausreichend belegt.**

**Gemini kommt zum selben Schluss über einen anderen Weg:** Gemessen werde eine Mischung aus Modellüberzeugung und Zufallsrauschen des Sampling-Verfahrens. Eine zusätzliche Kennzahl bekämpfe das Symptom statt der Ursache. **Zuerst die Temperatur setzen, dann weitersehen.**

→ **Beide Prüfer raten übereinstimmend davon ab, Punkt 23 jetzt zu bauen.** Das ist die erste Einstimmigkeit der beiden Prüfer gegen eine Idee, die von einem von ihnen selbst stammt.

### Wo die Prüfer auseinandergehen — und wo Claude widerspricht

**Gemini will die Temperatur auch bei den Vorhersage-Aufrufen auf 0,0 setzen.** Für den Schiedsrichter ist das unbedenklich; **für die Gehirne ist es ein Eingriff in die laufende Messung.** Alle 270 bisher bewerteten Aussagen sind unter dem Standardwert entstanden. Wird er geändert, sind die neuen Zahlen mit den alten nicht mehr vergleichbar — dasselbe Problem wie beim Auftragstext, nur ohne den Beleg, dass es sich lohnt. **Vorschlag Claude: Schiedsrichter ja, Gehirne vorerst nicht.**

**Gemini sagt außerdem, mit 0,0 erzeugten identische Fragen identische Prozentwerte.** Das ist zu stark formuliert. Eine niedrige Temperatur verringert die Streuung deutlich, beseitigt sie aber nicht zuverlässig. **Als Erwartung führen, nicht als Zusage.**

---

**26. Temperatur des Schiedsrichters auf 0,0 setzen** · *Idee 6.8., Gemini · Beschluss Ondo 7.8.* · **Status: GEBAUT (v19.7.8) · noch nicht bewährt**

Der Temperatur-Fund vom 4.8. steht unverändert: In `apiCall` und `geminiCall` wird kein Temperatur-Wert gesetzt, alle drei Rollen laufen auf dem Standardwert des Anbieters.

→ **Der Kern des Vorschlags, und er ist neu:** Für den Schiedsrichter ist Streuung ausschließlich schädlich, weil er nur ablesen soll. Und **Arbeitsregel J steht nicht entgegen, weil der Schiedsrichter Messwerkzeug ist und nicht Messgegenstand.** Ein Eingriff dort schneidet die Messreihe der Gehirne nicht.
→ Damit ist zum ersten Mal ein Temperatur-Eingriff denkbar, ohne die laufende Messung zu opfern.
→ **Umfang:** ein Wert in einem Aufruf, dort wo `rolle:'ref'` gesetzt ist.
→ **Kosten:** kein Geld, kein zusätzlicher Aufruf, kein Schnitt in der Messreihe.
→ **Erwartung, keine Zusage:** weniger Streuung beim Ablesen. Ob es die drei bekannten Abweichungen (Halbzeitstand, Datum, Heimmannschaft falsch herum) verringert, ist offen und wäre nach Arbeitsregel B über echte Nutzung zu bewerten.
→ *Zwei-Probleme-Regel: Es ist kein neuer Baustein, sondern ein gesetzter Wert in einem bestehenden Aufruf — die Regel greift nicht.*

---

**27. Anpfiffzeiten: Prüffenster erweitern, wenn die Liste unglaubwürdig ist** · *Idee 6.8., Gemini* · **Status: 🔴 ÜBERHOLT — Entscheidung Ondo 9.8.: nicht bauen, Ursache suchen**

**🔴 Entscheidung Ondo, 9.8.:** „Die Lösung für Punkt 27 ist nicht Prüffenster erweitern. Die Ursache für das Problem der falschen Zeiten muss gefunden werden. Erst wenn der Fehler aktiv gesucht und gefunden wird, kann man was machen, sonst nichts."

**Der Vorschlag hätte den 8. August nicht erkannt.** Er wollte auf Häufungen exakt derselben runden Uhrzeit reagieren. Am 8.8. gab es keine solche Häufung — die Zeiten waren 09:00, 12:00, 15:30, 17:00, 19:30, 20:00 — und trotzdem waren **sieben von zehn falsch**, davon zwei zu **spät**. Die Erkennungsregel hätte den Tag durchgewunken.

**Was die Suche ergeben hat, steht in `PROJEKT-STATUS.md`, Abschnitt „Der 9. August", Unterpunkt 11.** Kurz: nicht der Code · seit dem 28.7. mit v19.6 · vom kleinsten Gemini-Modell · in sich widersprüchlich. **Die Ursache bleibt unbekannt** (Art. 11). Der Test dazu ist Punkt 29, gebaut in v19.8.1.

---

*Der ursprüngliche Text des Punktes bleibt zur Nachvollziehbarkeit stehen:*

**⚠ Auslösebedingung erfüllt und übererfüllt.** Die Empfehlung lautete, bis zum dritten Auftreten zu warten. Am 8.8. ist es das **vierte** — und das **zweite in Folge mit gleichmässig einer Stunde** (2. Bundesliga: App 12:00, tatsächlich 13:00, per Websuche belegt über DFB-Datencenter). Damit wiederholt sich zum ersten Mal ein Muster. **Die Ursache bleibt unbekannt.** Ondos Entscheidung steht aus.

Fallen auffällig viele Spiele eines Tages auf exakt dieselbe runde Uhrzeit, ist die Spielliste unglaubwürdig. Für solche Tage sollte die 2,5-Stunden-Regel großzügiger rechnen, damit der Schiedsrichter nicht nach Endständen laufender Spiele sucht.

→ **Es behebt die Ursache nicht** — die kennt weiterhin niemand — sondern entschärft die gefährliche Richtung.
→ Am 6.8. trugen acht von zehn Spielen exakt 18:00 Uhr. Ein Tag ist kein Muster.
→ **Vorschlag Claude: zurückstellen**, bis der Fall ein drittes Mal auftritt. Die Sofortmaßnahme ohne Code — spätabends prüfen — wirkt heute schon und kostet nichts.

---

**29. Eigene Rolle für die Spielliste (`rolle:'liste'`)** · *Fund 7.8., Claude, aus Ondos Frage „wer liefert die Spielliste?" · zugestimmt Ondo 7.8.* · **Status: 🔴 GEBAUT am 9.8.2026, 13:55 Uhr, `beta.html` v19.8.1**

**🔴 GEBAUT (Chat 13).** Die frühere Empfehlung lautete „nicht bauen" — mit zwei Gründen: Punkt 26 sitzt in derselben Funktion und war unbewährt, und gegen eine unbekannte Ursache zu bauen war der Fehler vom 4. August.

**Was den Ausschlag gab:** Der Bau ist **kein Notbehelf, sondern ein Test.** Die Liste lief auf dem kleinsten verfügbaren Modell. Läuft sie auf dem grösseren und werden die Zeiten richtig, war das Modell die Ursache; bleiben sie falsch, liegt sie woanders. **Beides ist ein Ergebnis.** Das unterscheidet ihn vom 4. August, wo ein Notbehelf die Ursache verdeckt hätte.

**Sieben Stellen:** `gWahl` mit dritter Rolle `liste` (Voreinstellung `gemini-flash-latest`) · `stufeHolen` ruft `rolle:'liste'` · `stufe` je Eintrag mitgeschrieben · `modellFeld` und `modellWahl` erweitert · drittes Auswahlfeld in der Modellwahl · zwei neue Sprachschlüssel (201 → **203** in DE/FR/EN).

**Ausdrücklich NICHT geändert:** beide Gehirne · die **Temperatur** der Spielliste (sonst wäre das Ergebnis nicht lesbar) · der Rückfall auf Sonnet ohne Gemini-Schlüssel · `APP_VERSION` bleibt 18.

**Kein Schnitt in der Messreihe.** Begründung wie unten: die Spielliste ist Messwerkzeug, nicht Messgegenstand.

**Ablesbar ab dem nächsten Vorhersagelauf**, frühestens 10. August. Der Lauf des 9.8. war vor dem Bau.

---

*Der ursprüngliche Text des Punktes bleibt zur Nachvollziehbarkeit stehen:*

**Der Befund, im Code nachgesehen.** In `stufeHolen` steht:

```
var call = hatGemini()
  ? geminiCall({ prompt: prompt, useSearch: true, rolle:'gehirn' })
  : sonnetSuche(prompt, 5, 1500);
```

Die Spielliste läuft unter `rolle:'gehirn'`. In `gWahl` gibt es nur zwei Rollen — `var w = (rolle==='ref') ? state.gModellRef : state.gModellGehirn;`. **Die Spielliste teilt sich Modell und Einstellungen mit dem zweiten Gehirn**, also heute `gemini-3.1-flash-lite`, die kleinste Stufe.

**Folge:** Modell und Temperatur der Spielliste sind heute nicht änderbar, ohne das zweite Gehirn mitzuändern — und das wäre nach Arbeitsregel J ein Schnitt in der Messreihe. Frei steuerbar ist allein der Auftragstext in `stufeHolen`; Weg A (v19.7.8) war genau das.

→ **Vorschlag:** eine dritte Rolle `liste` einführen, damit Modell und Temperatur der Spielliste getrennt einstellbar sind.
→ **Die Begründung ist dieselbe wie bei Punkt 26:** Die Spielliste ist **Messwerkzeug, nicht Messgegenstand.** Sie liefert das Material, über das die Gehirne urteilen; sie urteilt nicht selbst. Arbeitsregel J steht einer Änderung dort deshalb nicht entgegen.
→ *Zwei-Probleme-Regel: löst zwei Blockaden auf einmal — Modellwahl und Temperatur. Erfüllt.*
→ **Grenze der Modellwahl, ehrlich (Art. 14):** „Frei wählbar" hieße heute **nur unter den Flash-Modellen**. `modellTaugt(name,false)` lässt ausschliesslich Namen mit „flash" durch, und `gWahl` prüft dieselbe Bedingung noch einmal. Ein stärkeres Modell für die Liste würde **Punkt 0a wieder aufmachen** — gestrichen, aber nicht widerlegt, und seit dem 4.8. läuft das Konto auf Preisstufe 1, unter der `gemini-2.5-pro` verfügbar wäre. Das ist eine eigene Entscheidung und gehört nicht in diesen Punkt.
→ **Was es NICHT tut:** Es repariert von sich aus **gar nichts**. Es nimmt nur die Sperre weg. Ob ein anderes Modell oder Temperatur 0 die drei Fehlerarten der Spielliste (S1 bis S3) verringert, ist ungemessen, und ihre Ursachen sind alle drei unbekannt.
→ **Kosten:** wenige Zeilen Code, kein Geld, kein zusätzlicher Aufruf, kein Schnitt in der Messreihe. Der eigentliche Preis: ein Eingriff in `geminiCall`, die einzige Stelle, an der alle Modellaufrufe zusammenlaufen — und Punkt 26 sitzt dort erst seit dem 7.8. und ist noch nicht bewährt.
→ **Empfehlung Claude: nicht bauen.** Erst Punkt 26 seine Bewährungszeit geben, und erst abwarten, ob die erfundenen Spiele wiederkehren. Gegen eine unbekannte Ursache zu bauen ist der Fehler vom 4. August.

---

**30. Freundschaftsspiele aus der Spielliste ausschliessen?** · *Beobachtung 8.8., Claude ·
ENTSCHIEDEN 7.9.2026, Ondo* · **Status: 🔴 ENTSCHIEDEN — bleiben drin, kein Ausschluss gebaut**

**Der Befund.** Die Spielliste vom Morgen des 8.8. enthält **sechs Freundschaftsspiele von zehn Spielen** — Köln – Real Sociedad, Augsburg – Sassuolo, Schalke – Atalanta, Leeds – Leipzig, Real Betis – Bournemouth, Stuttgart – Everton. Zwölf der zwanzig Vorhersagen hängen damit an Testspielen.

Weg A (v19.7.8) verbietet nur Formate mit **verkürzter Spielzeit**. Gewöhnliche Freundschaftsspiele über 90 Minuten fallen nicht darunter, und das war bei der Formulierung auch so gemeint.

→ **Drei Bedenken, alle unbelegt und ausdrücklich als Bedenken geführt:** Aufstellungen wechseln zur Pause oft vollständig, was Over/Under und „beide treffen" anders wirken lässt · Ergebnisse von Testspielen sind schlechter dokumentiert, was das Risiko der neunten Fehlerart (erfundene 0:0) erhöht · beide Gehirne benennen die Unsicherheit selbst und liegen fast durchweg dicht an 50 %.
→ **Gegenargument, das ernst zu nehmen ist:** Gemessen wird **Kalibrierung**, nicht Trefferquote. Ein Gehirn, das bei einem Testspiel zurückhaltend antwortet und damit richtig liegt, liefert einen **guten** Messwert. Ein Ausschluss würde genau die Fälle entfernen, in denen Zurückhaltung angemessen ist — und damit möglicherweise das Bild verzerren statt es zu schärfen.
→ **Kosten eines Ausschlusses:** ein Satz im Auftragstext von `stufeHolen`, kein Schnitt in der Messreihe, kein Geld. Der Preis liegt in der Grösse der Stichprobe: An Sommertagen bliebe womöglich zu wenig übrig.
→ **Empfehlung Claude: nicht entscheiden, erst zählen.** Wie viele Spiele der Messreihe bisher Freundschaftsspiele waren, steht nirgends. Diese Zahl lässt sich aus den vorhandenen Daten rückwirkend bestimmen, ohne neue Messung und ohne Eingriff. Erst danach ist die Frage überhaupt beantwortbar.

> **🔴 ENTSCHIEDEN am 7.9.2026 (Ondo).** Freundschaftsspiele bleiben in der Spielliste, kein
> Ausschluss wird gebaut. **Ondos Begründung im Wortlaut:** „Die Gehirne sollen in der Lage
> sein, mit solchen Variablen zu rechnen." Das deckt sich mit dem oben bereits notierten
> Gegenargument, das seinerzeit ernst genommen wurde: Ein Gehirn, das bei einem Testspiel
> zurückhaltend antwortet und damit richtig liegt, liefert einen guten Messwert — ein
> Ausschluss hätte genau diese Fälle entfernt. **Kein Codeaufwand.** Der Punkt ist damit
> vollständig geschlossen, keine offene Bauaufgabe mehr.

---

**31. Ist-Soll-Abgleich: der Core-Vertrag ist nicht gebaut** · *Hinweis 8.8., ChatGPT · am Code belegt von Claude 8.8.* · **Status: Idee — NEU, kein Umbau, nur Abgleich**

`Ondo-Core-Architektur.md` beschreibt den Vertrag Modul → Core → Gehirn → Core → Modul mit **genau einer LLM-Tür** (`askBrain(anfrage) → antwort`).

**Nachgesehen in `beta.html` am 8.8.: `askBrain` kommt null Mal vor.** Stattdessen drei getrennte Türen — `apiCall`, `geminiCall`, `sonnetSuche` — an **18 Aufrufstellen**.

→ **Der Core-Vertrag ist ein Zielzustand, kein Ist-Zustand.** In den Dokumenten stand das bisher nicht; die Architektur liest sich, als wäre sie umgesetzt.
→ **ChatGPTs Formulierung:** Bevor weitere Funktionen wachsen, feststellen, welche Teile dem Vertrag entsprechen und welche nur konzeptionell so beschrieben sind. **Nicht umbauen. Nur festhalten.**
→ **Kosten:** keine. Ein Absatz in `Ondo-Core-Architektur.md`, der Ist und Soll trennt.

---

**32. Datenmodell: „gefunden" von „bestätigt" trennen** · *Hinweis 8.8., ChatGPT* · **Status: Idee — NEU**

Die App unterscheidet nicht zwischen einem Ergebnis, das **vorhanden**, einem, das **formal gültig**, und einem, das **als Tatsache bestätigt** ist. Genau daran hängt die neunte Fehlerart: Ein erfundenes 0:0 ist formal gültig und fällt durch keine Prüfung.

→ **Dies ist derselbe Punkt wie Punkt E aus der anderen Richtung.** Geminis Formulierung vom 8.8. („Status: beendet, Ergebnis 0:0" gegen „Status: nicht gefunden") führt genau diese Unterscheidung ein. **Wer Punkt E baut, baut Punkt 32 mit.**
→ **Kein Schnitt in der Messreihe** — betrifft nur den Schiedsrichter.
→ **Kosten:** noch nicht beziffert, weil an Punkt E hängend.

---

**33. Doppelte Codebasis: bei der Beförderung bewusst entscheiden** · *Hinweis 8.8., ChatGPT* · **Status: Idee — NEU, ergänzt die bestehende technische Schuld**

`beta.html` und `OndoControl.html` sind zwei vollständige Kopien; jede Korrektur muss zweimal gemacht werden. Als technische Schuld mit Priorität **hoch** bereits eingetragen.

→ **Neu ist nur die Forderung:** Bei der Beförderung **ausdrücklich entscheiden**, ob die Doppelung aufgelöst wird — oder begründen, warum sie bestehen bleibt. Nicht stillschweigend weiterlaufen lassen.
→ **Aufzunehmen in die Beförderungskriterien.**
→ **Kosten:** keine für die Entscheidung.

*ChatGPTs vierter Hinweis vom 8.8. — nicht auf Vorrat abstrahieren, erst bei einem real beobachteten Problem — **bestätigt** den bestehenden Architektur-Stopp und die Zwei-Probleme-Regel und wird nicht als eigener Punkt geführt.*

---

*(Punkt 34 und Punkt 35 standen hier — beide am 7.9.2026, Fassung 84, nach Ondos Entscheidung
„ja, wenn du es für nützlich hältst" ENTSCHIEDEN: werden gebaut. Nach `Ondo-Control-Backlog.md`
verschoben, weil eine Bauaufgabe kein archivierter, abgeschlossener Punkt ist — Regel 4 verlangt
GEBAUT, nicht nur „entschieden zu bauen". Wortgleich verschoben, nichts gekürzt.)*

---

## ⚠ Was Fassung 10 ändert (6.8.)

- **Drei Entscheidungen vom Abend des 5.8. nachgetragen** — sie standen bis hierher in keiner Repo-Datei: Arbeitsregel J bestätigt · Auftragstext bei „beide treffen" wird umformuliert · Rückwirkung abgelehnt, stattdessen der Schnitt
- **Neuer Prio-1-Punkt F:** Auftragstext bei „beide treffen" eindeutig formulieren, mit Schnitt statt Rückwirkung
- **Neuer Punkt 25:** Textausgabe zeigt auch die noch nicht übernommenen Endstände
- **Messstand nachgerechnet:** je 135 bewertete Aussagen. **Die Schwelle für den ersten Lernschritt ist überschritten** — siehe Punkt 2
- **Zweiter fehlerfreier Prüflauf in Folge:** 5 von 5, alle per Websuche gegengeprüft
- **Test A steht bei 19 von 19**, und der Preis der Zweideutigkeit ist erstmals in beide Richtungen belegt
- **Drei neue Beobachtungen:** beide Gehirne schwanken bei identischer Frage · Anpfiffzeiten am zweiten Tag falsch, aber mit anderem Muster · Spielliste zweimal ausgefallen und beim dritten Anlauf wieder in Ordnung
- **Das veraltete Zitat des 0a-Codekommentars berichtigt** — es stand hier und in `PROJEKT-STATUS.md` noch in der Fassung vor dem 5.8.

---

## ✅ Nachgetragen: die drei Entscheidungen vom 5. August, abends

**a) Arbeitsregel J — von Ondo bestätigt** (5.8., 20:10 Uhr). Gilt damit nach Art. 9. Der offene Punkt „Arbeitsregel J bestätigen" entfällt. Vermerkt im Blueprint, Abschnitt 2c.

**b) Auftragstext bei „beide treffen" wird umformuliert** — Beschluss Ondos, siehe Punkt F.

**c) Rückwirkung abgelehnt, stattdessen der Schnitt.** Ondo wünschte zunächst eine rückwirkende Anpassung und hat die Entscheidung am 5.8. um 20:15 Uhr ausdrücklich an Claude delegiert. Entschieden wurde gegen das Umschreiben. Einzelheiten und Begründung stehen in `PROJEKT-STATUS.md`, Abschnitt „Der 6. August". **Nicht erneut zur Abstimmung stellen; umkehrbar, solange nichts gebaut ist.**

---

## 🔎 Prüflauf vom 6. August — der zweite fehlerfreie in Folge

**5 von 5 gefunden. Alle fünf von Claude per Websuche gegengeprüft. Alle fünf richtig**, einschließlich Wettbewerb und Datum.

Panathinaikos – CSKA 1948 Sofia 1:1 · SK Brann – Apollon Limassol 0:1 · Ferencváros – Górnik Zabrze 1:0 · Fenerbahçe – Sturm Graz 2:0 · AGF Aarhus – Sabah 2:1. Alle fünf übernommen.

**Eine Abweichung ohne Folgen für den Endstand:** Bei Fenerbahçe – Sturm Graz meldete die App Halbzeit 1:0, wirklich war es 2:0 — das zweite Tor fiel in der Nachspielzeit der ersten Halbzeit. Endstand und alle drei Marktbewertungen sind richtig.
→ **Zweiter Fall dieser Art**, nach AC Oulu – Ilves am 5.8. Der Halbzeitstand geht nur in die Vertauschungs-Kontrolle ein, nicht in die Messung. **Keine Fehlerart, Beobachtungspunkt. Nichts gebaut.**

---

## 🆕 Neue Beobachtung (6.8.): Beide Gehirne schwanken bei identischer Frage

Durch einen doppelten Eintrag wurde Salzburg – Pafos am 6.8. zweimal vorhergesagt, im Abstand einer Stunde, mit demselben Auftragstext:

| | Lauf 2 | Lauf 3 |
|---|---|---|
| Flash | 72 / 58 / 65 | 80 / 65 / 70 |
| Sonnet | 62 / 58 / 65 | 65 / 62 / 65 |

Der Ergebnis-Tipp blieb bei beiden gleich (Flash 3:0, Sonnet 2:0), die Prozentzahlen nicht — Flash bei allen drei Märkten, Sonnet bei zwei von drei.

→ **Erster dokumentierter Fall, in dem beide Gehirne schwanken.** Am 4.8. war es nur Flash.
→ **Es berührt die Hauptkennzahl unmittelbar:** Schwankt ein Gehirn bei gleicher Frage, misst die Kalibrierung teilweise Zufall. Genau darauf zielt Punkt 23, und es hängt am Temperatur-Fund vom 4.8.
→ Die Einträge aus Lauf 3 sind geparkt, die aus Lauf 2 zählen — sie tragen die richtige Anpfiffzeit. **Nichts gebaut.**

---

## 🆕 Neue Beobachtung (6.8.): Anpfiffzeiten am zweiten Tag falsch — anderes Muster

Am 5.8. ein starrer Versatz von neun Stunden bei fünf von fünf Spielen. Am 6.8. ein **unterschiedlich großer** Versatz zwischen null und drei Stunden, und acht von zehn Spielen tragen schlicht 18:00 Uhr.

| Spiel | App | wirklich (OneFootball) |
|---|---|---|
| Salzburg – Pafos | 19:00 | 19:00 ✓ |
| PAOK – Anderlecht | 18:45 | 19:45 |
| Lech Poznań – KÍ Klaksvík | 18:00 | 19:00 |
| Lincoln – Omonia | 18:00 | 19:00 |
| Hradec Králové – Beşiktaş | 18:00 | 19:00 |
| Thun – Víkingur Reykjavík | 18:00 | 20:00 |
| Benfica – Hearts | 18:00 | 21:00 |

→ **Die Zeitzonen-Vermutung vom 5.8. erklärt dieses Muster nicht.** Die Ursache bleibt unbekannt (Art. 11).
→ Gemeinsam ist beiden Tagen nur die Richtung: **die App führt die Spiele zu früh** — die gefährliche Richtung, weil die 2,5-Stunden-Regel dann zu früh „muss vorbei sein" sagt.
→ **Sofortmaßnahme ohne Code bleibt: an solchen Tagen erst spätabends prüfen. Nichts gebaut.**

---

## 🆕 Neue Beobachtung (6.8.): Die Spielliste fiel zweimal aus und erholte sich

Erster Vorhersagelauf: „Konnte keine Spiele laden". Zweiter Lauf: **ein einziges Spiel**, obwohl an diesem Donnerstag die dritte Qualifikationsrunde zweier UEFA-Wettbewerbe lief. Dritter Lauf: **zehn Spiele**.

→ **Die Spielliste ist nicht defekt, sondern unzuverlässig** — genau die Unterscheidung aus Arbeitsregel D. Ein Fehlschlag hätte hier zum Schluss „die zweistufige Liste ist kaputt" verführt.
→ Preis des dritten Laufs: ein Spiel doppelt in den Daten. Vier Einträge wurden geparkt, zwei davon wieder entparkt.
→ **Nichts gebaut, weiter beobachten.**

---

## ⚠ Was Fassung 9 ändert (5.8.)

- **v19.7.6 und v19.7.7 geliefert** — neuer Punkt 24 (Parken von Vorhersagen) gebaut, dazu drei Reparaturen
- **Test A ist ausgewertet und beantwortet** — der Befund vom 30./31. Juli ist damit bestätigt, nicht mehr Vermutung
- **Erster fehlerfreier Prüflauf des Projekts:** 14 von 14 Ergebnisse gefunden, alle 14 von Claude per Websuche nachgeprüft, alle 14 richtig
- **Zwei neue Beobachtungen:** Spiel kürzer als 90 Minuten (Como Cup) · Anpfiffzeiten systematisch neun Stunden zu früh
- **Beide Codefunde aus der Übergabe geklärt** — `state.geminiModel` gegen `gWahl` bestätigt und behoben, das 0a-Datum berichtigt
- **Sprachschlüssel: 199** in DE/FR/EN, maschinell abgeglichen

---

## ✅ Gebaut in v19.7.6 und v19.7.7 (5.8.2026)

*Anlass war Ondos Feststellung, dass die App seit Tagen nicht mehr benutzbar war. Die Ursache war keine Fehlfunktion, sondern eine fehlende Funktion — siehe Punkt 24.*

| Fassung | Was geändert wurde | Belegstelle |
|---|---|---|
| **v19.7.6** | **Punkt 24 gebaut** (Parken) · Datumsgrenzen beim Log-Text werden getauscht, wenn sie verkehrt herum stehen · Modellname je Vorhersage aus dem tatsächlich benutzten Modell · 0a-Kommentar berichtigt | `logParken`, `logParkenTag`, `zuletztModell`, `logTextBauen` |
| **v19.7.7** | Datumsfelder im Log-Text-Block bekommen `min-width:0`, damit das rechte Feld nicht über den Kartenrand ragt (iOS gibt dem Datumsfeld eine eigene Mindestbreite) | `logExportBlock` |

**Syntax-Check bestanden · Sprachschlüssel 199 in DE/FR/EN, maschinell abgeglichen und identisch · Trockentest an nachgebauten Daten bestanden** (Parken senkte die offenen Vorhersagen von 4 auf 1, die bewerteten Aussagen blieben unverändert, alle Einträge und der eine Endstand unberührt, Entparken stellte alles wieder her).

**Kosten: keine.** Kein API-Aufruf, kein Geld, kein Eingriff in Auftragstext oder Kalibrierung. Die Messreihe bricht nicht.

---

**24. Vorhersagen parken statt löschen** · *Idee 5.8., Claude · Beschluss Ondo 5.8.* · **Status: GEBAUT (v19.7.6) · noch nicht bewährt**

**Das Problem, das es löst:** Die gesperrten Ergebnisse vom 29./30. und 31. Juli dürfen nie übernommen werden und blieben deshalb dauerhaft offen. Jeder Prüflauf fragte sie erneut ab. Am 5.8. standen deshalb 58 offene Vorhersagen an, davon 30 aus den gesperrten Tagen. Richtiges Verhalten erzeugte dauerhafte Reibung, und es gab keine Möglichkeit, eine Vorhersage aus dem Prüflauf herauszunehmen, ohne ein Ergebnis einzutragen.

**Was gebaut wurde:** Unter „KI-Log" ein Block mit einer Zeile je Tag, an dem offene Vorhersagen liegen; ein Griff parkt den ganzen Tag. An jeder Karte zusätzlich ein einzelner Knopf. Geparkte Einträge werden in `ergebnissePruefen` übersprungen (`e.status==='offen' && !e.geparkt`), bleiben sichtbar, sind gekennzeichnet und jederzeit umkehrbar.

→ **Es wird kein Endstand gesetzt und kein Markt bewertet.** Die Prüfbibliothek bleibt unversehrt, die Kalibrierung ändert sich um keinen Punkt.
→ **Zwei-Probleme-Regel erfüllt:** beseitigt die Reibung **und** schützt die gesperrten Ergebnisse vor versehentlichem Übernehmen.
→ Am 5.8. geparkt: 29.7., 30.7., 31.7. sowie die beiden Bohemians-Einträge und die beiden Crystal-Palace-Spiele.

---

## ✅ Test A ist beantwortet (5.8.2026) — Punkt A abgeschlossen

**Der Befund vom 30./31. Juli ist bestätigt. Er ist keine Vermutung mehr.**

Am 5.8. lieferten beide Gehirne zehn Vorhersagen. Belege aus der Textausgabe:

| Gehirn | Tipp mit Null | angezeigte Btts-Aussage | Wort des Gehirns |
|---|---|---|---|
| **Sonnet** | Ferencváros 2:0 | Ja 65 % **[gedreht]** | **nein** |
| **Sonnet** | Panathinaikos 2:0 | Ja 65 % **[gedreht]** | **nein** |
| Flash | AGF 2:0 | Nein 60 % | nein |
| Flash | Ferencváros 2:0 | Nein 55 % | nein |
| Flash | Panathinaikos 3:0 | Nein 65 % | nein |

**Sonnet: zwei von zwei umgedreht, beide Male steht das Gegenteil des eigenen Wortes auf dem Bildschirm. Flash: drei von drei stimmig.** Der Rohwert war bei Sonnet jeweils 35 — die Antwort auf die schlichte Frage „wie wahrscheinlich treffen beide?", stimmig mit Tipp und Wort.

**Damit gilt:** Sonnet ist widerspruchsfrei, Flash ist widerspruchsfrei, **die Frage im Auftragstext ist zweideutig.**

→ **Der Vorbehalt vom 3.8. ist ebenfalls erledigt.** Die Sorge war, die zusätzliche Frage könnte Sonnets Antwortverhalten verändern. Das Muster ist unverändert scharf: umgedreht wird ausschließlich bei einer Null im Tipp — jetzt zwei von zwei, vorher sieben von sieben.
→ **Der Preis, benannt:** Bei diesen Spielen wird Sonnets Btts-Aussage gegen eine Behauptung gemessen, die Sonnet nie aufgestellt hat. Betroffen ist einer von drei Märkten.
→ **Nichts geändert.** Eine Umformulierung des Auftragstextes ist ein Eingriff in die laufende Messreihe und braucht Ondos Entscheidung (Art. 8). **Offen.**
→ *Entlastend: Rohwerte, der Vermerk `gedreht` und seit dem 3.8. auch das Wort sind gespeichert. Rückrechnen bleibt möglich.*
→ **Folge für Punkt 0b:** Die Voraussetzung für eine Wiederaufnahme ist erfüllt — Test A ist abgeschlossen. Entscheidung Ondos steht aus.

---

## 🔎 Prüflauf vom 5. August — der erste fehlerfreie des Projekts

**14 von 14 gefunden. Alle 14 von Claude per Websuche nachgeprüft. Alle 14 richtig.** Kein erfundenes 0:0, kein falscher Endstand.

Valur – Stjarnan 2:3 · Bohemians – Galway 1:1 (beide Einträge) · Silkeborg – FC København 1:3 · Waterford – Shelbourne 1:0 · ÍA Akranes – Víkingur 2:2 · AC Oulu – Ilves 1:0 · Brøndby – Viborg 1:0 · Ipswich – Osasuna 1:2 · Hull – Rizespor 2:1 · Everton – Stoke 0:1 · Crystal Palace – Famalicão 0:0 · Crystal Palace – Lens 0:3 · Aston Villa – Real Sociedad 2:4.

**Übernommen: 10 Spiele. Geparkt: 4 Einträge** (beide Bohemians wegen des Doppeleintrags, beide Crystal-Palace-Spiele wegen der 45-Minuten-Frage).

**Nebenbefund:** Der Zweifel an Valur – Stjarnan vom 4.8. ist ausgeräumt. Das Spiel fand am 3.8. statt, 2:3 ist echt. Der Verdacht auf ein erfundenes Ergebnis war unbegründet — ein Beleg für Arbeitsregel D.

**Drei Abweichungen, die den Endstand nicht betreffen:** Bei AC Oulu – Ilves fiel das Tor in der 55. Minute, der Halbzeitstand war also 0:0, gemeldet wurde 1:0 · Ipswich – Osasuna fand am 29.7. statt, gemeldet als 28.7. (die Datumswarnung greift erst ab mehr als einem Tag) · bei Everton – Stoke und Hull – Rizespor stimmen die Zahlen, aber die Heimmannschaft steht in der Spielliste falsch herum — **siebte Fehlerart, für genau diese beiden Spiele bereits dokumentiert.**

---

## 🆕 Neue Beobachtung (5.8.): Das Spiel war kürzer als die Messgrundlage

Crystal Palace gegen Lens und gegen Famalicão am 28.7. waren laut Sky Sports und ESPN ausdrücklich **45-Minuten-Spiele** im Gruppenmodus des Como Cup, Famalicão danach im Elfmeterschießen. Die App misst den **Endstand nach 90 Minuten**, und die Gehirne haben ein 90-Minuten-Ergebnis getippt.

**Warum das zählt:** „Unter 2,5 Tore" über 45 Minuten ist nicht dieselbe Aussage wie über 90. Der Endstand ist richtig abgelesen — die Messgrundlage stimmt trotzdem nicht. **Keine Fehlerart des Schiedsrichters**, sondern eine Lücke in der Spielliste: Sie kennt keine Spiellänge.

→ **Beide Spiele wurden geparkt, nicht übernommen** (Ondo, 5.8.).
→ **✅ ENTSCHIEDEN am 7.8. (Ondo): Weg A** — eine Bedingung für die Spielliste, keine eigene Fehlerart. **Gebaut in v19.7.8.** Ausgeschlossen wird das Format, nicht nach Minuten gefragt. Ob der Satz wirkt, ist offen; die Park-Funktion bleibt das Netz darunter.

---

## 🆕 Neue Beobachtung (5.8.): Anpfiffzeiten systematisch neun Stunden zu früh

Die Spielliste vom 5.8. nennt fünf UEFA-Qualifikationsspiele mit Anpfiff 09:30, 10:00, 11:00, 11:15 und 11:30 Uhr. Der Abgleich mit OneFootball (Bildschirmfotos vom 5.8., 07:41) ergibt:

| Spiel | App | wirklich | Abweichung |
|---|---|---|---|
| AGF Aarhus – Sabah | 09:30 | 18:30 | −9 h |
| SK Brann – Apollon Limassol | 10:00 | 19:00 | −9 h |
| Fenerbahçe – Sturm Graz | 11:00 | 20:00 | −9 h |
| Ferencváros – Górnik Zabrze | 11:15 | 20:15 | −9 h |
| Panathinaikos – CSKA 1948 | 11:30 | 20:30 | −9 h |

**Fünf von fünf, jedes Mal genau neun Stunden. Das ist kein Zufall, sondern ein systematischer Versatz.** Die Ursache ist **nicht bekannt** (Art. 11) — dass es wie eine Zeitzonenumrechnung aussieht, ist eine Vermutung, kein Befund.

**Warum das gefährlich ist:** Die Anpfiffzeit geht in die 2,5-Stunden-Regel des Schiedsrichters ein. Bei Anpfiff 09:30 gilt ein Spiel ab 12:00 Uhr als sicher beendet — gesucht würde dann der Endstand eines Spiels, das noch gar nicht angepfiffen ist. **Genau in dieser Lage sind am 31. Juli die erfundenen 0:0 entstanden.**

→ **Sofortmaßnahme ohne Code (5.8.): an solchen Tagen erst spätabends prüfen.**
→ Die Liste wird von `stufeHolen` erzeugt, also vom zweiten Gehirn (`gemini-3.1-flash-lite`). Ein einzelner Tag beweist nach Arbeitsregel D nichts über die Dauerhaftigkeit — **weiter beobachten, nichts gebaut.**
→ Hängt zusammen mit dem Beobachtungspunkt „Zuordnung über die Listenposition": Beide Wege führen dazu, dass an einem Spiel eine falsche Anpfiffzeit hängt.

---

## ✅ Die beiden Codefunde aus der Übergabe vom 4./5.8. sind geklärt

**Fund 1 — `state.geminiModel` gegen `gWahl`: BESTÄTIGT und behoben in v19.7.6.**
Der Aufruf benutzte das gewählte Modell, die Aufzeichnung nicht. In `geminiCall` wurde der Name nur beim allerersten Erfolg festgeschrieben — `else if(!state.geminiModel){ state.geminiModel = modell; save(); }` — und in `vorhersagen()` genau dieser Wert gespeichert. Zwei Folgen: Ein Gehirnwechsel änderte den gespeicherten Namen nicht, und seit der Rücknahme von 0a konnte ihn sogar der Schiedsrichter setzen, weil beide durch dieselbe Funktion laufen.
→ **Behoben:** Ein Merker `zuletztModell` hält je Rolle fest, welches Modell tatsächlich geantwortet hat. Trockentest: neu `gemini-3.1-flash-lite`, alt wäre `gemini-flash-latest` gewesen.
→ **⚠ Nicht rückwirkend.** Alle Vorhersagen vor v19.7.6 tragen weiterhin den womöglich falschen Namen; rückwirkend ist er nicht mehr feststellbar (Art. 11). Für die Kalibrierung folgenlos, für **Arbeitsregel J nicht.**

**Fund 2 — das Datum der 0a-Rücknahme: berichtigt.**
Der Codekommentar sagte 3.8., alle drei Dokumente sagen übereinstimmend 4.8. (v19.7.3). **Welches Datum stimmt, ließ sich nicht bestimmen** — ein Kommentar ist keine Quelle. Eindeutig ist nur die Versionsnummer. Der Kommentar lautet jetzt `0a zurueckgenommen in v19.7.3, siehe Backlog`; das unbelegte Datum ist entfernt statt geraten.

---

## ⚠ Was Fassung 8 ändert (4.8., abends)

- **v19.7.5 geliefert:** Backlog-Punkt 22 (KI-Log als Textausgabe) **gebaut**, dazu die drei kleinen Mängel behoben
- **Antworten der Prüfer auf den Bericht von 21:50 Uhr** eingetragen
- **Neuer Codefund: Der Temperatur-Wert ist nirgends gesetzt** — siehe eigenen Abschnitt. Der wichtigste Fund des Abends
- **Backlog-Punkt 12 beantwortet, negativ:** Gemini kann Links grundsätzlich nicht abrufen
- **Neuer Punkt 23** (Schattenlauf zur Antwortstabilität), Geminis Vorschlag
- **Sprachschlüssel: 193.** Dabei ist aufgefallen, dass die bisher dokumentierten 184 falsch waren — nachgezählt sind es vor dieser Lieferung **185**

---

## ⚠ Was Fassung 7 ändert (4.8.)

Der 4. August war der ereignisreichste Tag des Projekts. Alles ab dem Vormittag stand bis zu dieser Fassung in **keiner** Repo-Datei, sondern nur in einer Übergabemappe auf Ondos Gerät. Eingetragen sind jetzt:

- **Punkt 0a von „gebaut" auf „gescheitert und zurückgenommen"** — die wichtigste Berichtigung. Drei Anläufe, rund 30 vergebliche Anfragen, Rücknahme in v19.7.3. **Ausdrücklich festgehalten: gestrichen, aber nicht widerlegt** (siehe dort)
- **Vier Codefassungen v19.7.1 bis v19.7.4** vom 3. und 4. August, bisher nirgends verzeichnet
- **Modellwahl-Bedienfeld** (Ondos Vorschlag, gebaut in v19.7.4) — neu eingetragen als gebaut
- **Der Denkfehler „jeder unbekannte Fehler heißt: nimm das nächste Modell"** als eigener Eintrag, weil die Reparatur den Schaden vergrößert hat
- **Antworten beider Prüfer vom 4.8.** bei den betroffenen Punkten eingetragen (0a, Lernschritt, Punkt E, Fehlerart 10)
- **Falsche Zahl im Bericht vom 4.8. berichtigt:** Eine „150er-Schwelle" für den ersten Lernschritt steht in keiner Projektdatei. Belegt ist nur „rund 100 **pro Gehirn**" (PROJEKT-STATUS, Richtungswechsel 23.7.). Nach dem belegten Maßstab ist die Schwelle **nicht** erreicht
- **Punkt 21** (Korrekturfaktor ohne Wartezeit) und **Punkt 22** (KI-Log als Textausgabe) neu angelegt
- **Fehlerart 10** (doppelter Spieleintrag): Gemini empfiehlt ausdrücklich, sie als eigene Fehlerart zu führen. **Entscheidung Ondos steht aus**
- **Neuer Beobachtungspunkt:** Die Gehirne sind bei identischer Aufgabe unterschiedlich stabil — Flash antwortete zweimal verschieden, Sonnet zweimal gleich
- **Drei kleine Mängel** in die technische Schuld: `class="ghost"` statt `btn btn-ghost` · Warntext der Datensicherung erwähnt das Löschen des Browserverlaufs nicht · „zuletzt gesichert" zeigt nach dem Laden den vorherigen Zeitstempel
- **Sprachschlüssel jetzt 184**, nicht 175

---

## ⚠ Was Fassung 6 ändert (3.8.)

Erste Codelieferung seit dem 28. Juli: **v19.7 gebaut und ausgeliefert.** Geändert:

- **A, 0a, 1 und D** von „beschlossen" auf **gebaut** — in einer Lieferung, wie beschlossen
- **Punkt 19 (Sprachkürzung der Beta)** neu angelegt · **Status: Idee.** Ondo hat am 3.8. entschieden: *„solange es geht dreisprachig bauen; wenn es zu viel wird, können wir auf diese Idee zurückgreifen."* Ausdrücklich keine Ablehnung
- **Punkt 20 (Begründungszwang bei Seitenwechsel)** neu angelegt · Status: Idee. Auf Ondos Anweisung vom 3.8. aus dem Beobachtungsteil herausgehoben, damit er entscheidbar wird
- **Zwei neue Beobachtungspunkte:** dasselbe Spiel doppelt in der Spielliste · Zugangsschlüssel im Klartext in der Sicherungsdatei
- **Chat-Aufteilung** als abgelehnter Punkt eingetragen, mit der Rechnung
- **Vier Park-Einträge** auf „eingetragen" gesetzt — sie stehen inzwischen an ihrem Zielort
- **Namenskonflikt „Regel G" erledigt** (Punkt 7): Die Übergabevorschrift heißt jetzt **Übergaberegel**

---

## ⚠ Was Fassung 5 ändert (31.7., abends)

Sieben Funde vom 31.7. standen bisher nur in einer Übergabemappe auf Ondos Gerät und in keiner Repo-Datei. Sie sind hier eingetragen. Neu oder geändert:

- **Punkt D umgeschrieben** — der Vorschlag „Rückblick-Block entfernen" ist zurückgezogen, Ondo hat am 31.7. den anderen Weg beschlossen
- **Neuer Prio-1-Punkt E: „Prüfen statt suchen"** — am 25.7. beschlossen, bis heute nicht gebaut
- **Drei neue Beobachtungspunkte** aus Code-Funden: Zuordnung über die Listenposition · Wettbewerb wird dem Schiedsrichter nicht übergeben · Konsistenz-Absicherung zur Hälfte verschwunden
- **Neunte Fehlerart „erfundene 0:0"** — eingetragen in `PROJEKT-STATUS.md`, hier als Anlass von Punkt E vermerkt
- **Arbeitsregel G (Kostenregel)** — beschlossen, gehört in den Blueprint
- **Übergabe-Protokoll** — beschlossen, gehört in `PROJEKT-STATUS.md`
- Der Vermerk „der Chat vom 31.7. hatte Blueprint und Ondo-Core nicht gelesen" ist **entfallen**. Der Chat vom 31.7. abends hat alle sechs Dateien plus `version.json` vollständig gelesen.

---

## ⚠ Warum Fassung 3 nötig war (29.7.) — gilt weiter

Zwischen dem 23. und 28. Juli wurde mindestens sechsmal gesagt „notiere ich im Backlog" — die Datei wurde nie angefasst. Gerettet hat es allein Ondos PDF-Export.

**Gegenmaßnahme, von Ondo angenommen am 29.7. (Art. 9 erfüllt).** Die Regel steht als **Arbeitsregel F** im `Blueprint.md`, Abschnitt 2c:

> **Keine Lieferung ohne Buchführung.**
> - **Backlog:** jede Entscheidung — angenommen, abgelehnt, vertagt — **sofort**, in derselben Antwort. Nie „notiere ich später".
> - **PROJEKT-STATUS.md:** am Ende eines Arbeitstags mit Änderungen, und zwingend vor jeder Chat-Übergabe.
> - **Blueprint / Ondo-Core:** nur bei Verfassungs- und Architekturentscheidungen.
> - **Kontrollsatz des Besitzers nach jeder Lieferung: „Und die Dokumente?"**

**Nachtrag 31.7.:** Der Fehler ist am 30./31.7. beinahe erneut aufgetreten — acht Entscheidungen liefen auf, bevor eine Lieferung fällig war. Gefangen wurde es dadurch, dass Ondo den Punkt selbst ansprach. Die Regel funktioniert, aber der wirksame Teil bleibt Ondos Kontrollsatz.

**Zweiter Nachtrag 31.7. — die andere Richtung.** Ondo hat am Abend des 31.7. festgestellt: Seit dem 28.7. wurde keine einzige Codezeile geliefert, in denselben drei Tagen aber zwei vollständige Chat-Übergaben, vier Dokumentenfassungen und ein Prüferbericht erzeugt. **Arbeitsregel C („Aktivität ist nicht Fortschritt") gilt auch für Dokumente.** Die Zwei-Probleme-Regel ist bisher nur auf Funktionen angewandt worden, nie auf die Verwaltung. → Daraus Punkt 18.

---

## ✅ Gebaut in v19.0 (23.7.2026)

| Punkt | Idee vom | Von wem | Status |
|---|---|---|---|
| Begründung ins KI-Log speichern | 16.7. | Claude | gebaut · **bewährt** |
| Schiedsrichter: Ergebnis und Tipp nebeneinander prüfbar | 22.7. | Ondo | gebaut · **bewährt** |
| Schiedsrichter-Logik in festen Code | 22.7. | Gemini | gebaut · **bewährt** |
| Duell-Modus: beide Gehirne, gleiche Spielliste | Chat 1 | Claude | gebaut · **bewährt** |
| Herkunft (Sonnet/Flash) an jeder Karte | Chat 1 | Claude | gebaut · **bewährt** |
| Wahrscheinlichkeit statt erfundener Quote | 22.7. | Gemini | gebaut · **bewährt** |
| Ergebnis-Tipp als Zusatzfeature | 23.7. | Ondo | gebaut · **bewährt** |
| Ergebnis zuerst, Code leitet Märkte ab | 23.7. | Gemini | gebaut · **teilweise eingelöst — siehe Punkt A** |
| Kalibrierung als Hauptkennzahl | 23.7. | ChatGPT | gebaut · **bewährt** |
| Trefferquote als Nebenkennzahl behalten | 23.7. | ChatGPT | gebaut · **bewährt** |
| Duell-Reset / Alt-Daten als Archiv v18 | 22.7. | Gemini | gebaut · **bewährt** |

*Korrektur 31.7. bei „Ergebnis zuerst": Abgeleitet wird nur die **Richtung** des Marktes, nicht die Prozentzahl. Damit bleiben zwei Kanäle, die auseinanderlaufen können. Die Zusage vom 23.7. ist an dieser Stelle nicht vollständig eingelöst. `bewährt` zurückgenommen.*

---

## ✅ Gebaut in v19.1 bis v19.6 (23.–28.7.2026)

| Version | Punkt | Idee vom | Von wem | Status |
|---|---|---|---|---|
| v19.1 | **Datensicherung** (Export/Import) | Chat 1, neu bewertet 23.7. | Claude | gebaut · **bewährt** (Sicherung vom 31.7. 07:49 bestätigt, 120 Vorhersagen · 6 Wetten) |
| v19.1 | Ja/Nein-Aussagen unter 50 % automatisch umdrehen | 23.7. | Claude | gebaut · **in Prüfung, siehe Punkt A** |
| v19.2 | Schiedsrichter muss Datum und Wettbewerb mitliefern + Abweichungswarnung | 24.7. | Claude, nach Ondos Fund | gebaut · **nur zur Hälfte wirksam, siehe Beobachtungspunkte** |
| v19.2 | Zeitzonen-Warnung für Südamerika im Auftrag | 24.7. | Claude | gebaut |
| v19.3 | Spielliste-Rangfolge (Stufen, Reserveteams verboten) | 24.7. | **Ondo** | gebaut · **überholt durch v19.6** |
| v19.4 | **Automatisches Wiederholen** beim Ergebnisprüfen | 25.7. | **Ondo** | gebaut |
| v19.4 | Drei Zustände je Spiel + sichtbare Bilanz | 25.7. | **Ondo** | gebaut |
| v19.4 | Uhrzeit an den Listen-Ersteller übergeben | 25.7. | **Ondo** | gebaut |
| v19.4 | Quellenpflicht ab Durchgang drei | 25.7. | Gemini | gebaut |
| v19.5 | Anpfiffzeit speichern und anzeigen | 27.7. | **Ondo** | gebaut |
| v19.5 | 2,5-Stunden-Regel für „läuft noch" | 27.7. | Claude | gebaut |
| v19.6 | **Zweistufige Spielliste** — Reihenfolge erzwungen | 28.7. | ChatGPT und Gemini | gebaut · **Test bestanden 29. und 30.7.** |
| v19.6 | **Phasen-Pflicht** (Halbzeit · nach 90 Min. · ggf. Verlängerung) | 27./28.7. | **Ondo** | gebaut |
| v19.6 | Vertauschungs-Kontrolle im Code | 28.7. | Claude | gebaut |

*Nachtrag 3.8.: Die Lücke ist geschlossen — v19.7 wurde am 3.8. geliefert. Sie hat sechs Tage gedauert, vom 28.7. bis zum 3.8.*

---

## ✅ Gebaut in v19.7 (3.8.2026)

| Punkt | Idee vom | Von wem | Status |
|---|---|---|---|
| **A** — Gehirne geben zusätzlich das Wort ja/nein aus (`bttsWort`), nur speichern und anzeigen | 30./31.7. | Claude, Beschluss Ondo | gebaut · **noch nicht bewährt** |
| **0a** — zweite Modellliste für den Schiedsrichter (stärkere Modelle), Rückfall auf Flash, Anfragen-Zähler | 29.7. | Gemini/ChatGPT, Beschluss Ondo | gebaut · **am 4.8. in v19.7.3 ZURÜCKGENOMMEN** — siehe unten |
| **1** — Kennzahl „Entschlossenheit" (Ø Abstand von 50, Anteil ab 60 %), rein zur Anzeige | 27.7. | Claude, Beschluss Ondo 31.7. | gebaut · **noch nicht bewährt** |
| **D** — Rückblick-Block mit getipptem und echtem Endstand, „Ergebnis noch offen" wo keiner vorliegt | 31.7. | Claude, Beschluss Ondo | gebaut · **noch nicht bewährt** |

**Beim Bauen gefunden (0a): Die App fragt das Google-Konto gar nicht nach stärkeren Modellen.** Der Filter in `gLadeModelle` ließ ausschließlich Modelle mit „flash" im Namen zu. Der Schiedsrichter benutzte dasselbe Modell wie das zweite Gehirn — nicht aus Absicht, sondern weil kein anderes je in die Liste kam. 0a war deshalb kein Schalter, sondern eine zweite Liste.

**Trockentest an Ondos Sicherung vom 3.8.** (138 Vorhersagen): Kalibrierung unverändert Sonnet 5 % / Flash 10 % bei je 87 bewerteten Aussagen — die alte Rechnung ist nachweislich nicht angefasst worden. Entschlossenheit: Sonnet Ø 4,8 und 6 % ab 60 % (5/87) · Flash Ø 8,6 und 38 % (33/87).

**Syntax-Check bestanden. Sprachschlüssel jetzt 175 in DE, FR und EN, identisch** (167 plus acht neue). *(Nachtrag 4.8.: mit v19.7.4 sind es **184**.)*

---

## ✅ Gebaut in v19.7.1 bis v19.7.4 (3. und 4.8.2026)

*Vier Fassungen an anderthalb Tagen, alle ausgelöst durch Punkt 0a. Sie standen bis zur Fassung 7 in keiner Repo-Datei.*

| Fassung | Was geändert wurde | Ergebnis |
|---|---|---|
| **v19.7** (3.8.) | A, 0a, 1, D in einer Lieferung | 0a scheiterte an `deep-research-pro-preview-12-2025` — andere Schnittstelle. **Acht Anfragen. Der Rückfall auf Flash griff nicht**, weil die Fehlererkennung nur bekannte Meldungen kannte. Lauf abgebrochen, 0 von 30 geprüft |
| **v19.7.1** | Filter enger (`deep-research` ausgeschlossen); beim starken Modell zählt jeder Fehler als Modellproblem | Rückfall griff. Filter nicht: **eine einmal gespeicherte Modellliste wurde nie erneut geprüft**, der Filter lief nur im Ladevorgang. Wieder acht Anfragen |
| **v19.7.2** | Filter wirkt auch auf gespeicherte Listen; Listen älterer Fassungen werden verworfen | Wählte `lyria-3-pro-preview` — ein **Musikmodell**, hereingekommen über das Wort „pro" (sieben Anfragen). Danach ein Kontingentfehler → die Regel „jeder Fehler heißt nächstes Modell" jagte die App durch **alle 14 Flash-Modelle** |
| **v19.7.3** | **0a zurückgenommen**, Schiedsrichter wieder Flash · Kontingentfehler halten den Lauf sofort an · höchstens vier Modelle je Lauf · Filter nur `gemini-*` | Kein Kontingentfehler mehr, aber vier **veraltete** Modelle probiert (`gemini-2.0-flash-lite-001` ist abgeschaltet) |
| **v19.7.4** | **Modellwahl-Bedienfeld** unter „Mehr", getrennt für Gehirn und Schiedsrichter · Sortierung neu-vor-alt statt „stabil"-vor-„latest" · Modellname wird je Vorhersage mitgespeichert | **Läuft. 12 von 30 gefunden** — erster erfolgreicher Prüflauf seit dem 31. Juli |

**Modellwahl (v19.7.4)** · *Idee 4.8., **Ondo*** · **Status: gebaut · noch nicht bewährt**
Gehirn und Schiedsrichter sind getrennt einstellbar, statt still das erste funktionierende Modell zu nehmen und es nirgends anzuzeigen. Neue Modelle erscheinen von selbst in der Auswahl; kein fester Name im Code (Lehre 10.7. bleibt gewahrt).
→ Ondos Vorschlag war besser als der zuvor geplante Weg einer festen Namensliste im Code.
→ Einstellung am 4.8.: Gehirn `gemini-3.1-flash-lite`, Schiedsrichter `gemini-flash-latest`, 14 Modelle verfügbar.

**Sortierung berichtigt (v19.7.4).** Bis dahin standen „stabile" Namen vor „latest". Stabil hieß in Wirklichkeit **alt** — so landete die App auf abgeschalteten Modellen und im Juli dauerhaft auf einer Lite-Stufe. Jetzt: neuere Versionsnummer zuerst, `latest` ganz vorn.

**Version im Kopf: v19.7.4. `APP_VERSION` weiterhin 18.**

**v19.7.5 (4.8., abends)** — Backlog-Punkt 22 gebaut, dazu drei kleine Mängel behoben: `class="ghost"` → `class="btn btn-ghost"` · der Warntext der Datensicherung nennt jetzt auch das Löschen des Browserverlaufs · der Zeitstempel „zuletzt gesichert" wird **vor** dem Ausschreiben gesetzt, damit die Sicherungsdatei ihren eigenen Stand trägt statt den der vorigen.

**Sprachschlüssel: 193 in DE/FR/EN, identisch. Syntax-Check bestanden. Trockentest bestanden.**
*⚠ Zahlenberichtigung: Die zuvor dokumentierten 184 Schlüssel waren falsch. Nachgezählt waren es vor dieser Lieferung **185**, danach 193. Wer die 184 in älteren Fassungen liest, soll wissen, dass sie nie geprüft war.*

---

## 🌡 Der Temperatur-Fund (4.8., abends) — auf Geminis Rückfrage hin

Gemini hat gefragt, wie hoch der Temperatur-Wert in den API-Aufrufen eingestellt ist, weil dieser Wert massgeblich über Nichtdeterminismus entscheidet.

**Antwort, im Code nachgesehen: Er ist nirgends gesetzt.** In `apiCall` lautet der Rumpf `{model, max_tokens, messages}`, bei Bedarf plus `tools`. In `geminiCall` steht `var body = { contents:[{ parts: parts }] }`, plus `tools` bei Websuche. Kein `temperature`, kein `generationConfig`.

**Folge:** Beide Gehirne **und** der Schiedsrichter laufen auf dem Standardwert des Anbieters. Bei Anthropic ist das 1.0 — der Wert mit der grössten Streuung. Für Gemini ist der Standardwert hier nicht sicher bekannt (Art. 11).

**Warum das zählt:** Über Nichtdeterminismus wird seit dem 22. Juli geredet — Fehlerart 1 beim Schiedsrichter, seit dem 4.8. auch bei Flash. **Der Regler dafür ist nie angefasst worden.**

→ **Für den Schiedsrichter** wäre eine niedrige Temperatur naheliegend und billig: Er soll ablesen, nicht erfinden. Er ist Messwerkzeug, nicht Messgegenstand — eine Änderung dort bricht die Messreihe **nicht**.
→ **Für die Gehirne** ist es heikel: Eine Änderung greift mitten in die laufende Messreihe ein und wäre nach Arbeitsregel J ein Schnitt.
→ **Nichts gebaut. Entscheidung Ondos steht aus.**

---

## 🧠 Der Denkfehler vom 4. August — gehört protokolliert

Nach dem ersten Fehlschlag wurde formuliert: *„Eine Absicherung, die nur gegen vorhergesehene Störungen hilft, ist keine Absicherung."* Daraus wurde die Regel gebaut: **jeder unbekannte Fehler heißt „nimm das nächste Modell".**

Das war falsch, weil es Grundverschiedenes gleich behandelt:

| Fehlerart | Richtige Reaktion |
|---|---|
| Modell taugt hier nicht (falsche Schnittstelle, abgeschaltet) | nächstes Modell |
| **Kontingent erschöpft / Ratenbegrenzung** | **anhalten** — jedes weitere Modell verschlimmert es |
| Modell vorübergehend überlastet | warten oder ein Modell weiter |

Der Fehler war nicht, unbekannte Fehler zu behandeln. Der Fehler war, sie **pauschal** zu behandeln. Die Reparatur hat den Schaden vergrößert: rund 30 vergebliche Anfragen über drei Anläufe.

**Es ist derselbe Denkfehler, den wir dem Schiedsrichter vorwerfen:** eine unklare Lage in falsche Sicherheit übersetzen, statt sie als unklar zu melden.

**ChatGPTs Antwort dazu (4.8.): „Fail Safe".** Bei unbekannten Fehlern niemals automatisch wechseln, sondern anhalten und als Unklarheit melden. → Ob das als Arbeitsregel gilt, entscheidet Ondo; bis dahin ist es eine Prüferantwort, kein Beschluss (Art. 8, Art. 9).

**Unbequem und offen:** Der jetzige Filter (`beginnt mit gemini-`, keine Sonderformen, enthält „pro") ist wieder nur eine Liste vorhergesehener Ausschlüsse — **derselbe Bautyp, der dreimal gescheitert ist.** Das nächste unbekannte Modell mit „pro" im Namen bricht ihn erneut.

---

**42. Vor dem Entparken den Grund prüfen, nicht die Anzahl** · *Fund Ondo 13.8.2026, abends* · **Status: als stehende Regel beschlossen Ondo 13.8.**

**Anlass.** Claude empfahl, fünf Tage zu entparken, um elf Sonnet-Aussagen in die Messung zurückzuholen — und stützte die Empfehlung allein darauf, **wie viele** Einträge je Tag geparkt sind. **Ondo wies darauf hin, dass darunter Testspiele sind, die nicht über zweimal 45 Minuten gingen.** Genau die Fälle aus Punkt 36, die Claude am selben Tag bei Union – Aris selbst beschrieben hatte.

**Die Regel.** Ein geparkter Eintrag ist keine offene Aufgabe, sondern meistens eine getroffene Entscheidung. Vor einem Entparken wird je Eintrag geprüft, warum er geparkt wurde — Wettbewerb und Spielformat stehen in jeder Log-Zeile und sind maschinell auswertbar.

**Die Gegenseite, die dabei nicht untergehen darf.** Geparkte Einträge sind **nicht zufällig**: Es sind überwiegend Sonnets entschlossenste Aussagen. Die Verzerrung ist real und gehört in jede Aussage über die Messreihe — sie rechtfertigt nur kein pauschales Entparken.

**Nebenbefund vom selben Tag.** Am 6. August steht Salzburg – Pafos zweimal im Log: 19:00 Uhr [UEFA Europa League] bewertet, 18:00 Uhr [Qualifikation] geparkt. Ein Entparken dieses Tages nähme dasselbe Spiel doppelt in die Messung.

→ **Kosten:** keine. Die Regel verhindert Arbeit, sie verursacht keine.
→ **Ondos Entscheidung 13.8.:** Die geparkten Einträge bleiben, wie sie sind.

---

**A. Test A: Eindeutigkeit der Frage „beide treffen"** · *Fund 30./31.7., Claude · Beschluss Ondo 31.7.* · **Status: GEBAUT (v19.7, 3.8.) — AUSGEWERTET am 5.8., Befund bestätigt.** Einzelheiten im Abschnitt „Test A ist beantwortet". Offen bleibt allein, ob und wie der Auftragstext umformuliert wird — Entscheidung Ondos

Der Auftragstext fragt: „wie sicher in Prozent, dass *beide Teams treffen* **so ausgeht wie in deinem Ergebnis**?" Das ist eine Frage über die eigene Vorhersage. **Flash beantwortet sie so. Sonnet beantwortet die schlichte Frage „wie wahrscheinlich treffen beide?".** Weil die App beide Zahlen gleich liest, dreht sie Sonnets Angabe ins Gegenteil.

Beleg: Bei Sonnet wird ausschließlich dann umgedreht, wenn das getippte Ergebnis eine Null enthält — sieben von sieben. Bei Flash kein einziges Mal bei fünf solchen Ergebnissen. Vollständige Tabelle in `PROJEKT-STATUS.md`.

**Was gebaut wird:** Die Gehirne geben zusätzlich das Wort **ja** oder **nein** aus — ihre eigene Antwort auf „treffen beide?". Nur speichern und anzeigen, kein Eingriff ins Rechnen. Ein Tag Vorhersagen reicht für die Antwort.

**Warum erst messen statt gleich ändern (Ondos Entscheidung):** Das Projekt ist mehrfach von plausiblen Herleitungen in die Irre geführt worden. Weg A (erst prüfen) wurde gegenüber Weg B (sofort ändern) gewählt.

→ **Vorbehalt bei der Auswertung (Ondo/Claude, 3.8.):** Es ist möglich, dass die zusätzliche Frage das Gehirn zum Nachdenken bringt und es daraufhin auch seine Prozentzahl anders wählt. Dann misst der Test nicht mehr das alte Verhalten. Ein Warnzeichen wäre, wenn Sonnets bisher scharfes Muster bricht (umgedreht ausschließlich bei einer Null im Tipp, sieben von sieben). **Ehrlich: Die beiden Fälle lassen sich nicht sicher trennen.** Das Ergebnis ist deshalb nicht ungeprüft für bare Münze zu nehmen.
→ *Entlastender Befund: Die bisherigen Daten sind nicht verloren. `gedreht:true` und der Endstand werden mitgespeichert; Rohwerte und Bewertungen lassen sich nachträglich neu rechnen, sobald die Deutung feststeht. Nicht umkehrbar ist nur ein falsch übernommener Endstand.*

---

**0a. Schiedsrichter fest an das stärkere Gemini-Modell koppeln** · *Idee 29.7., Gemini (ChatGPT gleichlautend)* · **Status: GESCHEITERT UND ZURÜCKGENOMMEN (v19.7.3, 4.8.)**

Der Schiedsrichter ist ein Messwerkzeug, kein Duell-Teilnehmer. Er darf ein anderes Modell benutzen als die Vorhersage, ohne dass die Messreihe leidet. **Dass ein stärkeres Modell erfundene Ergebnisse seltener macht, war immer nur plausibel, nie belegt.**

**Belegstelle für die Rücknahme** — in `beta.html`, Funktion `ergebnissePruefen`, fehlt `stark:true`:

```
? geminiCall({ prompt: prompt, useSearch: true, rolle:'ref' })
  /* 0a zurueckgenommen in v19.7.3, siehe Backlog */
```

**Folgen im Betrieb:** Der Zähler `pruefStark.anfragen` bleibt bei null, Modellname und Anzahl der Anfragen erscheinen deshalb **nie** unter der Bilanz. Und die Auswahlliste für den Schiedsrichter zeigt nur Flash-Modelle, weil `gWahl` und `modellFeld` mit `modellTaugt(name,false)` filtern.

**Drei Anläufe, alle gescheitert** (Einzelheiten im Abschnitt „Gebaut in v19.7.1 bis v19.7.4"): falsche Schnittstelle bei `deep-research-pro-preview-12-2025` · Filter wirkte nicht auf gespeicherte Listen · ein **Musikmodell** (`lyria-3-pro-preview`) über das Wort „pro" hereingekommen · danach ein Kontingentfehler, der durch alle 14 Flash-Modelle jagte. Zusammen rund 30 vergebliche Anfragen.

**⚠ GESTRICHEN, ABER NICHT WIDERLEGT.** Das ist der wichtigste Satz dieses Eintrags. Beide Prüfer haben am 4.8. „ja, streichen" geantwortet — **ohne von der kostenlosen Preisstufe zu wissen**. Kein einziger Anlauf hat je ein starkes Modell tatsächlich antworten lassen; in Preisstufe 1 wäre `gemini-2.5-pro` verfügbar gewesen (150 Anfragen je Minute, mit Suchfundierung). **0a ist unter gestörten Bedingungen gescheitert, nicht an der Sache.** Wer diesen Eintrag später liest, darf daraus keine Gewissheit machen, die wir nicht haben (Art. 14).

**Antworten der Prüfer (4.8.):** Beide für Streichen — Begründung: Fehleranfälligkeit der Namensfilterung, Kaskadengefahr, unbewiesener Nutzen. Beide halten zugleich **Punkt E („Prüfen statt suchen") für den stärkeren Weg**: die Aufgabe schärfen ist mächtiger, als ein größeres Modell auf einen unscharfen Auftrag zu werfen.

→ **Geminis Auskunft zur Modellwahl (4.8.):** In der Antwort von `ListModels` gibt es **kein** Feld, an dem sich Werkzeug-Unterstützung, Kostenfreiheit oder Textmodell-Zugehörigkeit ablesen lässt — nur `supportedGenerationMethods`. Empfehlung: feste Positivliste. Damit ist die Ursache aller drei Fehlschläge benannt und nicht behebbar: Am Namen zu raten bleibt der einzige Weg.

---

**1. Kennzahl „Entschlossenheit"** · *Idee 27.7., Claude* · **Status: GEBAUT (v19.7, 3.8.)**

Wie oft legt sich ein Gehirn überhaupt fest? Ohne diese Zahl vergleichen wir Sonnets Vorsicht mit Flashs Mut und nennen es Qualität. Anlass: Von Sonnets 87 Aussagen liegen 66 im Bereich 50–59 %, und nur fünf oberhalb von 60 %.

→ *Muss **vor** dem ersten Lernschritt stehen, sonst misst der Lernschritt das Falsche.*
→ **Verfahrensvermerk (31.7.):** Ein früherer Chat hatte den Status eigenmächtig auf „beschlossen" gesetzt, ohne dass Ondo zugestimmt hatte — ein Verstoß gegen Art. 8. Der Status wurde am 31.7. auf „Idee" zurückgesetzt und erst nach Ondos ausdrücklicher Zustimmung wieder auf „beschlossen" gesetzt.

---

**D. Rückblick-Block auf eigene alte Tipps** · *Fund 31.7., Claude* · **Status: GEBAUT (v19.7, 3.8.)**

**Der Vorschlag „Block entfernen" ist zurückgezogen.** Grund: Der Block ist keine Schwachstelle, sondern eine Reparatur. Er ist das **Konsistenz-Gedächtnis vom 7.7.2026**, gebaut, nachdem **Ondo** willkürliche Empfehlungen nachgewiesen hatte — Seitenwechsel bei Schweiz–Kolumbien ohne ein Wort dazu, und Argentinien zu Quote 1.15, das tags zuvor selbst verworfen worden war. Quelle: `Blueprint.md`, Protokolleintrag 7.7.2026.

**Das Problem, das bleibt:** Der Block gibt jedem Gehirn seine letzten sechs eigenen Vorhersagen mit — darunter den **getippten**, nicht den echten Endstand. Sonnet hat das am 30.7. als geschehenes Ereignis behandelt („Víkingur nach Niederlage gestern geschwächt"). Ein falscher Tipp wird zur Grundlage des nächsten.

**Ursache, im Code nachgesehen:** Jeder Log-Eintrag hat vier Felder — `heim`/`gast` (der Tipp) und `ergebnisHeim`/`ergebnisGast` (der echte Endstand). Die Zeile, die den Block baut, benutzt nur die ersten beiden. Der echte Endstand liegt daneben und wird nicht abgefragt. Kein Beschluss, kein Versehen mit Absicht — beim Umbau am 23.7. ist es niemandem aufgefallen.

**Beschlossen (Ondo, 31.7.): Block behalten, echte Endstände einsetzen, wo sie vorliegen, und die Zeilenform ändern**, sodass der Unterschied in jeder Zeile steht statt nur in der Überschrift:

```
30.7.: Hapoel – Víkingur · getippt 2:0 · wirklich 2:0
31.7.: Breidablik – Drita · getippt 1:1 · Ergebnis noch offen
```

→ **Ehrliche Einschränkung (Art. 14):** Der echte Endstand steht erst drin, wenn übernommen wurde. Übernehmen ist zurzeit gesperrt, und die sechs jüngsten Vorhersagen sind naturgemäß die, bei denen am seltensten schon ein Ergebnis vorliegt. In den ersten Tagen wird bei vielen Zeilen „Ergebnis noch offen" stehen. Der Kreislauf hört trotzdem sofort auf: Eine Vermutung wird nicht mehr als Tatsache ausgegeben.
→ **Zweite Einschränkung:** Ob die Liste ohne den früher vorhandenen Begründungszwang überhaupt noch gegen Seitenwechsel wirkt, ist nicht gemessen. Siehe Beobachtungspunkt „Konsistenz-Absicherung halbiert".
→ *Gebaut am 3.8. zusammen mit A, 0a und 1 — eine Änderung am Auftragstext statt zweier, also ein Bruch in der Messreihe statt zweier.*
→ **Ehrlich zum Nutzen in den ersten Tagen (3.8.):** Übernehmen ist gesperrt, also steht bei nahezu jeder Zeile „Ergebnis noch offen". Der Kreislauf hört trotzdem sofort auf — eine Vermutung wird nicht mehr als Tatsache ausgegeben.
→ **Nicht mitgebaut:** der frühere Begründungszwang bei Seitenwechsel. Er wäre eine fünfte Änderung gewesen und verändert das Antwortverhalten stärker als alle vier v19.7-Punkte zusammen. → Punkt 20.

---

**38. Sonnet als wählbares Modell für Schiedsrichter und Spielliste** · *Entwurf Ondo 9.8.* · **Status: zurückgestellt von Ondo — nicht verworfen**

**Der Entwurf, in Ondos Worten.** Sonnet muss **nicht** in die vom Gemini-Konto geladene Auswahlliste hinein. Er bekommt ein **eigenes Feld**, und neben jedem Feld steht ein **Kontrollkästchen**, das das gewünschte Modell auf „aktiv" setzt:

```
Schiedsrichter
  Gemini-Flash-latest   [x] Aktiv
  Sonnet                [ ]

Spielliste
  Gemini-Flash-latest   [x] Aktiv
  Sonnet                [ ]
```

**Zusätzliche Regel von Ondo:** Gibt es **keinen Gemini-Schlüssel**, wird Sonnet automatisch aktiv. Das heutige Verhalten bleibt damit erhalten.

**Der Entwurf ist besser als Claudes erster Vorschlag.** Claude wollte Sonnet in die geladene Liste mischen und hätte dafür den Filter `modellTaugt(name,false)` aufbohren müssen, der nur Namen mit „flash" durchlässt. Ondos Lösung lässt Filter und Liste unberührt.

**Der Weg ist bereits gebaut, nur nicht wählbar.** In `stufeHolen` und beim Schiedsrichter steht heute schon `hatGemini() ? geminiCall(...) : sonnetSuche(prompt, 5, 1500)`. Es wird also kein neuer Aufrufweg gebaut, sondern ein vorhandener wählbar gemacht.

→ **Zurückgestellt, weil er heute kein Problem löst.** Ondo: „Jetzt für diese Phase reicht Flash vollkommen aus." Die Zwei-Probleme-Regel greift.
→ **Der Preis:** Sonnet mit Websuche ist deutlich teurer als Flash, beim Schiedsrichter mit mehreren Suchen je Prüfrunde spürbar. Eine bewusste Kostenentscheidung.
→ **Ein Bedenken, das nirgends dokumentiert war:** Sonnet ist eines der beiden **gemessenen** Gehirne. Als Schiedsrichter holt ein Gemessener die Ergebnisse für seine eigenen Vorhersagen. Die Bewertung rechnet fester Code, das Risiko ist begrenzt — aber nicht null.
→ **Der Eingriff sässe in `gWahl`**, der einen Stelle, an der alle Modellaufrufe zusammenlaufen. Punkt 26 sitzt dort seit dem 7.8. und ist noch nicht bewährt (Stabilitätsregel).
→ **Zweck aus Ondos Sicht:** „für die Zukunft die Möglichkeit haben zu wählen, falls es nötig wird" — je nach Aufgabe das passendere Modell.

---

### Ebenfalls Prio 1, noch nicht für v19.7 eingeplant

**F. Auftragstext bei „beide treffen" eindeutig formulieren** · *Fund 30./31.7., Beleg durch Test A · Beschluss Ondo 5.8.* · **Status: 🔴 GEBAUT am 9.8.2026, `beta.html` v19.8.0**

Der Auftragstext fragt heute: „wie sicher in Prozent, dass *beide Teams treffen* **so ausgeht wie in deinem Ergebnis**?" Test A hat bewiesen, dass Flash diese Frage beantwortet und Sonnet die schlichte Frage „wie wahrscheinlich treffen beide?". Die App liest beide Zahlen gleich und dreht Sonnets Angabe dadurch ins Gegenteil.

**Der Beleg steht bei 19 von 19** (sieben Fälle am 30.7., zwei am 5.8., neun am 6.8. — jedes Mal umgedreht, jedes Mal lautete das Wort „nein"; bei Tipps ohne Null nie umgedreht).

**Der Preis ist seit dem 5.8. in beide Richtungen belegt:** Bei Ferencváros – Górnik (1:0) hatte Sonnet mit „nein" recht und wurde als **falsch** gewertet. Bei Panathinaikos – CSKA (1:1) hatte Sonnet mit „nein" unrecht und wurde als **richtig** gewertet.

**Vor dem Bauen Ondo vorzulegen:** unter welcher Bedingung die App heute genau umdreht, und ob die Umdrehung bei eindeutiger Frage ersatzlos entfällt. *Im Code nachgesehen (Funktion `maerkteBauen`): Umgedreht wird, sobald die Prozentzahl unter 50 liegt; angezeigt werden dann die Gegenaussage und 100 minus der Wert.*

→ **Rückwirkung: der Schnitt.** Altdaten werden nicht verändert. Alles vor dem Umbau gilt als „alte Frage", alles danach als „neue Frage". Der Schnitt wird an der Versionsnummer festgemacht. **Vor dem Umbau eine frische Sicherung.**
→ **Zu prüfen:** ob die App die Version je Vorhersage speichert. Wenn nicht, ob sich das mit wenigen Zeilen ergänzen lässt; sonst genügt der Vermerk im Dokument.
→ **Kosten:** kein Geld, kein zusätzlicher Aufruf — aber ein **Schnitt in der laufenden Messreihe**. Das ist der eigentliche Preis.
→ Folge für Punkt 0b: Eine Widerspruchsquote wird nach dem Umbau erst sinnvoll messbar.


**✅ ERLEDIGT am 13.8.2026, abends (Chat 14): beschlossen von Ondo, gebaut als Knopf in `beta.html`, ausgeführt.** 28 Aussagen geändert (16 bewertete, 11 geparkte, 1 vom Typ B). Umkehrbar über `fAlt`, einmalig über `state.korrekturF`. Die zwei Zweifelsfälle vom 26.7. blieben auf Ondos Entscheidung unangetastet. *Der folgende Absatz beschreibt den Stand davor und bleibt zur Nachvollziehbarkeit stehen:*

**⚠ Stand am Ende von Chat 12 (8.8.): beschlossen, gemessen, NICHT gebaut.** Chat 12 hat den Umfang vollständig vermessen (15 betroffene Aussagen, netto +9 für Sonnet, Befund A widerlegt — Einzelheiten in `PROJEKT-STATUS.md`, Abschnitt „Der 8. August", Unterpunkte 7 und 19) und **auf Ondos Anweisung nicht gebaut**. Ondo: „Bauen macht der nächste Chat."

**Der von Chat 12 vorgeschlagene Bau — zwei Stellen in `beta.html`, zur Vorlage nach Artikel 8, nicht ausgeführt:**
- **Zeile 1033, Auftragstext:** heute „wie sicher in Prozent, dass ‚beide Teams treffen' **so ausgeht wie in deinem Ergebnis**" → neu: wie wahrscheinlich, dass **beide Mannschaften mindestens ein Tor erzielen**, ausdrücklich unabhängig vom eigenen Tipp.
- **Zeilen 614–618, `maerkteBauen`:** `var btts = (heim>0 && gast>0)` entfällt. Die Behauptung ist dann immer `btts_ja` mit der genannten Prozentzahl; die Umdrehung greift nur noch bei unter 50 — genau wie beim Tore-Markt, wo es seit Wochen fehlerfrei läuft.
- **Damit verschwindet die Ursache, nicht nur die Wirkung.** Das mitgeschriebene `bttsWort` bleibt als Gegenprobe und müsste danach immer übereinstimmen.
- **Keine neuen Sprachschlüssel** — der Auftragstext ist nicht übersetzt. **Kein Geld, kein zusätzlicher Aufruf.** Der Preis ist der Schnitt.
- **Günstiger Zeitpunkt:** Die 20 Vorhersagen vom 8.8. früh sind unter dem alten Text entstanden. Ein Bau davor oder danach legt den Schnitt auf eine Tagesgrenze.

**🔴 GEBAUT am 9.8.2026, 04:15 Uhr — `beta.html` v19.8.0 (Chat 13).** Der Bauvorschlag oben ist unverändert ausgeführt worden, ergänzt um zwei Punkte, die Chat 12 nicht vorgesehen hatte.

**Sechs Stellen geändert:**
1. **`maerkteBauen`:** `var btts = (heim>0 && gast>0)` entfernt. Die Behauptung ist jetzt immer `btts_ja`; die Umdrehung greift nur noch unter 50 Prozent.
2. **Auftragstext:** `pBtts` fragt jetzt nach der Wahrscheinlichkeit, dass **beide Mannschaften mindestens ein Tor erzielen**, ausdrücklich unabhängig vom eigenen Ergebnis. Damit fragen `pBtts` und `bttsWort` dasselbe — das Wort wird zur echten Gegenprobe.
3. **Neues Feld `codeVersion` je Log-Eintrag** (Antwort auf die offene Prüffrage oben: die App speicherte die Version bisher **nicht**).
4. **`CODE_VERSION` als einzige Stelle für die Versionsnummer**, von dort in Kopfzeile, Vision-Text und Log-Eintrag eingesetzt. Vorher standen zwei feste Nummern im Text.
5. Kopfzeile auf `v19.8.0`.
6. Vision-Text zieht die Nummer aus `CODE_VERSION` statt aus festem Text.

**`APP_VERSION` bleibt bei 18** — der gewollte Rückstand ist unangetastet.

**Geprüft vor der Lieferung:** `node --check` sauber · Sprachschlüssel 201 in DE/FR/EN, keiner neu, keiner fehlt · Trockentest mit sechs konstruierten Fällen (Tipp 2:0 bei 65 % ergibt jetzt „ja 65" statt „nein 65"; Tipps ohne Null verhalten sich unverändert).

**Der Altbestand ist nicht angefasst.** Die Berichtigung ist eine getrennte Sache und nicht entschieden.

**Claudes Grund gegen eine rückwirkende Berichtigung der Altdaten trägt nicht mehr** — vollständige Begründung in `PROJEKT-STATUS.md`, Abschnitt „Der 8. August", Unterpunkt 19. Kurzfassung: Von vier Gründen sind drei entkräftet; übrig bleibt, dass die Berichtigung auf einer sehr gut belegten **Schlussfolgerung** über Sonnets Frageverständnis beruht und ein Irrtum darin danach unsichtbar wäre. Das betrifft praktisch **zwei Einträge**. **Empfehlung: berichtigen; die zwei Altfälle Ondo einzeln vorlegen.** Entscheidung Ondos steht aus.

---

**6. Drei-Ebenen-Trennung in die Architektur schreiben** · *Idee 23.7., ChatGPT* · **Status: ✅ GEBAUT am 13.8.2026, 16:32 Uhr (Chat 14)**
Ebene 1 Daten · Ebene 2 Denken · Ebene 3 Bewertung. **Eingetragen in `Ondo-Core-Architektur.md`, Fassung 0.4, als eigener Abschnitt.** Lag seit dem 23.7. beschlossen und ungebaut — 21 Tage. Abgearbeitet nach Arbeitsregel L, bevor der neue Punkt 41 aufgenommen wurde.

**7. Übergaberegel in einer Fassung für ChatGPT** · *Fund 30.7.* · **Status: ✅ GEBAUT am 13.8.2026, 16:32 Uhr (Chat 14)** — eingetragen in `Blueprint.md` 0.16
ChatGPT kann keinen neuen Chat öffnen; er erzeugt die Übergabemappe nur als Nachricht. Die Übergaberegel braucht dafür eine angepasste Fassung. **Inhalt gehört in den Blueprint.**
*Namenskonflikt erledigt (Ondo, 31.7., eingetragen 3.8.): Die Vorschrift zur Chat-Übergabe heißt jetzt **Übergaberegel**; „Arbeitsregel G" meint ausschließlich die Kostenregel. (Frühere Fassung: nicht zu verwechseln mit der Arbeitsregel G „Kostenregel" — die Buchstaben überschneiden sich, weil „Regel G" bisher die Chat-Übergabe meinte. Bei der nächsten Blueprint-Fassung zu entwirren.)*

**8. Claude Code auf dem Windows-Tablet über das Pro-Abo** · *Idee 9./10.7., Claude* · **Status: 🔴 AUFGEGANGEN IN PUNKT 46 (14.8.2026)**
Statt API-Guthaben zu verbrauchen, könnte das bezahlte Pro-Abo die Arbeit leisten. Haken: läuft nur, wenn Ondo es am Tablet anstößt; Einrichtung etwa 45 Minuten; zehrt am Wochen-Limit.
→ *Nach der Beförderung neu bewerten.*
→ **🔴 Punkt 46 vom 14.8. ist derselbe Vorschlag.** Chat 15 hat ihn aufgenommen, ohne diesen Punkt zu finden; Chat 16 hat es bemerkt, Chat 15 hat es bestätigt. **Weitergeführt wird Punkt 46.** Dieser Eintrag bleibt stehen, weil nichts gelöscht wird — und weil die Kostenangabe zum Wochen-Limit hier seit dem 9. Juli richtig stand und in Punkt 46 fehlte.

**12. Gegenprobe mit Gemini zum GitHub-Pages-Zugriff** · *Fund 30.7.* · **Status: BEANTWORTET am 4.8. — negativ**
**Gemini kann Links grundsätzlich nicht abrufen.** Eigene Auskunft vom 4.8.: Es verarbeitet ausschliesslich Text, der im Verlauf übergeben wird — hineinkopiert oder als hochgeladene Datei. Es besitzt keinen Browser-Zugriff auf externe Server.
→ **Folge: Gemini bekommt Dateien, ChatGPT bekommt Links.** Die Annahme „Prüfer bekommen Links statt Anhänge" gilt nur zur Hälfte.
→ **Zweite offene Frage aus derselben Runde:** ChatGPT meldete am 4.8., die Pages-Seiten trügen noch den Stand vom 30. Juli. **Nicht nachgeprüft** — Claudes Abrufwerkzeug kam nicht an die Adresse heran, und der erneute Raw-Abruf lieferte die eigene zwischengespeicherte Kopie zurück. Zwei Erklärungen bleiben offen: die Pages-Seiten sind wirklich alt, **oder** ChatGPT hat nicht abgerufen, sondern aus dem Gedächtnis geantwortet. *Trennschärfer Test: nach dem Wortlaut von Arbeitsregel J und nach dem Namen `lyria-3-pro-preview` fragen — beides steht nur in der Fassung vom 4. August.*

**18. Dokumente kürzen und Chronik auslagern** · *Idee 31.7., Claude* · **Status: 🔴 GEBAUT am 15.8.2026 (Chat 17) — alle drei Dokumente getrennt: PROJEKT-STATUS, Backlog, Blueprint**

> **🔴 GEBAUT am 15.8.2026: `STAND.md` (34 KB) · `CHRONIK-2026-08.md` · `CHRONIK-2026-07.md`.** Jede Zeile des Originals kommt in genau einer der drei Dateien vor, unverändert; `pruefe.py` Abschnitt 10 beweist das gegen das Original. **Das Ziel „unter 25 KB" ist NICHT erreicht** — es sind 34 KB. Was fehlt, um darunter zu kommen, steht unten.
>
> **Der zweite Teil steht aus:** der Backlog in offene Punkte und ein Erledigt-Archiv. Nächster Arbeitsblock.

Lag seit dem 31. Juli als unentschiedene Idee. **Ondo hat sie am 14.8. zur Grundlage aller weiteren Arbeit gemacht.**

→ **Was getrennt wird:** `PROJEKT-STATUS.md` (rund 180 KB) wird zu **`STAND.md`** — nur die aktuelle Wahrheit, Ziel unter 25 KB — und **`CHRONIK-2026-07.md`** sowie **`CHRONIK-2026-08.md`**, die nur auf Zuruf gelesen werden. Der Backlog wird zu offenen Punkten und einem Erledigt-Archiv.
→ **Was das löst:** Ein neuer Chat liest dann etwa 50 KB statt 380 KB und hat fast seinen ganzen Speicher zum Arbeiten. **Das ist die Lösung für Ondos erstes Problem.**
→ **Was in `STAND.md` gehört:** Messstand · Versionen und Fassungen · letzte Sicherung · offene beschlossene Punkte · Entscheidungen, die bei Ondo liegen · die acht Fehlerarten · die Arbeitsregeln · bekannte offene Fehler. **Nichts, was ein Datum in der Vergangenheit als Überschrift trägt.**
→ **Regel beim Trennen:** **Es wird nichts gelöscht, nur verschoben.** Jeder Satz landet in genau einer der beiden Dateien.
→ **Kosten:** ein bis zwei Arbeitsblöcke, kein Geld. Risiko: Beim Trennen kann etwas verlorengehen — deshalb wird `pruefe.py` vorher um eine Zeilenzählung erweitert, die Verluste sichtbar macht.

---

**22. KI-Log als Textausgabe mit Datumsbereich** · *Idee 4.8., Ondo* · **Status: GEBAUT (v19.7.5, 4.8.) · noch nicht bewährt**
Ein Knopf, der die Log-Einträge eines wählbaren Zeitraums als reinen Text ausgibt, zum Kopieren.
→ **Zweck:** Er ersetzt Bildschirmfotos in Chats. Zwölf Ergebnisse als Text sind unter 3 KB, ein Bildschirmfoto kostet rund 15 KB je Stück und ein PDF-Ausdruck ein Vielfaches. Der Text ist zudem maschinell auswertbar, ein Bild nur lesbar.
→ **Kosten: keine.** Kein API-Aufruf, kein Geld, Aufwand gering.
→ *Empfehlung Claude: als nächste Lieferung, vor allem anderen — die Ersparnis wirkt ab dann in jedem folgenden Chat. Zwei-Probleme-Regel erfüllt: spart Speicher **und** macht die Daten auswertbar.*
→ **Gebaut am 4.8. als v19.7.5.** Unter „KI-Log": zwei Datumsfelder (vorbelegt mit heute), Knopf „Text erzeugen", Textfeld, Kopieren-Knopf. Eine Zeile je Vorhersage mit Datum, Anpfiff, Spiel, Wettbewerb, Gehirn, Modellname, getipptem und echtem Endstand, allen drei Märkten mit Prozentzahl und Urteil, dem Vermerk `[gedreht]`, dem Wort ja/nein und der Begründung. Das v18-Archiv bleibt aussen vor.
→ **Nichts gespeichert, nichts gerechnet, nichts an ein Gehirn geschickt** — reine Ausgabe. Kalibrierung, Auftragstext und Messreihe sind unberührt.
→ *Trockentest bestanden: Datumsgrenzen greifen, Sortierung aufsteigend, Archiv ausgeschlossen, leerer Zeitraum meldet sich.*

**25. Textausgabe zeigt auch die noch nicht übernommenen Endstände** · *Idee 6.8., Ondo · Beschluss Ondo 7.8.* · **Status: GEBAUT (v19.7.8) · noch nicht bewährt**

Der Textknopf gibt heute nur gespeicherte Vorhersagen aus. Die vom Schiedsrichter gefundenen Endstände stehen vor dem Übernehmen nur auf dem Bildschirm; für die Gegenprüfung durch Claude braucht Ondo deshalb weiterhin ein Bildschirmfoto.

→ **Zweck:** die letzte Stelle beseitigen, an der ein Bildschirmfoto nötig ist. Die Vorschläge liegen ohnehin schon im Arbeitsspeicher der Seite (`pruefListe`), sie werden nur nirgends als Text ausgegeben.
→ **Wichtig für die Reihenfolge:** Erst gegenprüfen, dann übernehmen. Ein falsch übernommener Endstand ist der einzige Schritt, der sich nicht einfach zurücknehmen lässt.
→ **Kosten: keine.** Kein API-Aufruf, kein Geld, kein Eingriff in Auftragstext, Kalibrierung oder Messreihe.
→ *Zwei-Probleme-Regel: spart Speicher in jedem Chat **und** macht die Gegenprüfung maschinell auswertbar. Erfüllt.*

## ⛔ Abgelehnt und zurückgestellt (bleibt dokumentiert)

| Punkt | Datum | Grund |
|---|---|---|
| **Getrennte Chats (Werkstatt / Bibliothek / Hauptquartier)** | **31.7.** | **Verworfen nach Durchrechnung.** Der Gewinn war kleiner als gedacht: Eine Werkstatt müsste `beta.html` einmal lesen und bei jeder Lieferung einmal ausschreiben — das reicht für zwei Lieferungen statt einer. Dagegen: doppelter Kopieraufwand für Ondo und Verlust an Codeaufsicht. Die drei nützlichsten Funde des 31.7. kamen daher, dass **derselbe** Chat Code und Dokumente kannte. *Nicht löschen — kann wiederkommen.* *(Nachtrag 3.8.: Am selben Tag hat sich ein billigerer Weg gezeigt — Dateien hochladen und bearbeiten statt ausschreiben. Siehe PROJEKT-STATUS, Speicher-Zahlen.)* |
| **Rückblick-Block entfernen** | **31.7.** | **Zurückgezogen.** Der Block ist eine belegte Reparatur vom 7.7., keine Schwachstelle. Stattdessen beschlossen: echte Endstände einsetzen → Punkt D |
| **Zweite unabhängige Quelle für den Schiedsrichter** | 30.7. | **Zurückgestellt**, nicht abgelehnt (ChatGPT): bricht die Zwei-Probleme-Regel; Quellenpriorität (0c) ist billiger |
| Council-Skill (fünf Berater-Rollen) | 21.7. | Alle fünf wären dasselbe Modell — simulierte statt echter Perspektivenvielfalt |
| Manuelle Quoteneingabe / Screenshot | 23.7. | Zu viel Aufwand für Ondo |
| Eingabefeld für den Endstand von Hand | 25.7. | **Ondo:** „Das ist nicht der Sinn der Sache." Ein besseres Eingabefeld macht den Besitzer zum Ersatzteil |
| **Ergebnisse von Hand nachschlagen** | 25.7. | Die Zuverlässigkeit des Schiedsrichters gehört zum Test, nicht in Ondos Freizeit. **Zwei Claude-Instanzen sind trotzdem darauf zurückgefallen — nicht empfehlen** |
| Doppelprüfung: dasselbe Spiel zweimal fragen | 28.7. | Dauerhafte Kosten für einen einmaligen Fehler; dasselbe Modell zweimal zu fragen kann zwei gleiche Fehler erzeugen |
| OpenLigaDB als Ergebnisquelle | 25.7. | Nur deutscher Fußball, von der Gemeinschaft bearbeitbar — für ein Messgerät ungeeignet |
| Sport-API statt KI-Suche | 9.7. | Real getestet am 5.7.: freie Quellen liefern Platzhalter statt Teamnamen |
| Lokale KI (Ollama) auf dem Tablet | 9.7. | Zu schwache Modelle, keine Websuche, erreicht die iPhone-App nicht ohne Server |
| Handgeschriebene Projektzusammenfassung in Übergaben | 30.7. | ChatGPTs Mappe war an sechs Stellen veraltet und hätte richtige Antworten als falsch gewertet |

---

## ❔ Überholt — zur Kontrolle

- **„Raw-Links funktionieren nur bei Claude"** (*23.7.*) · **überholt am 30.7.** — GitHub Pages liefert HTML, ChatGPT kann lesen
- **Log-Deduplizierung** (*16.7.*) · **überholt** — Prüftermin 6. August
- **Verworfen-Statistik** (*16.7.*) · **überholt** — es gibt keine Verworfenen mehr
- **Konsistenz-Anweisung schärfen** (*18.7.*) · **überholt durch Punkt A**
- **Spielliste-Rangfolge als Wunschliste im selben Auftrag** (*24.7., gebaut als v19.3*) · **überholt durch v19.6** — **Lehre:** Auswählen ist eine Entscheidung, Ablesen nicht
- **Quoten-Transparenz / Quoten-Realitätsabgleich** (*18.7.*) · **überholt** — kehrt mit Punkt 9 zurück

---

*Zu Fassung 13 — neunter und letzter Einzelnachtrag, eingetragen am 8.8.2026, 11:55 Uhr von Chat 12 — Abschluss-Buchführung: **Punkte 31, 32 und 33 neu** aus ChatGPTs Architekturhinweisen vom 8.8. (Core-Vertrag nicht gebaut · „gefunden" gegen „bestätigt" · Doppel-Codebasis bei der Beförderung). **Punkt 27 auf entscheidungsreif.** **Punkt F um den vollständigen Bauvorschlag und die Berichtigungsfrage ergänzt.** **Bilanz des Verzeichnisses: 39 Punkte, 7 gebaut, 7 beschlossen und nicht gebaut** (F, E, 2, 3, 4, 6, 7). Ondos Beschluss: **jeder Chat baut ab sofort mindestens einen beschlossenen Punkt** — als Arbeitsregel L im Blueprint 0.11.*

*Achter Nachtrag zu Fassung 12, eingetragen am 8.8.2026, 07:58 Uhr von Chat 12: **Der KI-Log seit 1.7. ist maschinell ausgezählt, Gegenprobe gegen die App bestanden.**

**Punkt F ist damit vollständig vermessen:** Betroffen sind **15 bewertete Sonnet-Aussagen**, nicht der ganze Bestand. Der Fehler tritt genau dann auf, wenn **Sonnets Tipp eine Null enthält** — nicht wenn `[gedreht]` gesetzt ist. Netto **+9** für Sonnet: 94/180 = 52 % statt 85/180 = 47 %. Flash unverändert bei 91/180.

**Es sind zwei Fehlerarten, nicht eine.** Bei 15 Einträgen ist das **Etikett** verdreht (Berichtigung: Etikett drehen, Zahl bleibt). Bei **einem** Eintrag — Motherwell, 23.7. — ist das Etikett richtig und die **Prozentzahl** der Gegenwert (42 % statt 58 %, Bewertung unverändert). **Eine pauschale Regel hätte diesen Eintrag zerstört.**

**Befund A ist widerlegt.** Die 15 falschen Aussagen liegen in den Stufen 50–59 % (1), 60–69 % (8) und 70–79 % (6) — genau dort, wo Sonnet überzuversichtlich aussah. Nach Berichtigung: 60–69 % behauptet 63, trifft **71**; 70–79 % behauptet 74, trifft **71**. Sonnet ist nicht überzuversichtlich, sondern in einer Stufe zurückhaltender als nötig.

**Der Einwand gegen den älteren Bestand ist weitgehend gegenstandslos:** Nur **zwei** der 15 Fälle stammen von vor dem 5. August. Die Frage „ganzer Bestand oder nur ab 5.8." betrifft zwei Einträge.

**Zwei Angaben in den Dokumenten sind zu berichtigen:** „Flash dreht nie" ist falsch — Flash wurde zweimal gedreht (24.7., 28.7.), **beide Male richtig**. Und die Regel „Sonnet dreht genau dann, wenn der Tipp eine Null enthält" hat drei Ausnahmen (Motherwell, América Mineiro, Remo), von denen keine sie schwächt.

**Neuer Beobachtungspunkt:** Der Schiedsrichter läuft unter dem **beweglichen Namen** `gemini-flash-latest`. Dahinter kann jederzeit ein anderes Modell stehen. Für die Bewährungszeit von Punkt 26 erheblich, weil eine Verhaltensänderung dann nicht mehr eindeutig der Temperatur zuzuordnen wäre. Nichts gebaut.

Einzelheiten in `PROJEKT-STATUS.md`, Abschnitt „Der 8. August", Unterpunkte 6 und 7.*

*Siebter Nachtrag zu Fassung 12, eingetragen am 8.8.2026, 07:10 Uhr von Chat 12: **Punkt 28 vollständig entschieden** — frische Prüfer-Chats, Beschluss Ondo. Dazu zwei Einwände Ondos zur rückwirkenden Berichtigung, die Teile der bisherigen Ablehnung entkräften: Der Schaden ist aus dem KI-Log **bestimmbar** (das Kennzeichen `[gedreht]` steht in jeder Zeile), und eine Berichtigung wäre **umkehrbar**, weil das Kennzeichen gespeichert bleibt und der Ursprungswert sich als `100 − gespeicherter Wert` ergibt. Einzelheiten in `PROJEKT-STATUS.md`, Abschnitt „Der 8. August", Unterpunkte 6 und 7.*

*Sechster Nachtrag zu Fassung 12, eingetragen am 8.8.2026, 06:55 Uhr von Chat 12: **Punkt E ist nicht mehr blockiert** — Gemini hat seine eigene Rückfrage vom 4.8. beantwortet und eine Formulierung geliefert; ChatGPT widerspricht. Die Prüferantworten zu allen drei Fragen stehen in `PROJEKT-STATUS.md`, Abschnitt „Der 8. August", Unterpunkt 5. **Frage 2 war unvollständig gestellt** und sollte in einer engen Rückfrage wiederholt werden.*

*Fünfter Nachtrag zu Fassung 12, eingetragen am 8.8.2026, 06:35 Uhr von Chat 12: **Punkt F ist der dringendste offene Punkt des Projekts.** Aus der App abgelesen: beide Gehirne stehen bei **8 %** Kalibrierungsabweichung, je 180 bewertete Aussagen. Sonnets dokumentierter Vorsprung (5 % gegen 9 %) besteht nicht mehr. Sonnet hat jetzt 35 Aussagen ab 60 %, und in den Stufen 60–79 % trifft es 52 % beziehungsweise 43 % — **genau die Stufen, in denen die umgedrehten „beide treffen"-Werte liegen.** Punkt F verfälscht damit nicht mehr nur die Anzeige, sondern die Hauptkennzahl. Einzelheiten in `PROJEKT-STATUS.md`, Abschnitt „Der 8. August", Unterpunkte 2 und 3. Ausserdem: Der Bericht an die Prüfer wurde am 8.8. um 06:35 Uhr erstmals nach **Arbeitsregel K** erstellt. Er enthält als Frage 2 Ondos Vorschlag, die betroffenen Einträge **rückwirkend zu berichtigen**, statt nur zu schneiden — das berührt den Beschluss vom 5.8. gegen rückwirkende Anpassungen und ist deshalb Ondos Entscheidung, nicht Claudes.*

*Vierter Nachtrag zu Fassung 12, eingetragen am 8.8.2026, 06:20 Uhr von Chat 12: **Punkt 30 neu angelegt** (Freundschaftsspiele), Status Idee, nicht entschieden — mit Gegenargument und der Empfehlung, erst zu zählen. Punkt F ist im Prüflauf vom 7.8. abends **erstmals messbar teuer geworden**: zwei Punkte an einem Abend, dokumentiert in `PROJEKT-STATUS.md`, Abschnitt „Der 8. August", Unterpunkt 3.*

*Dritter Nachtrag zu Fassung 12, eingetragen am 7.8.2026, 22:55 Uhr von Chat 12: **Punkt 29 neu angelegt** (eigene Rolle für die Spielliste), Status Idee, ausdrücklich nicht zu bauen. Entstanden aus Ondos Frage, wer die Spielliste liefert.*

*Zweiter Nachtrag zu Fassung 12, eingetragen am 7.8.2026, 22:40 Uhr von Chat 12: **Die Fehlerarten der Spielliste bekommen eine eigene Tabelle** (Beschluss Ondo, 7.8.) — S1 Doppeleintrag, S2 falsche Anpfiffzeiten, S3 erfundene Spiele, alle in `PROJEKT-STATUS.md`. Der Doppeleintrag wird damit **nicht** zur zehnten Schiedsrichter-Fehlerart; die Schiedsrichter-Tabelle bleibt bei neun. Der Beobachtungspunkt ist entsprechend geschlossen.*

*Nachtrag zu Fassung 12, eingetragen am 7.8.2026, 21:45 Uhr von Chat 12: Punkt 28 ist von Ondo als **Arbeitsregel K** beschlossen und um seine fehlende zweite Hälfte ergänzt — den festen Zusammenhangsblock. Die Lücke kam durch Ondos Rückfrage ans Licht, ob ein neuer Prüfer-Chat mit dem reinen Zeilendiff etwas anfangen kann. Eingetragen in die Vormerk-Tabelle und im Blueprint 0.9, Abschnitt 2c. Sonst nichts geändert.*

*Fassung 12, geschrieben am 7.8.2026 von Chat 11: v19.7.8 geliefert (Weg A, Punkt 25, Punkt 26) · Prüflauf vom 7.8. mit zehn von zehn Endständen · dritter falscher Halbzeitstand in Folge · die Spielliste hat am 7.8. Spiele erfunden, zehn Vorhersagen geparkt · Sonnet widerspricht sich bei „beide treffen" in drei von fünf Fällen · Punkt 28 neu · Befund über Geminis Leseverhalten.*

*Fassung 23, geschrieben am 14.8.2026, spaetabends von Chat 16: **Die Rohdaten sind erstmals ausgewertet.** Gegenprobe gegen die Anzeige bestanden. Punkt 34 und 35 gerechnet, beide bleiben als Bauaufgabe offen. **Kein Gehirn ist nachweislich besser als „immer 50 %".** Verzerrung durch geparkte Eintraege gemessen und die bisherige Beschreibung berichtigt — sie betrifft beide Gehirne. Sicherung 22:53 Uhr. Beschlossen und nicht gebaut: unveraendert acht.*

*Fassung 22, geschrieben am 14.8.2026, 22:41 Uhr von Chat 16 (Codelieferung 22:36 Uhr): **Punkt 44 GEBAUT** (`beta.html` v19.8.2, Messdaten-Export ohne Schluessel, Positivliste und zweistufige Schluesselpruefung, Sprachschluessel 217) — **Arbeitsregel L erfuellt.** **Punkt 8 und Punkt 46 zusammengelegt**, Kostenangabe zum Wochen-Limit ergaenzt. Vier weitere Funde gegen Chat 15 berichtigt. **Beschlossen und nicht gebaut: acht — E, 2, 3, 4, 18, 45, 46, 47**; diese Zahl steht ab jetzt nur noch hier. `pruefe.py` auf Chat 16 umgestellt. Backlog und Blueprint vor der Lieferung vollstaendig nachgelesen; `beta.html` hochgeladen und nur an den betroffenen Stellen geaendert; `OndoControl.html` nicht gelesen.*

*Fassung 21, geschrieben am 14.8.2026, 17:11 Uhr von Chat 15: Die fuenf Beschluesse der Grundsatzbesprechung — **Punkt 44** (Messdaten-Export ohne Schluessel, erster Bauauftrag), **Punkt 18 endlich entschieden** (Dokumente trennen), **Punkt 45** (ein Ort je Tatsache), **Punkt 46** (Claude Code auf dem Surface Go), **Punkt 47** (Selbsttest fuer die App). Reihenfolge 44 → 18+45 → 46 → 47. Regelaenderungen beschlossen, wirksam erst nach Punkt 18. Punkt 43 ausgewertet. Beschlossen und nicht gebaut: jetzt acht.*

*Fassung 20, geschrieben am 14.8.2026, 06:17 Uhr von Chat 15: `CODE_VERSION` entschieden (Lieferkennzeichen, ausnahmslos hochzaehlen; Schnitt am Fehlen des Feldes) · Ondos Pause der Sammlung eingetragen und Punkt 3 als blockiert gekennzeichnet · **Punkt 43 neu** (Punkt 29 gebaut, nie ausgewertet) · vier Buchfuehrungsfehler des 13.8. geheilt, darunter die Sprachschluesselzahl 211 statt 201 · `pruefe.py` um Abschnitt 4c erweitert. Vier Dokumente vollstaendig gelesen, `beta.html` in Teilen, `OndoControl.html` nicht — die Entscheidung samt Liste steht in `PROJEKT-STATUS.md`, Abschnitt „Der 14. August". Geaendert wurden nur die betroffenen Stellen.*

*Fassung 19, geschrieben am 13.8.2026, 22:20 Uhr von Chat 14: Punkt 42 neu, die rückwirkende Berichtigung als erledigt gefuehrt, Fassungsabschnitt 19 ergaenzt.*

*Fassung 18, geschrieben am 13.8.2026, 16:32 Uhr von Chat 14. **Punkt 41 neu** (Positionsverschiebung, Ursache belegt). **Punkt 6 und Punkt 7 gebaut** — beide lagen seit dem 23.7. beziehungsweise 30.7. beschlossen und ungebaut; damit ist Arbeitsregel L erfüllt und die Zahl der beschlossenen, nicht gebauten Punkte sinkt von sechs auf vier (E, 2, 3, 4). **Punkt 36 um den zweiten und stärkeren Fall erweitert** (Union – Aris, dreimal 45 Minuten, Stand nach 90 Minuten zwischen zwei Quellen strittig) und auf entscheidungsreif gesetzt. Alle sechs Dateien plus `version.json` wurden vor Arbeitsbeginn vollständig gelesen; geändert wurden nur die betroffenen Stellen.*

*Vorige Fassung: Fassung 11, geschrieben am 6.8.2026 von Chat 10, nachmittags: Prüferantworten zum Bericht vom 09:05 Uhr eingetragen, Punkte 26 und 27 neu, Punkt 23 zurückgestellt.*

*Vorige Fassung: Fassung 10, geschrieben am 6.8.2026 von Chat 10. Alle sechs Dateien plus `version.json` wurden vor Arbeitsbeginn vollständig gelesen. Nachgetragen: die drei Entscheidungen vom Abend des 5.8., der Prüflauf vom 6.8., der nachgerechnete Messstand, drei neue Beobachtungen, Punkt F und Punkt 25. **Die Übergabemappe vom 5.8. darf gelöscht werden, sobald Ondo diese Dateien hochgeladen hat — nicht früher.***

*Vorige Fassung: Fassung 9, geschrieben am 5.8.2026 von Chat 8, zusammen mit den Lieferungen v19.7.6 und v19.7.7. Alle sechs Dateien plus `version.json` wurden vor Arbeitsbeginn vollständig gelesen. **Die Übergabemappe vom 4.8. darf erst gelöscht werden, wenn Ondo die Dateien hochgeladen hat.***

*Nächste Aktualisierung: bei der nächsten Entscheidung oder Lieferung — nach Arbeitsregel F sofort, nicht später.*



---

## Backlog-Punkt 84 — abgeschlossene Bauschritte v19.14.0/v19.14.1/v19.14.2/v19.15.0, aus `Ondo-Control-Backlog.md` verschoben (19.9.2026, Fassung 139)

*Wortgleich verschoben nach der stehenden Regel vom 14.9.2026 (`STAND.md`, Wegweiser; Backlog-Regel 3/5):
Jede vollstaendige Begruendung eines bereits gebauten Schritts wandert ins Archiv, im Hauptdokument bleibt
der aktuelle Stand. Anlass: Der Backlog ueberschritt beim Eintragen der Abnahmenachbesserung v19.18.1 die
80.000-Zeichen-Grenze aus Punkt 82 (`pruefe.py` meldete 84.707 Zeichen). **Nichts geloescht, nur verschoben**
— der Pruefer wurde ausdruecklich NICHT aufgeweicht (Fehlerart C6). Die Aussage „Weiterhin offen: Regionalliga
West/Suedwest ..." ist bewusst im Backlog geblieben: sie ist aktueller Stand, keine Geschichte.*

**Rohe ESPN-Antwort mitgeschrieben, `beta.html` v19.14.2 (Auftrag Ondo, 17.9.2026, analog
Backlog-Punkt 64):** Neues Feld `e.espnRoh[]` je `kiProtokoll`-Eintrag, getrennt von
`e.refRoh[]`. Je ESPN-Treffer ein Eintrag mit Datum, dem konkret gefundenen
Scoreboard-Ereignis und der vollständigen Summary-Antwort — nicht überschrieben, sondern
angehängt, wie bei `refRoh`. Bewusst nicht die ganze Scoreboard-Tagesliste gespeichert, nur
das eine gefundene Ereignis (die übrigen Spiele desselben Tages gehören nicht zu diesem Fund).
**Kostenpunkt ehrlich benannt (Art. 14):** Eine echte Summary-Antwort ist 47–404 KB gross
(gemessen an den drei Testantworten aus Schritt 0), weil ESPN dort auch Kader, Wettquoten,
News und Videos mitliefert — gegen die Geräte-Grenze (39.332 MB) bleibt das klein, aber nicht
vernachlässigbar. Reines Mitschreiben, keine Änderung an `refLaufPruefen()`, `refEinigkeit()`,
der 90-Minuten-Formel oder `REF_MIN_LAEUFE`. **Verifiziert:** `node --check` bestanden ·
**12 neue Prüfungen** an den echten, wortgleich herausgeschnittenen Funktionen (kein Nachbau),
gegen die live abgerufene Celje/Slovan-Antwort — beide beteiligten Einträge bekommen je einen
`espnRoh`-Eintrag, ein unbeteiligter Eintrag bleibt unberührt, `e.refRoh` bleibt unverändert,
ein zweiter Fund hängt sich an statt zu überschreiben, ein Wettschein-Posten wird nie
angefasst — alle bestanden. `pruefe.py`: ALLES SAUBER. Keine neuen Sprachschlüssel.

**UEFA-/openfootball-Lücke weiterverfolgt, `beta.html` v19.15.0 (Auftrag Ondo, 17.9.2026):**
Schritt 0 (Live-Recherche) hat bestätigt: ESPN kennt keine deutsche 3. Liga und keine
Regionalliga (`ger.3`/`ger.regionalliga`-Slugs → HTTP 400, live geprüft) — genau die Lücke,
die STAND.md als Grossteil von Ondos Spielen benennt (nicht die UEFA-Qualifikation selbst,
die ESPN bereits abdeckt). Gefunden und live bestätigt: `api.openligadb.de` — offenes CORS
(mit Origin-Header), kein Schlüssel, klares Fertig-Signal (`matchIsFinished`), Halbzeit-/
90-Minuten-Stand sauber getrennt. Elfmeter-/Verlängerungs-Falle am selben Spiel wie bei ESPN
geprüft (Eintracht Norderstedt–St. Pauli): beide Quellen liefern unabhängig denselben Stand
(0:0/0:0/2:3) — echte Kreuzvalidierung. Aktualität bestätigt (Spiele vom Vortag). **Gebaut:**
`openligaShortcutFuer()` (nur die vier live bestätigten Wettbewerbe: 3. Liga, Regionalliga
Nordost/Bayern/Nord), `openligaSaison()`, `openligaErgebnisAus()` (liest OpenLigaDBs
irreführend benanntes „Unknown"-Feld nur dann als echte Verlängerung, wenn es vom
90-Minuten-Stand abweicht oder ein Elfmeterschiessen folgte — sonst als redundanten
Doppeleintrag erkannt, belegt an einem echten Fall ohne Verlängerung), `openligaLauf(ziel,
cache)` — **parallel** zu `espnLauf()`, disjunkte Wettbewerbe. `ergebnisQuelle` um
`'openliga'` erweitert, zählt wie `'espn'` in `refEinigkeit()` (Schwelle 1). **Grenze, ehrlich
benannt (Art. 11):** Regionalliga West und Südwest sind bei OpenLigaDB für die laufende Saison
NICHT auffindbar (mehrere Kürzel probiert, 0 Spiele) — bleiben ausserhalb der Slug-Tabelle,
kein Raten. match.uefa.com und openfootball „internationals" bleiben wie oben beschrieben
ausgeschieden — für diese beiden konkreten Quellen wurde keine Ersatzquelle gesucht, da Ondos
Auftrag auf die tatsächliche Wettbewerbslücke zielte, nicht auf einen Quelle-für-Quelle-Ersatz.
**Verifiziert:** `node --check` bestanden · **22 neue Prüfungen** an den echten, wortgleich
herausgeschnittenen Funktionen gegen live abgerufene OpenLigaDB-Antworten (Slug-Erkennung,
Saisonrechnung, fünf echte DFB-Pokal-Elfmeterfälle, der volle `openligaLauf()`-Weg,
`ergebnisQuelleAus`/`refEinigkeit` für `'openliga'`) — alle bestanden, die 44 bereits
bestehenden ESPN-Prüfungen erneut gegenkontrolliert, unverändert korrekt. `pruefe.py`: ALLES
SAUBER. Keine neuen Sprachschlüssel.

**Verifiziert (v19.14.0):** `node --check` bestanden · **30 Prüfungen** an den echten,
wortgleich aus `beta.html` herausgeschnittenen Funktionen (kein Nachbau), gegen fünf live
abgerufene ESPN-Antworten, inkl. Kreuzvalidierung gegen den bereits extern belegten
Celje/Slovan-Fall (STAND.md, elfte Fehlerart) und den vollständigen Weg für den Elfmeter-Fall
— alle bestanden. `pruefe.py`: ALLES SAUBER.
**Verifiziert (v19.14.1, Rücknahme):** `node --check` bestanden · **10 weitere Prüfungen** an
`refEinigkeit()`/`ergebnisQuelleAus()` im Wortlaut — ein ESPN-Lauf allein weiterhin
„einstimmig" · ein einzelner KI-Lauf allein jetzt wieder „zuwenig" · zwei KI-Läufe allein
weiterhin „zuwenig" · drei KI-Läufe mit 2-von-3-Übereinstimmung → „zweivondrei" mit
Mehrheitswert · drei verschiedene KI-Läufe → „uneinig" (Celje/Sabah-Schutz wiederhergestellt)
· ein gemischter Fall (ESPN+KI) bleibt bei Schwelle 1 · der volle ESPN-Weg (Celje/Slovan,
Elfmeter-Fall) erneut gegenkontrolliert, unverändert korrekt — alle bestanden, zusammen mit
den 30 Prüfungen aus v19.14.0 erneut ausgeführt. `pruefe.py`: ALLES SAUBER. Keine neuen
Sprachschlüssel. Bewährung im echten Betrieb steht aus (Stabilitätsregel).


---

## Backlog-Punkt 84 — abgeschlossener Bauschritt v19.17.0 (ESPN-Sammelautomatik + gehaertete Zuordnung), aus `Ondo-Control-Backlog.md` verschoben (19.9.2026, Fassung 139)

*Wortgleich verschoben, gleicher Anlass und gleiche Regel wie beim Abschnitt darueber. Die erzaehlende
Fassung derselben Lieferung steht zusaetzlich in `CHRONIK-2026-09.md`. Nichts geloescht, nur verschoben.*

**ESPN-Sammelautomatik + gehärtete Zuordnung, `beta.html` v19.17.0 (Auftrag Ondo, 18.9.2026):**

**Schritt 0 (Live-Verifikation, vor jedem Bau durchgeführt):**
1. ESPN-Discovery-Endpunkt gefunden und live abgerufen: `sports.core.api.espn.com/v2/sports/
   soccer/leagues?limit=1000` — 219 tatsächlich bei ESPN geführte Liga-Slugs, kein Raten auf
   Vorrat.
2. `soccer/all/scoreboard` live geprüft (mehrere Tage, u. a. 16.8.2025): liefert **kein**
   vollständiges „alle Wettbewerbe"-Bild — harte Obergrenze von 100 Ereignissen ohne
   Seitennummerierung, deutliche US-Schlagseite (MLS, Liga MX, US-Unterligen), deutsche
   Bundesliga-Spiele desselben Tages fehlten komplett, obwohl sie stattfanden. **FALL B**: dieser
   Sammelendpunkt ersetzt die Slug-für-Slug-Abfrage nicht.
3. **59 Slugs** zusammengestellt: 16-Länder-STUFEN-Bereich gegen die Discovery-Liste geprüft,
   UEFA-Hauptwettbewerbe + Qualifikation, „Länderspiele" aus `skripte/schiri-ergebnisse-holen.js`s
   `API_FOOTBALL_LIGEN`-Kommentarblock abgeleitet (nicht neu erfunden, wie beauftragt), die 12
   genannten Stufe-2-Wettbewerbe, Stufe-3-Vereinstestspiele. **Alle 59 live gegen echte
   `scoreboard`-Antworten geprüft** (20250906 Länderspielfenster, 20250913 normales
   Ligawochenende) — alle 59 lieferten HTTP 200.
4. **Lücken, ehrlich benannt (Art. 11):** Schweiz, Tschechien, Polen, Kroatien komplett ohne
   ESPN-Slug. Portugal/Belgien nur 1. Liga (kein `por.2`/`bel.2` im Discovery-Katalog).
   Österreich/Türkei/Griechenland nur 1. Liga (keine 2. Liga, kein Pokal-Slug auffindbar).
   Schottland ohne eindeutigen „Scottish Cup"-Slug (nur `sco.tennents`/`sco.cis`, historische
   Sponsorennamen des Liga-Pokals). Keine eigene Asian-Cup-Qualifikation gefunden. Von den 12
   Stufe-2-Wettbewerben fehlen Finnland, Irland, Island, Südkorea komplett. Ein nicht
   abgedeckter Wettbewerb fällt wie bisher ohne Zeitverlust an den KI-Notnagel.

**Gebaut:**
- **`skripte/espn-ergebnisse-holen.js` + `.github/workflows/espn-ergebnisse.yml` +
  `daten/espn-ergebnisse/`** — ganz getrennt von `schiri-ergebnisse`/`daten/schiri-ergebnisse/`
  (Ondos ausdrückliche Vorgabe, nicht vermischen). Modelliert auf dem bestehenden Muster, aber
  eigenständig: iteriert **sequenziell** (kein grosses `Promise.all` über Dutzende Abfragen, kein
  Retry-Sturm) über die 59 verifizierten Slugs, holt „gestern"+„heute" (UTC). Rechnet den
  90-Minuten-Stand exakt nach der in `espnLauf()` verifizierten Formel
  (`linescores[0]+linescores[1]`, elfmeter-/verlängerungssicher) — **keine neuen Elfmeterfelder**
  (`elfmeterGespielt`/`elfmeter`), wie ausdrücklich verlangt. Schema:
  `providerEventId` (Primärschlüssel), `wettbewerbSlug`, `wettbewerb`, `datum`, `anpfiff`, `heim`,
  `gast`, `torHeim`, `torGast`, `halbzeit`, `verlaengerung`, `status`, `quelle`, `fetchedAt`.
  Merge-Regel: `fetchedAt` wird beim Erstfund gesetzt und danach **nie** verändert; ein
  unvollständiger Folgefund überschreibt eine bestehende gute Zeile **nie**; eine echte Korrektur
  (gleiche `providerEventId`, geänderter Stand) wird übernommen, `fetchedAt` bleibt dabei der
  Erstfund-Zeitpunkt. Cron-Zeiten (08:00 + 23:30 UTC) bewusst identisch zur bestehenden
  Schiri-Automatik übernommen — dieselbe, bereits begründete Zeitwahl, nicht neu erfunden.
  Committet nur bei echtem Diff, wie beim Vorbild. Die App schreibt weiterhin **nicht** ins
  Repository (Ondos Entscheidung vom 13.9.2026, Backlog-Punkt 81, unverändert gültig) — nur
  GitHub Actions aktualisiert die Ergebnisdateien.
- **`strukturAbgleich()` gehärtet:** sammelt jetzt **alle** passenden Kandidaten statt beim
  ersten Treffer abzubrechen. Genau ein Kandidat → wie bisher übernommen. Mehr als einer → neuer
  Zustand **„mehrdeutig"** — kein Raten, welcher Kandidat richtig ist, das Spiel bleibt ungelöst
  und fällt normal an die nächste Quelle/den KI-Notnagel weiter. Bewusst unterschieden von
  `refEinigkeit()`s „uneinig" (mehrere **widersprechende Schiedsrichter-Läufe** desselben Spiels
  über mehrere Runden) — „mehrdeutig" sind mehrere **Kandidaten einer einzigen strukturierten
  Quelle** für dasselbe Spiel in einem einzigen Abgleich. Rückwärtskompatibel: Rückgabe bleibt
  ein Array, die Mehrdeutig-Liste hängt zusätzlich als `.mehrdeutig`-Eigenschaft daran — kein
  bestehender Aufrufer muss sie lesen.
- **`espnArchivLesen(ziel)`**, modelliert direkt auf `footballDataArchivLesen()`: liest
  `daten/espn-ergebnisse/JJJJ-MM.json` über `raw.githubusercontent.com`, gleicht über die
  gehärtete `strukturAbgleich()` ab, setzt die Fund-Quelle auf die menschlich öffnbare
  GitHub-Seite der zuständigen Monatsdatei.
- **Kaskade in `rundeLaufen()` erweitert:** ESPN-Archiv → Live-ESPN → OpenLigaDB → KI-Notnagel.
  Ein eindeutiger Archivtreffer erspart für genau dieses Spiel die Live-ESPN-Abfrage
  (`espnLauf()` bekommt nur noch die vom Archiv nicht gelösten Spiele) — kein Spiel wird doppelt
  bei ESPN angefragt, keins geht verloren.

**Unverändert, wie beauftragt:** `REF_MIN_LAEUFE`, `refEinigkeit()`, STUFEN selbst, die
90-Minuten-plus-Nachspielzeit-Definition, die bestehende Verlängerungsbehandlung, der Ausschluss
von Elfmeterschiessen aus dem Messwert, `espnLauf()`/`openligaLauf()`/`ergebnisQuelleAus()`.

**Verifiziert:** `node --check` bestanden · **14 neue Prüfungen** an `strukturAbgleich()`/
`espnArchivLesen()` (wortgleich herausgeschnitten, kein Nachbau) · **13 neue Prüfungen** an
`skripte/espn-ergebnisse-holen.js` gegen eine live abgerufene, echte ESPN-Summary-Antwort
(derselbe Norderstedt–St.-Pauli-Elfmeterfall wie in `STAND.md`, elfte Fehlerart) · **13 neue
Prüfungen** an der vollständigen Kaskade (isoliert mit instrumentierten Ersatzfunktionen für
Netz/KI, echter, wortgleich herausgeschnittener Orchestrierungscode) — Reihenfolge, Dedup gegen
Doppelabfrage, kein Spielverlust bei gemischten Fällen, weiterhin drei KI-Läufe bei leerem
Strukturtreffer — insgesamt 40 neue Prüfungen, alle bestanden. Die 74 bereits bestehenden
ESPN-/OpenLigaDB-Prüfungen unverändert, da `espnLauf()`/`openligaLauf()`/`ergebnisQuelleAus()`/
`refEinigkeit()` in dieser Lieferung nicht angefasst wurden. `pruefe.py`: ALLES SAUBER. Keine
neuen Sprachschlüssel.


---

## Backlog-Punkt 84 — abgeschlossene Abnahmenachbesserung v19.18.1 (C1/C2/C3/C4), aus `Ondo-Control-Backlog.md` verschoben (19.9.2026, Sammel-Nachbesserung Buchführung v19.18.3, Fassung 143)

*Wortgleich verschoben, gleicher Anlass und gleiche Regel wie bei den bereits am 19.9.2026
verschobenen Abschnitten zu v19.14.0-v19.15.0 und v19.17.0: Der Backlog stand bei 79.863 von
80.000 Zeichen (Punkt 82), nur noch 137 Zeichen Luft — zu knapp fuer die naechste Lieferung.
Dieser Block war zudem laengst durch v19.18.2 (D1/D2) und v19.18.3 (F1-F4) ueberholt, und die
Statuszeile bei Punkt 84 behauptete bereits (faelschlich), seine Geschichte stehe im Archiv.
Nichts geloescht, nur verschoben - der Pruefer wurde NICHT aufgeweicht (Fehlerart C6).*

**🔴 GEZIELTE ABNAHMENACHBESSERUNG 19.9.2026, `beta.html` v19.18.1 (Auftrag Ondo nach seiner
Abnahmeprüfung von v19.18.0).** Ausdrücklich **keine** neue Architekturrunde — A1, A2, B0, B1,
B5 und B6 sind nicht erneut umgebaut worden, die kompakte ESPN-Archivstruktur nicht neu
entworfen, keine neue Quelle angeschlossen, keine neuen Elfmeterfelder. Drei funktionale Punkte
plus Dokumentationskorrekturen:

- **C1 — zwei generische Serie-A/B-Regeln entfernt, wegen eines REAL BELEGTEN Fehlmatchs.** Die
  bare-Regeln `/serie\s*a\b/` → `ita.1` und `/serie\s*b\b/` → `ita.2` widersprachen der eigenen
  Negativlisten-Disziplin. **Der Beleg, nicht nur ein Risiko:** In Ondos echtem Export
  (`ondo-control-messdaten-2026-09-17.json`) steht unter dem blanken Wettbewerbsnamen „Serie B"
  das Spiel **Grêmio Novorizontino – Avaí FC (5.9.2026)** — ein brasilianisches Spiel, das die
  alte Regel nach Italien (`ita.2`) geschickt hätte. Derselbe Fehlertyp wie zuvor bei „Primera
  División". „Serie A" ist in Ondos Daten zwar durchgängig italienisch (6 Spiele), der Name
  selbst bleibt aber länderübergreifend mehrdeutig (Brasilien führt ebenfalls eine Serie A) und
  bekommt deshalb nach demselben Maßstab ebenfalls keine ratende Regel mehr. Die expliziten
  Brasilien-Regeln bleiben unverändert und vorrangig. **Keine Ersatzregel für Italien gebaut** —
  im realen Bestand existiert keine länderspezifische italienische Schreibweise, an der sich
  eine enge Regel belegen ließe (Art. 11, nicht ausgedacht).
  **🔴 Bewusste Verringerung der LIVE-Slug-Abdeckung, und was sie NICHT bedeutet:** Frisch
  maschinell gemessen gegen alle 56 echten Wettbewerbsnamen: **vorher 31 von 56, jetzt 29 von
  56.** Genau zwei Zuordnungen haben sich geändert, beide Serie A/B. **Diese Zahl misst
  ausschließlich `espnSlugFuer()` im LIVE-ESPN-FALLBACK — nicht die gesamte ESPN-Abdeckung des
  Systems.** Der reale Gesamtweg lautet: **ESPN-Archiv zuerst** (`espnArchivLesen()`, Zuordnung
  über Datum + Heimteam + Gastteam, ganz **ohne** `espnSlugFuer()`) → nur bei keinem eindeutigen
  Archivtreffer Live-ESPN → danach OpenLigaDB → KI-Notnagel. **Der Rückgang ist eine bewusste
  Sicherheitsverschärfung** (lieber keinen Slug raten als ein Spiel still in der falschen Liga
  suchen) **und verschlechtert die vorgelagerte Archivsuche NICHT** — praktisch belegt an einem
  echten Datensatz der realen Monatsdatei: „Danish Superliga" bekommt von `espnSlugFuer()`
  keinen Slug, der eindeutige Archivtreffer funktioniert trotzdem.
  **Weiterhin nicht aufgelöst (27 von 56):** 1. Lig · 1. Liga · Besta deild karla · Bundesliga ·
  Championship · Dänemark Superliga · Dänische Superligaen · EFL Cup · Finnland Veikkausliiga ·
  Irland Premier Division · Island - Premier · Island Besta deild karla · League of Ireland
  Premier Division · MLS Next Pro · Premier Division (Irland) · Premiership · Primera División ·
  Regionalliga Bayern · Saarland-Liga · **Serie A · Serie B** (neu) · Super League · Superliga ·
  UEFA Super Cup · UEFA Women's Champions League · Uruguay Segunda División · ÖFB-Cup.
  **NICHT ausgeweitet auf die Freundschaftsspiel-Regeln** (`fifa.friendly`/`club.friendly`):
  Dort besteht ein **theoretisches, NICHT belegtes Restrisiko** — in Ondos echtem Export ist
  kein einziger Fehlmatch belegt (20 „Freundschaftsspiel", 18 „Testspiel", 10
  „Vereins-Freundschaftsspiele" — alle Klubspiele). Ausdrücklich ein Restrisiko, kein gefundener
  Fehler; auf Verdacht wird nichts umgebaut.
- **C2 — `providerEventId` in die Archiv-Beweiskette.** `espnArchivLesen()` übernimmt die
  `providerEventId` direkt aus dem konkret gefundenen Rohdatensatz, `espnRohSchreiben()` schreibt
  sie in den `e.espnRoh`-Eintrag. **Das Problem, belegt:** Die URL zeigte nur auf die
  Monatsdatei — nach dem ersten echten Actions-Lauf liegen dort bereits **36 Datensätze**;
  welcher tatsächlich verwendet wurde, war im Nachhinein nicht mehr bestimmbar, genau das soll
  die Beweiskette aber leisten. Keine doppelte Speicherung ganzer Archivdatensätze, nur die
  eindeutige ID zusätzlich zur bereits vorhandenen kompakten `beleg`-Evidence. Der Live-Fall und
  `espnLauf()` bleiben wortgleich unverändert.
- **C3 — `strukturAbgleich()` liest wieder BEIDE Schemata.** Seit v19.18.0 las die Funktion nur
  noch `providerCompetitionName`. Die älteren Strukturproduzenten `apiFootballLauf()`,
  `footballDataLauf()` und `footballDataArchivLesen()` erzeugen aber unverändert `wettbewerb` —
  sie sind derzeit teils nicht aktiv, bleiben aber bewusst im Code und sollen bei Reaktivierung
  funktionieren. Ihr eigener Wettbewerbsname wäre beim normalen Treffer durch den Rückfall auf
  `p.wettbewerb` überdeckt und in der **Mehrdeutig-Liste sogar ersatzlos leer** geworden. Neuer
  gemeinsamer lokaler Leser `wettbewerbAus()` (neues Schema hat Vorrang), keine Umbenennung der
  alten Produzenten, kein Alias im gespeicherten ESPN-Datensatz. `x.status==='FT'`,
  `kickoffUtc` und `providerCompetitionSlug` unverändert behandelt. *Die frühere Begründung im
  Code („einzige Lesestelle, kein externer Leser zu schützen") war falsch — der damalige `grep`
  suchte die Lesestellen, nicht die Produzentenseite; im Code berichtigt statt überschrieben.*
- **C4 — Dokumentation an den inzwischen realen Betriebsdaten berichtigt:** falscher
  Cron-Kommentar im ESPN-Skript (behauptete „identisch zur bestehenden Automatik, 08:00 + 23:30
  UTC"; tatsächlich seit B5 entzerrt auf ESPN 08:25/23:55, Schiri 08:00/23:30, gemeinsame
  `concurrency`-Gruppe) · „59 Slugs × 2 Tage" → **58** an der Kosten-/Laufzeitstelle · erster
  echter Actions-Lauf · reale Dateigröße. **An den Workflow-Zeiten selbst ist nichts geändert.**

---

## Punkt 85 — vollstaendig aus `Ondo-Control-Backlog.md` verschoben (23.9.2026, Fassung 144)

*Grund: Der Punkt ist GEBAUT und traegt keine Bewaehrungs-Einschraenkung mehr - nach Regel 4 des Backlogs also erledigt und von Code selbstaendig zu archivieren. `pruefe.py` verlangt ausserdem, dass eine Punktnummer NICHT in beiden Dateien steht; ein im Backlog stehen gelassener Kopf waere deshalb ein Fehler gewesen (eigener Fund im pruefe.py-Lauf). Nichts geloescht, nur verschoben (Regel 3).*

**85. Messdaten-Export: rekursive, schemabasierte Positivprojektion** · *Fund und Auftrag Ondo,
18.9.2026, „am Code bestätigt": ein echtes Gerät stiess über `kiProtokoll[].espnRoh[]`
(Backlog-Punkt 84, v19.14.2) auf `messGeheimFund()` und blockierte den gesamten Messdaten-Export
· gebaut am selben Tag · Nachbesserung nach Gegenprüfung ChatGPT, Auftrag Ondo 18.9.2026
(v19.18.0)* · **Status: 🔴 GEBAUT 18.9.2026, `beta.html` v19.16.0 — Nachbesserung 18.9.2026,
`beta.html` v19.18.0: maschinelles Audit gegen Ondos echten Export (505 kiProtokoll-Einträge,
20 mit aera:'v18') fand eine Lücke — `tipp`/`quote` fehlten in `MESS_KI_FELDER`, alle 20
v18-Einträge verloren dadurch ihren inhaltlichen Kern, jetzt ergänzt. `MESS_KONS_KOPF_FELDER =
['sonnet','flash']` ersetzt die offene `Object.keys(bericht)`-Iteration in
`messAntwortkonsistenzProjekt()` — ein unbekannter Kopf-Schlüssel (Objekt oder primitiver Wert)
wird jetzt übersprungen statt durchgereicht. Einzelheiten: `STAND.md`, Abschnitt „Versionen".**

**Kosten der Nachbesserung (Arbeitsregel G):** Kein Geld, keine Laufzeitkosten — reines Audit
und zwei ergänzte Feldlisten, kein neuer Netzwerkaufruf, `state` selbst unangetastet.

**Das Problem, belegt (Backlog-Punkt 44, 14.8.2026):** `messDatenBauen()` kopierte je
`MESS_FELDER`-Eintrag bisher `raus[f]=state[f]` — vollständig, ungeprüft in die Tiefe.
`MESS_FELDER` war damit nur ein Schutz auf der **obersten** Ebene, kein Schutz innerhalb eines
schon erlaubten Feldes. Ein später hinzugefügtes Feld **innerhalb** von `kiProtokoll` (hier:
`espnRoh`) kam dadurch ungeprüft mit — exakt der Fehlertyp, den die Positivliste auf oberster
Ebene verhindern soll, nur eine Ebene tiefer.

**Gebaut:** Jede Stelle, an der ein `state`-Feld ein Objekt oder ein Array von Objekten ist,
bekommt eine eigene, ausdrückliche Feldliste (`MESS_KI_FELDER`, `MESS_MARKT_FELDER`,
`MESS_MARKT_FALT_FELDER`, `MESS_BET_FELDER`, `MESS_REGELN_FELDER`, `MESS_KORREKTURF_FELDER`,
`MESS_TRAIN_PROT_FELDER`, `MESS_TRAIN_SPIEL_FELDER`, `MESS_KONS_SPIEL_FELDER`,
`MESS_KONS_GEHIRN_FELDER`), aus dem tatsächlichen Code ausgezählt (Arbeitsregel H — jede
Zuweisungs- und Lesestelle an einem `kiProtokoll`-/`bets`-/`trainingsraum`-/
`antwortkonsistenz`-Eintrag durchsucht). `MESS_PROJEKTOREN` ordnet jedem `MESS_FELDER`-Eintrag
seinen Projektor zu, bewusst **ohne** Rückfall auf einen rohen Kopiervorgang — ein Feld ohne
Projektor wird beim Bauen übersprungen statt roh durchgereicht.

**Ondos eigene, nicht delegierte Entscheidung:** `refRoh` und `espnRoh` bleiben **bewusst aussen
vor** — beide bleiben vollständig in IndexedDB und in der normalen Sicherung erhalten, der
normale Sicherungsweg (`datenSichern`/`datenLaden`) ist davon nicht betroffen. **Keine Ausnahme
für `contentKey` oder ein anderes Einzelfeld in `MESS_VERBOTEN` eingetragen** — `MESS_VERBOTEN`
und `messGeheimFund()` bleiben wortgleich unverändert als zweite, unabhängige Stufe stehen; diese
Projektion ersetzt sie nicht, sie sorgt nur dafür, dass ein `espnRoh`-artiger Fall sie künftig
gar nicht erst erreicht.

**Verifiziert:** `node --check` bestanden · **29 neue Prüfungen** an den echten, wortgleich aus
`beta.html` herausgeschnittenen Funktionen (kein Nachbau) — unbekanntes Feld auf jeder Ebene
injiziert (Top-Level, `kiProtokoll`-Eintrag, `maerkte[]`, `fAlt`, `bets`, `regeln`, `korrekturF`,
`trainingsraumProtokoll` inkl. dessen `maerkte[]`, `trainingsraumSpiele`,
`antwortkonsistenzBericht` inkl. `proSpiel[]`) → keines davon im Export · der ursprüngliche
Fehlerfall (`espnRoh` mit `contentKey`) exakt nachgebaut → `messGeheimFund()` meldet jetzt
nichts mehr, der Export gelingt · alle erlaubten Felder bleiben inhaltlich vollständig erhalten
(kein Datenverlust) · ein v18-Alteintrag ohne v19-Zusatzfelder läuft ohne Absturz durch ·
`datenSichern()`/`datenLaden()` unverändert auf ganz `state` geprüft · `messGeheimFund()`
erkennt weiterhin einen echten Schlüsselwert (Stufe 2 unabhängig wirksam) — alle 29 bestanden.
`pruefe.py`: ALLES SAUBER. Keine neuen Sprachschlüssel. Kein Schnitt in der Messreihe — reine
Exportlogik, `state` selbst unangetastet.

**Kosten (Arbeitsregel G):** Kein Geld, keine Laufzeitkosten — reine, lokale Rechenlogik beim
Erzeugen des Exporttexts/der Exportdatei, kein zusätzlicher Netzwerkaufruf.

---

## Backlog-Punkt 86 — Bau- und Begründungsgeschichte v19.19.0, aus `Ondo-Control-Backlog.md` verschoben (24.9.2026, Nachbesserung v19.19.1, Fassung 145)

*Wortgleich verschoben, nichts umformuliert (Regel 3). Eine Aussage darin ist seit v19.19.1
berichtigt: „Kein zusätzlicher Bedienschritt (Abschnitt 15b)" beim Fortsetzen — richtig ist ein
zusätzlicher Klick, aber nur nach einer Unterbrechung (Ondo, 24.9.2026). Der aktuelle Stand
steht im Backlog bei Punkt 86.*

**Die drei bestätigten Ursachen (frisch am Code nachgeprüft, nicht aus der Übergabe übernommen):**
1. `ergebnissePruefen()` setzte beim Start `state.pruefListe=[]` — **jeder** neue Prüflauf
   vernichtete jeden bereits gefundenen, noch nicht bearbeiteten Vorschlag.
2. Der Laufzustand hing ausschliesslich am DOM-Knopf (`btn.disabled`); `render()` erzeugt bei
   jedem Reiterwechsel einen neuen, freien Knopf — ein zweiter, paralleler Lauf war möglich.
3. Die Zuordnung Spiel↔Ergebnis lief über freie Namen (`normName` + gegenseitiges `indexOf`).
   Am echten Bestand des 12.9.2026 löste diese Regel **1 von 5** Problemfällen. Dazu kam:
   `footballDataArchivLesen()` war seit dem ESPN-Umbau als „NICHT AUFGERUFEN" markiert, obwohl
   `daten/schiri-ergebnisse/2026-09.json` alle zehn gesuchten Spiele enthält — und das
   ESPN-Archiv für den 12.9.2026 **null** Spiele führt. Genau diese Lücke schickte zehn bereits
   vorhandene Ergebnisse in den KI-Notnagel.

**Gebaut:** neue Kaskade (ESPN-Archiv → Live-ESPN + OpenLigaDB → football-data-Archiv sekundär →
KI nur für den Rest), Monatsdatei-Cache je Lauf auch für `espnArchivLesen()`, KI-Notnagel je
Spiel mit eigenem Ein-Spiel-Auftragstext, persistente `state.pruefJobs`/`state.pruefRun`/
`state.vorhersageRun`, `checkpointSave()` als geordnete, awaitbare Speicherbarriere,
Spieltag-Snapshot und Anstoß-Schutz im Vorhersage-Lauf, idempotente Eintrags-IDs
(`runId + gehirn + fixtureId`), kanonische `fixtureId` mit `providerIds` und der dreistufige
Resolver. Alles Weitere steht in `STAND.md`, Abschnitt „Versionen" und in
`Ondo-Core-Architektur.md`, Abschnitt 1e (Punkt 45 — hier nicht wiederholt).

**Was ausdrücklich NICHT geändert wurde:** Vorhersagealgorithmen, gespeicherte
Wahrscheinlichkeiten, Kalibrierungsformeln, Brier-Score, Marktdefinitionen, `marktUrteil()`,
bestehende bewertete Messdaten, bestehende Endstände, `STUFEN`, die Auswahl der Spiele für neue
Vorhersagen, Wett-/Finanzlogik, API-Schlüssel, `OndoControl.html`, die Auftragstexte beider
Vorhersage-Gehirne, die Marktlage-Abfrage, die Websuche-Obergrenzen und **Ondos
Drei-Läufe-/2-von-3-Regel**. Kein automatisches Übernehmen gefundener Endstände —
Ondo behält die letzte Kontrolle. **Kein Schnitt in der Messreihe:** die `fixtureId` ist eine
rein zusätzliche Identitätsreferenz an **neuen** Einträgen, bestehende bewertete Einträge
bleiben byte-identisch (eigener Test M).

**Bekannte Restgrenzen, offen benannt:**
- **Stufe 3 bleibt ein begründeter Verdacht, kein Beweis.** Eine falsch gepaarte Spielliste mit
  richtigem Anker, gleichem Wettbewerb und gleicher Zeit (Beispiel: Ondo „AJ Auxerre – Paris SG"
  gegen Quelle „AJ Auxerre – OGC Nice") erzeugt einen Vorschlag. Er ist sichtbar als Stufe 3
  gekennzeichnet, zeigt **beide** vollständigen Paarungen und bindet vor Ondos „Übernehmen"
  **nichts** (im Test Q(f)–(j) belegt). Die Absicherung ist die Kennzeichnung plus Ondos Klick.
- **Dünner Tagesbestand schwächt Stufe 2.** Die Eindeutigkeit wird an der tatsächlichen
  Kandidatenmenge des Tages geprüft. Enthält eine Quelle für einen Tag nur ein einziges Spiel,
  ist jede Paarung trivial eindeutig. Im echten Archiv stehen für den 12.9.2026 47 Spiele.
- **Ein einmal abgeschickter Modellaufruf**, den das Betriebssystem genau zwischen Antwort und
  Speichern zerstört, kann einmalig wiederholt werden. Der ganze Lauf wird dadurch nicht
  wiederholt (Auftrag Abschnitt 6, ausdrücklich zugelassen).
- **Fortsetzen geschieht auf Klick, nicht von selbst.** Ein unterbrochener Lauf wird beim Start
  erkannt und **sichtbar** als fortsetzbar ausgewiesen; der nächste Klick auf denselben Knopf
  macht beim ersten offenen Schritt weiter, ohne einen bereits bezahlten Aufruf zu wiederholen.
  Begründung: Ein Lauf kostet echte Modellaufrufe (Arbeitsregel G); ein Selbststart beim blossen
  Zurückwechseln in die App könnte diese Kosten auslösen, während Ondo nur kurz hineinschaut.
  Abschnitt 7 des Auftrags lässt genau das zu („wieder aufgenommen **oder** sauber als
  fortsetzbar erkannt"). **Kein zusätzlicher Bedienschritt** (Abschnitt 15b).
- **`MAXR` bleibt 6.** Für diese Zahl gibt es **keine** dokumentierte Ondo-Entscheidung
  (maschinell in `STAND.md`, Backlog, `Blueprint.md`, `Ondo-Core-Architektur.md`, Chronik und
  `BACKLOG-ARCHIV.md` gesucht: kein einziger Treffer) — sie ist eine reine Code-Konstante und
  wurde deshalb nicht angefasst, sondern nur seltener ausgereizt.

**Kosten (Arbeitsregel G):** Kein Geld für den Umbau. Im Betrieb **sinkt** die Nutzung, weil
Spiele mit vorhandenem strukturiertem Ergebnis gar kein Modell mehr erreichen; sie **steigt**
nur dort, wo viele Spiele ungelöst bleiben (drei Aufrufe je Spiel statt drei je Stapel von bis
zu fünf). Gemessen im Test: zehn echte Spiele vom 12.9.2026 → **0** Modellaufrufe; zwei
ungelöste Testspiele → **6** Aufrufe. Keine geschätzten Euro-Beträge.

---

## Backlog-Punkt 86 — überholte Restgrenze, aus `Ondo-Control-Backlog.md` verschoben (24.9.2026, v19.19.2, Fassung 146)

*Wortgleich, Regel 3. Für kritische Checkpoints mit v19.19.2 behoben (Auftrag Ondo 24.9.2026);
für das normale `save()` gilt der beschriebene Rückfall bewusst weiter.*

- Unverändert und nicht Teil dieses Auftrags: `speicherSchreiben()` fällt bei einem
  IndexedDB-Fehler auf `localStorage` zurück, `speicherLesen()` liest zuerst IndexedDB. Gelänge
  nur der Rückfall, läse ein Neustart den älteren IndexedDB-Stand. Bei Ondos Datenmenge
  (über 2,7 MB) scheitert `localStorage` erfahrungsgemäß ohnehin — nicht nachgestellt, nur
  benannt (Art. 11).

---

## Backlog-Punkt 87 — Bau- und Begründungsgeschichte (26.9.2026, Fassung 147)

**Fund:** Beim Prüflauf am 26.9.2026 lagen alle acht Nations-League-Spiele vom 25.9.2026 bereits im echten ESPN-Monatsarchiv. Der bisherige Resolver löste denselben Fall trotzdem nur **2 von 8**, beide über Stufe 3. Ursache: `fxTokens()`/`fxAufloesen()` vergleichen normalisierte Wortlisten; deutsche Ländernamen aus Ondos Spielliste (z. B. „Schweden", „Italien") teilen mit den englischen ESPN-Namen („Sweden", „Italy") keinen Token. Das ist ein belegter Mechanismus, keine Behauptung über jeden künftigen Länderspieltag.

**Bauweise:** Keine gepflegte Länder-Alias-Tabelle. `beta.html` enthält nur die standardisierten ISO-3166-1-Alpha-2-Codes; `Intl.DisplayNames` erzeugt zur Laufzeit deutsche und englische Regionsnamen und führt sie auf denselben Code. Der Zusatzpfad greift nur, wenn beide Teams auf beiden Seiten als ISO-Länder erkannt werden. Damit bleiben Vereinsduelle unverändert im bisherigen Tokenresolver. England, Schottland, Wales, Nordirland und Kosovo liegen bewusst außerhalb dieses ISO-Wegs und laufen weiter über die bestehende Resolverlogik. Stufe 3 selbst wurde nicht verändert.

**Verifiziert:** Gegen exakt dasselbe ESPN-Archiv vom 25.9.2026: alte v19.19.2 **2/8, beide Stufe 3**; neue v19.20.0 **7/8, alle Stufe 1**. Georgien–Nordirland bleibt bewusst ungelöst über den neuen ISO-Weg. Bestehende Resolver-Regressionen einschließlich des Schutzes gegen den real belegten Serie-A/B-Fehlmatch bleiben Bestandteil der Gesamttests.

**Kosten (Arbeitsregel G):** Kein neuer Dienst, keine zusätzliche API und keine zusätzliche Netzabfrage. Im belegten Fall sinken die Kosten, weil bereits archivierte Ergebnisse nicht mehr unnötig bis zum KI-Notnagel durchfallen.

---

## Backlog-Punkt 88 — Bau- und Begründungsgeschichte (26.9.2026, Fassung 147)

**Fund im eigenen Schritt-0-Check:** Arbeitsregel N und der echte Code widersprachen sich. Nach der Kontingentprüfung setzte `geminiCall()` bedingungslos `modellProblem=true`; dadurch galt jeder andere Gemini-Fehler als Anlass für einen Modellwechsel (bis zu vier Versuche, bei starker Liste anschließend möglicher Flash-Rückfall). Zusätzlich verwandelte `stufeHolen()` jeden Fehler mit `.catch(function(){ return []; })` in eine scheinbar erfolgreiche leere Stufe.

**Entscheidung Ondo:** Unbekannte Modellfehler müssen sichtbar als unklar anhalten. Automatischer Modellwechsel bleibt nur für ausdrücklich klassifizierte Überlastung (503 / `high demand` / `overloaded` / `try again`) zulässig. Kontingent bleibt der bestehende Sofort-Stopp. Der bestehende Fall „kein stärkeres Modell für diesen Schlüssel vorhanden → Flash" bleibt unverändert, weil er kein Fehlerfall, sondern fehlende Konfiguration ist. Netzwerk-, Modell- und unlesbare JSON-Fehler in `stufeHolen()` werden nach oben gereicht; `spielListeHolen()` startet danach keine weitere Stufe. Eine echte erfolgreiche `{spiele:[]}`-Antwort bleibt die einzige Bedeutung von `[]`.

**Bewusster Trade-off:** Ein einzelner vorübergehender Fehler in einer Stufe verhindert damit den gesamten Spiellistenlauf dieses Versuchs. Das ist absichtlich strenger als vorher und verlangt einen manuellen neuen Versuch — sichtbar statt versteckt.

**Ausdrücklich unangetastet:** Die stillen `catch(... return [])`-Kaskaden von ESPN, OpenLigaDB, den aktuell abgeschalteten `apiFootballLauf()`/`footballDataLauf()` und `gLadeModelle()`. Dort bedeutet ein leerer Rückfall bewusst „nächste Quelle/nächster Weg", nicht Verlust einer bereits als erfolgreich dargestellten Spiellistenstufe.

**Verifiziert:** Simulierter unbekannter Gemini-Fehler → genau ein Request, `_unklar`, kein Modellwechsel. Kontingent → genau ein Request. Bekannte Überlastung → nächstes Modell weiterhin zulässig. Simulierter unbekannter Spiellistenfehler, kaputtes JSON und Netzwerkfehler → kein `[]`, keine nächste Stufe; erfolgreiche `{spiele:[]}`-Antwort → weiterhin echte leere Liste.

**Kosten (Arbeitsregel G):** Kein neuer Dienst. Unbekannte Fehler erzeugen weniger Modellanfragen als zuvor; der Preis dafür ist der bewusst notwendige manuelle Wiederholungsversuch bei einem vorübergehenden Stufenfehler.

---

## Backlog-Punkt 89 — Bau- und Begründungsgeschichte (26.9.2026, Fassung 148)

**Fund Ondo:** Auf dem Gerät lief die fünfteilige KI-Log-Unterreiterzeile (Offen/Bewertet/Archiv/Daten/Werkzeuge) über den Bildschirmrand. Am Code bestätigt: Sie benutzte dieselben globalen `.subtabs/.subtab`-Regeln wie die vierteilige Haupt-Wetten-Zeile; `.subtab` hatte `flex:1` plus `white-space:nowrap`. Vier kurze Hauptreiter passten, die fünf KI-Log-Reiter einschließlich „Werkzeuge“ nicht.

**Bau A:** Nur der KI-Log-`tabBar` erhält `class="subtabs scroll"`. `.subtabs.scroll` bekommt `overflow-x:auto` und nur darin verlieren `.subtab`-Elemente `flex:1` (`flex:none`, 14 px horizontaler Innenabstand). Die Haupt-Wetten-Zeile bleibt im HTML und in ihrer bisherigen CSS-Wirkung unverändert.

**Fund/Entscheidung B:** `state.marktlageAktiv` wird funktional ausschließlich in der Wetten-Vorhersagekette gelesen. Nach der bereits am 12.9.2026 für Backlog-Punkt 77 entschiedenen Modultrennung gehört dieser Schalter deshalb nicht unter „Mehr“ (modulübergreifend), sondern ins Wettmodul.

**Bau B:** Die bestehende Karte wurde ohne neue Sprachschlüssel und ohne Änderung der Toggle-Logik in `marktlageBlock()` gekapselt, aus `viewMore()` entfernt und unter Wetten → KI-Log → Werkzeuge nach `korrFBlock()+logExportBlock()` eingehängt. Der funktionale Leser in der Vorhersagekette blieb unverändert. „Antwortkonsistenz (Kriterium g)“ wurde ausdrücklich nicht verändert.

**Verifiziert:** Vollständige Syntax-/Regressionssuite unverändert **365/365**. Zusätzlich echte Browser-Gegenprobe bei 375 px Breite: Dokumentbreite bleibt innerhalb des Viewports; KI-Log-Zeile ist horizontal scrollbar und der fünfte Reiter nach Scroll vollständig erreichbar; die vierteilige Haupt-Wetten-Zeile bleibt ohne Scrollbedarf. „Aktuelle Lage per Websuche“ erscheint unter Werkzeuge, nicht unter Mehr; der Button schaltet `state.marktlageAktiv` weiter zwischen an/aus.

**Kosten (Arbeitsregel G):** Kein neuer Dienst, keine neue API, keine zusätzliche Modell- oder Webanfrage. Reine Darstellung/Organisation; Laufzeitkosten der Marktlage bleiben unverändert und weiterhin durch denselben Schalter kontrollierbar.

---

## Backlog-Punkt 90 — Bau- und Begründungsgeschichte (26.9.2026, Fassung 149)

**Anlass und Entscheidung Ondo:** Die App sollte weniger düster, benutzerfreundlicher und auf einen Blick übersichtlicher werden. Nach einer ersten Hell-Vorschau wurde bewusst kein einzelnes neues Zwangsdesign gewählt: Ondo entschied einen Drei-Stufen-Darstellungsumschalter, damit Hell, eine klar eigenständige dunkle Grünvariante und das bisherige klassische Dunkel parallel verfügbar bleiben. Die vollständige 390-px-Vorschau (je Thema Start, Mehr, Finanzen und Wetten → KI-Log → Werkzeuge) wurde Ondo vor der Übernahme auf `main` gezeigt und von ihm freigegeben.

**Themen:** Neues persistentes Feld `state.theme` verwendet wie bestehende Einstellungen `save()`; alte Speicherstände ohne Feld behalten den Default `hell`. `applyTheme()` setzt ausschließlich die vorhandenen Farbvariablen plus die zwei neuen Navigationsvariablen `--navbg` und `--navtext-active`. Hell: `#FAF8F3/#FFFFFF/#E4DFD2/#F3EEE3/#1C1B18/#6B6558`; Dunkel Grün: `#10241C/#16332A/#1F4636/#122A21/#E9F3ED/#8FB4A2`; Dunkel klassisch: exakt die bisherige Palette `#0B1220/#111C30/#1D2B45/#0D1729/#E8EDF4/#8A98AF`. `--accent:#F5D90A` bleibt in allen drei gleich. `.btn`-Text ist davon entkoppelt und fest `#1C1B18`. Die klassische Bottom-Navigation behält exakt `rgba(13,23,41,.97)`; Hell und Grün verwenden ihre jeweilige Hintergrundfarbe mit `.94`. Nur im hellen Thema erhält der aktive Nav-Text `#8A6D00`; in beiden dunklen Themen bleibt er Akzentgelb. Geplante Module bleiben im klassischen Thema bei der bisherigen Opacity `.55`, Hell/Grün verwenden `.70`.

**Start:** Neue Karte „Heute auf einen Blick“ im bestehenden Kartensystem, 2×2-Raster ohne Schatten/Verlauf. Die vier Felder lesen ausschließlich vorhandene Daten: `calcAI()` für Trefferquote und X-von-Y, `calcKalibrierung('sonnet'/'flash')` für den gerundeten Mittelwert der beiden bereits berechneten Abweichungen, `state.pruefBilanz/state.pruefRun` für den letzten gespeicherten Prüflauf und `state.kiProtokoll` für offene, nicht geparkte v19-Vorhersagen. Fehlt ein gespeicherter Prüflauf, zeigt die App ausdrücklich keinen erfundenen Zeitpunkt. Modul- und Bottom-Navigations-Emojis wurden durch eine gemeinsame Inline-SVG-Strichsprache ersetzt.

**Übrige Bildschirme:** „Mehr“ erhält nur Gruppierungsüberschriften (Konto & Sicherheit, KI-Schlüssel, Daten, Über die App); Karteninhalte und Reihenfolge innerhalb der Gruppen bleiben funktional unverändert. Der Drei-Themen-Umschalter steht im oberen Einstellungsbereich. Unter Finanzen bleiben die vier Kennzahlkarten unverändert; nur die beiden Korrekturfelder für Ein-/Auszahlung werden durch Trennlinie, kleinere Beschriftung und kompaktere Felder als Wartungsfälle zurückgenommen. Unter Wetten → KI-Log → Werkzeuge verwenden Einmalige Berichtigung, Aktuelle Lage per Websuche und Log als Text dieselbe Strich-Icon-Systematik; deren Funktionen bleiben unverändert.

**Sprachen:** 19 neue reine Darstellungs-/Themen-Schlüssel je DE/FR/EN, maschinell gleiche Menge und gleiche Namen: 359 → 378. Vorhandene Werkzeugtexte verloren nur ihre vorangestellten Emoji-Zeichen; Bedeutung und Funktionspfade blieben gleich.

**Verifiziert:** Design vor `main` als echte 390-px-Browserbilder für alle drei Themen auf Start, Mehr, Finanzen und KI-Log/Werkzeuge gezeigt und von Ondo freigegeben. Syntax, `pruefe.py`, bestehende 365er Regressionssuite sowie Theme-Sofortwechsel/Persistenz werden im finalen Lieferstand erneut geprüft. **Bewährung auf Ondos echtem iPhone steht aus.**

**Kosten (Arbeitsregel G):** Kein neuer Dienst, keine API und kein zusätzlicher Modell-/Webaufruf. Das Umschalten und Dashboard rechnen nur lokal aus bereits vorhandenen Daten; zusätzliche Laufzeitkosten sind praktisch nur normale Browser-Darstellung und Speichern eines kleinen Theme-Felds.

---

## Backlog-Punkt 91 — Bau- und Begründungsgeschichte (27.9.2026, Fassung 150)

**Fund am echten Gerät:** Ondo erzeugte am 27.9.2026 auf dem iPhone/Safari eine reale Sicherungsdatei (10:22 Uhr, 521 Vorhersagen, 35,2 MB). Danach entstanden 16 weitere Vorhersagen; nach Reload waren 537 vorhanden, während „Zuletzt gesichert“ wieder 26.9.2026 17:17 zeigte. Damit ist kein allgemeiner Datenverlust belegt: Die 16 neuen Vorhersagen überlebten. Belegt ist der getrennte Fehler im Sicherungsablauf: `datenSichern()` setzte den neuen Zeitstempel im RAM und in der Datei, startete `speicherSchreiben(KEY,state)` fire-and-forget und verschluckte jeden Fehler mit `.catch(function(){})`.

**Reparatur Backup:** Die Datei wird weiterhin vor dem Persistenzabschluss erzeugt. `navigator.share()` wird weiterhin synchron im direkten Klickpfad gestartet; vor dem Share wird kein `await` und keine längere asynchrone Kette eingeschoben. Parallel läuft ein eigener `backupCheckpointSave()` über **dieselbe** globale `speicherKette` und **denselben** strikten `speicherSchreibenKritisch()`-Pfad wie kritische Checkpoints, aber ausdrücklich ohne deren blockierenden/globalen Alarm. Scheitert IndexedDB, bleibt die bereits erzeugte Datei erhalten; der in der Datei enthaltene neue Zeitpunkt bleibt dort korrekt, die App rollt ihre RAM-Anzeige auf den vorher bestätigten Zeitpunkt zurück und zeigt einen nicht-blockierenden Hinweis. Erst ein erfolgreich abgeschlossenes striktes Schreiben macht den neuen Zeitpunkt in der App dauerhaft sichtbar.

**Reparatur allgemeine Speicherfehler:** Der bisherige Warntext bleibt bestehen. Neu wird `speicherFehlerText()` ausschließlich aus Fehler-`name` und Fehler-`message` (bei String direkt, sonst lesbarer Fallback) gebildet. `save()` und der bestehende Checkpoint-Alarm zeigen diesen technischen Fehler zusätzlich; `speicherWarnBlock()` hält ihn sichtbar. State-Inhalte, API-Schlüssel und sonstige Nutzdaten werden nicht in die Meldung übernommen. Keine eigene Deutung der Ursache als Safari/WebKit-Fehler oder sicherer Speichermangel.

**Nicht gelöst/absichtlich offen:** Warum IndexedDB auf Ondos iPhone in diesem einen Vorgang konkret aussetzte, wurde in diesem Auftrag nicht untersucht und bleibt unbekannt. Keine Speicherarchitektur, Migration, Messdaten- oder Vorhersagelogik wurde neu entworfen.

**Tests:** Neue `tests/t8_backup_speicher.js` prüft (1) erfolgreichen Backup-Checkpoint samt dauerhaftem Zeitstempel, (2) simulierten IndexedDB-Fehler bei weiterhin erzeugter Datei, ohne blockierendes Alert und mit sichtbarem technischen Hinweis, (3) synchronen `navigator.share()`-Aufruf im Benutzeraktionspfad, (4) normalen `save()`-Fehler mit altem Warntext plus echtem `AbortError` ohne Geheimdaten und (5) unverändert harte `checkpointSave()`-Barriere samt Erholung der seriellen Kette. Gesamtsuite und `pruefe.py` werden im Lieferlauf ausgeführt.

**Kosten (Arbeitsregel G):** kein neuer Dienst, keine API und kein zusätzlicher Netz-/Modellaufruf. Beim Backup kommt ein bereits vorhandener strikter lokaler IndexedDB-Schreibvorgang an die Stelle des bisherigen nicht abgewarteten Best-Effort-Schreibens.

---

## Backlog-Punkt 80 — Bau- und Begründungsgeschichte (27.9.2026, Fassung 152)

**80. Kriterium (g) — Antwortkonsistenz durch Wiederholungsläufe testen** · *Beförderungskriterium 10.7.2026 · Auftrag Ondo 13.9.2026* · **Status: ✅ BESTANDEN / ERLEDIGT 27.9.2026**

**Ursprünglicher Auftrag (Ondo, 13.9.2026):** „Antwortkonsistenz (g): Teste. Aber Du musst klar definieren wann es fertig ist."

**Werkzeug gebaut (13.9.2026, `beta.html` v19.13.0):** Kriterium (g) wurde als Wiederholungstest mit der vorab festgelegten Bestehensschwelle umgesetzt: mindestens **90 % gleicher Tipp** UND höchstens **10 Prozentpunkte Spanne im Schnitt**, bei `n=8` Spielen je Gehirn.

**Fund Claude (27.9.2026):** Der Wiederholungslauf übernahm über `fruehere` den bereits abgegebenen eigenen Tipp desselben Spiels in den Prompt. Damit konnte ein positives Ergebnis nicht sauber belegen, dass die Antwort ohne diesen Eigenkontext konsistent zustande kam.

**Korrektur (27.9.2026, `beta.html` v19.21.2):** Ausschließlich `antwortkonsistenzLauf()` ruft `vorhersageGehirn()` mit `ohneFruehere=true` auf; normale Vorhersagen und Trainingsraum behalten ihre bisherige Promptbildung. Ausgeliefert mit Commit `89465aff723533e6df4aa77cf781205312eb6e62`.

**Gerätetest (Ondo, 27.9.2026, v19.21.2 BETA; anhand Ondos Bildschirmfotos von Claude gegengeprüft):**
- Sonnet: **100 % gleicher Tipp**, Ø **3,5 Punkte Spanne**, `n=8` — **bestanden**.
- Flash: **100 % gleicher Tipp**, Ø **2,8 Punkte Spanne**, `n=8` — **bestanden**.

**Bewertung:** Die im Code seit v19.13.0 festgelegte Schwelle — mindestens **90 % gleicher Tipp** UND höchstens **10 Prozentpunkte Spanne im Schnitt** — wird von beiden Gehirnen klar erfüllt. **Status: ✅ BESTANDEN / ERLEDIGT am 27.9.2026.** Punkt 80 wird deshalb nicht mehr im offenen Backlog geführt.

**Kosten (Arbeitsregel G):** Kein Geld, kein neuer Dienst und kein zusätzlicher Netz- oder Modellaufruf — reine Dokumentations- und Archivpflege.


### Backlog-Punkt 91 — Zwischenstand vor der Lifecycle-Reparatur (bis 8.10.2026)

`datenSichern()` behält Datei/Share auch bei Persistenzfehler, behandelt den Sicherungszeitpunkt aber erst nach strengem IndexedDB-Schreiben als dauerhaft. Backup-Fehler erscheinen nicht-blockierend; allgemeine Speicherwarnungen zeigen zusätzlich den echten technischen Fehler. Checkpoint-Barrieren bleiben unverändert hart. v19.21.3 ergänzt ausschließlich technische Diagnose-Metadaten für fehlgeschlagene IndexedDB-Schreibversuche (Quelle/Phase/Request- und Transaktionsfehler/Visibility/unerwartetes DB-Close/Fallback-Ergebnis/Storage-Schätzung) in einem getrennten, auf 20 Einträge begrenzten localStorage-Puffer plus manuellen Text-/Kopier-/Leeren-Block unter Mehr → Daten. **Keine Reparatur und keine Änderung der bestehenden Speicher-, Alarm-, Fallback- oder Barriere-Semantik. Ursache bleibt offen, bis ein weiterer realer Fehler einen Diagnoseeintrag liefert.**

---

### Backlog-Punkt 91 — v19.22.1-Zwischenstand (9.10.2026; durch v19.22.2 korrigiert)

**Belegt (8.10.2026):** 5/5 Fehler: `quelle=checkpoint`, `phase=tx-abort`, Schreibstart 1–10 ms nach `visibilitychange→hidden`. Kette: `seiteAnhalten()` → `checkpointOhneBarriere()` → `checkpointSave()` → `speicherSchreibenKritisch()` → `idbSchreiben()` → `tx-abort`; der Altcode schrieb auf jedes `hidden`/`pagehide`. **Plausibel, unbewiesen:** WebKit Bug 202705 dokumentiert zwangsweise Abbrüche laufender IndexedDB-Transaktionen bei Prozess-Suspendierung; die Zuordnung zu diesen fünf Fällen ist nicht A/B-belegt.

**v19.22.1:** Hide schreibt nur nach `laufend→pausiert` oder bei ausstehendem `save()` und entdoppelt `visibilitychange`/`pagehide`. Eigener strikter `lebenszyklus`-Weg in derselben `speicherKette`; Fehler dort ohne Alarm/localStorage-Rückfall, bei Rückkehr ein Versuch über den bisherigen Checkpoint-Weg. Startup nur nach tatsächlichem Statuswechsel. Diagnose ergänzt Auslöser, Run-Status am Schreibstart, Schreibgrund/ausstehende Saves und RAM-Zähler. Bestehende save-/Backup-/Barriere-/Alarmsemantik blieb unverändert.

**Warum v19.22.1 nicht abgenommen wurde (Prüfer + Claude, 12.10.2026):** Der Retry hing ausschließlich daran, dass `lebenszyklusUngesichert` bereits beim Rückkehrereignis gesetzt war. In drei der fünf realen Diagnosefälle vom 8.10. kam `tx-abort` jedoch erst 37/329/331 ms **nach** `visibilitychange→visible`; dann hatte `seiteZurueck()` das noch falsche Flag gesehen und es gab keinen weiteren Auslöser. Zusätzlich bewies t11 den Hide-Guard nicht mutationssensitiv: Bei laufendem Run genügte der Statuswechsel selbst zur Entdoppelung; erst `save_aussteht` + `hidden` + `pagehide` trennt Guard vorhanden (1 Write) von Guard entfernt (2 Writes). Diese beiden Lücken werden erst mit v19.22.2 korrigiert. Punkt 91 blieb offen.

---

## Archiviert mit Fassung 158 (14.11.2026)

*Archivvermerk: Ondo hat den folgenden Punkt am 12.10.2026 für erledigt erklärt („Schiri ist gut genug"). Der Wortlaut ist unverändert aus dem Backlog übernommen.*

**81. Schiedsrichter reparieren — nach Ondos eigener, strenger Definition** · *Auftrag Ondo 13.9.2026, wörtlich: „Dann Schiedsrichter reparieren. Das ist dein Job."* · **Status: beschlossen — 🔴 OFFEN. Ein echter Bug gefunden und behoben 13.9.2026 (`beta.html` v19.13.1, „0 von 10 gefunden"-Fund). Berichtigt 13.9.2026: die „zweite Datenquelle" war keine neue Entdeckung, sondern bereits bei Punkt 9 (11.9.2026) vollständig gebaut. 🔴 Wege-Neuzusammensetzung ausgeliefert 13.9.2026 (`beta.html` v19.13.2, Ondos Auftrag) — Bestätigung durch einen echten Prüfzyklus am Gerät steht aus, Status bleibt ausdrücklich OFFEN, nicht behoben. 🔴 football-data.org auf Archiv-Lesen umgestellt 14.9.2026 (`beta.html` v19.13.3, Ondos Auftrag) — Bestätigung durch einen echten Prüfzyklus am Gerät steht ebenfalls aus, Status bleibt OFFEN.**

*Aus dem Backlog-Abschnitt „Was Fassung 129 ändert" wortgleich hierher verschoben (reine Verlaufszeilen):*

- **🔴 Nachgefuehrt 23.9.2026 (Fassung 144, Backlog-Punkt 86 gebaut):** Die Zahl bleibt **zwei — 4, 81**. Punkt 86 ist mit dieser Lieferung gebaut und zaehlt daher nicht mit; Punkt 81 bleibt ausdruecklich OFFEN, weil die Bestaetigung an Ondos Geraet aussteht.
- **🔴 Nachgefuehrt 24.9.2026 (Fassung 145, Nachbesserung zu Punkt 86 gebaut, `beta.html` v19.19.1):** Die Zahl bleibt **zwei — 4, 81**. Die Nachbesserung ist gebaut; ihre Bewaehrung am iPhone steht aus.
- **🔴 Nachgefuehrt 24.9.2026 (Fassung 146, letzte Nachbesserung zu Punkt 86, `beta.html` v19.19.2):** Die Zahl bleibt **zwei — 4, 81**.

### Zur Lieferung des Datenfundaments (Backlog 94, 14.11.2026) — Begründung und Befunde

**Anlass:** Ondo am 1.11.2026: Die App misst nur Sprachmodelle; er will ein eigenes Gehirn, das Spiele selbst bewertet, aus vielen vergangenen Spielen lernt und sich selbst prüft. Plan am 3.11.2026 von Ondo bestätigt, von Prüfer und Bauer gegengelesen. Am 14.11.2026 hat Claude Teil 1 selbst gebaut, weil die Bauer-Sitzung nicht geliefert hatte.

**Befunde am Datenbestand (Stand 14.11.2026, von Claude gemessen):** Das Abbild `openfootball/football.json` wurde zuletzt am 22.9.2026 geändert. Vollständig im Sinn der Saisonprüfung sind 151 von 186 Liga-Saisons; die Saison 2025-26 ist in keiner der fünfzehn Ligen vollständig, 2024-25 fehlt in Spanien und Italien teilweise. Das ESPN-Archiv ergänzt die laufende Saison: 420 fehlende Ergebnisse gefüllt, 74 Ergebnisse beider Quellen stimmen überein, kein Widerspruch, 15 Spiele mit zwei nicht auflösbaren Mannschaftsnamen (Celta Fortuna, Arezzo — in OpenFootball nicht vorhanden) bleiben draußen. 64 Alias-Zeilen; ohne sie entstünden in sechs Ländern doppelte Mannschaften.

**Prüfung:** t12 mit 85 Prüfungen; 14 gezielte Veränderungen am neuen Code und zwei an den Daten lassen den Test jeweils durchfallen; die Paritätsprüfung fällt gegen eine veränderte `beta.html` durch (Gegenprobe). t1–t11 unverändert 572 bestanden.

**Grenzen:** Kein Modell, kein Rücktest, keine Quoten. Am grünen Tisch gewertete Spiele sind in OpenFootball nicht erkennbar. Die Aufteilung Lernen / Prüfen / Holdout ist je Liga auf die drei jüngsten vollständigen Saisons festgelegt und wird vom Bau nur geprüft.

### Zur Lieferung des Rechenmodells (Backlog 94, zweiter Teil, 14.11.2026) — Befunde

**Was gebaut wurde:** Ein eigenes, fest rechnendes Modell ohne Sprachmodell: je Mannschaft eine Angriffs- und eine Abwehrstärke, je Liga Tor-Grundniveau und Heimvorteil; nach jedem Spiel wird erst vorhergesagt, dann in kleinen Schritten gelernt. Acht Kandidaten und alle Prüfregeln wurden vor dem ersten Blick auf Prüf- und Holdout-Saisons in `core/model/kandidaten.json` festgelegt. Die Wahl des Kandidaten lässt die Holdout-Saisons vollständig weg.

**Ergebnis des einmaligen Abschlusstests (Stand der Daten 13.11.2026, 5.854 Spiele aus 15 Ligen):** gewählt K6. Markt 1X2: Log-Loss 1,0288 gegen 1,0791 der Grundquote der Liga, Vorsprung 0,0503, 95-Prozent-Bereich 0,0418 bis 0,0583 — belegt. Über/Unter 2,5: Vorsprung 0,0032 (−0,0024 bis 0,0085) — nicht belegt. Beide treffen: −0,0010 (−0,0050 bis 0,0030) — nicht belegt. Gezählt wie in der App (je Markt die wahrscheinlichste Aussage): Trefferquote 52,5 %, Brier 0,2445; Aussagen mit 60–69 % trafen zu 59,4 % ein, das Modell ist also etwas zu sicher. Zum Vergleich, auf ANDEREN Spielen und deshalb nur grob: Sonnet 55 % / 0,2423, Flash 54 % / 0,2439 (Ondos Bildschirmfoto 1.11.2026).

**Beschluss der Selbstprüfung:** Im Markt 1X2 weiß das Modell nachweislich mehr als die Grundquote. Gegen die Wettquoten ist nichts geprüft, weil keine Quoten im Bestand sind — deshalb kein echtes Geld, nur virtuelle Probeeinsätze.

**Grenzen:** Der Holdout ist mit diesem Lauf einmal angesehen; jede Änderung am Modell braucht zur ehrlichen Prüfung neue, noch ungesehene Spiele (die laufende Saison). Das Modell kennt nur Ergebnisse — keine Kader, Trainer, Verletzten. Es ist nicht an die App angebunden. t13: 50 Prüfungen, 17 gezielte Veränderungen am Code lassen den Test durchfallen; alle Tests zusammen 707 bestanden.

## Backlog-Punkt 94 — Baugeschichte Regeln und Trainingsraum, aus `Ondo-Control-Backlog.md` verschoben (16.11.2026, Fassung 162)

**Daten:** geprüfter Spielbestand aus OpenFootball (CC0) und dem ESPN-Archiv, Alias-Tabelle, Saisonprüfung, eingefrorene Aufteilung Lernen / Prüfen / Holdout. **Modell:** Angriff und Abwehr je Mannschaft, lernt nach jedem Spiel; Kandidaten und Prüfregeln vorab in `core/model/kandidaten.json`; Beschluss in `core/model/generated/bericht.json`. **Regeln (K2, 16.11.2026):** `core/REGELN.md` ist eine Textdatei, die Ondo ändert; `core/regeln.js` liest sie, eine unbekannte, doppelte, fehlende oder ungültige Zeile bricht den Lauf ab; echtes Geld nur mit Ondos Regel UND belegtem Vorteil gegen die Quote; `maxEinsatz` wird durchgesetzt. **Trainingsraum (K3, 16.11.2026):** `core/model/raum.js`, Runden aus ganzen Kalendermonaten bis zur Mindestzahl Spiele, getippt mit eingefrorenem Lernstand und erst danach gelernt, Lernstand-Versionen L0, L1 … mit Prüfsumme, Vergleich mit dem vorigen Lernstand, Ergebnis in `generated/raum.json`; `core/model/ideen.json` zählt alle geprüften Ideen (fehlt eine Variante, fällt t14 durch). Täglicher Lauf `core-daten.yml`. Tests t12 bis t14 (t14: 57 Prüfungen, sechs eingebaute Fehler erkannt). Stand 16.11.2026: 136 Runden, Lernen hilft belegt, 1X2 gegen Grundquote belegt, BTTS nicht belegt, gegen Quoten nicht prüfbar.

## Backlog-Punkt 95 — Entwurf und Grenzen der Sonde (16.11.2026, Fassung 162)

**Anlass:** Ondo wollte den echten Stand der App auf seinem iPhone kennen und die technische Fehlerrate aus der Ferne messen. Die Daten liegen nur im Browser-Speicher der Installation; der ONDO-Browser hat einen eigenen Speicher und sieht sie nicht. **Verworfener Weg:** Bericht als GitHub-Issue mit Token (Ondo: zu kompliziert). **Gewählter Weg:** POST an `/k/<Schlüssel>/phone/diag` des ONDO-Relays (Repo `ondo-mobile-relay`, gelesen, nicht geändert), Lesen mit `ondo_diag`. Das Relay sendet keine CORS-Kopfzeilen; deshalb `mode:'no-cors'` mit `text/plain`, das Relay liest den Körper unabhängig vom Typ. **Risiko, Ondo genannt:** Der Schlüssel in der Connector-Adresse steuert auch ONDO (`/mcp`); er liegt in eigenem Speicherschlüssel (`ondo-control-sonde-relay`) und ist in ONDO erneuerbar. **Grenzen:** nur lesend; eigener Testschlüssel für die Speicherprobe; keine KI-Aufrufe; Sperre `sondeGeheimFund()`; Fehlerbegriff technisch = kein Netz, 5xx, 429, 408; 404 zählt nicht. Test t15 (83 Prüfungen, acht eingebaute Fehler erkannt).

## Archiviert mit Fassung 162 (16.11.2026)

**5. Beförderungskriterium (c) neu fassen** · *Idee 23.7., ChatGPT* · **Status: ✅ ENTSCHIEDEN 13.9.2026 — Ondo: „Wir haben genug Spiele!!!!", kein Blocker mehr**

## Archiviert mit Fassung 163 (16.11.2026) — Änderungsvermerk Fassung 129, wortgleich aus `Ondo-Control-Backlog.md`

## ⚠ Was Fassung 129 ändert (14.9., Phase 2 der Trennung von aktuellem Stand und Geschichte tatsaechlich gebaut — Ondos Auftrag, alle vier Pflichtdokumente betroffen)

**Anlass:** Diagnose vom 14.9.2026 (dieselbe Sitzung) hatte zwei getrennte Wachstumsursachen belegt — Fassungsabschnitte (nur im Backlog durch Regel 5 begrenzt) und Geschichte im Textkoerper einzelner, weiterhin offener Punkte (in keinem Dokument begrenzt). Ondo hat Schritt 3 (stehende Regel) und Schritt 4 (Arbeitsbeispiel) der Diagnose vollstaendig freigegeben.

- **🔴 Fuer jeden der 45 offenen Punkte nur Titel und Status-Zeile behalten** (bei kurzen Punkten zusaetzlich eine kurze, noch nicht als Geschichte markierte Zusammenfassung, sofern sie unter 1.500 Zeichen blieb). Jeder vollstaendige „>"-Vermerk-Block, jeder dated „→"-Fund und jede zurueckgezogene ~~Aussage~~ wortgleich nach `BACKLOG-ARCHIV.md` verschoben — auch bei weiterhin OFFENEN Punkten (Regel 4 fuer geschlossene Punkte bleibt davon unberuehrt). Backlog von 287.203 auf 60.047 Zeichen (Kontrollrechnung im Antworttext).
- **🔴 Regel 5 abgeloest**, siehe Abschnitt „Regeln fuer dieses Dokument" oben — die neue, uebergreifende Regel (`STAND.md`, Wegweiser) wirkt jetzt am Textkoerper UND an Fassungsabschnitten, nicht mehr nur an Fassungsabschnitten.
- **Die bisherigen fuenf Fassungsabschnitte (124-128) wortgleich nach `BACKLOG-ARCHIV.md` verschoben** — die letzte Anwendung der alten Regel-5-Mechanik, danach entsteht kein neuer Fassungsabschnitt mehr im Hauptdokument (stehende Regel ab sofort).
- **Kein Codeaufwand, kein Eingriff an `beta.html`.** `pruefe.py` um Punkt 82 (Aktueller-Stand-Groesse, 80.000-Zeichen-Grenze je Pflichtdokument) erweitert — Einzelheiten im Antworttext.
- **Beschlossen und nicht gebaut: zwei** — **4, 92** *(Punkt 92 bleibt wegen des separaten Schritt 2 offen.)*

---

## Backlog-Punkt 95 — Vollsonde und Probekammer (16.11.2026, Fassung 163)

**Anlass:** Der erste Bericht (v19.23.0) kam am iPhone an, prüfte aber nur, ob Funktionen im Code vorhanden sind (`typeof`), und führte nichts aus. Ondo: „Wir haben doch die Sonde gebaut um alles zu prüfen, warum ist das nicht der Fall?" und „Ja vollständig". **Bau:** `sondeKammerStarten()` lädt die eigene Seite in einen iframe mit `sandbox="allow-scripts"` (leere Herkunft, kein Zugriff auf localStorage/IndexedDB/Cookies der echten Seite; belegt durch t16 Gruppe D). In die Kammer geht nur eine Kopie des Zustands ohne die sechs Geheimfelder, Listen auf höchstens 60 Einträge gekürzt. Geprüft wird: Start, elf Bildschirme (mit Prüfung, dass keine zwei denselben Inhalt zeigen — ein erster Lauf mit falschen Reiter-Namen wäre sonst fälschlich grün gewesen), Sicherung erzeugen und laden, Messdaten-Export mit eingeschleusten Fake-Schlüsseln, ESPN-Archiv mit einem echten Spiel, ESPN live, fünf simulierte Netzfehler (kein Netz, 503, 429, 404, kaputte Antwort; geprüft werden Absturzfreiheit, unveränderter Zustand und die Einordnung durch den Fehlerzähler), Layout-Messung (seitlicher Überlauf, Datumsfelder; absichtlich scrollbare Streifen zählen nicht). **KI-Probe** (`sondeKiProbe()`): eigene Taste, je ein Aufruf Sonnet und Gemini mit 16 Antwort-Tokens; meldet Status, Dauer, Tokenzahlen, keine Preise; die Modellwechsel-Kaskade wird nicht geprüft. **Test:** `tests/t16_sonde_kammer.js` in echtem Chromium (Playwright), 34 Prüfungen, sieben Gegenproben (absichtlich eingebaute Fehler in Kopien von `beta.html`), alle von der Kammer gemeldet. **Grenzen:** Kein WebKit in der Entwicklungsumgebung — die Layout-Messung ist nur in Chromium belegt, das iOS-Datumsfeld-Problem (Punkt 73) kann erst die Messung am iPhone zeigen. Der Speicher wird weiter außerhalb der Kammer geprüft. Die Fehlerrate über Zeit braucht echte Nutzungstage; simuliert ist nur das Verhalten der App bei Fehlern, nicht ihre Häufigkeit bei den Anbietern.

---

## Nachtrag 3.12.2026 — Punkt 94, Text aus dem Haupt-Backlog (Fassung 193, wortgleich verschoben)

Alter Wortlaut — **94. Ondo Core, Stufe 1: Daten, Rechenmodell, Regeln, Trainingsraum** · *Ondos Ja zum Plan 3.11.2026, Aufträge 14.11. und 16.11.2026 · von Claude geliefert* · **Status: 🔴 GEBAUT 14.11. und 16.11.2026 — Quotenvergleich und Anbindung an die App offen, eigener Auftrag**

`beta.html` unverändert. Daten, Modell, `core/REGELN.md`, Trainingsraum. **Seit 16.11.2026 „Lagen lernen“** (Stichtag 1.8.2026, t17, Pipeline v2): Hürde 3,28 nach 98 Ideen; Aufstellung/Marktwert besteht: (A) Prüfsaisons 0,9918→0,9811, (B) Holdout (zwei Blicke, Experiment a) 0,9933→0,9866, (C) vorab handelbar offen. **21.–27.11.2026:** Pokal-Kalender (t34/t35), gelernte Einstellungen (t36, z 3,24), Trainerwechsel (t38): keine Wirkung; **Markt-Kombination** (t37, feste Regel): an versiegelten Spielen Core 0,9943 → 0,9702, gleichauf mit Pinnacle; Versuchsreihe Nachrichtenlage (GDELT) und alle Buchmacher gestartet; Hürde 3,46. **Offen:** legale Aufstellungsquelle mit Zeitstempel (API-Football gesperrt, ESPN nicht erlaubt) – Ondo entscheidet: Lizenz oder Verzicht; Quoten-Gatter vor jeder Wettposition; Kalendertag-Korrektur für `lauf.js` (K6, Wirkung unter 0,0002); Anbindung an die App; kein echtes Geld. Baugeschichte: `BACKLOG-ARCHIV.md`.

Nachtrag 3.12.2026 (Fassung 195), alter Wortlaut eines Satzes aus Punkt 94 (Ondo hat entschieden): **Stufe 9 (Handeln mit festem Betrag) widerspricht heute Blueprint Abschnitt 7 („automatisches Platzieren — nein")** — nur Ondo kann das ändern (Art. 8), Vorbedingungen in `core/FINANZEN.md`

Nachtrag 3.12.2026 (Fassung 195), alter Wortlaut zweier Textstellen (GitHub Models seit 30.7.2026 eingestellt, Kette auf Google, Groq, OpenRouter umgebaut): STAND, Versionen: **Nicht belegt:** ein echter Aufruf von GitHub Models (Endpunkt, Token, Browser-Zugriff) und die Anbindung der KIs der App; · Backlog, Punkt 94: echter Test von GitHub Models und der KIs der App für die Sprache

Nachtrag 3.12.2026 (Fassung 195), alter Wortlaut nach dem Live-Test von Google: STAND, Versionen: **Nicht belegt:** ein echter Aufruf von Google Gemini, Groq und OpenRouter (Modellnamen, Schlüssel, Browser-Zugriff; GitHub Models ist seit 30.7.2026 eingestellt und aus dem Code entfernt) und die Anbindung der KIs der App; · Backlog, Punkt 94: echter Test von Google, Groq, OpenRouter (Kette seit 3.12., GitHub Models eingestellt) und der KIs der App für die Sprache

Nachtrag 15.12.2026 (Fassung 196), alter Wortlaut von Punkt 94 im Backlog, wortgleich verschoben (Kopfzeile als Zitat, damit der Punkt nicht doppelt zählt):

> **94. Ondo Core: Daten, Rechenmodell, Regeln, Trainingsraum, Denk-Bauplan, Sprache** · *Ondos Ja zum Plan 3.11.2026, Aufträge 14.11.–3.12.2026 · von Claude geliefert* · **Status: 🔴 GEBAUT bis Stufe 6, Sprache Stufe 1+2 und Seite `core/sprechen.html`; Stufe 7 (Finanzen) nur angelegt — Anbindung an die App offen, eigener Auftrag**

`beta.html` unverändert. Was gebaut ist und mit welchen Zahlen: `STAND.md`, Abschnitt „Versionen" (Punkt 45, hier nicht wiederholt). **Offen:** Anbindung an die App (Ondo: erst nach abgeschlossenem Training) · legale Aufstellungsquelle mit Zeitstempel (API-Football gesperrt, ESPN nicht erlaubt) — Ondo entscheidet: Lizenz oder Verzicht · Quoten-Gatter vor jeder Wettposition · Kalendertag-Korrektur für `lauf.js` (K6, Wirkung unter 0,0002) · Nachrichten-Aufbau (GDELT) braucht einen anderen Weg · echter Test von Groq und OpenRouter (Google seit 3.12. live belegt) und der KIs der App für die Sprache · Finanzen: Datenquelle mit Lizenz, Ausbau erst nach den Fußball-Erkenntnissen · **Stufe 9 (Handeln mit festem Betrag): von Ondo am 3.12. als Option freigegeben, er entscheidet selbst wann (Blueprint 7 geändert), nichts gebaut**, Bauvorschläge in `core/FINANZEN.md` · echtes Geld: Ondo entscheidet selbst. Baugeschichte: `BACKLOG-ARCHIV.md`.

Nachtrag 25.12.2026 (Fassung 197), alter Wortlaut von Punkt 94 im Backlog, wortgleich verschoben (Kopfzeile als Zitat, damit der Punkt nicht doppelt zählt):

> **94. Ondo Core: Daten, Rechenmodell, Regeln, Trainingsraum, Denk-Bauplan, Sprache, Lernkreis** · *Ondos Ja zum Plan 3.11.2026, Aufträge 14.11.–15.12.2026 · von Claude geliefert* · **Status: 🔴 GEBAUT, aber NICHT nachweislich besser — Gesamtprüfung durch Claude Code beauftragt (15.12.2026)**

Was gebaut ist und der Messstand: `STAND.md`, Abschnitt „Versionen". **Offen:** Gesamtprüfung von Kopf bis Fuß (geplant/gewünscht → gebaut → richtig → eingebunden → wirkt im Tipp) · kein Zusatzmerkmal besteht die Hürde, Ursache prüfen · Bzzoiro: nur 40 von 5.528 Spielen mit Werten, Ursache offen · Sprech-Seite „besser geworden" liest eine Kalibrier-Zahl statt Lernfortschritt · Suche findet nur unbrauchbare Treffer, Aufnahme 0 Merkmale · Aufstellungsdaten nach Juli 2026 · Handytests (Menü, Lehren, Vertrauen je Tipp, Freigabe Nein) · App-Anbindung erst nach Training · Finanzen/Handeln/Sync nur vorbereitet · Dokumente nachführen nach Ondos Erklärung „Bau fertig". Alter Wortlaut: `BACKLOG-ARCHIV.md`.

Nachtrag 31.12.2026 (Fassung 198), alter Wortlaut von Punkt 94 im Backlog, wortgleich verschoben (Kopfzeile als Zitat, damit der Punkt nicht doppelt zählt):

> **94. Ondo Core: Daten, Rechenmodell, Regeln, Trainingsraum, Denk-Bauplan, Sprache, Lernkreis** · *Ondos Ja zum Plan 3.11.2026, Aufträge 14.11.–23.12.2026 · von Claude geliefert* · **Status: 🔴 GEBAUT und im täglichen Lernbetrieb (Freigabe Ondo 23.12.2026) — Verbesserung der Prognosen NICHT nachgewiesen**

Stand und Zahlen: `STAND.md`, „Versionen". **Nächste Priorität (Ondo):** messbar bessere Prognosen, nicht mehr Technik. **Offen:** (1) Aufstellungsmodell lernt nicht mit neuen Spielen (Untersuchung mit Bzzoiro beauftragt, hohe Priorität; Umbau nur mit Ondos Freigabe) · (2) keine eigenständig gewonnene, bestätigte Erkenntnis · (3) Verbesserung der Prognosequalität nicht nachgewiesen · Überwachung: Wochenbericht und Meldung nur bei Fehlern (Ondo, 28.12.) · Suche: noch keine Quelle aufgenommen · Bzzoiro: Vorab-Werte sammeln sich erst · Lernverlauf-Workflow aus, bis Ondo ihn freigibt · Handytests (Menü, Lehren, Vertrauen je Tipp, Freigabe Nein) · App-Anbindung · Finanzen/Handeln/Sync nur vorbereitet. Alter Wortlaut: `BACKLOG-ARCHIV.md`.
