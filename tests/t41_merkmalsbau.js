/* Merkmalsbau (Stufe 1 des Denk-Plans), 1.12.2026. Der Core erzeugt Merkmale selbst (feste Grammatik) und prueft ALLE gegen
   die Huerde. Wahrheit steht im Pruefstand vorher fest. Jede Pruefung hat eine Gegenprobe. */
var u=require('./umgebung.js'), P=require('../core/model/pruefstand.js'), B=require('../core/model/merkmalsbau.js'), LL=require('../core/model/lagen_lauf.js');
var F=['u1','u2','u3'], S=['s1'];
function lauf(seed,n,w,extra,felder){
  var fe=felder||F;
  var z=P.simulator(Object.assign({ seed:seed, spiele:n, klassen:3, roh:{ felder:fe, reihen:S }, wahrheit:w }, extra||{}));
  return B.denkschleife(z,3,fe,S,{});
}
function ent(r,n){ return r.entscheidungen.filter(function(e){ return e.name===n; })[0]; }
function funde(r){ return r.entscheidungen.filter(function(e){ return e.entscheidung==='angenommen'; }).map(function(e){ return e.name; }); }
var wDiff=function(r){ return 0.3*(r.u1-r.u2); }, wProd=function(r){ return 0.4*r.u1*r.u3; },
    wTrend=function(r){ var s=r.s1; return 0.4*((s[3]+s[4]+s[5])/3-(s[0]+s[1]+s[2])/3); };

u.block('Grammatik (Handrechnung)');
var zeile={ roh:{ a:3, b:-2, c:0, s:[1,2,3,4,5,9] }, rohStand:{ a:'2020-01-01', b:'2020-01-05', c:'2020-01-02', s:'2020-01-03' } };
function w(kd){ return B.anwenden(kd, zeile); }
u.pruef('diff(a,b) = 5', w({ op:'diff', args:['a','b'] }).wert===5);
u.pruef('prod(a,b) = -6', w({ op:'prod', args:['a','b'] }).wert===-6);
u.pruef('quot(a,b) = 3/2', Math.abs(w({ op:'quot', args:['a','b'] }).wert-1.5)<1e-5);
u.pruef('Gegenprobe: quot durch 0 bleibt endlich (begrenzt auf 10)', w({ op:'quot', args:['a','c'] }).wert===10);
u.pruef('mittel(s) = (4+5+9)/3 = 6', w({ op:'mittel', args:['s'] }).wert===6);
u.pruef('trend(s) = 6 - 2 = 4', w({ op:'trend', args:['s'] }).wert===4);
u.pruef('Informationszeit = spaeteste der benutzten Felder (a und b -> 5. Januar)', w({ op:'diff', args:['a','b'] }).stand==='2020-01-05');
var k1=B.erzeuge(F,S), k2=B.erzeuge(F,S);
u.pruef('Drei Felder und eine Reihe: genau 17 Kandidaten, gleiche Reihenfolge bei jedem Aufruf', k1.length===17 && JSON.stringify(k1)===JSON.stringify(k2));
u.pruef('Gegenprobe: ein Feld mehr gibt mehr Kandidaten (4 Felder: 4+12+12+2=30)', B.erzeuge(['u1','u2','u3','u4'],S).length===30);

