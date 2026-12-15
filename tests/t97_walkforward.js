/* (t97) Pruefung ueber mehrere Zeitfenster (walk-forward), Punkt 3 der Gesamtpruefung 15.12.2026.
   1. Die Fenster sind sauber: je Fenster liegt alles Gelernte VOR der Pruefzeit, die Fenster ueberlappen nicht.
   2. Kuenstliche Spiele mit fester versteckter Regel (wie t23): der Core findet sie in allen Fenstern, Rauschgruppen nicht.
   3. Gegenprobe: bei reinem Zufall wird nichts gewaehlt.
   4. Ein Merkmal, das nur in EINEM Fenster hilft, besteht nicht, auch wenn es zusammen die Huerde schaffen koennte. */
var u=require('./umgebung.js'), LA=require('../core/model/lagen.js'), LL=require('../core/model/lagen_lauf.js');
function rng(seed){ var s=seed>>>0; return function(){ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
function normal(r){ var a=0; for(var i=0;i<12;i++) a+=r(); return a-6; }
var BASIS=[0.45,0.27,0.28];
function baue(seed, jahre, proJahr, regelFuer){
  var R=rng(seed), a=[], n=0;
  jahre.forEach(function(j){
    for(var i=0;i<proJahr;i++){
      var x={ lnH:Math.log(BASIS[0]), lnD:Math.log(BASIS[1]), lnA:Math.log(BASIS[2]) };
      ['dPpg3','dPpg5','dPpg10','dGd5','dGd10','dOrt','dRuhe','dSaisonPpg','dSaisonGd','dElo','tempo10'].forEach(function(k){ x[k]=normal(R); });
      var s=regelFuer(j,x), lg=[Math.log(BASIS[0])+s, Math.log(BASIS[1]), Math.log(BASIS[2])-s], e=lg.map(Math.exp), t=e[0]+e[1]+e[2], p=e.map(function(v){ return v/t; });
      var u1=R(), y=u1<p[0]?0:(u1<p[0]+p[1]?1:2);
      var tag=Math.floor(i*364/proJahr), d=new Date(Date.UTC(j,0,1)+tag*86400000).toISOString().slice(0,10);
      a.push({ x:x, y:y, wahr:p, r:{ liga:'t.1', datum:d, rolle:'lernen' } }); n++;
    }
  });
  return a;
}
var STICH='2023-01-01', JAHRE=[2019,2020,2021,2022], OPT=LL.TRAINING;
function lauf(zeilen, kand){
  var folgen=LL.folgenBauen(zeilen, STICH, 3);
  var lernen=zeilen.filter(function(z){ return z.r.datum<'2022-01-01'; }), pruefen=zeilen.filter(function(z){ return z.r.datum>='2022-01-01'; });
  return { folgen:folgen, w:LL.waehle('kuenstlich', lernen, pruefen, kand, OPT, folgen) };
}

u.block('Zeitfenster sind sauber');
var feste=baue(1, JAHRE, 800, function(){ return 0; });
var f=LL.folgenBauen(feste, STICH, 3);
u.pruef('drei Fenster gebaut', f.length===3);
u.pruef('Fenster 0 endet am Stichtag, jedes weitere ein Jahr frueher', f[0].ende===STICH && f[0].start==='2022-01-01' && f[1].start==='2021-01-01' && f[2].start==='2020-01-01');
u.pruef('je Fenster liegt alles Gelernte vor der Pruefzeit', f.every(function(x){ return x.lernen.every(function(z){ return z.r.datum<x.start; }) && x.pruefen.every(function(z){ return z.r.datum>=x.start && z.r.datum<x.ende; }); }));
u.pruef('Gegenprobe: kein Spiel vom oder nach dem Stichtag in irgendeinem Fenster', f.every(function(x){ return x.lernen.concat(x.pruefen).every(function(z){ return z.r.datum<STICH; }); }));
u.pruef('zu wenige Spiele: Fenster entfallen statt zu taeuschen', LL.folgenBauen(baue(2,[2022],100,function(){ return 0; }), STICH, 3).length===0);

u.block('Feste versteckte Regel in allen Fenstern');
var R1=lauf(baue(11, JAHRE, 2500, function(j,x){ return 1.1*x.dElo+0.6*x.dPpg5; }), LA.GRUPPEN);
u.pruef('Wahl enthaelt "staerke" und "form": '+JSON.stringify(R1.w.gewaehlt), R1.w.gewaehlt.indexOf('staerke')>=0 && R1.w.gewaehlt.indexOf('form')>=0);
u.pruef('Gegenprobe: Rauschgruppen ort, ruhe, saison, tempo nicht gewaehlt', ['ort','ruhe','saison','tempo'].every(function(g){ return R1.w.gewaehlt.indexOf(g)<0; }));
var vs=R1.w.versuche.filter(function(v){ return v.schritt===1 && v.gruppe==='staerke'; })[0];
u.pruef('der Versuch haelt den Vorsprung je Fenster fest und er ist in jedem positiv', vs && vs.fenster.length===3 && vs.fenster.every(function(x){ return x.vorsprung>0; }) && vs.stabil===true);

u.block('Gegenprobe: reiner Zufall');
var R2=lauf(baue(12, JAHRE, 2500, function(){ return 0; }), LA.GRUPPEN);
u.pruef('nichts gewaehlt: '+JSON.stringify(R2.w.gewaehlt), R2.w.gewaehlt.length===0);

u.block('Hilft nur in einem Fenster');
var R3=lauf(baue(13, JAHRE, 2500, function(j,x){ return j===2022 ? 1.5*x.dElo : 0; }), ['staerke','form','ort']);
u.pruef('"staerke" wird nicht gewaehlt (in den frueheren Fenstern nichts zu lernen): '+JSON.stringify(R3.w.gewaehlt), R3.w.gewaehlt.indexOf('staerke')<0);
u.block('Champion und Challenger im echten Ablauf');
var daten4=baue(14, JAHRE, 2500, function(j,x){ return 1.1*x.dElo+0.6*x.dPpg5; });
var fo4=LL.folgenBauen(daten4, STICH, 3), le4=daten4.filter(function(z){ return z.r.datum<'2022-01-01'; }), pr4=daten4.filter(function(z){ return z.r.datum>='2022-01-01'; });
var w4=LL.waehle('kuenstlich', le4, pr4, ['staerke','form','ort'], OPT, fo4, { gruppen:['ort'], seit:'2026-12-01' }, '2026-12-15');
u.pruef('schwacher Champion (nur Rauschgruppe) wird vom Challenger ersetzt: '+w4.champion.aktion+' '+JSON.stringify(w4.gewaehlt), w4.champion.aktion==='ersetzt' && w4.gewaehlt.indexOf('staerke')>=0);
var w5=LL.waehle('kuenstlich', le4, pr4, ['staerke','form','ort'], OPT, fo4, { gruppen:['staerke','form'], seit:'2026-12-01' }, '2026-12-15');
u.pruef('Gegenprobe: gleicher Champion wie die Wahl bleibt unveraendert', w5.champion.aktion==='bleibt' && w5.gewaehlt.length===2);
process.exit(u.bilanz()?1:0);
