/* Baut aus den erzeugten Core-Dateien das 'daten'-Objekt fuer sprache.js.
   Nimmt NUR, was wirklich in den Dateien steht. Fehlt etwas, bleibt das Feld weg
   (dann antwortet der Core "keine Zahlen"). Laeuft in Node und im Browser. */
(function(){
  var KLASSEN=['Heimsieg','Remis','Auswaertssieg'];
  function klasse(e){ var s=String(e||'').toLowerCase().replace(/ä/g,'ae'); if(s.indexOf('heim')===0) return 0; if(s.indexOf('rem')===0) return 1; if(s.indexOf('ausw')===0) return 2; return null; }
  function bauen(q){
    q=q||{}; var d={ klassenNamen:KLASSEN };
    if(q.prognose && q.prognose.spiele){
      d.tipps={};
      q.prognose.spiele.forEach(function(s,i){
        var p=s.prognose||{}; if(typeof p.heimsieg!=='number') return;
        d.tipps[String(i+1)]={ p:[p.heimsieg,p.remis,p.auswaertssieg], namen:s.heim+' - '+s.gast, datum:s.datum }; if(s.pruefung) d.tipps[String(i+1)].pruefung=s.pruefung;
      });
    }
    if(q.luecken){
      var L=q.luecken, abw=function(x){ var k=klasse(x.ergebnis); return { schnitt:x.schnitt, klasse:k===null?0:k, abweichung:x.abweichungProzentpunkte/100, richtung:x.abweichungProzentpunkte>0?'zu niedrig':'zu hoch', spiele:x.n }; };
      d.luecken={ zellen:L.geprueft, luecken:(L.funde||[]).map(abw), geschlossen:[], offen:[], nichtBestaetigt:(L.auffaelligsteNichtBestaetigt||[]).filter(function(x){ return !x.bestaetigt; }).map(abw) };
    }
    if(q.markt && q.markt.versiegelt){
      var v=q.markt.versiegelt, ll=v.logLoss||{};
      if(typeof ll.coreAllein==='number') d.markt={ spiele:v.spiele, coreAllein:ll.coreAllein, pinnacle:ll.pinnacleEroeffnung, kombi:ll.kombiMitEroeffnung };
    }
    if(q.gewicht && q.gewicht.gilt && typeof q.gewicht.gewichtCore==='number') d.gewicht={ gewichtCore:q.gewicht.gewichtCore, gewichtMarkt:1-q.gewicht.gewichtCore, spiele:q.gewicht.spiele };
    if(q.lagen && q.lagen.A_entwicklung && typeof q.lagen.A_entwicklung.vorsprung==='number'){
      d.besser={ vorsprung:q.lagen.A_entwicklung.vorsprung, spiele:q.lagen.A_entwicklung.spiele, vorsprungB:q.lagen.B_retrospektiv&&q.lagen.B_retrospektiv.vorsprung };
      if(Array.isArray(q.lagen.gruppen)) d.besser.gruppen=q.lagen.gruppen.slice();   /* welche Merkmalsgruppen die Huerde bestanden haben (leer = keine) */
    }
    /* Wirkt die gewaehlte Gruppe im Tippmodell wirklich? (Korrektur 18.12.2026: gewaehlt ist noch kein Gewinn) */
    if(q.produktion && Array.isArray(q.produktion.mengen)){
      d.besser=d.besser||{};
      d.besser.produktion=q.produktion.mengen.map(function(m){ return { menge:m.menge, gruppen:(m.gruppen||[]).slice(), gewinn:!!m.merkmalsgewinn, grund:m.wirkung&&m.wirkung.grund||null, stoppOhne:m.wirkung&&m.wirkung.stoppOhne, stoppMit:m.wirkung&&m.wirkung.stoppMit }; });
    }
    /* Aussage ueber das Lernen aus der historischen Simulation (je Zyklus zwoelf beim Lernen unbekannte Monate; kein unberuehrter Endtest) */
    if(q.lernverlauf && q.lernverlauf.gesamt && q.lernverlauf.gesamt.neuGegenKalibriert){
      var g=q.lernverlauf.gesamt; d.besser=d.besser||{};
      d.besser.historie={ zyklen:g.zyklen, spiele:g.spiele, gegenKalibriert:g.neuGegenKalibriert, gegenAlt:g.neuGegenAlt, gegenRoh:g.neuGegenRoh, erkenntnisse:(q.lernverlauf.erkenntnisse||[]).filter(function(e){ return !e.verworfen; }).length };
    }
    return d;
  }
  var API={ bauen:bauen };
  if(typeof module!=='undefined' && module.exports) module.exports=API; else window.OndoSprechenDaten=API;
})();
