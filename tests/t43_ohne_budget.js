/* Suche ohne festes Budget (Stufe 2b), 1.12.2026. Alpha laeuft nach fester Folge ab (i-ter Test: alpha/(i(i+1))), aufhoeren darf man
   jederzeit. Reihenfolge kommt aus dem Gedaechtnis. Der Core nennt seine Nachweisgrenze. Wahrheit steht im Pruefstand vorher fest. */
var u=require('./umgebung.js'), P=require('../core/model/pruefstand.js'), B=require('../core/model/merkmalsbau.js'), L=require('../core/model/lernen.js'), LL=require('../core/model/lagen_lauf.js');
var F=['u1','u2','u3','u4','u5'], S=['s1'], kand=B.erzeuge(F,S);
function sim(seed,beta,n){ return P.simulator({ seed:seed, spiele:n||3000, klassen:3, roh:{ felder:F, reihen:S }, wahrheit:beta?function(r){ return beta*r.u1*r.u3; }:undefined }); }
function fam(n){ return n.split('(')[0]; }
function summe(a){ return a.reduce(function(x,y){ return x+y; },0); }

u.block('Alpha-Folge: kein fester Wert noetig');
var fo=L.niveauFolge(1000,0.025);
u.pruef('Erster Test bekommt die Haelfte (0,0125), zweiter ein Sechstel', Math.abs(fo[0]-0.0125)<1e-12 && Math.abs(fo[1]-0.025/6)<1e-12);
u.pruef('Folge faellt von Test zu Test', fo.every(function(x,i){ return i===0||x<fo[i-1]; }));
u.pruef('Summe nach 3, 47 und 1000 Tests bleibt unter 0,025 (aufhoeren an jeder Stelle gueltig)', [3,47,1000].every(function(n){ return summe(fo.slice(0,n))<0.025; }));
var kurz=L.kampagneAuto(sim(5,0.3),3,kand,{},1,{ maxVersuche:5 }), lang=L.kampagneAuto(sim(5,0.3),3,kand,{},1,{ maxVersuche:24 });
function alphaReg(r){ var s=0; r.protokoll.eintraege.forEach(function(e){ if(e.art==='registriert') s+=e.niveau; }); return s; }
u.pruef('Nach Abbruch bei 5 Tests: 5 Kandidaten versucht, Gesamtalpha unter 5 % (gemessen '+(alphaReg(kurz)*100).toFixed(2)+' %)', kurz.versucht.length===5 && alphaReg(kurz)<=0.05);
u.pruef('Gegenprobe: bei 24 Tests ebenfalls unter 5 % (gemessen '+(alphaReg(lang)*100).toFixed(2)+' %)', lang.versucht.length===24 && alphaReg(lang)<=0.05);
var nv=kurz.protokoll.eintraege.filter(function(e){ return e.art==='registriert'; }).slice(0,5).map(function(e){ return e.niveau; });
u.pruef('Protokoll: die ersten fuenf Niveaus sind genau alpha/(i(i+1)) mit alpha 0,025', nv.every(function(x,i){ return Math.abs(x-0.025/((i+1)*(i+2)))<1e-12; }));

u.block('Reihenfolge aus Erfahrung');
var stark={ prod:{ versuche:50, erfolge:50 }, quot:{ versuche:50, erfolge:0 }, diff:{ versuche:50, erfolge:0 }, einzel:{ versuche:50, erfolge:0 }, mittel:{ versuche:50, erfolge:0 }, trend:{ versuche:50, erfolge:0 } };
var o1=L.reihenfolge(kand,stark,3), o0=L.reihenfolge(kand,{},3);
u.pruef('Jeder der 47 Kandidaten genau einmal', o1.length===47 && new Set(o1.map(function(k){ return k.name; })).size===47);
u.pruef('Mit Erfahrung (prod immer erfolgreich): mindestens 5 der ersten 8 aus prod', o1.slice(0,8).filter(function(k){ return k.op==='prod'; }).length>=5);
u.pruef('Gegenprobe: ohne Erfahrung hoechstens 4 der ersten 8 aus prod', o0.slice(0,8).filter(function(k){ return k.op==='prod'; }).length<=4);
u.pruef('Erkundung: auch mit starker Erfahrung steht auf jedem 4. Platz ein Kandidat zufaellig, mindestens einer der ersten 8 nicht aus prod', o1.slice(0,8).some(function(k){ return k.op!=='prod'; }));
u.pruef('Gleicher Startwert gleiche Reihenfolge, anderer Startwert andere', JSON.stringify(L.reihenfolge(kand,stark,3))===JSON.stringify(o1) && JSON.stringify(L.reihenfolge(kand,stark,4))!==JSON.stringify(o1));

