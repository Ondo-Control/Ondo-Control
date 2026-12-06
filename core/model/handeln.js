/* ===================================================================================
   ONDO CORE - Handeln mit festem Betrag (Stufe 9): SCHNITTSTELLE, AUSGESCHALTET, KEIN AUSFUEHRER ANGESCHLOSSEN.
   Ondo hat Stufe 9 am 3.12.2026 als Option freigegeben und entscheidet selbst, ob und wann er sie nutzt. Hier steht nur der Rahmen, damit spaeter
   ein Ausfuehrer (Schnittstelle zu Konto/Boerse/Wettanbieter) angeschlossen werden kann, ohne den Core umzubauen. Es gibt KEINEN Ausfuehrer im Repo,
   keine Schluessel, kein Netz. Nur Ondos eigenes Geld; Einzahlen und Auszahlen macht Ondo selbst.

   Ablauf (alles im Gedaechtnis protokolliert, nur anhaengend):
   1. Ondo sagt im Freigabe-Dialog "Ja" (freigabe.js) -> Eintrag "Freigabe erteilt" (typ entscheidung, freigabe:true, erteilt:true).
   2. Ondo schaltet Handeln EIN: Praeferenz "handeln" = "ein" (die neueste Version zaehlt). Fehlt sie oder steht "aus", passiert nichts. "aus" ist zugleich der NOTAUS.
   3. ausfuehren(freigabeId): prueft, dass genau diese Freigabe erteilt und noch nicht verbraucht ist, dass Handeln EIN steht, dass ein Ausfuehrer da ist und dass der Einsatz
      nicht ueber Ondos Grenze maxEinsatz liegt. Dann wird ZUERST "begonnen" protokolliert (Freigabe ist damit verbraucht, auch bei Absturz: nie doppelt), danach
      ruft der Core den Ausfuehrer, danach protokolliert er das Ergebnis oder den Fehler. Der Core handelt nie ohne diese Kette.
   Ausfuehrer = { name, ausfuehren(aktion) -> Promise<{ ok:boolean, beleg:string }> }.
   =================================================================================== */
(function(wurzel, fabrik){
  if(typeof module==='object' && module.exports) module.exports=fabrik(); else wurzel.OndoHandeln=fabrik();
})(this, function(){
  function euro(x){ return String(Math.round(x*100)/100).replace('.',','); }
  function neu(opt){
    opt=opt||{}; var g=opt.gedaechtnis, ausf=opt.ausfuehrer||null, werte=opt.werte||{}, uhr=opt.uhr||function(){ return new Date().toISOString(); };
    function ein(){ if(!g) return false; var p=g.aktuell('praeferenz','handeln'); return !!p && /^(ein|an|ja)$/i.test(String(p.inhalt.wert).trim()); }
    function freigaben(){ return g.lesen('entscheidung').filter(function(e){ return e.inhalt && e.inhalt.freigabe===true && e.inhalt.erteilt===true; }); }
    function verbraucht(id){ return g.lesen('entscheidung').some(function(e){ return e.inhalt && e.inhalt.handeln===true && e.inhalt.freigabeId===id; }); }
    /* Was liegt bereit? (erteilte, nicht verbrauchte Freigaben mit Einsatz) */
    function offene(){ return g ? freigaben().filter(function(e){ return !verbraucht(e.id); }).map(function(e){ return { freigabeId:e.id, aktion:e.inhalt.aktion, einsatz:Number(e.inhalt.einsatz)||0, zeit:e.zeit }; }) : []; }
    function schalten(an){
      if(!g) throw new Error('Kein Gedaechtnis');
      return g.schreiben('praeferenz', { name:'handeln', wert:an?'ein':'aus' });
    }
    function status(){ return { ein:ein(), ausfuehrer:ausf?ausf.name||'ja':null, offene:offene().length }; }
    async function ausfuehren(freigabeId){
      if(!g) return { ok:false, grund:'kein Gedaechtnis' };
      if(!ein()) return { ok:false, grund:'Handeln ist ausgeschaltet (Ondo hat es nicht eingeschaltet oder Notaus gesetzt)' };
      var f=freigaben().filter(function(e){ return e.id===freigabeId; })[0];
      if(!f) return { ok:false, grund:'keine erteilte Freigabe mit dieser Nummer' };
      if(verbraucht(f.id)) return { ok:false, grund:'diese Freigabe wurde schon verbraucht' };
      var einsatz=Number(f.inhalt.einsatz)||0, grenze=Number(werte.maxEinsatz);
      if(grenze>=0 && einsatz>grenze) return { ok:false, grund:'Einsatz '+euro(einsatz)+' Euro liegt ueber deiner Grenze '+euro(grenze)+' Euro' };
      if(!ausf || typeof ausf.ausfuehren!=='function') return { ok:false, grund:'kein Ausfuehrer angeschlossen; der Core fuehrt nichts selbst aus' };
      var aktion={ aktion:f.inhalt.aktion, einsatz:einsatz, freigabeId:f.id };
      g.schreiben('entscheidung', { text:'Handeln begonnen: '+aktion.aktion+(einsatz?' mit '+euro(einsatz)+' Euro':''), begruendung:'Freigabe '+f.id+' von Ondo, Handeln war eingeschaltet', handeln:true, status:'begonnen', freigabeId:f.id, aktion:aktion.aktion, einsatz:einsatz });
      var erg;
      try{ erg=await ausf.ausfuehren(aktion); }
      catch(e){
        g.schreiben('entscheidung', { text:'Handeln fehlgeschlagen: '+aktion.aktion, begruendung:'Ausfuehrer meldete einen Fehler: '+(e&&e.message||e), handeln:true, status:'fehlgeschlagen', freigabeId:f.id, aktion:aktion.aktion, einsatz:einsatz });
        return { ok:false, grund:'Ausfuehrer-Fehler: '+(e&&e.message||e)+'. Die Freigabe ist verbraucht; ob etwas passiert ist, pruefst du selbst beim Anbieter.' };
      }
      var gut=!!(erg&&erg.ok);
      g.schreiben('entscheidung', { text:'Handeln '+(gut?'ausgefuehrt':'vom Ausfuehrer abgelehnt')+': '+aktion.aktion, begruendung:'Beleg: '+String(erg&&erg.beleg||'keiner'), handeln:true, status:gut?'ausgefuehrt':'abgelehnt', freigabeId:f.id, aktion:aktion.aktion, einsatz:einsatz });
      return { ok:gut, beleg:erg&&erg.beleg, grund:gut?null:'Ausfuehrer hat abgelehnt' };
    }
    return { status:status, schalten:schalten, offene:offene, ausfuehren:ausfuehren };
  }
  return { neu:neu };
});
