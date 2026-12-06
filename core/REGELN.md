# Regeln des Ondo Core

Diese Datei gehört Ondo. Der Core liest sie bei jedem Lauf und hält sich daran.

**So änderst du eine Regel:** Ändere nur den Wert hinter dem Doppelpunkt und speichere die Datei.
Der Core rechnet danach von selbst neu. Den Text vor dem Doppelpunkt bitte nicht ändern, daran
erkennt der Core die Regel. Versteht er eine Zeile nicht, bricht der Lauf sichtbar ab und ändert
nichts. Alles, was nicht mit einem Spiegelstrich beginnt, ist nur Erklärung.

## Geld

- Echtes Geld erlaubt: nein
- Höchster Einsatz je Wette in Euro: 20
- Höchste Zahl Freigaben mit Einsatz je Tag (0 = keine Grenze): 0
- Höchster Gesamteinsatz freigegebener Aktionen je Tag in Euro (0 = keine Grenze): 0

"Echtes Geld erlaubt: ja" reicht allein nicht. Zusätzlich muss ein Vorteil gegen die Wettquote
belegt sein. Solange das fehlt, bleibt es bei virtuellen Probeeinsätzen.

## Urteile

- Mindestzahl Spiele für ein Urteil: 1000
- Sicherheit für ein Urteil in Prozent: 95
- Mindestzahl Spiele je Mannschaft für eine belastbare Einschätzung: 20

Die ersten beiden Werte wurden am 14.11.2026 festgelegt, bevor der Abschlusstest lief. Änderst
du sie, vermerkt der Bericht das von selbst. Erlaubt sind bei der Sicherheit 90, 95 und 99.

## Trainingsraum

- Mindestzahl Spiele je Trainingsrunde: 300

Eine Runde umfasst ganze Kalendermonate, bis diese Zahl erreicht ist.

## Eigene Regeln

Hier kannst du Zeilen **hinzufügen**. Jede Regel steht in einer eigenen Zeile mit Spiegelstrich und Leerzeichen
davor, wie die Regeln oben. Der Core versteht genau drei Formen und setzt sie nach jeder KI-Antwort selbst durch.
So sehen die Zeilen aus (hier ohne Spiegelstrich, damit sie nicht gelten):

    Aktion strategie ändern: mit Freigabe
    Aktion antworten: frei
    Wort nie in Antwort: Garantie
    Hinweis an KI: Antworte kurz und ohne Fachwörter.

**Aktion** heißt: eine Handlung, die der Core vorschlagen darf. Drei Stufen: `frei`, `mit Freigabe`, `verboten`.
Bekannte Handlungen: antworten, rechnen, nachschlagen, strategie ändern, wette platzieren, einzahlen, auszahlen,
echtes geld einsetzen. Für alle anderen gilt `Aktion sonst: …` (voreingestellt: mit Freigabe).
Voreinstellung: antworten, rechnen, nachschlagen sind frei, alles andere braucht Freigabe (auch strategie ändern und
alles mit Geld). Du entscheidest jede Stufe selbst, auch bei Geld.

**Wort nie in Antwort**: Enthält eine Antwort das Wort, lehnt der Core sie ab und verlangt eine neue Formulierung.

**Hinweis an KI**: nur eine Bitte an die KI. Der Core prüft sie **nicht** und kann sie nicht erzwingen.

Du kannst eine Regel auch auf der Seite „Sprechen“ in normalen Worten schreiben: `Regel: Der Core darf nie
Wetten vorschlagen.` Der Core zeigt dann, wie er sie versteht, und sie gilt erst nach deinem „Ja“. Diese Regeln
liegen im Gedächtnis des Geräts (mit Datum und deinem Text). Mit `Regeln` siehst du alle, mit
`Regel zurückziehen: …` nimmst du eine zurück.
