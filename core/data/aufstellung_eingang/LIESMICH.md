Eingang fuer Aufstellungen kommender Spiele (JSON-Liste oder { "spiele": [...] }).
Ein Satz: { spielId, quelle, lizenz, erfasstUtc, anstossUtc, starterHeim:[11], starterGast:[11] }.
Gilt nur mit Lizenz auf der Positivliste (cc0, cc by 4.0, odc by, pddl, public domain), echten UTC-Zeitpunkten, erfasst streng vor Anstoss, genau 11 Startern je Seite.
Dateien kommen per Pull-Request eines Menschen; der Core prueft sie (core/model/vorbereitung.js) und meldet Angenommenes/Abgelehntes.
