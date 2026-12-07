/* Spielfehler lernen (Ondo 7.12.2026): Core erkennt Fehler selbst, leitet nur bei belegter Abweichung eine Lehre ab, prueft Aehnlichkeit, meldet Muster, wirkt erst nach Pruefung an neuen Spielen. */
var GD=require('../core/model/gedaechtnis.js'), LH=require('../core/model/lehren.js'), SF=require('../core/model/spielfehler.js'), PA=require('../core/model/prognose_archiv.js');
var ok=0,bad=0; function t(n,c){ if(c){ ok++; console.log('  ✓ '+n); } else { bad++; console.log('  ✗ '+n); } }
var HEUTE='2026-12-07';
function xs(mitte, i){ var o={}; ['a','b','c','d','e','f'].forEach(function(k,j){ o[k]=mitte+((i*7+j*3)%11-5)*0.02; }); return o; }
// Pool: Lage A (x um 0): Heimsieg wird mit 40% angesetzt, trat aber in 70% ein. Lage B (x um 5): gut kalibriert.
var extra=[], n;
for(n=0;n<60;n++) extra.push({ key:'A'+n, x:xs(0,n), p:[0.4,0.3,0.3], i:(n%10<7?0:(n%2?1:2)) });
for(n=0;n<60;n++) extra.push({ key:'B'+n, x:xs(5,n), p:[0.4,0.3,0.3], i:(n%10<4?0:(n%10<7?1:2)) });
function spiel(lage, nr, p, ausgang, datum, erstellt, extraFelder){ var e={ liga:'L', datum:datum, heim:'H'+nr, gast:'G'+nr, erstelltAm:erstellt, lagenStand:'Test-Parameter 1', p:p, tipp:'x', x:xs(lage, 100+nr),
  ergebnis:{ tore:'1:0', ausgang:['Heimsieg','Remis','Auswaertssieg'][ausgang], verlust:1, treffer:true } }; return Object.assign(e, extraFelder||{}); }
