/* Pruefstand (Stufe 0 des Denk-Plans), 1.12.2026. Erfundenes Fachgebiet mit bekannter Wahrheit.
   Jede Pruefung hat eine Gegenprobe. Kein Netz, keine Uhr; Zufall nur ueber festen Startwert. */
var u=require('./umgebung.js'), P=require('../core/model/pruefstand.js'), LA=require('../core/model/lagen.js');
var NM=['f1','f2','f3','f4'], KD=NM.map(function(x){ return { name:x }; });
function lauf(seed,n,beta,K,extra){
  var z=P.simulator(Object.assign({ seed:seed, spiele:n, klassen:K||3, kandidaten:NM, signale:beta?{ f1:beta }:{} }, extra||{}));
  return P.pruefeKandidaten(z, K||3, KD, { versuche:4 });
}
function wort(r,n){ return r.entscheidungen.filter(function(e){ return e.name===n; })[0].entscheidung; }

u.block('Zufallsdaten ohne Signal: es darf (fast) nie etwas angenommen werden');
var mitFund=0, einzel=0, L=60;
for(var s=1;s<=L;s++){ var r=lauf(500+s,1500,0); var f=r.entscheidungen.filter(function(e){ return e.entscheidung!=='abgelehnt'; }).length; einzel+=f; if(f) mitFund++; }
u.pruef('Gesamtniveau 5 %: hoechstens 6 von 60 Laeufen mit irgendeinem Fund (gemessen '+mitFund+')', mitFund<=6);
u.pruef('Einzelfunde in 240 Tests: hoechstens 6 (gemessen '+einzel+')', einzel<=6);
u.pruef('Gegenprobe: derselbe Aufbau MIT Signal findet es', wort(lauf(501,4000,0.4),'f1')==='angenommen');

u.block('Verstecktes Signal bekannter Staerke');
function trefferquote(n,beta){ var t=0; for(var s=1;s<=10;s++){ if(wort(lauf(100+s,n,beta),'f1')==='angenommen') t++; } return t; }
var stark=trefferquote(4000,0.4), schwach=trefferquote(1500,0.05);
u.pruef('Starkes Signal (0,4) bei 4000 Spielen: mindestens 9 von 10 gefunden (gemessen '+stark+')', stark>=9);
u.pruef('Gegenprobe: sehr schwaches Signal (0,05) bei 1500 Spielen: hoechstens 2 von 10 (gemessen '+schwach+') - zu wenig Spiele zum Bestaetigen', schwach<=2);
var rS=lauf(101,4000,0.4);
u.pruef('Das Signal-freie Merkmal wird bei starkem Signal NICHT mitgenommen', ['f2','f3','f4'].every(function(n){ return wort(rS,n)==='abgelehnt'; }));

u.block('Wissen aus der Zukunft');
var rL=lauf(7,3000,0,3,{ leck:{ f2:1.5 } });
var e2=rL.entscheidungen.filter(function(e){ return e.name==='f2'; })[0];
u.pruef('Offen gekennzeichnet (Informationszeit nach dem Spiel): abgewiesen, ohne Training', e2.entscheidung==='abgewiesen' && e2.trainiert===false);
var rV=lauf(7,3000,0,3,{ leck:{ f2:1.5 }, leckVerdeckt:true });
var v2=rV.entscheidungen.filter(function(e){ return e.name==='f2'; })[0];
u.pruef('Falscher frueher Zeitstempel: kommt durch die Zeitpruefung, wird aber NICHT angenommen (Verdacht, zu gut)', v2.trainiert===true && v2.entscheidung==='Verdacht');
u.pruef('Gegenprobe: ehrliches Merkmal mit gleicher Staerke auf der Wirkung ist kein Verdacht', wort(lauf(7,4000,0.4),'f1')==='angenommen');

u.block('Gleicher Startwert, gleiches Protokoll');
var a=lauf(42,2000,0.3), b=lauf(42,2000,0.3), c=lauf(43,2000,0.3);
var ha=a.protokoll.eintraege[a.protokoll.eintraege.length-1].hash, hb=b.protokoll.eintraege[b.protokoll.eintraege.length-1].hash, hc=c.protokoll.eintraege[c.protokoll.eintraege.length-1].hash;
u.pruef('Zwei Laeufe mit gleichem Startwert: letzter Hash bitgleich', ha===hb);
u.pruef('Gegenprobe: anderer Startwert gibt anderen Hash', ha!==hc);

u.block('Versuchsprotokoll');
var E=a.protokoll.eintraege;
u.pruef('Hashkette ist heil', P.pruefeKette(E).ok===true);
u.pruef('Jeder Versuch ist VOR seinem Ergebnis eingetragen', E.filter(function(e){ return e.art==='ergebnis'; }).every(function(e){ return E[e.bezug].art==='registriert' && e.bezug<e.nr; }));
u.pruef('Vier Kandidaten: vier Registrierungen, vier Ergebnisse', E.filter(function(e){ return e.art==='registriert'; }).length===4 && E.filter(function(e){ return e.art==='ergebnis'; }).length===4);
var kopie=JSON.parse(JSON.stringify(E)); kopie[3].ergebnis.entscheidung='angenommen';
u.pruef('Gegenprobe: nachtraeglich geaendertes Ergebnis bricht die Kette (bei Eintrag 3)', P.pruefeKette(kopie).ok===false && P.pruefeKette(kopie).bruchBei===3);
var kopie2=JSON.parse(JSON.stringify(E)); kopie2.splice(2,1);
u.pruef('Gegenprobe: herausgenommener Eintrag bricht die Kette', P.pruefeKette(kopie2).ok===false);
var Q=P.protokoll(), ok1=false, ok2=false;
try{ Q.ergebnis(0,{}); }catch(e){ ok1=/ohne vorherige Registrierung/.test(e.message); }
u.pruef('Ergebnis ohne vorherige Registrierung wird verweigert', ok1);
var id=Q.registriere({ name:'x', niveau:0.01 }); Q.ergebnis(id,{ entscheidung:'abgelehnt' });
try{ Q.ergebnis(id,{ entscheidung:'angenommen' }); }catch(e){ ok2=/schon ein Ergebnis/.test(e.message); }
u.pruef('Zweites Ergebnis fuer denselben Versuch wird verweigert (kein Nachbessern)', ok2);
u.pruef('Niveau und Huerde stehen vorab im Protokoll: 0,05 geteilt durch 4', Math.abs(E[0].niveau-0.0125)<1e-12);

u.block('Anderes Fachgebiet ohne Aenderung am Kern (Muenzwurf, zwei Klassen)');
var rM=lauf(9,4000,0.4,2);
u.pruef('Zwei Klassen: Signal gefunden', wort(rM,'f1')==='angenommen');
u.pruef('Gegenprobe: zwei Klassen ohne Signal: nichts angenommen', lauf(9,2000,0,2).entscheidungen.every(function(e){ return e.entscheidung==='abgelehnt'; }));
u.pruef('Fussball-Voreinstellung des Kerns unveraendert (ohne Angabe: lnH, lnD, lnA)', LA.namenVon([]).join()==='lnH,lnD,lnA');

process.exit(u.bilanz()?1:0);
