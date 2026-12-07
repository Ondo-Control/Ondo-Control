/* ===================================================================================
   ONDO CORE - Verlustjagen-Empfehlung (Ondo 7.12.2026: "Alles bauen"; der Core soll helfen zu gewinnen, nicht nur Hinweise geben).
   Der Core liest aus dem Gedaechtnis, ob Ondo kurz zuvor einen Verlust gemeldet hat ("Wette Ergebnis: ... | verloren"), und gibt bei einer neuen Wette eine
   EMPFEHLUNG: Der Core rechnet die Wette neu (wert.js: Wert und Kelly-Anteil mit gepruefter Quote) und sagt, ob sie einen Verlust zurueckholen kann. Der Core sperrt nichts und aendert den Einsatz nicht; Ondo entscheidet. Kein Netz, keine KI.
   =================================================================================== */
(function(wurzel, fabrik){
  if(typeof module==='object' && module.exports) module.exports=fabrik(); else wurzel.OndoVerlustjagen=fabrik();
})(this, function(){
  var FENSTER_STUNDEN=48;
  function zahl(s){ var m=/(\d+(?:[.,]\d+)?)/.exec(String(s||'')); return m?Number(m[1].replace(',','.')):null; }
  function euro(x){ return String(Math.round(x*100)/100).replace('.',','); }
  /* juengster gemeldeter Verlust innerhalb des Fensters: { zeit, einsatz|null, stunden } oder null */
  function letzterVerlust(g, jetztIso){
    if(!g || typeof g.lesen!=='function') return null;
    var jetzt=Date.parse(jetztIso||new Date().toISOString()), best=null;
    g.lesen('erfahrung').forEach(function(e){
      var i=e.inhalt||{}; if(!/verloren/i.test(String(i.ausgang||''))) return;
      var t=Date.parse(e.zeit); if(!(t<=jetzt)) return;
      var h=(jetzt-t)/36e5; if(h>FENSTER_STUNDEN) return;
      if(!best || t>best.t) best={ t:t, zeit:e.zeit, einsatz:zahl(i.wette), stunden:Math.round(h*10)/10 };
    });
    return best;
  }
  /* Empfehlung zu einem Antwort-Vorschlag a ({ einsatz, quoteOffen }). rechnung = Ergebnis von wert.rechnen (oder null: Spiel/Quote fehlt).
     Ondo 7.12.: kein Seelen-Rat, sondern Hilfe zum Gewinnen: der Core rechnet die Wette NEU und sagt, ob sie Wert hat und wie gross der Kelly-Anteil waere. */
  function empfehlung(g, jetztIso, a, rechnung, WT){
    var v=letzterVerlust(g, jetztIso); if(!v) return null;
    var e=Number(a&&a.einsatz), t='Verlust vor '+(v.stunden<1?'weniger als einer Stunde':euro(v.stunden)+' Stunden')+' gemeldet. Die Chance dieser Wette haengt nicht davon ab, darum rechne ich sie neu. ';
    if(rechnung && WT) t+=WT.text(rechnung);
    else t+='Ich kann den Wert nicht rechnen: dafuer brauche ich das Spiel (Nummer oder Mannschaft) mit meinem Tipp und eine geprueftes Quote.';
    var emp=null;
    if(rechnung && rechnung.ok && !rechnung.vorteil && e>0) t+=' Einsatz '+euro(e)+' Euro ohne Wert: besser kein Einsatz.';
    else if(rechnung && rechnung.ok && rechnung.vorteil && e>0 && v.einsatz>0 && e>v.einsatz){ emp=v.einsatz; t+=' Der Einsatz '+euro(e)+' Euro liegt ueber dem verlorenen ('+euro(v.einsatz)+'); der Wert rechtfertigt hoechstens den Kelly-Anteil, nicht den Verlust.'; }
    return { hinweis:t, einsatzEmpfohlen:emp, verloren:v, wert:rechnung||null };
  }
  return { empfehlung:empfehlung, letzterVerlust:letzterVerlust, FENSTER_STUNDEN:FENSTER_STUNDEN };
});
