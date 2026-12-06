/* ===================================================================================
   ONDO CORE - Quellen-Register (Architektur Abschnitt 6, Data Layer).
   Statt fest verdrahteter Adressen: eine Liste von Quellen { name, typ, vertrauen:'hoch'|'mittel'|'niedrig', kosten:Zahl, rolle, holen(frage, ctx) }.
   Der Core fragt in Vertrauens-, dann Kosten-Reihenfolge, kennzeichnet die Herkunft jedes Ergebnisses und faellt bei Ausfall oder leerem Ergebnis
   auf die naechste Quelle zurueck. Das Register zeigt auch seine Grenze: war keine Quelle erfolgreich, steht jeder Versuch im Ergebnis.
   Kein Netz im Register selbst: die Quellen bringen ihren Abruf mit. Laeuft in Node und im Browser.
   =================================================================================== */
(function(wurzel, fabrik){
  if(typeof module==='object' && module.exports) module.exports=fabrik();
  else wurzel.OndoQuellenRegister=fabrik();
})(this, function(){
  var RANG={ hoch:0, mittel:1, niedrig:2 };
  function neu(){
    var liste=[];
    function eintragen(q){
      if(!q||typeof q.name!=='string'||!q.name) throw new Error('Quelle braucht einen Namen');
      if(typeof q.holen!=='function') throw new Error('Quelle "'+q.name+'" braucht eine Funktion holen');
      if(!(q.vertrauen in RANG)) throw new Error('Quelle "'+q.name+'": vertrauen muss hoch, mittel oder niedrig sein');
      if(liste.some(function(x){ return x.name===q.name; })) throw new Error('Quelle "'+q.name+'" gibt es schon');
      liste.push({ name:q.name, typ:q.typ||'json', vertrauen:q.vertrauen, kosten:Number(q.kosten)||0, rolle:q.rolle||'', holen:q.holen });
      return api;
    }
    function entfernen(name){ liste=liste.filter(function(q){ return q.name!==name; }); return api; }
    function reihenfolge(){
      return liste.slice().sort(function(a,b){ return RANG[a.vertrauen]-RANG[b.vertrauen] || a.kosten-b.kosten || (a.name<b.name?-1:1); });
    }
    /* Rueckgabe { ok, herkunft, vertrauen, daten, versucht:[{name,ergebnis}] }. nurBis = niedrigste erlaubte Vertrauensstufe ('hoch'|'mittel'|'niedrig'). */
    /* Zeitgrenze je Quelle: haengt eine Quelle, gilt sie als ausgefallen und die naechste wird versucht. */
    function mitZeit(p, ms){
      return new Promise(function(ok, nein){
        var t=setTimeout(function(){ nein(new Error('Zeitueberschreitung')); }, ms);
        Promise.resolve(p).then(function(v){ clearTimeout(t); ok(v); }, function(e){ clearTimeout(t); nein(e); });
      });
    }
    async function holen(frage, ctx, o){
      o=o||{}; var grenze=RANG[o.nurBis||'niedrig'], versucht=[], reihe=reihenfolge();
      for(var i=0;i<reihe.length;i++){
        var q=reihe[i];
        if(RANG[q.vertrauen]>grenze){ versucht.push({ name:q.name, ergebnis:'uebersprungen (Vertrauen '+q.vertrauen+' unter der erlaubten Stufe)' }); continue; }
        try{
          var d=await mitZeit(q.holen(frage, ctx), o.ms||12000);
          var leer=d==null || (Array.isArray(d)&&!d.length) || (typeof d==='string'&&!d.trim());
          if(leer){ versucht.push({ name:q.name, ergebnis:'leer' }); continue; }
          versucht.push({ name:q.name, ergebnis:'ok' });
          return { ok:true, herkunft:q.name, typ:q.typ, vertrauen:q.vertrauen, kosten:q.kosten, daten:d, versucht:versucht };
        }catch(e){ versucht.push({ name:q.name, ergebnis:'ausgefallen: '+(e&&e.message||e) }); }
      }
      return { ok:false, herkunft:null, daten:null, versucht:versucht };
    }
    var api={ eintragen:eintragen, entfernen:entfernen, reihenfolge:reihenfolge, holen:holen, liste:function(){ return liste.slice(); } };
    return api;
  }
  return { neu:neu, RANG:RANG };
});
