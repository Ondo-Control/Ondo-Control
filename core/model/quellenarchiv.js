/* ===================================================================================
   ONDO CORE - Archiv der Datenquellen fuer die historische Datensuche (Ondo 18.12.2026: "Auch ohne historische Websuche soll der Core anhand
   zeitlich verfuegbarer archivierter Daten trainieren, Informationsluecken selbststaendig zu erkennen und zu schliessen.")
   Im Lernverlauf kennt der Core zu Beginn nur, was er aus seinen eigenen Spielergebnissen rechnen kann (Basisgruppen). Die Gruppen aus fremden
   Quellen liegen im Archiv. Er muss sie selbst finden: Fehleranalyse -> Lage-Luecken -> welche Quelle des Archivs war zu diesem Zeitpunkt
   verfuegbar und verkleinert den Fehler genau in diesen Lagen? -> pruefen (Pruefbuch) -> an den Folgemonaten bestaetigen -> aufnehmen.
   Verfuegbar heisst: im Jahr vor dem Stichtag hat die Quelle fuer mindestens MIN_SPIELE Spiele einen Wert (sonst gab es sie damals nicht oder kaum).
   Die Zuordnung Gruppe -> Quelle folgt der Herkunft der Daten (core/data/*_bauen.js); die alte Regel im Vergleich bekommt alle Gruppen vorgegeben.
   =================================================================================== */
var ARCHIV={
  termin:{ quelle:'Europapokal-Spielplaene (OpenFootball, CC0)' },
  pokal:{ quelle:'Nationale Pokale (OpenFootball/Wikipedia, CC0)' },
  trainer:{ quelle:'Trainerwechsel (Wikidata, CC0)' },
  wetter:{ quelle:'Wetter am Spieltag (NASA POWER)' },
  reise:{ quelle:'Stadionkoordinaten (Wikidata, CC0)' },
  nachrichten:{ quelle:'Nachrichtenlage (GDELT)' }
};
/* Nur Informationen, die zum Prognosezeitpunkt bekannt gewesen waeren (Ondo 18.12.2026). Die Wetterwerte sind die GEMESSENEN Tageswerte des Spieltags
   (NASA POWER) - vor dem Spiel gab es nur Vorhersagen, und die sind nicht archiviert. Darum benutzt der Lernverlauf die Gruppe gar nicht (weder Suche
   noch alte Regel). Alle anderen Gruppen rechnen nur mit Tagen VOR dem Spiel (Europapokal, Pokal, Trainer, Nachrichten) oder festen Daten (Reise). */
var NICHT_VORAB={ wetter:'gemessenes Wetter des Spieltags, vor dem Spiel nicht bekannt (archivierte Vorhersagen gibt es nicht)',
                  aufst:'bestaetigte Aufstellung, erst rund eine Stunde vor Anstoss bekannt; nur im eigenen Aufstellungs-Pfad mit Vorab-Zeitstempel erlaubt' };
/* Spalten der ausgeschlossenen Gruppen. Sie werden aus den Zeilen ENTFERNT, bevor Fehleranalyse, Hypothesen, Erkenntnisse oder eine Merkmalswahl die
   Zeilen sehen - so koennen sie auch nicht auf Umwegen (Lage-Schnitte, Hypothesen-Merkmale, gespeicherte Erkenntnisse) in eine Prognose gelangen. */
function ausgeschlosseneSpalten(M){ var s=[]; Object.keys(NICHT_VORAB).forEach(function(g){ (M[g]||[]).forEach(function(n){ s.push(n); }); }); return s; }
/* Zeilen mit x nur aus den erlaubten Spalten (Liste) bzw. ohne die verbotenen (verbot=true). Das Original bleibt unveraendert. */
function beschneiden(zeilen, spalten, verbot){
  var set={}; spalten.forEach(function(n){ set[n]=1; });
  return zeilen.map(function(z){ var x={}; Object.keys(z.x).forEach(function(k){ if(verbot ? !set[k] : set[k]) x[k]=z.x[k]; }); return Object.assign({}, z, { x:x }); });
}
function ohneNichtVorab(zeilen, M){ return beschneiden(zeilen, ausgeschlosseneSpalten(M), true); }
function erlaubteGruppen(gruppen){ return gruppen.filter(function(g){ return !NICHT_VORAB[g]; }); }
var MIN_SPIELE=300;   /* gleich der Mindestzahl je Pruef-Fenster: weniger Faelle kann die Pruefung ohnehin nicht tragen */
function verfuegbar(gruppe, zeilen, M){
  var n=0, sp=M[gruppe]||[];
  zeilen.forEach(function(z){ for(var i=0;i<sp.length;i++){ var v=z.x[sp[i]]; if(typeof v==='number' && isFinite(v) && v!==0){ n++; return; } } });
  return n;
}
module.exports={ ausgeschlosseneSpalten:ausgeschlosseneSpalten, beschneiden:beschneiden, ohneNichtVorab:ohneNichtVorab, erlaubteGruppen:erlaubteGruppen, NICHT_VORAB:NICHT_VORAB, ARCHIV:ARCHIV, MIN_SPIELE:MIN_SPIELE, verfuegbar:verfuegbar };
