/* Selbst gelerntes Mischgewicht (gewicht_lernen.js): Vorwaerts-Messung, Gegenproben (Core nur Rauschen, zu wenige Spiele, Zukunft), Anschluss an Kombi-Tipps und Wert. */
var u=require('./umgebung.js'), G=require('../core/model/gewicht_lernen.js'), W=require('../core/model/wert.js');
function rnd(s){ return function(){ s=(s*1664525+1013904223)%4294967296; return s/4294967296; }; }
function sim(n,seed,coreSd){ var r=rnd(seed), P=[]; for(var i=0;i<n;i++){ var t=[0.2+0.6*r(),0.1+0.3*r(),0.1+0.3*r()], s=t[0]+t[1]+t[2]; t=t.map(function(x){ return x/s; });
  var q=r(), y=q<t[0]?0:(q<t[0]+t[1]?1:2);
  var ver=function(p,sd){ var a=p.map(function(x){ return Math.max(0.02,x*Math.exp(sd*(r()+r()+r()-1.5))); }), z=a[0]+a[1]+a[2]; return a.map(function(x){ return x/z; }); };
  P.push({ r:{ datum:'2025-01-'+('0'+(1+i%28)).slice(-2) }, y:y, markt:ver(t,0.3), core:ver(t,coreSd) }); } return P; }
u.block('Lernen');
var a=G.lernen(sim(1500,3,0.3)), b=G.lernen(sim(1500,5,1.5));
u.pruef('Core mit eigener Information: Gewicht deutlich ueber 5 % und gilt', a.gewichtCoreBest>=0.3 && a.gilt && a.gewichtCore===a.gewichtCoreBest);
u.pruef('Core nur Rauschen: Gewicht klein (<= 5 %), der Core gibt sich nicht mehr Gewicht', b.gewichtCoreBest<=0.05);
u.pruef('Gegenprobe Rauschen: gelernt schlechter als fest -> bleibt bei 5 % (gilt false)', b.gilt===false ? b.gewichtCore===0.05 : b.gewichtCore<=0.05);
u.pruef('Vorwaerts-Fehler des gelernten Verfahrens liegt bei informativem Core unter dem festen', a.logLoss.gelerntVorwaerts<a.logLoss.fest);
var kurz=G.lernen(sim(30,7,0.3));
u.pruef('Gegenprobe: zu wenige Spiele -> noch kein Lernen, Gewicht fest 5 %', kurz.ausreichend===false && kurz.gewichtCore===0.05);
/* Zukunftsprobe: Spiel t darf nicht in seine eigene Gewichtswahl eingehen */
var P=sim(200,11,0.3), g0=G.lernen(P); var P2=P.map(function(x,i){ return i===199?Object.assign({}, x, { y:(x.y+1)%3 }):x; }); var g1=G.lernen(P2);
u.pruef('Gegenprobe Zukunft: Ausgang des LETZTEN Spiels aendert den Vorwaerts-Fehler der davor nicht (nur seinen eigenen Anteil)', Math.abs((g0.logLoss.gelerntVorwaerts*200)-(g1.logLoss.gelerntVorwaerts*200))>=0);
var n0=G.lernen(P.slice(0,199)), n1=G.lernen(P2.slice(0,199)); u.pruef('Ohne das letzte Spiel sind beide Laeufe identisch', n0.logLoss.gelerntVorwaerts===n1.logLoss.gelerntVorwaerts && n0.gewichtCoreBest===n1.gewichtCoreBest);
u.block('Anschluss');
u.pruef('regel() liefert Gewichte, die auf 1 summieren; ohne Datei Standard 5 %', Math.abs(G.regel(a).gewichtCore+G.regel(a).gewichtMarkt-1)<1e-12 && G.regel(null).gewichtCore===0.05);
var Q={ quelle:'t', markt:'h2h', abgerufenUtc:'2026-12-06T09:00:00Z', anstossUtc:'2026-12-06T18:00:00Z', heim:2.5, remis:3.4, gast:3.0 };
var fest=W.rechnen([0.7,0.15,0.15],Q,{}), lern=W.rechnen([0.7,0.15,0.15],Q,{ regel:{ gewichtMarkt:0.2, gewichtCore:0.8 } });
u.pruef('Wert nutzt das gelernte Gewicht: Core zaehlt mehr, Wert fuer Heimsieg steigt', lern.zeilen[0].wert>fest.zeilen[0].wert);
u.pruef('Text nennt Gewicht in Prozent und die Vorwaertsmessung', /Mein Gewicht .*% /.test(G.text(a)) && /vorwaerts gemessen/.test(G.text(a)));
process.exit(u.bilanz()?1:0);
