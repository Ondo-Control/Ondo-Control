/* ===================================================================================
   ONDO CORE - Experimentregister (Punkt 6 der Gesamtpruefung, 15.12.2026).
   Jeder gezaehlte Versuch des Core steht hier mit Menge, Idee, Ergebnis, Huerde und Stand. Das Register wird nur ERGAENZT, nie
   ueberschrieben oder verkuerzt. Gleiche Ergebnisse an einem spaeteren Tag werden nicht doppelt eingetragen, sondern zaehlen als
   Wiederholung. Reine Funktionen, kein Netz, keine Uhr (das Datum kommt vom Aufrufer).
   =================================================================================== */
/* Schluessel eines Versuchs (Korrektur 18.12.2026, Beanstandung ChatGPT): WAS wurde auf WELCHEN Daten mit WELCHEM Verfahren geprueft -
   Menge, Art, Name, Basis, Pruefart, Datenbestand (Fingerabdruck) und Modellversion. Das Ergebnis gehoert NICHT in den Schluessel:
   vorher galt ein Versuch mit anderem Ergebnis als neu, und eine echte Wiederholung blieb unerkannt. Kommt derselbe Schluessel mit einem
   anderen Ergebnis wieder, wird das als Abweichung vermerkt (das Verfahren waere dann nicht reproduzierbar). */
function schluessel(e){ return [e.menge, e.art, e.name, (e.zu||[]).join('+'), e.pruefart||'', e.daten||'?', e.modellversion||'?'].join('|'); }
function ergebnisGleich(a, b){ return a.z===b.z && a.vorsprung===b.vorsprung && a.entscheidung===b.entscheidung; }
/* register: { schema, eintraege:[] }; neue: Liste { menge, art, name, zu, z, huerde, vorsprung, entscheidung, ... }; heute: Datum */
function ergaenzen(register, neue, heute){
  register=register||{ schema:1, eintraege:[] }; var index={}, neuAnzahl=0, wieder=0;
  register.eintraege.forEach(function(e){ index[e.schluessel]=e; });   /* alte Eintraege behalten ihren alten Schluessel (Ergebnis darin): sie kollidieren nicht mit neuen */
  neue.forEach(function(n){
    var k=schluessel(n), alt=index[k];
    if(alt){ alt.wiederholt=(alt.wiederholt||0)+1; alt.zuletzt=heute; wieder++; if(!ergebnisGleich(alt, n)) alt.abweichungen=(alt.abweichungen||[]).concat([{ am:heute, z:n.z, vorsprung:n.vorsprung, entscheidung:n.entscheidung }]).slice(-5); return; }
    var e=Object.assign({}, n, { nr:register.eintraege.length+1, schluessel:k, erstAm:heute, zuletzt:heute, wiederholt:0 });
    register.eintraege.push(e); index[k]=e; neuAnzahl++;
  });
  register.zusammenfassung={ eintraege:register.eintraege.length, angenommen:register.eintraege.filter(function(e){ return e.entscheidung==='angenommen'; }).length, abgelehnt:register.eintraege.filter(function(e){ return e.entscheidung==='abgelehnt'; }).length };
  return { register:register, neu:neuAnzahl, wiederholt:wieder };
}
/* Eintraege aus dem Ergebnis von lagen_lauf.lauf() */
function ausLagen(lagen){
  var aus=[], fp=lagen.fingerabdruck, daten=fp?fp.n+'-'+fp.summe:'?', mv=lagen.modellversion||'?';
  (lagen.mengen||[]).forEach(function(m){
    (m.versuche||[]).forEach(function(v){
      aus.push({ menge:m.menge, art:'merkmalsgruppe', name:v.gruppe, zu:v.zu||[], pruefart:v.pruefart||'einzeln', z:v.z, huerde:lagen.huerde, vorsprung:v.vorsprung, standardfehler:v.standardfehler,
                 fenster:v.fenster||null, entscheidung:v.besteHuerde?'angenommen':'abgelehnt', stand:lagen.stichtag, daten:daten, modellversion:mv, betrachtung:lagen.betrachtung });
    });
    if(m.nichtlinear){ var n=m.nichtlinear; aus.push({ menge:m.menge, art:'netz', name:n.versuch, zu:[], pruefart:'einzeln', z:n.z, huerde:lagen.huerde, vorsprung:n.vorsprung, standardfehler:n.standardfehler, entscheidung:n.uebernommen?'angenommen':'abgelehnt', stand:lagen.stichtag, daten:daten, modellversion:mv, betrachtung:lagen.betrachtung }); }
    if(m.champion) aus.push({ menge:m.menge, art:'champion', name:m.champion.aktion, zu:(m.champion.champion&&m.champion.champion.gruppen)||[], z:0, huerde:lagen.huerde, vorsprung:0, entscheidung:m.champion.aktion==='ersetzt'||m.champion.aktion==='erstes'?'angenommen':'abgelehnt', grund:m.champion.grund, stand:lagen.stichtag, daten:daten, modellversion:mv, betrachtung:lagen.betrachtung });
  });
  return aus;
}
module.exports={ ergaenzen:ergaenzen, ausLagen:ausLagen, schluessel:schluessel };
