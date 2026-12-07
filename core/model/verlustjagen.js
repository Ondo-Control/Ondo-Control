/* ===================================================================================
   ONDO CORE - Verlustjagen-Empfehlung (Ondo 7.12.2026: "Alles bauen"; der Core soll helfen zu gewinnen, nicht nur Hinweise geben).
   Der Core liest aus dem Gedaechtnis, ob Ondo kurz zuvor einen Verlust gemeldet hat ("Wette Ergebnis: ... | verloren"), und gibt bei einer neuen Wette eine
   EMPFEHLUNG: Die Chance dieser Wette haengt nicht vom Verlust ab; der Core rechnet sie neu (Vorteil belegt / offen), und der Einsatz soll wegen des Verlusts
   nicht steigen. Der Core sperrt nichts und aendert den Einsatz nicht; Ondo entscheidet. Kein Netz, keine KI.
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
  /* Empfehlung zu einem Antwort-Vorschlag a ({ einsatz, quoteOffen }). Rueckgabe { hinweis, einsatzEmpfohlen|null, verloren } oder null (kein juengster Verlust). */
  function empfehlung(g, jetztIso, a){
    var v=letzterVerlust(g, jetztIso); if(!v) return null;
    var e=Number(a&&a.einsatz), vorteil=(a&&a.quoteOffen)?'offen (Quote nicht geprueft, ich kann den Wert nicht pruefen)':'nur so gross, wie ich ihn aus Quote und Modell rechne';
    var t='Du hast vor '+(v.stunden<1?'weniger als einer Stunde':euro(v.stunden)+' Stunden')+' einen Verlust gemeldet. Ich rechne diese Wette neu, unabhaengig davon: der Verlust aendert ihre Chance nicht. Vorteil '+vorteil+'.';
    var emp=null;
    if(v.einsatz>0 && e>v.einsatz){ emp=v.einsatz; t+=' Mein Rat: Einsatz nicht auf '+euro(e)+' erhoehen, um den Verlust zurueckzuholen, sondern hoechstens '+euro(emp)+' lassen. Zurueckholen geht nur ueber Wetten mit belegtem Vorteil.'; }
    else t+=' Mein Rat: den Einsatz wegen des Verlusts nicht erhoehen; zurueckholen geht nur ueber Wetten mit belegtem Vorteil. Du entscheidest.';
    return { hinweis:t, einsatzEmpfohlen:emp, verloren:v };
  }
  return { empfehlung:empfehlung, letzterVerlust:letzterVerlust, FENSTER_STUNDEN:FENSTER_STUNDEN };
});
