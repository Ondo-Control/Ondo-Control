/* ===================================================================================
   ONDO CORE - Anbindung an die App (Stufe 8): NACHRICHTEN-VERTRAG, NICHT ANGESCHLOSSEN.
   Die App-Seite wird erst nach dem fertigen Training angebunden (Ondos Entscheidung). Hier steht nur die Form der Nachrichten und die Pruefung,
   damit beide Seiten spaeter dieselbe Sprache sprechen. Keine Netz-Aufrufe, kein Zugriff auf App-Daten.
   Anfrage:  { v:1, id, art:'frage'|'status'|'gedaechtnis', text?, zustand? }
   Antwort:  { v:1, id, ok, text, zustand?, vertrauen?, fehler? }
   Der Core behandelt eine Anfrage nur ueber einen uebergebenen Beantworter (zB frageStellenKI); der Zustand wird unveraendert durchgereicht.
   =================================================================================== */
(function(wurzel, fabrik){
  if(typeof module==='object' && module.exports) module.exports=fabrik(); else wurzel.OndoAnbindung=fabrik();
})(this, function(){
  var VERSION=1, ARTEN=['frage','status','gedaechtnis'], MAXTEXT=2000;
  function pruefen(m){
    if(!m || typeof m!=='object' || Array.isArray(m)) return 'keine Nachricht';
    if(m.v!==VERSION) return 'Version '+m.v+' nicht unterstuetzt (erwartet '+VERSION+')';
    if(typeof m.id!=='string' || !m.id || m.id.length>80) return 'Kennung fehlt oder zu lang';
    if(ARTEN.indexOf(m.art)<0) return 'unbekannte Art "'+m.art+'"';
    if(m.art==='frage'){ if(typeof m.text!=='string' || !m.text.trim()) return 'Text fehlt'; if(m.text.length>MAXTEXT) return 'Text laenger als '+MAXTEXT+' Zeichen'; }
    return null;
  }
  function fehler(id, text){ return { v:VERSION, id:typeof id==='string'?id:'', ok:false, text:'', fehler:text }; }
  /* beantworter = { frage(text, zustand) -> Promise<{text, zustand, vertrauen?}>, status() -> {...}, gedaechtnis() -> {...} } */
  async function behandeln(m, beantworter){
    var f=pruefen(m); if(f) return fehler(m&&m.id, f);
    try{
      if(m.art==='frage'){ var a=await beantworter.frage(m.text, m.zustand||null); return { v:VERSION, id:m.id, ok:true, text:String(a.text==null?'':a.text), zustand:a.zustand||null, vertrauen:a.vertrauen||null }; }
      if(m.art==='status'){ return { v:VERSION, id:m.id, ok:true, text:JSON.stringify(beantworter.status()) }; }
      return { v:VERSION, id:m.id, ok:true, text:JSON.stringify(beantworter.gedaechtnis()) };
    }catch(e){ return fehler(m.id, 'Core-Fehler: '+(e&&e.message||e)); }
  }
  return { VERSION:VERSION, ARTEN:ARTEN, MAXTEXT:MAXTEXT, pruefen:pruefen, behandeln:behandeln };
});
