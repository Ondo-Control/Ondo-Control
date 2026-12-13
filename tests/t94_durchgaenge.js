/* Wiederholte Durchgaenge: Lehren nur aus anderen Jahren, Pruefung im ausgelassenen Jahr ohne dessen Ergebnisse, Schluss wenn nichts mehr haelt. */
var u=require('./umgebung.js'), DG=require('../core/model/durchgaenge.js'), PA=require('../core/model/prognose_archiv.js');
function rnd(s){ return function(){ s=(s*1664525+1013904223)%4294967296; return s/4294967296; }; }
function welt(seed, versteckt){ var r=rnd(seed), out=[]; for(var j=0;j<5;j++) for(var t=0;t<1200;t++){ var a=r()*2-1, b=r()*2-1, w=[0.45,0.27,0.28];
  if(versteckt && a>0.5 && b>0.5) w=[0.2,0.27,0.53];   /* in dieser Lage gewinnt oft der Gast - in jedem Jahr gleich, der Vorhersager weiss es nicht */
  var u1=r(), y=u1<w[0]?0:(u1<w[0]+w[1]?1:2); out.push({ x:{ a:a, b:b }, p:[0.45,0.27,0.28], i:y, r:{ datum:(2019+j)+'-03-01', liga:'x.1' } }); } return out; }

u.block('Lehre haelt in fremden Jahren');
var w1=welt(4,true), r1=DG.laufen(w1, { kandidaten:['gruppe','kalibrierung'] });
u.pruef('Versteckte Lage: Lehre "gruppe" haelt in den ausgelassenen Jahren', r1.gilt.indexOf('gruppe')>=0 && r1.verlauf[1].haelt===true);
u.pruef('Verlauf: Start, dann Durchgaenge bis nichts mehr haelt', r1.verlauf[0].durchgang===0 && r1.verlauf[r1.verlauf.length-1].haelt===false);
u.pruef('Ueber alle Jahre besser als ohne Lehre', r1.gegenRoh.vorsprung>0);
var p=DG.anwenden(r1.modell, { a:0.9, b:0.9 }, [0.45,0.27,0.28]), p0=DG.anwenden(r1.modell, { a:-0.9, b:-0.9 }, [0.45,0.27,0.28]);
u.pruef('Tipp: Spiel in der Lage wird zum Gast verschoben, anderes Spiel bleibt', p[2]>0.4 && Math.abs(p0[0]-0.45)<1e-9);
u.pruef('Text nennt Durchgaenge und bestaetigte Lehre', /Durchgang 1/.test(DG.text(r1)) && /gruppe/.test(DG.text(r1)));

u.block('Gegenproben');
var r0=DG.laufen(welt(4,false), { kandidaten:['gruppe','kalibrierung'] });
u.pruef('Ohne versteckte Lage: keine Lehre haelt, Tipp bleibt', r0.gilt.length===0 && !r0.modell);
/* Lage nur in EINEM Jahr: aus den anderen Jahren nicht lernbar -> darf nicht halten (kein Lernen aus dem eigenen Jahr) */
var w2=welt(9,false); w2.forEach(function(g){ if(g.r.datum.slice(0,4)==='2021' && g.x.a>0 && g.x.b>0) g.i=2; });
var r2=DG.laufen(w2, { kandidaten:['gruppe'] });
u.pruef('Muster nur in einem Jahr: haelt nicht in fremden Jahren', r2.gilt.length===0);
var v2=DG.kreuz(w2, ['gruppe']), s2=0, n2=0; w2.forEach(function(g,ix){ if(g.r.datum.slice(0,4)==='2021' && g.x.a>0 && g.x.b>0){ s2+=v2[ix]; n2++; } });
u.pruef('2021 wird nur mit Lehren aus den ANDEREN Jahren getippt: das Muster von 2021 hilft 2021 nicht (Verlust bleibt roh, -ln 0,28)', n2>50 && s2/n2>1.25);
u.pruef('Zu wenige Jahre -> ehrlicher Grund', /zu wenige Jahre/.test(DG.laufen(welt(4,true).filter(function(g){ return g.r.datum<'2021'; })).grund||''));

u.block('Vorwaerts messen');
var arch={ eintraege:{} };
var prog={ ab:'2026-12-13', spiele:[{ liga:'x.1', datum:'2026-12-20', heim:'A', gast:'B', schluessel:{ heim:'a', gast:'b' }, prognose:{ heimsieg:0.4, remis:0.3, auswaertssieg:0.3 }, ohneLehren:{ heimsieg:0.5, remis:0.25, auswaertssieg:0.25 }, pruefung:{ vertrauen:'mittel' }, tipp:'Heimsieg' }] };
var n=PA.aufnehmen?PA.aufnehmen(arch, prog, '2026-12-12'):PA.archivieren(arch, prog, '2026-12-12');
var e=arch.eintraege[Object.keys(arch.eintraege)[0]];
u.pruef('Archiv speichert Tipp ohne Lehren und Vertrauen (Vergleich an neuen Spielen)', e && e.pOhneLehren && e.pOhneLehren[0]===0.5 && e.vertrauen==='mittel');
process.exit(u.bilanz());
