/* ===================================================================================
   ONDO CORE - Nachweis der Zielerreichung (Ondo 18.12.2026, Punkt 7): ein Bericht aus den gemessenen Zahlen, ohne eigene Rechnung darueber hinaus.
     - Prognosequalitaet vor und nach dem Lernen je historischem Durchgang (Lernverlauf: roh = altes Modell ohne Lernen, kalibriert, alte Regel, neue Regel)
     - Beitrag selbst gewonnener Erkenntnisse (neue Regel mit gegen ohne Erkenntnisse)
     - Kalibrierung (Brier, ECE) und Rechenzeit je Durchgang
     - Vergleich mit Buchmachern (nur dort, wo erlaubte Quoten existieren: TipsAudit ab dem Stichtag, eigenes Quotenarchiv) und mit
       einem fremden Vorhersagemodell (Football Analytics, CC BY 4.0)
   Jede Zahl steht mit ihrer Quelle; was es nicht gibt, steht als "keine Daten". Keine Aussage ohne Messung.
   Aufruf: node core/model/nachweis.js   (schreibt generated/nachweis.json)
   =================================================================================== */
var fs=require('fs'), path=require('path');
var G=path.join(__dirname,'generated');
function lies(n){ var f=path.join(G,n); return fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):null; }
function bauen(d){
  var lv=d.lernverlauf, mb=d.markt, fv=d.fremd, n={ schema:1, quellen:{} };
  if(lv && lv.zyklen){
    n.quellen.historie='lernverlauf.json ('+lv.zyklen.length+' Durchgaenge, Modellversion '+(lv.modellversion||'?')+')';
    n.durchgaenge=lv.zyklen.map(function(z){ var v=z.vergleiche||{};
      return { stichtag:z.stichtag, spiele:z.spieleZukunft, grundmodell:z.grundmodell&&z.grundmodell.kandidat, verlust:z.verlust,
        vorNachLernen:v.neuGegenRoh, gegenBisherigesModell:v.neuGegenAlt, gegenKalibriert:v.neuGegenKalibriert, beitragErkenntnisse:v.erkenntnisseBeitrag||null,
        kalibrierung:{ roh:z.kalibrierung&&z.kalibrierung.roh, neu:z.kalibrierung&&z.kalibrierung.neu }, gewaehlt:z.gewaehlt, erkenntnisseAngewandt:(z.gewaehlt&&z.gewaehlt.erkenntnisseAngewandt||[]).length,
        rechenzeitSekunden:z.rechenzeitSekunden, huerdeWahl:z.huerdeWahl||null };
    });
    n.historieGesamt=lv.gesamt; n.hypothesen=lv.hypothesen; n.erkenntnisse=(lv.erkenntnisse||[]).map(function(e){ return { id:e.def.id, angenommen:e.angenommen, verworfen:e.verworfen, letzterBeleg:e.letzterBeleg }; });
    n.uebergabe=lv.uebergabe||null;
  } else n.durchgaenge='keine Daten (lernverlauf.json fehlt)';
  if(mb && mb.versiegelt){
    n.quellen.buchmacher='markt_bericht.json (TipsAudit CC BY 4.0, nur Spiele ab dem Stichtag; eigenes Quotenarchiv)';
    n.buchmacher={ versiegelt:{ spiele:mb.versiegelt.spiele, logLoss:mb.versiegelt.logLoss, kombiGegenCore:mb.versiegelt.kombiGegenCore }, laufend:mb.laufend?{ spiele:mb.laufend.spiele, logLoss:mb.laufend.logLoss }:null,
      historisch:'keine Daten: unter den erlaubten Quellen gibt es keine Buchmacherquoten vor Juni 2026' };
  } else n.buchmacher='keine Daten';
  if(fv && fv.bericht){ n.quellen.fremdmodell=fv.quelle; n.fremdmodell={ spiele:fv.bericht.spiele, core:fv.bericht.coreVerlust, fremd:fv.bericht.fremdVerlust, zCoreBesser:fv.bericht.zCoreBesser }; }
  else n.fremdmodell='keine Daten';
  var t=[];
  if(Array.isArray(n.durchgaenge)){
    var g=n.historieGesamt||{};
    function s(x){ return x?((x.vorsprung>=0?'+':'')+x.vorsprung+' (z '+x.z+')'):'-'; }
    t.push('Historische Simulation, '+n.durchgaenge.length+' Durchgaenge, '+(g.spiele||'?')+' Spiele, die im jeweiligen Durchgang beim Lernen unbekannt waren (kein unberuehrter Endtest: Merkmale und Einstellungen sind auf denselben Jahren entstanden; Verlust je Spiel, kleiner ist besser; Vorsprung positiv = gelernter Core besser):');
    t.push('nach gegen vor dem Lernen '+s(g.neuGegenRoh)+'; gegen das bisherige Modell (alte Regel) '+s(g.neuGegenAlt)+'; gegen nur kalibriert '+s(g.neuGegenKalibriert)+'; Beitrag eigener Erkenntnisse '+s(g.erkenntnisseBeitrag)+'.');
    t.push('Rechenzeit gesamt '+(g.rechenzeitSekunden||'?')+' s.');
  }
  if(n.buchmacher && n.buchmacher.versiegelt){ var l=n.buchmacher.versiegelt.logLoss; t.push('Buchmacher (versiegelte Spiele '+n.buchmacher.versiegelt.spiele+'): Core '+l.coreAllein+', Pinnacle '+l.pinnacleSchluss+', Kombination '+l.kombiMitSchluss+'. Historische Quoten: keine erlaubte Quelle.'); }
  if(n.fremdmodell && n.fremdmodell.spiele) t.push('Fremdes Modell ('+n.fremdmodell.spiele+' Spiele): Core '+n.fremdmodell.core+', fremd '+n.fremdmodell.fremd+' (z '+n.fremdmodell.zCoreBesser+').');
  n.text=t.join(' ');
  return n;
}
module.exports={ bauen:bauen };
if(require.main===module){
  var n=bauen({ lernverlauf:lies('lernverlauf.json'), markt:lies('markt_bericht.json'), fremd:lies('fremdvorhersage.json') });
  n.stand=new Date().toISOString().slice(0,10);
  fs.writeFileSync(path.join(G,'nachweis.json'), JSON.stringify(n,null,1)+'\n'); console.log(n.text);
}