u.block('Lernkurve ohne Budget (Signal 0,3, nach 24 Tests Schluss, 10 Kampagnen)');
function serie(lernt, beta){
  var prot=[], gew=[], res=[];
  for(var c=1;c<=10;c++){
    var r=L.kampagneAuto(sim(1000+c,beta), 3, kand, lernt?L.gedaechtnis(prot,gew):{}, 50+c, { maxVersuche:24 });
    prot.push(r.protokoll); gew.push(r.gewaehlt); res.push(r);
  }
  return res;
}
function funde(rs){ return rs.filter(function(r){ return r.gewaehlt.indexOf('prod(u1,u3)')>=0; }).length; }
function pos(r){ return r.versucht.indexOf('prod(u1,u3)')+1; }
var l=serie(true,0.3), z=serie(false,0.3);
u.pruef('Mit Gedaechtnis: mindestens 7 von 10 Kampagnen finden es (gemessen '+funde(l)+')', funde(l)>=7);
u.pruef('Gegenprobe: ohne Gedaechtnis (jede Kampagne von vorn) hoechstens 6 (gemessen '+funde(z)+'), mindestens 2 weniger', funde(z)<=6 && funde(l)>=funde(z)+2);
var frueh=(pos(l[0])+pos(l[1]))/2, spaet=(pos(l[7])+pos(l[8])+pos(l[9]))/3;
u.pruef('Das gepflanzte Merkmal rueckt in der Reihe nach vorn: Platz Kampagne 1-2 ('+frueh+') zu 8-10 ('+spaet.toFixed(1)+'), mindestens halbiert', spaet<=frueh/2);
var falsch=0; l.concat(z).forEach(function(r){ falsch+=r.gewaehlt.filter(function(n){ return n!=='prod(u1,u3)'; }).length; });
u.pruef('Keine falschen Funde in 20 Kampagnen (gemessen '+falsch+')', falsch===0);

u.block('Ohne Signal und Grenze des Lernens');
var nu=0; for(var s=1;s<=6;s++) nu+=L.kampagneAuto(sim(2000+s,0),3,kand,{},70+s,{ maxVersuche:24 }).gewaehlt.length;
u.pruef('6 Kampagnen ohne Signal: kein Fund (gemessen '+nu+')', nu===0);
var schwach=serie(true,0.22), fs=0; schwach.forEach(function(r){ fs+=r.gewaehlt.filter(function(n){ return n!=='prod(u1,u3)'; }).length; });
u.pruef('Sehr schwaches Signal (0,22): wird oft NICHT gefunden (gemessen '+funde(schwach)+' von 10, ehrlich: Lernen beginnt erst nach einem ersten Fund), aber nie etwas Falsches gewaehlt', funde(schwach)<=6 && fs===0);

u.block('Nachweisgrenze: der Core sagt, was seine Daten belegen koennen (eigene Pflanzprobe, kein Wissen vom Fachgebiet)');
var n25=sim(9,0,2500), n100=sim(9,0,10000), nvA=0.025/2, nvB=0.025/(47*48);
var gA25=L.nachweisgrenze(n25,3,nvA,3), gA100=L.nachweisgrenze(n100,3,nvA,3), gB25=L.nachweisgrenze(n25,3,nvB,3);
u.pruef('Mit 2500 Spielen und mildem Niveau: Grenze gefunden ('+gA25.staerke+')', gA25.staerke!==null);
u.pruef('Mit viermal so vielen Spielen sinkt die Grenze auf etwa die Haelfte (Verhaeltnis '+(gA100.staerke/gA25.staerke).toFixed(2)+', erwartet 0,3 bis 0,8)', (function(q){ return q>=0.3&&q<=0.8; })(gA100.staerke/gA25.staerke));
u.pruef('Gegenprobe: strengeres Niveau (hinten in der Reihe) hebt die Grenze ('+gB25.staerke+' statt '+gA25.staerke+')', gB25.staerke===null || gB25.staerke>gA25.staerke);
u.pruef('Unterhalb der Grenze ist die Trefferquote niedrig (kleinste Stufe 0,05: 0 Treffer von 5)', gA25.tabelle[0].treffer===0);
u.pruef('Spiele noetig fuer genau die Grenze = vorhandene Spiele; halbe Wirkung = viermal so viele (Gegenprobe)', L.spieleNoetig(gA25,gA25.staerke)===2500 && L.spieleNoetig(gA25,gA25.staerke/2)===10000);
var kg=L.kampagneAuto(sim(9,0.3,2500),3,kand,{},1,{ maxVersuche:6, grenze:true });
u.pruef('Kampagne nennt Grenze am ersten und am letzten Niveau; hinten ist sie nicht niedriger', kg.grenze.erstes.staerke!==null && (kg.grenze.letztes.staerke===null || kg.grenze.letztes.staerke>=kg.grenze.erstes.staerke));
var gef=0; for(var q=1;q<=4;q++){ if(L.kampagneAuto(sim(300+q,0.05,10000),3,kand,{},q,{ maxVersuche:12 }).gewaehlt.length) gef++; }
u.pruef('Wirkung 0,05 unter der Grenze (10000 Spiele, Grenze '+gA100.staerke+'): in 4 Laeufen hoechstens ein Fund - der Core behauptet nichts, was seine Daten nicht belegen (gemessen '+gef+')', gef<=1);

u.block('Wiederholbarkeit');
var a=L.kampagneAuto(sim(9,0.3),3,kand,{},1,{ maxVersuche:12 }), b=L.kampagneAuto(sim(9,0.3),3,kand,{},1,{ maxVersuche:12 });
function h(r){ var e=r.protokoll.eintraege; return e[e.length-1].hash; }
u.pruef('Gleicher Startwert: Protokoll bitgleich, Kette heil', h(a)===h(b) && P.pruefeKette(a.protokoll.eintraege).ok);
process.exit(u.bilanz()?1:0);
