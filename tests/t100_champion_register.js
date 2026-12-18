/* (t100) Punkt 6 der Gesamtpruefung (15.12.2026): Experimentregister (nur ergaenzen) und Champion/Challenger (ersetzt nur nach fester Regel). */
var u=require('./umgebung.js'), CH=require('../core/model/champion.js'), EX=require('../core/model/experimente.js');
var H=3.47;
function vgl(kz,ks,cz){ return { kandidatGegenChampion:function(){ return { z:kz, stabil:ks }; }, championGegenBasis:function(){ return { z:cz, stabil:true }; } }; }
u.block('Champion und Challenger (feste Regeln)');
var e=CH.entscheide(null, ['staerke'], vgl(0,true,0), H, '2026-12-15');
u.pruef('ohne Champion wird die erste Wahl Champion', e.aktion==='erstes' && e.champion.gruppen[0]==='staerke' && e.champion.seit==='2026-12-15');
var champ={ gruppen:['staerke'], seit:'2026-12-15' };
u.pruef('gleiche Wahl: Champion bleibt', CH.entscheide(champ, ['staerke'], vgl(0,true,0), H, '2026-12-16').aktion==='bleibt');
u.pruef('Challenger gewinnt klar und in jedem Fenster: ersetzt', (function(){ var r=CH.entscheide(champ, ['staerke','form'], vgl(4,true,5), H, '2026-12-16'); return r.aktion==='ersetzt' && r.champion.gruppen.length===2; })());
u.pruef('Gegenprobe: knapp unter der Huerde: Champion bleibt', CH.entscheide(champ, ['staerke','form'], vgl(3.4,true,5), H, '2026-12-16').champion===champ);
u.pruef('Gegenprobe: Huerde bestanden, aber nicht in jedem Fenster vorn: Champion bleibt', CH.entscheide(champ, ['staerke','form'], vgl(5,false,5), H, '2026-12-16').champion===champ);
u.pruef('ein schlechter Tag (leere Wahl) nimmt dem Champion nichts weg', (function(){ var r=CH.entscheide(champ, [], vgl(-1,false,2), H, '2026-12-16'); return r.aktion==='bleibt' && r.champion.gruppen[0]==='staerke'; })());
u.pruef('Champion deutlich schlechter als das Grundmodell: zurueckgestuft', (function(){ var r=CH.entscheide(champ, [], vgl(-5,false,-4), H, '2026-12-16'); return r.aktion==='zurueckgestuft' && r.champion.gruppen.length===0; })());
u.pruef('Gegenprobe: Reihenfolge der Gruppen ist egal', CH.gleich(['form','staerke'],['staerke','form']));

u.block('Experimentregister (nur ergaenzen)');
var lagen={ stichtag:'2026-08-01', huerde:H, mengen:[ { menge:'alle', versuche:[ { gruppe:'staerke', zu:[], z:3.06, vorsprung:0.001, standardfehler:0.0003, pruefart:'walk-forward', besteHuerde:false }, { gruppe:'form', zu:[], z:-0.03, vorsprung:0, standardfehler:0.0003, besteHuerde:false } ], champion:{ aktion:'bleibt', grund:'x', champion:{ gruppen:[] } } } ] };
var r1=EX.ergaenzen(null, EX.ausLagen(lagen), '2026-12-15');
u.pruef('erster Tag: 3 Eintraege (2 Gruppen, 1 Championentscheidung), alle abgelehnt', r1.neu===3 && r1.register.eintraege.length===3 && r1.register.zusammenfassung.abgelehnt===3);
var r2=EX.ergaenzen(r1.register, EX.ausLagen(lagen), '2026-12-16');
u.pruef('Gegenprobe: gleiche Ergebnisse am naechsten Tag werden nicht doppelt eingetragen, sondern als Wiederholung gezaehlt', r2.neu===0 && r2.wiederholt===3 && r2.register.eintraege.length===3 && r2.register.eintraege[0].wiederholt===1 && r2.register.eintraege[0].erstAm==='2026-12-15' && r2.register.eintraege[0].zuletzt==='2026-12-16');
lagen.mengen[0].versuche[0].z=3.6; lagen.mengen[0].versuche[0].besteHuerde=true;
var r2b=EX.ergaenzen(JSON.parse(JSON.stringify(r2.register)), EX.ausLagen(lagen), '2026-12-17');
u.pruef('Schluessel ohne Ergebnis (18.12.): gleiche Daten und gleiches Verfahren mit anderem Ergebnis = Wiederholung mit vermerkter Abweichung, kein neuer Versuch', r2b.neu===0 && r2b.register.eintraege[0].abweichungen && r2b.register.eintraege[0].abweichungen[0].z===3.6 && r2b.register.eintraege[0].z===3.06);
lagen.fingerabdruck={ n:70000, summe:'abcd1234' }; lagen.modellversion='mv2';
var r3=EX.ergaenzen(r2.register, EX.ausLagen(lagen), '2026-12-17');
u.pruef('neuer Datenbestand/Modellversion: neuer Eintrag, das alte bleibt unveraendert stehen', r3.neu===3 && r3.register.eintraege.length===6 && r3.register.eintraege[0].z===3.06 && r3.register.eintraege[0].entscheidung==='abgelehnt' && r3.register.eintraege[3].entscheidung==='angenommen' && r3.register.eintraege[3].daten==='70000-abcd1234');
u.pruef('Eintraege tragen Nummer, erstes Datum und Fenster-Angabe wo vorhanden', r3.register.eintraege.every(function(x,i){ return x.nr===i+1 && x.erstAm; }) && r3.register.eintraege[0].pruefart==='walk-forward');
process.exit(u.bilanz()?1:0);
