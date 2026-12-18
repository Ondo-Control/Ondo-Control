/* ===================================================================================
   ONDO CORE - Festes Fehlerbudget und Wiederholungsschutz (16.12.2026, ueberarbeitet 18.12.2026 nach Pruefung durch ChatGPT).
   Warum: Wer dieselbe Merkmalswahl immer wieder auf fast denselben Daten prueft oder das Verfahren so lange aendert, bis etwas besteht,
   nimmt irgendwann eine Zufallswahl an. Regeln (fest vorab, nicht ergebnisabhaengig):
     1. Eine Betrachtung ("Look") ist eindeutig durch Datenbestand (Fingerabdruck) UND Modellversion (lagen_lauf.modellversion).
        Dieselbe Kombination wird NIE ein zweites Mal geprueft; die letzte Entscheidung gilt weiter.
     2. Neue Modellversion (geaendertes Rechenverfahren, z. B. eine Fehlerkorrektur): neue Betrachtung, auch auf denselben Daten -
        aber mit der hoeheren Huerde der naechsten Betrachtung. Ein geaendertes Verfahren bekommt also keinen freien zweiten Versuch.
     3. Gleiche Modellversion, mehr Daten: neue Betrachtung nur, wenn die Spielzahl so gewachsen ist, dass ein Effekt, der die alte Huerde
        gerade verfehlt hat, die neue Huerde ueberhaupt erreichen kann. Der z-Wert eines festen Effekts waechst mit der Wurzel der Spielzahl,
        also: n_neu >= n_alt * (Huerde_neu / Huerde_alt)^2. Bei 64.897 Spielen und Huerde 3,47 -> 3,92 sind das rund 18.000 neue Spiele.
        Mit weniger Spielen wuerde die Betrachtung nur Alpha verbrauchen, ohne eine Entscheidung aendern zu koennen.
        (Ersetzt die frueheren Grenzen "1.000 Spiele und 60 Tage", die keine solche Begruendung hatten.)
     4. Huerde: Betrachtung 1 = bisherige Huerde (Alpha 5 % geteilt durch die Zahl aller Ideen). Betrachtung j >= 2: Alpha/(j*(j+1)) durch die
        Zahl der Ideen, also hoeher. Summe aller Folge-Betrachtungen unter Alpha/2, Gesamtbudget unter 1,5 mal Alpha. Nie gesenkt.
   Reine Funktionen, kein Netz, keine Uhr.
   =================================================================================== */
var ALPHA=0.05;

/* Fingerabdruck einer Spielmenge: Anzahl, letztes Datum, Summe ueber die Spiel-IDs (FNV). zeilen: Faelle { r:{ id, datum } } */
function fingerabdruck(zeilen){
  var h=2166136261, letzte='', n=0;
  zeilen.forEach(function(z){ n++; if(z.r.datum>letzte) letzte=z.r.datum; var s=String(z.r.id); for(var i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } });
  return { n:n, letzte:letzte, summe:('0000000'+h.toString(16)).slice(-8) };
}
/* Huerde fuer Betrachtung j bei 'ideen' gezaehlten Ideen. zFuer: Funktion alpha -> z (aus lagen_lauf). Look 1 = bisherige Huerde. */
function huerdeFuer(look, ideen, zFuer){
  var a=ALPHA/ideen/(look<=1?1:look*(look+1));
  return Math.round(zFuer(a)*100)/100;
}
/* Mindest-Spielzahl fuer die naechste Betrachtung bei gleicher Modellversion (Regel 3) */
function mindestSpiele(nAlt, huerdeAlt, huerdeNeu){ return Math.ceil(nAlt*Math.pow(huerdeNeu/huerdeAlt,2)); }

/* stand: { looks:[{ nr, am, n, letzte, summe, huerde, modellversion }] } oder null. fp: Fingerabdruck. mv: Modellversion.
   huerdeVon(j): Huerde der Betrachtung j (fuer Regel 3). Gibt { aktion:'pruefen'|'ueberspringen', grund, look } zurueck. */
function entscheide(stand, fp, heute, mv, huerdeVon){
  var looks=(stand&&stand.looks)||[];
  if(!looks.length) return { aktion:'pruefen', look:1, grund:'erste Betrachtung' };
  var gleich=looks.filter(function(l){ return l.summe===fp.summe && l.n===fp.n && (l.modellversion||'')===(mv||''); })[0];
  if(gleich) return { aktion:'ueberspringen', look:looks.length, grund:'gleiche Daten und gleiche Modellversion wie Betrachtung '+gleich.nr+' ('+gleich.am+'), kein zweiter Blick' };
  var l=looks[looks.length-1], j=looks.length+1;
  if((l.modellversion||'')!==(mv||'')) return { aktion:'pruefen', look:j, grund:'neue Modellversion ('+String(mv).split('|')[0]+' statt '+(String(l.modellversion||'vor 18.12.2026').split('|')[0])+'): neue Betrachtung mit hoeherer Huerde' };
  var hA=l.huerde||(huerdeVon?huerdeVon(l.nr):null), hN=huerdeVon?huerdeVon(j):null;
  var noetig=(hA&&hN)?mindestSpiele(l.n, hA, hN):Infinity;
  if(fp.n<noetig) return { aktion:'ueberspringen', look:looks.length, grund:fp.n+' Spiele, fuer Betrachtung '+j+' noetig '+noetig+' (Huerde '+hA+' -> '+hN+'; z waechst mit der Wurzel der Spielzahl)' };
  return { aktion:'pruefen', look:j, grund:fp.n+' Spiele (noetig '+noetig+') seit Betrachtung '+l.nr };
}
/* Eintrag nach einer Betrachtung */
function eintragen(stand, look, fp, heute, huerde, mv){
  var s={ looks:((stand&&stand.looks)||[]).slice() };
  s.looks.push({ nr:look, am:heute, n:fp.n, letzte:fp.letzte, summe:fp.summe, huerde:huerde, modellversion:mv||null });
  return s;
}
module.exports={ fingerabdruck:fingerabdruck, entscheide:entscheide, huerdeFuer:huerdeFuer, mindestSpiele:mindestSpiele, eintragen:eintragen, ALPHA:ALPHA };
