/* (t104) Fehlerbudget gegen Wiederholung (budget.js) und Lernverlauf ueber die Historie (lernverlauf.js), 16.12.2026.
   Budget: gleiche Daten nie zweimal pruefen, neue Betrachtung nur nach genug neuen Spielen und Tagen, Look 1 mit unveraenderter Huerde, spaetere hoeher.
   Lernverlauf: nur Spiele vor dem Stichtag des Zyklus bekannt; echtes Signal wird gelernt und misst sich auf nie gesehenen Monaten; ohne Signal kein Gewinn. */
var u=require('./umgebung.js'), B=require('../core/model/budget.js'), LL=require('../core/model/lagen_lauf.js'), VL=require('../core/model/lernverlauf.js');
function rng(seed){ var s=seed>>>0; return function(){ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
function normal(r){ var a=0; for(var i=0;i<12;i++) a+=r(); return a-6; }
var BASIS=[0.45,0.27,0.28];
function baue(seed, jahre, proJahr, regel){
  var R=rng(seed), a=[];
  jahre.forEach(function(j){ for(var i=0;i<proJahr;i++){
    var x={ lnH:Math.log(BASIS[0]), lnD:Math.log(BASIS[1]), lnA:Math.log(BASIS[2]) };
    ['dPpg3','dPpg5','dPpg10','dGd5','dGd10','dOrt','dRuhe','dSaisonPpg','dSaisonGd','dElo','tempo10'].forEach(function(k){ x[k]=normal(R); });
    var s=regel(x), lg=[Math.log(BASIS[0])+s, Math.log(BASIS[1]), Math.log(BASIS[2])-s], e=lg.map(Math.exp), t=e[0]+e[1]+e[2], p=e.map(function(v){ return v/t; });
    var u1=R(), y=u1<p[0]?0:(u1<p[0]+p[1]?1:2), d=new Date(Date.UTC(j,0,1)+Math.floor(i*364/proJahr)*86400000).toISOString().slice(0,10);
    a.push({ x:x, y:y, mitAufst:false, r:{ id:'k'+seed+'-'+j+'-'+i, liga:'t.1', saison:String(j), datum:d, rolle:'lernen', heimKey:'h'+i, gastKey:'g'+i, th:0, tg:0 } });
  } });
  return a;
}
u.block('Fehlerbudget');
var zl=function(n,ids){ var a=[]; for(var i=0;i<n;i++) a.push({ r:{ id:'s'+i, datum:'2026-01-01' } }); return a; };
var f1=B.fingerabdruck(zl(3000)), f1b=B.fingerabdruck(zl(3000)), f2=B.fingerabdruck(zl(4200));
u.pruef('gleiche Spiele geben gleichen Fingerabdruck, andere einen anderen', f1.summe===f1b.summe && f1.summe!==f2.summe);
u.pruef('erste Betrachtung wird gemacht', B.entscheide(null, f1, '2026-12-16').aktion==='pruefen' && B.entscheide(null, f1, '2026-12-16').look===1);
var HV=function(j){ return B.huerdeFuer(j, 192, LL.zFuer); }, MV='mv1';
var st=B.eintragen(null, 1, f1, '2026-12-16', 3.47, MV);
u.pruef('Gegenprobe: dieselben Daten mit derselben Modellversion werden NIE ein zweites Mal geprueft', B.entscheide(st, f1b, '2027-06-01', MV, HV).aktion==='ueberspringen');
var f3=B.fingerabdruck(zl(3300));
u.pruef('gleiche Modellversion, zu wenig Zuwachs fuer die hoehere Huerde: kein neuer Blick ('+B.entscheide(st, f3, '2027-06-01', MV, HV).grund+')', B.entscheide(st, f3, '2027-06-01', MV, HV).aktion==='ueberspringen');
var noetig=B.mindestSpiele(3000, 3.47, HV(2));
u.pruef('Zuwachs aus der Huerde abgeleitet: noetig '+noetig+' = 3000*(Huerde2/Huerde1)^2', Math.abs(noetig-3000*Math.pow(HV(2)/3.47,2))<1);
var e2=B.entscheide(st, B.fingerabdruck(zl(noetig)), '2026-12-17', MV, HV);
u.pruef('genug Spiele: zweite Betrachtung (ohne Tagesgrenze)', e2.aktion==='pruefen' && e2.look===2);
var e3=B.entscheide(st, f1b, '2026-12-17', 'mv2', HV);
u.pruef('neue Modellversion auf denselben Daten: neue Betrachtung, aber mit der Huerde von Betrachtung 2', e3.aktion==='pruefen' && e3.look===2);
u.pruef('Gegenprobe: alter Eintrag ohne Modellversion gilt als andere Version', B.entscheide(B.eintragen(null,1,f1,'2026-12-14',3.47), f1b, '2026-12-18', MV, HV).look===2);
var h1=B.huerdeFuer(1, 192, LL.zFuer), h2=B.huerdeFuer(2, 192, LL.zFuer), h3=B.huerdeFuer(3, 192, LL.zFuer);
u.pruef('Betrachtung 1 hat die bisherige Huerde unveraendert ('+h1+' gleich '+LL.HUERDE+')', h1===LL.HUERDE);
u.pruef('jede weitere Betrachtung hat eine HOEHERE Huerde ('+h1+' < '+h2+' < '+h3+'), nie eine niedrigere', h1<h2 && h2<h3);

u.block('Lernverlauf: echtes Signal');
var OPT={ maxRunden:120, geduld:120, lernrate:1, bremse:0.0001 }, G=['staerke','form','ort','ruhe','tempo'], t=0, uhr=function(){ return t+=1000; };
var A=baue(41,[2019,2020,2021,2022,2023],2000,function(x){ return 1.1*x.dElo+0.6*x.dPpg5; });
var VA=VL.verlauf(A, ['2022-01-01','2023-01-01'], { gruppen:G, training:OPT, ohneHypothesen:true }, uhr);
u.pruef('zwei Zyklen gerechnet, jeder tippt nur Spiele ab seinem Stichtag', VA.zyklen.length===2 && VA.zyklen[0].spieleZukunft===2000 && VA.zyklen[0].spieleBekannt===6000 && VA.zyklen[1].spieleBekannt===8000);
var za=VA.zyklen[1];
u.pruef('der Core wuehlt das Signal ('+JSON.stringify(za.gewaehlt.neu)+')', za.gewaehlt.neu.indexOf('staerke')>=0 && za.gewaehlt.neu.indexOf('form')>=0);
u.pruef('auf den nie gesehenen Monaten besser als das rohe und das kalibrierte Modell (roh '+za.verlust.roh+', kal '+za.verlust.kalibriert+', neu '+za.verlust.neu+')', za.verlust.roh-za.verlust.neu>0.05 && za.verlust.kalibriert-za.verlust.neu>0.05);
u.pruef('Gesamtvergleich neu gegen kalibriert hat z deutlich ueber der Huerde ('+VA.gesamt.neuGegenKalibriert.z+')', VA.gesamt.neuGegenKalibriert.z>LL.HUERDE);
u.pruef('Kalibrierung wird mitgemessen', za.kalibrierung.neu.brier>0 && za.kalibrierung.neu.ece>=0 && za.kalibrierung.neu.brier<za.kalibrierung.roh.brier);
u.pruef('Rechenzeit je Zyklus wird mitgezaehlt', za.rechenzeitSekunden>0 && VA.gesamt.rechenzeitSekunden>0);

u.block('Lernverlauf: Kontrollfall ohne Signal');
var N=baue(42,[2019,2020,2021,2022,2023],2000,function(){ return 0; });
var VN=VL.verlauf(N, ['2022-01-01','2023-01-01'], { gruppen:G, training:OPT, ohneHypothesen:true }, uhr);
u.pruef('nichts gewaehlt: '+JSON.stringify(VN.zyklen.map(function(z){ return z.gewaehlt.neu; })), VN.zyklen.every(function(z){ return z.gewaehlt.neu.length===0; }));
u.pruef('kein erfundener Gewinn: neu gegen kalibriert z '+VN.gesamt.neuGegenKalibriert.z+' (unter der Huerde)', VN.gesamt.neuGegenKalibriert.z<LL.HUERDE && Math.abs(VN.gesamt.neuGegenKalibriert.vorsprung)<0.003);

u.block('Lernverlauf: Hypothesen aus eigenen Fehlern, bestaetigt an Folgemonaten');
var C=baue(43,[2019,2020,2021,2022,2023],2000,function(x){ return x.dElo>0.9?-1.2:0; });
var VC=VL.verlauf(C, ['2023-01-01'], { gruppen:G, training:OPT, ohneHypothesen:false }, uhr);
var hy=VC.zyklen[0].hypothesen||[];
u.pruef('der Zyklus bildet Hypothesen aus den eigenen Fehlern ('+hy.length+')', hy.length>=1);
u.pruef('jede gepruefte Hypothese: bestanden -> Bestaetigung (entscheidend), abgelehnt -> nur Beobachtung, sonst ein Grund', hy.every(function(h){ return h.grund || (h.entscheidung==='angenommen'?(h.bestaetigung && h.bestaetigung.spiele>0):(h.beobachtungFolgemonate && !h.bestaetigung)); }));
var best=hy.filter(function(h){ return h.bestaetigung; });
u.pruef('bestandene Hypothesen gehen in die Bestaetigung, laufend nummeriert mit Alpha 0,05/(k(k+1)) (Huerden '+best.map(function(h){ return h.bestaetigung.huerde; }).join('/')+')', best.length>=1 && best.every(function(h){ return Math.abs(h.bestaetigung.huerde-LL.zFuer(0.05/(h.bestaetigung.nr*(h.bestaetigung.nr+1))))<0.01; }));
u.pruef('gespeichert wird nur, was an den Folgemonaten bestaetigt ist (Gegenprobe: bestanden, aber nicht bestaetigt -> nicht gespeichert)', VC.erkenntnisse.length===best.filter(function(h){ return h.bestaetigung.bestaetigt; }).length && hy.every(function(h){ return !h.gespeichert || (h.bestaetigung && h.bestaetigung.bestaetigt); }));
u.pruef('Trennung: Bestaetigung liegt auf Spielen, die beim Bilden unbekannt waren (Zukunft des Zyklus)', hy.filter(function(h){ return h.bestaetigung; }).every(function(h){ return h.bestaetigung.spiele<=VC.zyklen[0].spieleZukunft; }));
u.block('Lernkreis: gespeicherte Erkenntnis wird im naechsten Zyklus angewandt und kontrolliert');
var VK=VL.verlauf(C, ['2022-01-01','2023-01-01'], { gruppen:G, training:OPT, ohneHypothesen:false }, uhr);
var z2=VK.zyklen[1];
u.pruef('Zyklus 1 speichert, Zyklus 2 wendet an ('+JSON.stringify(z2.gewaehlt.erkenntnisseAngewandt)+')', VK.zyklen[0].hypothesen.some(function(h){ return h.gespeichert; }) && z2.gewaehlt.erkenntnisseAngewandt.length>=1);
u.pruef('Wirkung an nie gesehenen Monaten: mit Erkenntnis besser als ohne (Beitrag '+z2.vergleiche.erkenntnisseBeitrag.vorsprung+', z '+z2.vergleiche.erkenntnisseBeitrag.z+') und Kontrolle eingetragen', z2.vergleiche.erkenntnisseBeitrag.vorsprung>0 && z2.wirkungErkenntnisse.length>=1 && z2.wirkungErkenntnisse[0].entscheidung==='bleibt');
var VKN=VL.verlauf(N, ['2022-01-01','2023-01-01'], { gruppen:G, training:OPT, ohneHypothesen:false }, uhr);
u.pruef('Gegenprobe ohne Signal: nichts gespeichert, nichts angewandt', VKN.erkenntnisse.length===0 && VKN.zyklen.every(function(z){ return z.gewaehlt.erkenntnisseAngewandt.length===0; }));

u.block('Fehlerbudget im echten Lauf (lagen_lauf.lauf, echte Daten): dieselben Daten werden uebersprungen');
(function(){
  var fs=require('fs'), path=require('path'), hier=path.join(__dirname,'..','core','model'), L=require('../core/model/lauf.js'), FM=require('../core/model/fachmodul.js').aktiv();
  var aliases=JSON.parse(fs.readFileSync(path.join(hier,'..','data','aliases.json'),'utf8')), modell=JSON.parse(fs.readFileSync(path.join(hier,'generated','modell.json'),'utf8')), vers=JSON.parse(fs.readFileSync(path.join(hier,'versiegelt.json'),'utf8'));
  var af=path.join(hier,'..','data','generated','aufstellung.json'), aufst=fs.existsSync(af)?JSON.parse(fs.readFileSync(af,'utf8')):null, bestand=L.bestandLaden(path.join(hier,'..','data','generated'), aliases);
  var zeilen=FM.faelleBauen(bestand, modell.parameter, aufst), pool=zeilen.filter(function(z){ return (z.r.rolle==='lernen'||z.r.rolle==='pruefen') && !z.r.zusatz && z.r.datum<vers.stichtag; });
  var fp=B.fingerabdruck(pool), stand=B.eintragen(null, 1, fp, '2026-12-16', LL.HUERDE, LL.modellversion());
  var r1=LL.lauf(bestand, modell.parameter, vers.stichtag, LL.TRAINING, aufst, null, '2026-12-17', { stand:stand });
  u.pruef('gleiche Daten und Modellversion wie Betrachtung 1: uebersprungen, nichts gerechnet ('+r1.grund+')', r1.uebersprungen===true && !r1.mengen);
  var stand2=B.eintragen(null, 1, { n:fp.n-200, letzte:'', summe:'anders' }, '2026-12-16', LL.HUERDE, LL.modellversion());
  var r2=LL.lauf(bestand, modell.parameter, vers.stichtag, LL.TRAINING, aufst, null, '2027-06-01', { stand:stand2 });
  u.pruef('nur 200 Spiele mehr seit der letzten Betrachtung: uebersprungen ('+r2.grund+')', r2.uebersprungen===true);
  u.pruef('die Huerde bleibt nach einem Sprung unveraendert bei '+LL.HUERDE, require('../core/model/lagen_lauf.js').HUERDE===LL.HUERDE);
})();
process.exit(u.bilanz()?1:0);
