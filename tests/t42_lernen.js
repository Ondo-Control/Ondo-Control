/* Lernen aus Versuchen (Stufe 2 des Denk-Plans), 1.12.2026. Gedaechtnis nur aus dem Protokoll, Thompson-Auswahl mit festem
   Startwert, schrittweise Auswahl gegen verwandte Merkmale. Wahrheit steht im Pruefstand vorher fest. Jede Pruefung hat eine Gegenprobe. */
var u=require('./umgebung.js'), P=require('../core/model/pruefstand.js'), B=require('../core/model/merkmalsbau.js'), L=require('../core/model/lernen.js'), LL=require('../core/model/lagen_lauf.js');
var F=['u1','u2','u3','u4','u5'], S=['s1'], kand=B.erzeuge(F,S);
function sim(seed,w){ return P.simulator({ seed:seed, spiele:2500, klassen:3, roh:{ felder:F, reihen:S }, wahrheit:w }); }
function fam(n){ return n.split('(')[0]; }
var wProd=function(r){ return 0.4*r.u1*r.u3; };

u.block('Gedaechtnis kommt nur aus dem Protokoll');
function protoMit(liste){ var Q=P.protokoll(); liste.forEach(function(x){ var id=Q.registriere({ name:x[0] }); Q.ergebnis(id,{ entscheidung:'x', familie:x[1] }); }); return Q; }
var Q1=protoMit([['prod(a,b)','prod'],['prod(a,c)','prod'],['diff(a,b)','diff']]);
var g1=L.gedaechtnis([Q1],[['prod(a,b)']]);
u.pruef('prod: 2 Versuche, 1 Erfolg; diff: 1 Versuch, 0 Erfolge', g1.prod.versuche===2 && g1.prod.erfolge===1 && g1.diff.versuche===1 && g1.diff.erfolge===0);
u.pruef('Gegenprobe: ohne gewaehlte Kandidaten keine Erfolge', L.gedaechtnis([Q1],[[]]).prod.erfolge===0);
var Q2=protoMit([['prod(a,b)','prod']]);
var gv=L.gedaechtnis([Q1,Q2],[['prod(a,b)'],[]],0.5);
u.pruef('Vergessen 0,5: aelteres Protokoll zaehlt halb (prod: 2*0,5+1 = 2 Versuche, Erfolg 0,5)', Math.abs(gv.prod.versuche-2)<1e-9 && Math.abs(gv.prod.erfolge-0.5)<1e-9);

u.block('Auswahl mit Budget');
var R=P.rng(5), s=0; for(var i=0;i<4000;i++) s+=L.beta(R,2,8);
u.pruef('Beta(2,8) hat Mittel 0,2 (gemessen '+(s/4000).toFixed(3)+')', Math.abs(s/4000-0.2)<0.02);
var stark={ prod:{ versuche:50, erfolge:50 }, quot:{ versuche:50, erfolge:0 }, diff:{ versuche:50, erfolge:0 }, einzel:{ versuche:50, erfolge:0 }, mittel:{ versuche:50, erfolge:0 }, trend:{ versuche:50, erfolge:0 } };
var w12=L.waehleKandidaten(kand, stark, 12, 'thompson', 3);
u.pruef('12 Kandidaten, keine Doppelten', w12.length===12 && new Set(w12.map(function(k){ return k.name; })).size===12);
u.pruef('Starkes Gedaechtnis (prod immer Erfolg): mindestens 8 der 12 aus prod', w12.filter(function(k){ return k.op==='prod'; }).length>=8);
u.pruef('Gegenprobe: Zufallsauswahl nimmt hoechstens 6 aus prod (nur 10 von 47 Kandidaten)', L.waehleKandidaten(kand, stark, 12, 'zufall', 3).filter(function(k){ return k.op==='prod'; }).length<=6);
u.pruef('Gleicher Startwert: gleiche Auswahl; anderer Startwert: andere', JSON.stringify(L.waehleKandidaten(kand,stark,12,'thompson',3))===JSON.stringify(w12) && JSON.stringify(L.waehleKandidaten(kand,stark,12,'thompson',4))!==JSON.stringify(w12));
u.pruef('Strategie alle: jeder der 47 Kandidaten', L.waehleKandidaten(kand,stark,12,'alle',3).length===47);
u.pruef('Erkundung: auch bei starkem Gedaechtnis mindestens ein Kandidat ausserhalb von prod (Restchance bleibt)', w12.some(function(k){ return k.op!=='prod'; }));