function neuGed(){ return GD.neu(GD.speicherAdapter(), function(){ return HEUTE+'T00:00:00Z'; }); }
var g=neuGed(), stand={}, archiv={ eintraege:{} };
// Erkennen
var s1=spiel(0,1,[0.15,0.30,0.55],0,'2026-11-01','2026-10-30');
t('Fehlerart: Ausgang mit unter 20 Prozent trat ein -> spiel-ueberraschung (und Tipp 55% nicht 60 -> nicht sicher-falsch)', SF.erkennen(s1).join()==='spiel-ueberraschung');
t('Fehlerart: 70% sicher und falsch -> spiel-sicher-falsch', SF.erkennen(spiel(0,2,[0.7,0.2,0.1],1,'2026-11-01','2026-10-30')).join()==='spiel-sicher-falsch');
t('Gegenprobe: kalibrierter Treffer ist kein Fehler', SF.erkennen(spiel(0,3,[0.5,0.3,0.2],0,'2026-11-01','2026-10-30')).length===0);
t('Tore 2,5 daneben -> spiel-tore-daneben', SF.erkennen(spiel(0,4,[0.5,0.3,0.2],0,'2026-11-01','2026-10-30',{ erwTore:{ heim:0.8, gast:0.6 }, ergebnis:{ tore:'4:1', ausgang:'Heimsieg' } })).indexOf('spiel-tore-daneben')>=0);
// Lehre aus belegter Abweichung
archiv.eintraege['k1']=s1;
var b1=SF.verarbeiten(g, archiv, extra, stand, HEUTE);
var l=LH.alle(g).filter(function(x){ return x.quelle==='spiele'; });
t('Belegte Abweichung in aehnlichen Spielen -> eine neue Lehre aus Spielen', b1.neueLehren===1 && l.length===1);
t('Lehre ist Kandidat und wirkt nicht', l[0].status==='kandidat' && SF.anwenden(g, xs(0,5), [0.4,0.3,0.3]).p[0]===0.4);
t('Lehre nennt Zahlen, Parameterstand, Korrektur und das Pruefen der aehnlichen Situation', /Zahlen/.test(l[0].fehler) && /Test-Parameter 1/.test(l[0].fehler) && /Prozentpunkte hoeher/.test(l[0].lehre) && /ganz anderer Fall/.test(l[0].verhalten) && /Muster/.test(l[0].verhalten));
t('Korrektur zeigt in die belegte Richtung (Heimsieg hoeher)', l[0].korrektur.ausgang===0 && l[0].korrektur.delta>0.05);
t('Lage und Streuung stehen in der Lehre', l[0].lage && Object.keys(l[0].lage.mitte).length===6 && l[0].lage.schwelle===0.6 && l[0].beleg.abDatum===HEUTE);
// nicht doppelt zaehlen
var b1b=SF.verarbeiten(g, archiv, extra, stand, HEUTE);
t('Dasselbe Spiel wird kein zweites Mal gezaehlt', b1b.fehler===0 && LH.alle(g).filter(function(x){ return x.quelle==='spiele'; }).length===1);
// Muster: aehnliche Lage, gleicher Fehler
archiv.eintraege['k2']=spiel(0,6,[0.12,0.40,0.48],0,'2026-11-05','2026-11-03');
var b2=SF.verarbeiten(g, archiv, extra, stand, HEUTE);
t('Aehnliche Lage, gleicher Fehler: "vielleicht ein Muster", keine neue Lehre', b2.muster===1 && b2.neueLehren===0 && /vielleicht ein Muster/.test(b2.meldungen[0]) && LH.alle(g).filter(function(x){ return x.quelle==='spiele'; }).length===1);
t('Beleg zaehlt: passt 1, Beispiele 2', LH.alle(g).filter(function(x){ return x.quelle==='spiele'; })[0].beleg.passt===1 && LH.alle(g).filter(function(x){ return x.quelle==='spiele'; })[0].beispiele.length===2);
// Gegenbeleg: in der Lage, aber anderer Fall (hohe Sicherheit auf Heimsieg, kam anders)
archiv.eintraege['k3']=spiel(0,7,[0.70,0.20,0.10],1,'2026-11-06','2026-11-04');
var b3=SF.verarbeiten(g, archiv, extra, stand, HEUTE);
t('In der Lage, aber anderer Fall: Gegenbeleg, kein Muster', b3.gegen===1 && b3.muster===0 && LH.alle(g).filter(function(x){ return x.quelle==='spiele'; })[0].beleg.gegen===1);
// Einzelfall in gut kalibrierter Lage B: keine Lehre, aber gezaehlt
archiv.eintraege['k4']=spiel(5,8,[0.15,0.30,0.55],0,'2026-11-07','2026-11-05');
var b4=SF.verarbeiten(g, archiv, extra, stand, HEUTE);
var auto=LH.alle(g).filter(function(x){ return x.schluessel==='auto:spiel-ueberraschung'; })[0];
t('Fehler in gut kalibrierter Lage bleibt Einzelfall: gezaehlt, keine Lehre', b4.einzel===1 && b4.neueLehren===0 && auto && auto.beleg.anzahl===1 && auto.automatisch===true);
// Ergebnis nicht zugeordnet (offen, aelter als 7 Tage), nur einmal
archiv.eintraege['k5']={ liga:'L', datum:'2026-11-20', heim:'X', gast:'Y', erstelltAm:'2026-11-18', p:[0.4,0.3,0.3] };
var b5=SF.verarbeiten(g, archiv, extra, stand, HEUTE), b5b=SF.verarbeiten(g, archiv, extra, stand, HEUTE);
t('Spiel ohne Ergebnis nach ueber 7 Tagen: Fehlerart ergebnis-nicht-zuordenbar, nur einmal', LH.alle(g).filter(function(x){ return x.schluessel==='auto:ergebnis-nicht-zuordenbar'; })[0].beleg.anzahl===1 && b5b.fehler===0);
t('Spiele ohne Prognose werden gezaehlt, einmal je Spiel', SF.ohnePrognose(g, { spiele:[{ liga:'L', datum:'2026-12-09', heim:'A', gast:'B', prognose:null, grund:'Daten fehlen' }] }, stand)===1 && SF.ohnePrognose(g, { spiele:[{ liga:'L', datum:'2026-12-09', heim:'A', gast:'B', prognose:null }] }, stand)===0);
// Pruefung an NEUEN Spielen
var nr=LH.alle(g).filter(function(x){ return x.quelle==='spiele'; })[0].nr;
var p0=SF.pruefen(g, archiv);
t('Ohne neue Spiele: Urteil offen, Status bleibt Kandidat', p0[0].urteil==='offen' && LH.alle(g).filter(function(x){ return x.nr===nr; })[0].status==='kandidat');
for(n=0;n<30;n++){ var pp=[0.35+(n%4)*0.02,0.33,0.32-(n%4)*0.02]; archiv.eintraege['n'+n]=spiel(0,200+n,pp,(n%10<7?0:1),'2026-12-0'+(1+n%7),'2026-12-0'+(1+n%7)>'2026-12-07'?'2026-12-07':'2026-12-0'+(1+n%7)); archiv.eintraege['n'+n].erstelltAm='2026-12-08'; }
var p1=SF.pruefen(g, archiv);
t('An 30 neuen Spielen in der Lage besser als ohne: Status gilt', p1[0].urteil==='gilt' && p1[0].n===30 && LH.alle(g).filter(function(x){ return x.nr===nr; })[0].status==='gilt');
var an=SF.anwenden(g, xs(0,9), [0.4,0.3,0.3]);
t('Gilt: passt die Lage, wirkt die Korrektur (Summe 1, Heimsieg hoeher), Lehre wird genannt', an.angewendet.length===1 && an.p[0]>0.4 && Math.abs(an.p[0]+an.p[1]+an.p[2]-1)<1e-9);
t('Gilt, aber anderer Fall (Lage B): p bleibt unveraendert', SF.anwenden(g, xs(5,9), [0.4,0.3,0.3]).p[0]===0.4 && SF.anwenden(g, xs(5,9), [0.4,0.3,0.3]).angewendet.length===0);
// Gegenprobe: Lehre, die an neuen Spielen nicht hilft, wird verworfen
var g2=neuGed(), st2={}, ar2={ eintraege:{ k1:s1 } }; SF.verarbeiten(g2, ar2, extra, st2, HEUTE);
for(n=0;n<30;n++){ ar2.eintraege['n'+n]=spiel(0,300+n,[0.4+(n%3)*0.01,0.3,0.3-(n%3)*0.01],1+(n%2),'2026-12-05','2026-12-08'); }
var q=SF.pruefen(g2, ar2);
t('Hilft die Korrektur an neuen Spielen nicht: verworfen, wirkt nie', q[0].urteil==='verworfen' && SF.anwenden(g2, xs(0,9), [0.4,0.3,0.3]).angewendet.length===0);
// Zu wenige aehnliche Spiele: keine Lehre, auch bei starker Abweichung
var g4=neuGed(), ex4=extra.filter(function(z){ return /^B/.test(z.key); }); for(n=0;n<6;n++) ex4.push({ key:'C'+n, x:xs(-5,n), p:[0.3,0.3,0.4], i:0 });
var b6=SF.verarbeiten(g4, { eintraege:{ k:spiel(-5,50,[0.1,0.35,0.55],0,'2026-11-01','2026-10-30') } }, ex4, {}, HEUTE);
t('Nur 6 aehnliche Spiele (unter 8): keine Lehre, Fall wird als Einzelfall gezaehlt', b6.neueLehren===0 && b6.einzel===1);
// Spiel-Arten werden nicht automatisch befoerdert; eindeutige Core-Fehler schon (gilt nach 3 Belegen)
var g3=neuGed(); LH.automatisch(g3,'spiel-ueberraschung','a'); LH.automatisch(g3,'spiel-ueberraschung','b'); LH.automatisch(g3,'spiel-ueberraschung','c'); LH.automatisch(g3,'zahl-fremd','a'); LH.automatisch(g3,'zahl-fremd','b');
t('Weniger als 3 Belege: nichts befoerdert', LH.befoerdern(g3,3).length===0);
LH.automatisch(g3,'zahl-fremd','c'); var m=LH.befoerdern(g3,3);
t('3 Belege eines eindeutig gemessenen Fehlers: Core setzt gilt, mit Meldung; Spiel-Faelle nicht', m.length===1 && /zuruecksetzen/.test(m[0]) && LH.alle(g3).filter(function(x){ return x.schluessel==='auto:zahl-fremd'; })[0].status==='gilt' && LH.alle(g3).filter(function(x){ return x.schluessel==='auto:spiel-ueberraschung'; })[0].status==='kandidat');
t('Ondo kann es im Menue zuruecksetzen (Status aenderbar)', (LH.statusSetzen(g3, LH.alle(g3).filter(function(x){ return x.schluessel==='auto:zahl-fremd'; })[0].nr, 'kandidat'), true));
t('Alle Fehlerarten sind aus Sicht des Core formuliert (kein "die KI")', Object.keys(LH.FEHLERARTEN).every(function(k){ var a=LH.FEHLERARTEN[k]; return !/die KI|der KI/i.test(a.fehler+a.ursache+a.lehre+a.verhalten); }) && Object.keys(LH.FEHLERARTEN).length>=12);
t('Pruefsummen-Kette bleibt sauber', g.pruefen().ok && g2.pruefen().ok && g3.pruefen().ok);
// Archiv speichert Zahlen
var ar={ eintraege:{} }; PA.aufnehmen(ar, { ab:'2026-12-01', spiele:[{ liga:'L', datum:'2026-12-02', heim:'A', gast:'B', schluessel:{ heim:'a', gast:'b' }, prognose:{ heimsieg:0.5, remis:0.3, auswaertssieg:0.2 }, tipp:'Heimsieg', x:{ a:1 }, erwarteteTore:{ heim:1.5, gast:1 }, modell:{ lagenStand:'S' } }] }, 'M');
var ea=ar.eintraege[Object.keys(ar.eintraege)[0]];
t('Archiv legt Zahlen der Lage, erwartete Tore und Parameterstand mit ab', ea.x.a===1 && ea.erwTore.heim===1.5 && ea.lagenStand==='S');
console.log('\n'+ok+' bestanden, '+bad+' fehlgeschlagen'); process.exit(bad?1:0);
