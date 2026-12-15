/* Punkt 2 der Gesamtpruefung (15.12.2026): Im Tageslauf muss alles Lernen VOR dem Tipp laufen, sonst arbeitet der Tipp mit Ergebnissen von gestern.
   Der Tipp wird danach abgelegt, mit Quote gemischt und bewertet. */
var fs=require('fs'), u=require('./umgebung.js');
var t=fs.readFileSync(__dirname+'/../.github/workflows/core-daten.yml','utf8').split('\n');
var namen=t.filter(function(l){ return /^      - name:/.test(l); }).map(function(l){ return l.replace(/^      - name:\s*/,''); });
function pos(p){ var r=[]; namen.forEach(function(n,i){ if(n.indexOf(p)===0) r.push(i); }); return r; }
function einmal(p){ var r=pos(p); return r.length===1?r[0]:-1; }
function pruefReihenfolge(namen2){ /* gibt Liste der Verstoesse zurueck */
  var P=function(p){ var r=[]; namen2.forEach(function(n,i){ if(n.indexOf(p)===0) r.push(i); }); return r; };
  var tipp=P('Prognose je Spiel')[0], v=[];
  ['Bzzoiro-Merkmale bauen','Fremde Vorhersager','Wikipedia-Aufmerksamkeit','Spielfehler lernen','Aufnahme gefundener Daten','Hypothesen aus eigenen Fehlern','Quellensuche','Uneinigkeit Core gegen Markt','Fehleranalyse'].forEach(function(p){ var i=P(p)[0]; if(!(i<tipp)) v.push(p+' laeuft nicht vor dem Tipp'); });
  var a=P('Prognose-Archiv'); if(a.length!==2||!(a[0]<tipp)||!(a[1]>tipp)) v.push('Archiv: ein Aufruf vor, einer nach dem Tipp erwartet');
  ['Quoten abholen','Kombi-Tipps Core','Messung Tipico'].forEach(function(p){ var i=P(p)[0]; if(!(i>tipp)) v.push(p+' laeuft nicht nach dem Tipp'); });
  return v;
}
u.block('Reihenfolge im Tageslauf');
var v=pruefReihenfolge(namen);
u.pruef('Lernen vor dem Tipp, Ablegen und Quote danach'+(v.length?': '+v.join('; '):''), v.length===0);
u.pruef('Die Schritte sind alle noch da (Tipp einmal, Bzzoiro-Merkmale einmal)', einmal('Prognose je Spiel')>0 && einmal('Bzzoiro-Merkmale bauen')>0);
u.pruef('Gegenprobe: im alten Zustand (Tipp vor dem Lernen) meldet die Pruefung Verstoesse', (function(){ var alt=namen.slice(); var i=alt.findIndex(function(n){ return n.indexOf('Prognose je Spiel')===0; }); var s=alt.splice(i,1)[0]; var j=alt.findIndex(function(n){ return n.indexOf('Bzzoiro-Merkmale bauen')===0; }); alt.splice(j+1,0,s); return pruefReihenfolge(alt).length>0; })());
process.exit(u.bilanz()?1:0);
