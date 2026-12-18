/* (t110) Korrekturen 18.12.2026 (dritte Pruefung ChatGPT): Zeitpunkt-Treue im ganzen Datenfluss, Fehlerbudget als Gesamtkonzept mit gezaehlten Tests,
   Uebernahme bestaetigter Erkenntnisse (Lagen UND selbst entdeckte Quellen) nachweislich in die Tipps - unabhaengig von der normalen Merkmalswahl. */
var u=require('./umgebung.js'), fs=require('fs'), path=require('path');
var LA=require('../core/model/lagen.js'), LL=require('../core/model/lagen_lauf.js'), LP=require('../core/model/lagen_produktion.js'), QA=require('../core/model/quellenarchiv.js');
var EU=require('../core/model/erkenntnisse_uebergabe.js'), PB=require('../core/model/pruefbuch.js'), SP=require('../core/model/selbstpruefung.js'), FM=require('../core/model/fachmodul.js').aktiv();
function rng(seed){ var s=seed>>>0; return function(){ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
function normal(r){ var a=0; for(var i=0;i<12;i++) a+=r(); return a-6; }
var B=[0.45,0.27,0.28];
/* Welt: staerke wirkt, reise wirkt (selbst entdeckte Quelle), eine Lage "dElo hoch" wirkt zusaetzlich; regen ist ein Leck (haengt am Ergebnis) */
function welt(seed, n){ var R=rng(seed), a=[];
  for(var i=0;i<n;i++){ var x={ lnH:Math.log(B[0]), lnD:Math.log(B[1]), lnA:Math.log(B[2]) };
    ['dPpg3','dPpg5','dPpg10','dGd5','dGd10','dOrt','dRuhe','dSaisonPpg','dSaisonGd','dElo','tempo10'].forEach(function(k){ x[k]=normal(R); });
    x.reiseKm=Math.abs(normal(R)); x.wind=0; x.temp=0;
    var s=0.4*x.dElo+(x.reiseKm>1?-0.9:0), lg=[Math.log(B[0])+s, Math.log(B[1]), Math.log(B[2])-s], e=lg.map(Math.exp), t=e[0]+e[1]+e[2], p=e.map(function(v){ return v/t; }), u1=R(), y=u1<p[0]?0:(u1<p[0]+p[1]?1:2);
    x.regen=y===0?1:0;   /* Leck: erst nach dem Spiel bekannt */
    var d=new Date(Date.UTC(2020,0,1)+Math.floor(i*2000/n)*86400000).toISOString().slice(0,10);
    a.push({ x:x, y:y, mitAufst:false, r:{ id:'u'+seed+'-'+i, liga:'t.1', saison:'1', datum:d, rolle:i%5===0?'pruefen':'lernen', heimKey:'h', gastKey:'g' } }); }
  return a; }
var T={ maxRunden:60, geduld:60, lernrate:1, bremse:0.0001 }, ST='2025-06-01';

u.block('Zeitpunkt-Treue im Datenfluss');
var Z=welt(1, 4000);
var ohne=QA.ohneNichtVorab(Z, LA.MERKMALE), verb=QA.ausgeschlosseneSpalten(LA.MERKMALE);
u.pruef('ausgeschlossene Spalten: Wetter und Aufstellung ('+verb.join(',')+')', verb.indexOf('regen')>=0 && verb.indexOf('dLnStart')>=0);
u.pruef('Zeilen ohne Vorab-Unbekanntes: keine Zeile traegt noch eine solche Spalte', ohne.every(function(z){ return verb.every(function(k){ return !(k in z.x); }); }) && ohne.every(function(z){ return 'reiseKm' in z.x; }));
var GZ=LL.gruppenZurWahl(FM);
u.pruef('Merkmalswahl der Produktion: Wetter steht nicht zur Wahl, Aufstellung nur im Pfad mitAufstellung', GZ.alle.indexOf('wetter')<0 && GZ.mitAufstellung.indexOf('wetter')<0 && GZ.alle.indexOf('aufst')<0 && GZ.mitAufstellung.indexOf('aufst')>=0);
var FA=require('../core/model/fehleranalyse.js'), dims=FA.dimsBauen(ohne.filter(function(z){ return z.r.rolle==='pruefen'; }).map(function(z){ return { z:z }; }), 5);
u.pruef('Lage-Schnitte der Hypothesen entstehen nur aus erlaubten Spalten (Gegenprobe zum Leck regen)', dims.length>0 && dims.every(function(d){ return verb.indexOf(d.name)<0; }));
var dimsLeck=FA.dimsBauen(Z.filter(function(z){ return z.r.rolle==='pruefen'; }).map(function(z){ return { z:z }; }), 5);
u.pruef('Gegenprobe: mit ungefilterten Zeilen waere das Leck ein Schnitt (der Filter ist also noetig)', dimsLeck.some(function(d){ return d.name==='regen'; }));
var erkLeck={ aktiv:[{ art:'lage', def:{ id:'leck', name:'hyp_leck', dimension:'regen', art:'zahl', kanten:[0.5], schnitt:'regen Stufe 2/2 (hoechste)' }, uebernahme:{ pruefbuchVersuch:2 } }] };
var PL=LP.produktion(Z, { stichtag:ST, mengen:[{ menge:'alle', gewaehlt:['staerke'] }] }, '2026-12-31', T, ST, erkLeck)[0];
u.pruef('Gespeicherte Erkenntnis ueber eine Spalte, die vor dem Spiel unbekannt ist: kommt NICHT ins Produktionsmodell', PL.namen.indexOf('hyp_leck')<0 && PL.erkenntnisse.length===0);
var tr0=require('../core/data/trainer_bauen.js');
var amt=tr0.amtszeit([['2020-01-01','2020-03-09'],['2020-03-10',null]], '2020-03-09');
u.pruef('Trainer: am Vortag eines Wechsels am Spieltag gilt noch der alte Trainer (lagen.js rechnet mit dem Vortag)', !!amt && amt[0]==='2020-01-01' && /vortag\(r\.datum\)/.test(fs.readFileSync(path.join(__dirname,'..','core','model','lagen.js'),'utf8')));

u.block('Uebernahme: Lage UND Quelle gehen in beide Produktionsmodelle, unabhaengig von der Merkmalswahl');
var defL={ id:'lage-elo', name:'hyp_elo', dimension:'dElo', art:'zahl', kanten:[1], schnitt:'dElo Stufe 2/2 (hoechste)' };
var erk={ aktiv:[ { art:'lage', def:defL, uebernahme:{ pruefbuchVersuch:2 } }, { art:'quelle', gruppe:'reise', def:{ id:'quelle:reise', name:'reise', art:'quelle' }, uebernahme:{ pruefbuchVersuch:2 } }, { art:'quelle', gruppe:'wetter', def:{ id:'quelle:wetter', name:'wetter', art:'quelle' } } ] };
var lagen={ stichtag:ST, mengen:[{ menge:'alle', gewaehlt:['staerke'] }, { menge:'mitAufstellung', gewaehlt:['staerke'] }] };
var Zm=Z.map(function(z){ return Object.assign({}, z, { mitAufst:true }); });
var P=LP.produktion(Zm, lagen, '2026-12-31', T, ST, erk);
P.forEach(function(m){
  var nq=m.uebernahmeNachweis.filter(function(n){ return n.erkenntnis==='quelle:reise'; })[0], nl=m.uebernahmeNachweis.filter(function(n){ return n.erkenntnis==='lage-elo'; })[0];
  u.pruef(m.menge+': Quelle reise steht im Modell, obwohl die Merkmalswahl sie nicht gewaehlt hat (Gewicht '+(nq&&nq.groesstesGewicht)+', Stopp ohne '+(nq&&nq.stoppOhne)+' / mit '+(nq&&nq.stoppMit)+')', nq && nq.imModell && nq.wirksam && m.quellenAusErkenntnissen.indexOf('reise')>=0 && nq.vorsprungStopp>0);
  u.pruef(m.menge+': Lage-Erkenntnis steht im Modell mit Gewicht', nl && nl.imModell && nl.wirksam && m.namen.indexOf('hyp_elo')>=0);
  u.pruef(m.menge+': Wetter-Quelle wird trotz Erkenntnis nie aufgenommen', m.gruppen.indexOf('wetter')<0 && !m.uebernahmeNachweis.some(function(n){ return n.erkenntnis==='quelle:wetter'; }));
});
/* Tipp-Nachweis: prognose.js rechnet je Tipp die Verschiebung ohne jede Erkenntnis */
var PG=require('../core/model/prognose.js');
var lv={ modellversion:'mv', gesamt:{ spiele:1 }, zyklen:[{ bis:'2025-01-01' }], erkenntnisse:[ { art:'quelle', gruppe:'reise', def:{ id:'quelle:reise', name:'reise', art:'quelle' }, letzterBeleg:{ z:9 } }, { art:'quelle', gruppe:'wetter', def:{ id:'quelle:wetter', name:'wetter', art:'quelle' }, letzterBeleg:{ z:9 } }, { def:defL, letzterBeleg:{ z:9 } } ] };
var bu=PB.leer(), ue=EU.uebergeben(lv, bu, '2026-12-18');
u.pruef('Uebergabe nimmt Quellen mit (reise), nie Wetter; ein Versuch im Pruefbuch mit 2 Tests', ue.aktiv.some(function(e){ return e.def.id==='quelle:reise'; }) && !ue.aktiv.concat(ue.nichtUebernommen).some(function(e){ return e.gruppe==='wetter'; }) && bu.versuche.length===1 && bu.versuche[0].tests===2);
var e2=EU.ausTageslauf(null, { pruefbuchVersuch:7, dims:[{ name:'dElo', art:'zahl', kanten:[1] }], ergebnisse:[ { h:{ id:'h1', name:'hyp_h1', dimension:'dElo', schnitt:'dElo Stufe 2/2 (hoechste)' }, r:{ besteHuerde:true, z:5, huerde:4 } }, { h:{ id:'h2', name:'hyp_h2', dimension:'dElo', schnitt:'x' }, r:{ besteHuerde:false, z:1, huerde:4 } } ] }, '2026-12-18');
u.pruef('W1: bestandene Hypothese des Tageslaufs wird nur KANDIDAT (abgelehnte gar nicht), nicht aktiv, nicht uebernommen', e2.neu.join()==='h1' && e2.datei.aktiv.length===0 && e2.datei.kandidatenTageslauf.length===1 && e2.datei.kandidatenTageslauf[0].uebernahme.uebernommen===false && e2.datei.kandidatenTageslauf[0].uebernahme.pruefbuchVersuch===7);
var altDatei={ schema:1, aktiv:[ { herkunft:'tageslauf', def:{ id:'alt1', name:'hyp_alt1' }, uebernahme:{ uebernommen:true, z:5, huerde:4 } }, { def:defL, uebernahme:{ uebernommen:true } } ], ausTageslauf:[ { herkunft:'tageslauf', def:{ id:'alt2', name:'hyp_alt2' }, uebernahme:{ uebernommen:true } } ] };
var e3=EU.ausTageslauf(altDatei, { ergebnisse:[] }, '2026-12-19');
u.pruef('W1: alte, sofort uebernommene Tages-Hypothesen werden zu Kandidaten zurueckgestuft; die bestaetigte Erkenntnis aus dem Lernverlauf bleibt aktiv', e3.geaendert && e3.datei.aktiv.length===1 && e3.datei.aktiv[0].def===defL && e3.datei.kandidatenTageslauf.map(function(a){ return a.def.id; }).sort().join()==='alt1,alt2' && !e3.datei.ausTageslauf && e3.datei.kandidatenTageslauf.every(function(a){ return a.uebernahme.uebernommen===false; }));
var defK={ id:'kand-elo', name:'hyp_kand', dimension:'dElo', art:'zahl', kanten:[1], schnitt:'dElo Stufe 2/2 (hoechste)' };
var PK=LP.produktion(Z, { stichtag:ST, mengen:[{ menge:'alle', gewaehlt:['staerke'] }] }, '2026-12-31', T, ST, { aktiv:[ { art:'lage', herkunft:'tageslauf', def:defK, uebernahme:{ uebernommen:true } }, { art:'lage', def:Object.assign({}, defK, { id:'kand2', name:'hyp_kand2' }), uebernahme:{ uebernommen:false } } ] })[0];
u.pruef('W1: Kandidat des Tageslaufs (auch falsch als aktiv eingetragen) kommt NICHT ins Produktionsmodell', PK.namen.indexOf('hyp_kand')<0 && PK.namen.indexOf('hyp_kand2')<0 && PK.erkenntnisse.length===0);
u.pruef('Gegenprobe: dieselbe Lage als bestaetigte Erkenntnis aus dem Lernverlauf steht im Modell', P[0].namen.indexOf('hyp_elo')>=0);

var mA=P[0], x=Object.assign({}, Zm[0].x), lsO={ namen:mA.namen, standardisierung:mA.standardisierung, gewichte:mA.gewichte };
u.pruef('prognose.js exportiert den Tipp-Nachweis', typeof PG.erkenntnisImTipp==='function');
if(typeof PG.erkenntnisImTipp==='function'){
  x.hyp_elo=x.dElo>=1?1:0; x.reiseKm=3;
  var q={ p:LA.vorhersage(lsO, x), quelle:'Rueckfall' }, t=PG.erkenntnisImTipp(q, lsO, lsO, x, mA, P[1]);
  var tq=t.filter(function(a){ return a.erkenntnis==='quelle:reise'; })[0];
  u.pruef('Tipp-Nachweis: die Quelle verschiebt diesen Tipp ('+(tq&&tq.verschiebung)+')', tq && tq.verschiebung>0);
}
u.block('Selbstpruefung: Uebernahme und Budget, mit Gegenproben');
var buch={ schema:2, versuche:[ { nr:1, art:'vorlauf (alte Regeln)', alpha:PB.alphaVersuch(1), alphaJeTest:PB.alphaVersuch(1)/825, huerde:4.01, tests:825, gueltigkeit:'nachgetragen: x' }, { nr:2, art:'merkmalswahl', alpha:PB.alphaVersuch(2), alphaJeTest:PB.alphaVersuch(2)/192, huerde:3.92, tests:192, ergebnis:{ testsTatsaechlich:84 } } ] };
var erkS={ aktiv:ue.aktiv.map(function(e){ return Object.assign({}, e, { uebernahme:{ pruefbuchVersuch:2 } }); }) };
var r1=SP.pruefen({ produktion:{ mengen:P }, erkenntnisse:erkS, pruefbuch:buch });
u.pruef('ok: jede uebernommene Erkenntnis steht in jedem Produktionsmodell, Budget gedeckt ('+r1.filter(function(x){ return !x.ok; }).map(function(x){ return x.frage; }).join(' | ')+')', r1.filter(function(x){ return x.gruppe==='uebernahme' || x.gruppe==='statistik'; }).every(function(x){ return x.ok; }) && r1.some(function(x){ return x.gruppe==='uebernahme'; }));
var Pbad=JSON.parse(JSON.stringify(P)); Pbad[1].uebernahmeNachweis=Pbad[1].uebernahmeNachweis.filter(function(n){ return n.art!=='quelle'; }); Pbad[1].namen=Pbad[1].namen.filter(function(n){ return n!=='reiseKm'; });
u.pruef('Gegenprobe: fehlt die Quelle im Modell mitAufstellung -> FEHL', SP.pruefen({ produktion:{ mengen:Pbad }, erkenntnisse:erkS }).some(function(x){ return x.gruppe==='uebernahme' && !x.ok; }));
var buchBad=JSON.parse(JSON.stringify(buch)); buchBad.versuche[1].ergebnis.testsTatsaechlich=300;
u.pruef('Gegenprobe: mehr Tests ausgefuehrt als angemeldet -> FEHL', SP.pruefen({ pruefbuch:buchBad }).some(function(x){ return /mehr Tests/.test(x.frage) && !x.ok; }));
var Pk=JSON.parse(JSON.stringify(P)); Pk[0].namen=Pk[0].namen.concat(['hyp_kandX']);
u.pruef('Selbstpruefung W1: Kandidat des Tageslaufs nicht im Modell -> ok', SP.pruefen({ produktion:{ mengen:P }, erkenntnisse:{ aktiv:[], kandidatenTageslauf:[{ def:{ id:'kX', name:'hyp_kandX' } }] } }).filter(function(x){ return /Kandidat des Tageslaufs/.test(x.frage); }).every(function(x){ return x.ok; }));
u.pruef('Gegenprobe: Kandidat steht doch im Produktionsmodell -> FEHL', SP.pruefen({ produktion:{ mengen:Pk }, erkenntnisse:{ aktiv:[], kandidatenTageslauf:[{ def:{ id:'kX', name:'hyp_kandX' } }] } }).some(function(x){ return /Kandidat des Tageslaufs/.test(x.frage) && !x.ok; }));
var erkBad={ aktiv:[{ def:{ id:'x', name:'hyp_x' }, uebernahme:{ pruefbuchVersuch:1 } }] };
u.pruef('Gegenprobe: Erkenntnis aus einem nachgetragenen Versuch -> FEHL', SP.pruefen({ pruefbuch:buch, erkenntnisse:erkBad }).some(function(x){ return /gueltigen Versuch/.test(x.frage) && !x.ok; }));
u.block('Testgrenze der Merkmalswahl');
LL.setzeTestgrenze(3); var folgen=LL.folgenBauen(Z.filter(function(z){ return z.r.datum<ST; }), ST);
var w=LL.waehle('alle', Z.filter(function(z){ return z.r.rolle==='lernen' && z.r.datum<ST; }), Z.filter(function(z){ return z.r.rolle==='pruefen' && z.r.datum<ST; }), ['form','staerke','ort','ruhe','reise'], T, folgen, null, '2026-12-18');
var st=LL.testStand(); LL.setzeTestgrenze(null);
u.pruef('nie mehr Tests als angemeldet: Grenze 3, ausgefuehrt '+st.gezaehlt+', ausgelassen '+st.ausgelassen+', Versuche im Bericht '+w.versuche.length, st.gezaehlt===3 && st.ausgelassen>0 && w.versuche.length===3);
process.exit(u.bilanz()?1:0);