u.block('Gepflanzte Merkmale: der Core findet sie selbst');
function quote(w2,n,name){ var t=0; for(var s=1;s<=8;s++){ var r=lauf(200+s,n,w2); var e=ent(r,name); if(e.entscheidung==='angenommen'||e.entscheidung==='Verdacht') t++; } return t; }
var qd=quote(wDiff,4000,'diff(u1,u2)'), qp=quote(wProd,4000,'prod(u1,u3)'), qt=quote(wTrend,4000,'trend(s1)');
u.pruef('Unterschied u1-u2 gepflanzt: mindestens 7 von 8 gefunden (gemessen '+qd+')', qd>=7);
u.pruef('Wechselwirkung u1*u3 gepflanzt: mindestens 7 von 8 gefunden (gemessen '+qp+')', qp>=7);
u.pruef('Trend der Reihe gepflanzt: mindestens 7 von 8 gefunden (gemessen '+qt+')', qt>=7);
var rp=lauf(201,4000,wProd);
u.pruef('Wechselwirkung: die Einzelfelder tragen nichts (u1, u2, u3 einzeln abgelehnt) - nur die Verknuepfung hilft', ['einzel(u1)','einzel(u2)','einzel(u3)'].every(function(n){ return ent(rp,n).entscheidung==='abgelehnt'; }));
u.pruef('Gegenprobe: Kandidaten ohne Bezug zur Wahrheit (prod(u1,u2), prod(u2,u3)) abgelehnt', ['prod(u1,u2)','prod(u2,u3)'].every(function(n){ return ent(rp,n).entscheidung==='abgelehnt'; }));

u.block('Zufallsdaten: der Core darf nichts erfinden, was es nicht gibt');
var mit=0, L=25;
for(var s=1;s<=L;s++){ if(lauf(600+s,3000,null).entscheidungen.some(function(e){ return e.entscheidung!=='abgelehnt'; })) mit++; }
u.pruef('17 Kandidaten je Lauf, 25 Laeufe: hoechstens 3 mit irgendeinem Fund (gemessen '+mit+', erlaubt 5 %)', mit<=3);

u.block('Ehrliche Hurde ueber ALLE erzeugten Kandidaten');
var r17=lauf(1,1500,null), r30=lauf(1,1500,null,null,['u1','u2','u3','u4']);
u.pruef('Huerde 17 Kandidaten = z fuer 0,05/17', Math.abs(r17.huerde-LL.zFuer(0.05/17))<1e-9);
u.pruef('Gegenprobe: mehr Kandidaten (30) gibt hoehere Huerde', r30.huerde>r17.huerde && Math.abs(r30.huerde-LL.zFuer(0.05/30))<1e-9);
u.pruef('Auch abgelehnte Kandidaten stehen im Protokoll: 17 Registrierungen und 17 Ergebnisse', r17.protokoll.eintraege.filter(function(e){ return e.art==='registriert'; }).length===17 && r17.protokoll.eintraege.filter(function(e){ return e.art==='ergebnis'; }).length===17);
u.pruef('Hashkette heil', P.pruefeKette(r17.protokoll.eintraege).ok);

u.block('Wissen aus der Zukunft im Rohfeld');
var rl=lauf(205,4000,wDiff,{ rohLeck:['u2'] });
var tr=rl.entscheidungen.filter(function(e){ return /u2/.test(e.name); });
u.pruef('Rohfeld u2 mit Informationszeit nach dem Spiel: JEDER Kandidat, der u2 benutzt, wird abgewiesen und nicht trainiert', tr.length>0 && tr.every(function(e){ return e.entscheidung==='abgewiesen' && e.trainiert===false; }));
u.pruef('Gegenprobe: Kandidaten ohne u2 laufen normal (trainiert)', rl.entscheidungen.filter(function(e){ return !/u2/.test(e.name); }).every(function(e){ return e.trainiert===true; }));
u.pruef('Gegenprobe: dieselbe Wahrheit ohne Leck wird gefunden', ent(lauf(205,4000,wDiff),'diff(u1,u2)').entscheidung!=='abgelehnt');

u.block('Wiederholbarkeit');
var a=lauf(77,2500,wProd), b=lauf(77,2500,wProd), c=lauf(78,2500,wProd);
function h(r){ var e=r.protokoll.eintraege; return e[e.length-1].hash; }
u.pruef('Gleicher Startwert: Protokoll bitgleich', h(a)===h(b));
u.pruef('Gegenprobe: anderer Startwert gibt anderen Hash', h(a)!==h(c));

process.exit(u.bilanz()?1:0);
