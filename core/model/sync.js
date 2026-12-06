/* ===================================================================================
   ONDO CORE - Gedaechtnis-Sync (Cloud): SCHNITTSTELLE, KEIN SPEICHERORT ANGESCHLOSSEN.
   Gleicht das Gedaechtnis mit einem fernen Speicher ab. Der Core kennt keinen Anbieter und hat keine Schluessel; ein Anbieter wird als Adapter hineingereicht:
   fern = { holen() -> Promise<{ text:string|null, marke:string|null }>, ablegen(text, marke) -> Promise<void> }  (ablegen wirft, wenn die Marke nicht mehr stimmt).
   Ablauf: fern holen -> in das lokale Gedaechtnis EINMISCHEN (nur anhaengen, Doppelte fallen weg, nichts wird ueberschrieben) -> zusammengefuehrten Stand ablegen
   -> zuruecklesen und vergleichen. Bei geaenderter Marke einmal wiederholen. Schlaegt etwas fehl, bleibt der lokale Stand unveraendert gueltig.
   =================================================================================== */
(function(wurzel, fabrik){
  if(typeof module==='object' && module.exports) module.exports=fabrik(); else wurzel.OndoSync=fabrik();
})(this, function(){
  async function abgleichen(g, fern){
    if(!g || !fern || typeof fern.holen!=='function' || typeof fern.ablegen!=='function') return { ok:false, grund:'Gedaechtnis oder fernen Speicher fehlt' };
    var letzter='';
    for(var versuch=0; versuch<2; versuch++){
      var h; try{ h=await fern.holen(); }catch(e){ return { ok:false, grund:'ferner Speicher nicht erreichbar: '+(e&&e.message||e) }; }
      var neu=0;
      if(h && h.text){ try{ neu=g.importieren(h.text).neu; }catch(e){ return { ok:false, grund:'ferner Stand nicht lesbar: '+(e&&e.message||e)+' (nichts veraendert, nichts abgelegt)' }; } }
      var text=g.exportieren();
      try{ await fern.ablegen(text, h?h.marke:null); }
      catch(e){ letzter=(e&&e.message||String(e)); continue; }
      var z; try{ z=await fern.holen(); }catch(e){ return { ok:false, grund:'Rueckkontrolle nicht moeglich: '+(e&&e.message||e) }; }
      if(!z || z.text!==text) return { ok:false, grund:'Rueckkontrolle: der ferne Stand weicht vom abgelegten ab', neu:neu };
      return { ok:true, neu:neu, eintraege:g.auflisten().anzahl };
    }
    return { ok:false, grund:'ferner Speicher wurde zwischendurch geaendert: '+letzter };
  }
  return { abgleichen:abgleichen };
});
