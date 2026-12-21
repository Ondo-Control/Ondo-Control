/* t123 (Auftrag 21.12.2026, Punkt 12): Die Quellensuche verbessert sich aus Erfolgen und Misserfolgen - im echten Lauf (suche_lauf.lauf), Tag fuer Tag,
   mit dem Gedaechtnis, das der Tageslauf in generated/suche_erfahrung.json ablegt. Testwelt: nur Suchauftraege der Spur 'fehleranalyse' liefern Quellen
   mit Lizenz auf der Seite; ab Tag 12 liefert stattdessen nur noch die Spur 'spiel-luecke'. Kein Netz. */
var u=require('./umgebung.js'), fs=require('fs'), os=require('os'), path=require('path');
var S=require('../core/model/suche_lauf.js');
var hier=fs.mkdtempSync(path.join(os.tmpdir(), 't123-'));
fs.writeFileSync(path.join(hier,'luecken.json'), JSON.stringify({ funde:[1,2,3,4,5].map(function(i){ return { schnitt:'Lage '+i, wert:'w'+i, abweichung:0.05 }; }) }));
fs.writeFileSync(path.join(hier,'spiel_luecken.json'), JSON.stringify({ auftraege:[1,2,3].map(function(i){ return { schnitt:'Spiel-Luecke: info'+i, wert:'info'+i, klasse:'alle', abweichung:0, richtung:'fehlt', spiele:5, spur:'spiel-luecke' }; }) }));
function beschaffer(tag, liefert){ return [{ name:'frei', art:'frei', holen:async function(text, a){
  if(a.spur!==liefert(tag)) return [];
  return [{ title:'Datensatz '+a.wert+' Tag '+tag, link:'https://zenodo.org/records/'+tag+'_'+String(a.wert).replace(/\W/g,''), lizenz:'CC BY 4.0' }]; } }]; }
