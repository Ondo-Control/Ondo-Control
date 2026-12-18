/* (t108) Pruefbuch (pruefbuch.js): ein Fehlerbudget von 5 % fuer alle Lernentscheidungen, schnell und ohne echte Daten.
   Beanstandung 18.12.2026: Budget stieg auf 7,5 %, 18.000-Spiele-Regel, Wiederholungen und Datenaenderungen nicht sauber getrennt. */
var u=require('./umgebung.js'), PB=require('../core/model/pruefbuch.js'), LL=require('../core/model/lagen_lauf.js');
u.block('Pruefbuch: ein Budget von 5 %');
var zl=function(n,w){ var a=[]; for(var i=0;i<n;i++) a.push({ r:{ id:'s'+i, datum:'2026-01-01' }, y:i%3, x:{ a:i===0&&w!==undefined?w:1 } }); return a; };
var f1=PB.fingerabdruck(zl(3000),['a']), f1b=PB.fingerabdruck(zl(3000),['a']), fW=PB.fingerabdruck(zl(3000,2),['a']), f2=PB.fingerabdruck(zl(3001),['a']);
u.pruef('gleiche Spiele und Werte = gleicher Fingerabdruck; ein geaenderter WERT eines alten Spiels oder ein Spiel mehr = anderer', f1.summe===f1b.summe && f1.summe!==fW.summe && f1.summe!==f2.summe);
var buch=PB.leer(), a1=PB.anmelden(buch,'merkmalswahl',f1,'mv1',192);
u.pruef('Versuch 1 bekommt 0,05/2 geteilt durch seine Tests ('+a1.huerde+')', a1.neu && a1.nr===1 && Math.abs(a1.alpha-0.025)<1e-12 && Math.abs(a1.huerde-LL.zFuer(0.025/192))<0.006);
PB.eintragen(buch, a1, 'merkmalswahl', f1, 'mv1', '2026-12-18');
u.pruef('gleicher Stand = Wiederholung ohne Kosten', PB.anmelden(buch,'merkmalswahl',f1b,'mv1',192).wiederholung===true && buch.versuche.length===1);
var a2=PB.anmelden(buch,'merkmalswahl',fW,'mv1',192);
u.pruef('neue Werte zu alten Spielen: sofort neuer Versuch, keine Mindestzahl neuer Spiele, Huerde hoeher ('+a2.huerde+')', a2.neu && a2.nr===2 && a2.huerde>a1.huerde);
PB.eintragen(buch, a2, 'merkmalswahl', fW, 'mv1', '2026-12-19');
var a3=PB.anmelden(buch,'merkmalswahl',f1,'mv2',192);
u.pruef('neue Modellversion auf gleichen Daten: neuer Versuch (keine freie Wiederholung)', a3.neu && a3.nr===3);
var summe=0; for(var j=1;j<=100000;j++) summe+=PB.alphaVersuch(j);
u.pruef('Summe aller Versuche bleibt unter 5 % (100.000 Versuche: '+summe.toFixed(6)+'), nicht 7,5 %', summe<=0.05+1e-12 && summe>0.0499);
u.pruef('Huerde waechst nur langsam: Versuch 10 bei 192 Tests z '+Math.round(LL.zFuer(PB.alphaVersuch(10)/192)*100)/100, LL.zFuer(PB.alphaVersuch(10)/192)<4.7);

u.pruef('Gegenprobe: verbraucht = Summe der eingetragenen Versuche', Math.abs(PB.verbraucht(buch)-(0.025+0.05/6))<1e-12);
process.exit(u.bilanz()?1:0);