u.block('Schrittweise Auswahl gegen verwandte Merkmale');
var F3=['u1','u2','u3'], k3=B.erzeuge(F3,S), wd=function(r){ return 0.3*(r.u1-r.u2); };
var z3=P.simulator({ seed:11, spiele:4000, klassen:3, roh:{ felder:F3, reihen:S }, wahrheit:wd });
var sel=B.denkschleifeAuswahl(z3,3,k3,{}), roh=B.denkschleife(z3,3,F3,S,{});
u.pruef('Nur Screening: mehrere verwandte Merkmale angenommen (mindestens 3)', roh.entscheidungen.filter(function(e){ return e.entscheidung==='angenommen'; }).length>=3);
u.pruef('Mit Auswahl: genau EIN Merkmal gewaehlt, und zwar diff(u1,u2)', sel.gewaehlt.length===1 && sel.gewaehlt[0]==='diff(u1,u2)');
var alpha=0; sel.protokoll.eintraege.forEach(function(e){ if(e.art==='registriert') alpha+=e.niveau; });
u.pruef('Gesamtalpha ueber alle Runden und Versuche hoechstens 5 % (gemessen '+(alpha*100).toFixed(2)+' %)', alpha<=0.05+1e-12);
u.pruef('Gegenprobe: Runde 1 mit 17 Kandidaten rechnet mit Alpha 0,025 geteilt durch 17', Math.abs(sel.runden[0].huerde-LL.zFuer(0.025/17))<1e-9);

u.block('Lernkurve: Thompson gegen Zufall (47 Kandidaten, Budget 12, 10 Kampagnen mit neuen Daten)');
var ziele=['prod(u1,u3)'];
function serie(strategie, welt, kampagnen, vergessen){
  var prot=[], gew=[], res=[];
  for(var c=1;c<=kampagnen;c++){
    var r=L.kampagne(sim(1000+c,welt), 3, kand, L.gedaechtnis(prot,gew,vergessen), 12, strategie, 50+c, {});
    prot.push(r.protokoll); gew.push(r.gewaehlt); res.push(r);
  }
  return { res:res, prot:prot, gew:gew };
}
var th=serie('thompson',wProd,10), zu=serie('zufall',wProd,10);
function funde(sr){ return sr.res.filter(function(r){ return r.gewaehlt.indexOf('prod(u1,u3)')>=0; }).length; }
function anteil(r){ return r.versucht.filter(function(n){ return fam(n)==='prod'; }).length; }
u.pruef('Thompson findet das gepflanzte Merkmal in mindestens 8 von 10 Kampagnen (gemessen '+funde(th)+')', funde(th)>=8);
u.pruef('Gegenprobe: Zufall bei gleichem Budget schafft hoechstens 7 (gemessen '+funde(zu)+'), Thompson mindestens 2 mehr', funde(zu)<=7 && funde(th)>=funde(zu)+2);
var frueh=(anteil(th.res[0])+anteil(th.res[1]))/2, spaet=(anteil(th.res[7])+anteil(th.res[8])+anteil(th.res[9]))/3;
u.pruef('Lernen sichtbar: Anteil prod am Budget Kampagne 1-2 ('+frueh+') zu Kampagne 8-10 ('+spaet.toFixed(1)+'): mindestens 1,5 mehr', spaet>=frueh+1.5);
var falsch=0; th.res.forEach(function(r){ falsch+=r.gewaehlt.filter(function(n){ return n!=='prod(u1,u3)'; }).length; });
u.pruef('Keine falschen Funde in 10 Kampagnen (gemessen '+falsch+')', falsch===0);

u.block('Ohne Signal: nichts gelernt, nichts erfunden');
var nu=serie('thompson',null,8), gew0=0, fm={}, tot=0;
nu.res.forEach(function(r){ gew0+=r.gewaehlt.length; r.versucht.forEach(function(n){ fm[fam(n)]=(fm[fam(n)]||0)+1; tot++; }); });
var maxAnteil=Math.max.apply(null, Object.keys(fm).map(function(k){ return fm[k]/tot; }));
u.pruef('8 Kampagnen ohne Signal: hoechstens 1 Fund (gemessen '+gew0+')', gew0<=1);
u.pruef('Gegenprobe: das Budget haengt sich an keine Familie (groesster Anteil '+(maxAnteil*100).toFixed(0)+' %, hoechstens 60 %)', maxAnteil<=0.6);

u.block('Wenn die Welt sich aendert');
var gOhne=L.gedaechtnis(th.prot, th.gew, 1), gMit=L.gedaechtnis(th.prot, th.gew, 0.6);
u.pruef('Mit Vergessen 0,6 zaehlt die alte Erfolgsserie von prod weniger (Versuche '+gMit.prod.versuche.toFixed(1)+' statt '+gOhne.prod.versuche.toFixed(1)+')', gMit.prod.versuche<gOhne.prod.versuche*0.6);
/* Grenze (ehrlich, nicht als Test): ob der Core nach einem Weltwechsel das neue Merkmal wiederfindet, ist NICHT zugesichert; gemessen: in 8 Kampagnen meist nicht. */

u.block('Wiederholbarkeit');
var a=L.kampagne(sim(9,wProd),3,kand,{},12,'thompson',1,{}), b=L.kampagne(sim(9,wProd),3,kand,{},12,'thompson',1,{});
function h(r){ var e=r.protokoll.eintraege; return e[e.length-1].hash; }
u.pruef('Gleicher Startwert: Protokoll bitgleich', h(a)===h(b) && P.pruefeKette(a.protokoll.eintraege).ok);

process.exit(u.bilanz()?1:0);