var seite=async function(){ return 'Data set. License: Creative Commons Attribution 4.0 International (CC BY 4.0)'; };
async function tage(n, liefert, aufgFuer){
  var erf=null, log=[];
  for(var t=1;t<=n;t++){
    var b=await S.lauf({ hier:hier, erfahrung:erf, beschaffer:beschaffer(t, liefert), seitenHoler:seite, aufgenommen:aufgFuer?aufgFuer(t, erf):null });
    var je={}; b.auftraege.forEach(function(a){ je[a.spur]=(je[a.spur]||0)+1; });
    log.push({ t:t, je:je, gewichte:b.gewichte, auswahl:b.auswahl, kandidaten:b.kandidaten.length }); erf=b.erfahrung;
  }
  return { log:log, erf:erf };
}
(async function(){
  u.block('Ohne Erfahrung: Auswahl wie bisher');
  var b0=await S.lauf({ hier:hier, erfahrung:null, beschaffer:beschaffer(1, function(){ return 'fehleranalyse'; }), seitenHoler:seite, aufgenommen:null });
  var alt=S.auftraege(null, JSON.parse(fs.readFileSync(path.join(hier,'luecken.json'))), [], JSON.parse(fs.readFileSync(path.join(hier,'spiel_luecken.json'))));
  u.pruef('erster Lauf: genau die bisherigen Auftraege in der bisherigen Reihenfolge ('+b0.auftraege.map(function(a){ return a.spur; }).join(', ')+')', JSON.stringify(b0.auftraege.map(function(a){ return a.schnitt; }))===JSON.stringify(alt.map(function(a){ return a.schnitt; })));
  u.pruef('der Lauf legt sein Gedaechtnis an (je Spur Auftraege und Erfolge)', b0.erfahrung && b0.erfahrung.laeufe===1 && b0.erfahrung.spuren.fehleranalyse.erfolge===b0.erfahrung.spuren.fehleranalyse.auftraege && b0.erfahrung.spuren['spiel-luecke'].erfolge===0);

  u.block('Erfolg zieht Plaetze an, Misserfolg verliert sie - aber keine Spur faellt fuer immer heraus');
  var W=function(t){ return t<12?'fehleranalyse':'spiel-luecke'; }, R=await tage(24, W);
  var L=R.log, t1=L[0].je, t10=L[9].je, t11=L[10];
  u.pruef('Tag 1: '+JSON.stringify(t1)+' -> Tag 10: '+JSON.stringify(t10)+' (erfolgreiche Spur fehleranalyse bekommt mehr Plaetze)', (t10.fehleranalyse||0)>(t1.fehleranalyse||0) && (t10['spiel-luecke']||0)<(t1['spiel-luecke']||0));
  u.pruef('Gewichte nach 10 Tagen: '+JSON.stringify(L[9].gewichte)+' (erfolglose Spuren hoechstens 0,2, nie 0)', L[9].gewichte.fehleranalyse>1 && L[9].gewichte['spiel-luecke']<=0.2 && L[9].gewichte['spiel-luecke']>0 && L[9].gewichte.gesamt<=0.2 && L[9].gewichte.gesamt>0);
  var platzPause=L.slice(1,11).map(function(l){ return (l.auswahl.filter(function(a){ return a.platz==='laengste Pause'; })[0]||{}).spur; });
  u.pruef('ein Platz geht jeden Tag an die Spur mit der laengsten Pause ('+platzPause.join(', ')+') - beide erfolglosen Spuren kommen weiter dran', platzPause.every(function(s){ return s && s!=='fehleranalyse'; }) && platzPause.indexOf('spiel-luecke')>=0 && platzPause.indexOf('gesamt')>=0);
  var erstWieder=L.filter(function(l){ return l.t>12 && (l.je['spiel-luecke']||0)>=2; })[0];
  u.pruef('die Welt aendert sich ab Tag 12: spiel-luecke liefert, und der Core holt sie zurueck (am Tag '+(erstWieder&&erstWieder.t)+' wieder mit '+(erstWieder&&erstWieder.je['spiel-luecke'])+' Plaetzen; Tag 24: '+JSON.stringify(L[23].je)+')', !!erstWieder && (L[23].je['spiel-luecke']||0)>=2);
  var gesamtK=L.reduce(function(s,l){ return s+l.kandidaten; },0);
  u.pruef('Bericht: jeder Auftrag nennt Gewicht und Platzart; die Erfahrung zaehlt Laeufe statt Uhrzeit ('+R.erf.laeufe+' Laeufe, '+gesamtK+' Kandidaten)', L.every(function(l){ return l.auswahl.every(function(a){ return typeof a.gewicht==='number' && /Gewicht|laengste Pause|Reihenfolge/.test(a.platz); }); }) && R.erf.laeufe===24);
  var R0=await tage(10, function(){ return 'niemand'; });
  u.pruef('Gegenprobe: liefert keine Spur etwas, bleiben alle Spuren dabei (Tag 10: '+JSON.stringify(R0.log[9].je)+')', Object.keys(R0.log[9].je).length>=2 && Object.keys(R0.erf.spuren).every(function(s){ return S.gewichte(R0.erf)[s]>0; }));

  u.block('Gutschrift aus spaeteren Schritten: aufgenommene und bestaetigte Quellen');
  var q=null, RA=await tage(3, function(){ return 'spiel-luecke'; }, function(t, erf){ if(!erf) return null; q=q||Object.keys(erf.quellen)[0]; return { modelle:[{ quelle:q, status:t>=3?'bestaetigt':'kandidat' }] }; });
  var sp=RA.erf.spuren['spiel-luecke'], auftr=sp.auftraege, direkt=RA.log.reduce(function(s,l){ return s+(l.je['spiel-luecke']||0); },0);
  u.pruef('Quelle aus der Spur spiel-luecke besteht die Aufnahme (Tag 2) und wird bestaetigt (Tag 3): je eine Gutschrift, nie doppelt ('+sp.erfolge+' Erfolge bei '+auftr+' Auftraegen)', sp.erfolge===direkt+2 && Object.keys(RA.erf.gutgeschrieben).length===2);
  try{ fs.rmSync(hier, { recursive:true, force:true }); }catch(e){}
  process.exit(u.bilanz()?1:0);
})();
