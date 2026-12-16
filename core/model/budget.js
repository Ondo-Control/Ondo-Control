/* ===================================================================================
   ONDO CORE - Festes Fehlerbudget und Wiederholungsschutz (16.12.2026, Beanstandung ChatGPT 15.12.: wiederholte und adaptive Versuche).
   Warum: Wer dieselbe Merkmalswahl jeden Tag auf fast denselben Daten neu prueft, schaut oft hin und nimmt irgendwann eine Zufallswahl an.
   Regeln (fest vorab, nicht ergebnisabhaengig):
     1. Dieselben Daten (gleicher Fingerabdruck) werden NIE ein zweites Mal geprueft; die letzte Entscheidung gilt weiter.
     2. Eine neue Betrachtung ("Look") der Wahl gibt es nur nach ausreichend neuen Daten: mindestens MIN_NEUE_SPIELE neue Spiele UND mindestens
        MIN_TAGE Tage seit der letzten Betrachtung. Sonst gilt die letzte Entscheidung weiter ("zu frueh").
     3. Look 1 hat die bisherige Huerde (Alpha 5 % durch die Zahl aller Ideen), UNVERAENDERT. Jede weitere Betrachtung j hat Alpha/(j*(j+1)) durch
        die Zahl aller Ideen, also eine HOEHERE Huerde. Die Summe aller Folge-Betrachtungen bleibt unter Alpha/2, das Gesamtbudget unter 1,5 mal Alpha.
        Es wird nie eine Huerde gesenkt.
   Reine Funktionen, kein Netz, keine Uhr (das Datum kommt vom Aufrufer, meist der Datenstand).
   =================================================================================== */
var ALPHA=0.05, MIN_NEUE_SPIELE=1000, MIN_TAGE=60;

/* Fingerabdruck einer Spielmenge: Anzahl, letztes Datum, Summe ueber die Spiel-IDs (FNV). zeilen: Faelle { r:{ id, datum } } */
function fingerabdruck(zeilen){
  var h=2166136261, letzte='', n=0;
  zeilen.forEach(function(z){ n++; if(z.r.datum>letzte) letzte=z.r.datum; var s=String(z.r.id); for(var i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } });
  return { n:n, letzte:letzte, summe:('0000000'+h.toString(16)).slice(-8) };
}
function tageZwischen(a,b){ return Math.round((Date.parse(b+'T12:00:00Z')-Date.parse(a+'T12:00:00Z'))/86400000); }

/* stand: { looks:[{ nr, am, n, letzte, summe, huerde }] } oder null. fp: Fingerabdruck. heute: 'JJJJ-MM-TT'.
   Gibt { aktion:'pruefen'|'ueberspringen', grund, look } zurueck. */
function entscheide(stand, fp, heute){
  var looks=(stand&&stand.looks)||[];
  if(!looks.length) return { aktion:'pruefen', look:1, grund:'erste Betrachtung' };
  var l=looks[looks.length-1];
  if(l.summe===fp.summe && l.n===fp.n) return { aktion:'ueberspringen', look:looks.length, grund:'gleiche Daten wie Betrachtung '+l.nr+' ('+l.am+'), kein zweiter Blick' };
  var neu=fp.n-l.n, tage=tageZwischen(l.am, heute);
  if(neu<MIN_NEUE_SPIELE) return { aktion:'ueberspringen', look:looks.length, grund:'erst '+neu+' neue Spiele seit Betrachtung '+l.nr+' (verlangt '+MIN_NEUE_SPIELE+')' };
  if(tage<MIN_TAGE) return { aktion:'ueberspringen', look:looks.length, grund:'erst '+tage+' Tage seit Betrachtung '+l.nr+' (verlangt '+MIN_TAGE+')' };
  return { aktion:'pruefen', look:looks.length+1, grund:neu+' neue Spiele, '+tage+' Tage seit Betrachtung '+l.nr };
}
/* Huerde fuer Betrachtung j bei 'ideen' gezaehlten Ideen. zFuer: Funktion alpha -> z (aus lagen_lauf). Look 1 = bisherige Huerde. */
function huerdeFuer(look, ideen, zFuer){
  var a=ALPHA/ideen/(look<=1?1:look*(look+1));
  return Math.round(zFuer(a)*100)/100;
}
/* Eintrag nach einer Betrachtung */
function eintragen(stand, look, fp, heute, huerde){
  var s={ looks:((stand&&stand.looks)||[]).slice() };
  s.looks.push({ nr:look, am:heute, n:fp.n, letzte:fp.letzte, summe:fp.summe, huerde:huerde });
  return s;
}
module.exports={ fingerabdruck:fingerabdruck, entscheide:entscheide, huerdeFuer:huerdeFuer, eintragen:eintragen, ALPHA:ALPHA, MIN_NEUE_SPIELE:MIN_NEUE_SPIELE, MIN_TAGE:MIN_TAGE };
