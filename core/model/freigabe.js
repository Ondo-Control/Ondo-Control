/* ===================================================================================
   ONDO CORE - Freigabe-Dialog und Zaehlregeln (Architektur Abschnitt 5: "kritische Aktion -> Freigabe-Dialog").
   Der Core fuehrt nie selbst eine Handlung aus. Schlaegt eine Antwort eine Aktion "mit Freigabe" vor, fragt der Core Ondo ("Freigabe Ja / Nein") und VERMERKT
   nur seine Antwort im Gedaechtnis (Ondos Wort, mit Datum). Zaehlregeln (Claudes eigene Idee, nicht aus der Architektur 0.4; Ondo hat am 6.12.2026 entschieden: behalten, voreingestellt aus): Der Core zaehlt die erteilten Freigaben mit Einsatz je Tag
   (aus dem Gedaechtnis) und setzt zwei Grenzen im Code durch: hoechste Zahl Freigaben je Tag und hoechster Gesamteinsatz je Tag. 0 = keine Grenze.
   Kein Netz, keine KI.
   =================================================================================== */
(function(wurzel, fabrik){
  if(typeof module==='object' && module.exports) module.exports=fabrik(); else wurzel.OndoFreigabe=fabrik();
})(this, function(){
  var JA=/^\s*(?:freigabe\s+)?(ja|j|ok|okay|yes|oui)\s*[.!]*\s*$/i, NEIN=/^\s*(?:freigabe\s+)?(nein|n|no|non)\s*[.!]*\s*$/i;
  function tag(zeit){ return String(zeit).slice(0,10); }
  function euro(x){ return String(Math.round(x*100)/100).replace('.',','); }
  /* Stand des Tages aus dem Gedaechtnis: erteilte Freigaben mit Einsatz. jetzt = ISO-Zeit (oder Datum). */
  function tagesStand(g, jetzt){
    var t=tag(jetzt||new Date().toISOString()), anzahl=0, summe=0;
    if(g) g.lesen('entscheidung').forEach(function(e){
      var i=e.inhalt||{}; if(i.freigabe===true && i.erteilt===true && Number(i.einsatz)>0 && tag(e.zeit)===t){ anzahl++; summe+=Number(i.einsatz); } });
    return { tag:t, anzahl:anzahl, summe:Math.round(summe*100)/100 };
  }
  /* Zaehlregeln auf einen Vorschlag mit Einsatz anwenden. Rueckgabe { einsatz (ggf. gekappt), hinweise[], gesperrt }. Aendert nichts am Gedaechtnis. */
  function zaehlregeln(werte, stand, einsatz){
    var e=Number(einsatz), hin=[], sperre=false; werte=werte||{};
    if(!(e>0)) return { einsatz:einsatz, hinweise:hin, gesperrt:false };
    var maxN=Number(werte.maxFreigabenTag)||0, maxS=Number(werte.maxEinsatzTag)||0;
    if(maxN>0 && stand.anzahl>=maxN){ sperre=true; hin.push('Zaehlregel: heute sind schon '+stand.anzahl+' Freigaben mit Einsatz erteilt (Regel: hoechstens '+maxN+' je Tag). Ich lasse keine weitere zu'); }
    else if(maxS>0){
      var rest=Math.round((maxS-stand.summe)*100)/100;
      if(rest<=0){ sperre=true; hin.push('Zaehlregel: heute sind schon '+euro(stand.summe)+' Euro freigegeben (Regel: hoechstens '+euro(maxS)+' Euro je Tag). Ich lasse keinen weiteren Einsatz zu'); }
      else if(e>rest){ hin.push('Einsatz von '+euro(e)+' auf '+euro(rest)+' gekappt (Zaehlregel: hoechstens '+euro(maxS)+' Euro je Tag, heute schon '+euro(stand.summe)+' freigegeben)'); e=rest; }
    }
    return { einsatz:sperre?0:e, hinweise:hin, gesperrt:sperre };
  }
  /* Offener Freigabe-Dialog aus einer Antwort a (askbrain-Antwort). Nur wenn a.freigabeNoetig und nicht gesperrt. */
  function anfrage(a, frage, jetzt){
    if(!a||!a.freigabeNoetig||a.gesperrt||!a.aktion) return null;
    var ein=Number(a.einsatz)>0?Number(a.einsatz):null;
    return { aktion:String(a.aktion), einsatz:ein, frage:String(frage||'').slice(0,300), zeit:jetzt||new Date().toISOString() };
  }
  function anfrageText(o){
    return 'Freigabe noetig: "'+o.aktion+'"'+(o.einsatz?' mit '+euro(o.einsatz)+' Euro Einsatz':'')+'. Ich fuehre nichts selbst aus. Antworte "Freigabe Ja" oder "Freigabe Nein"; ich vermerke nur deine Antwort mit Datum.';
  }
  function istJa(t){ return JA.test(t); } function istNein(t){ return NEIN.test(t); }
  /* Ondos Antwort vermerken. Rueckgabe { text, erteilt, eintrag } oder { text, fehler }. Zaehlregeln werden jetzt noch einmal geprueft (der Stand kann sich geaendert haben). */
  function entscheiden(g, offen, ja, werte, jetzt){
    var wann=jetzt||new Date().toISOString();
    if(!g) return { text:'Ich habe kein Gedaechtnis, um deine Antwort zu vermerken. Es wurde nichts vermerkt.', fehler:true };
    var einsatz=offen.einsatz;
    if(ja){
      var z=zaehlregeln(werte, tagesStand(g, wann), einsatz);
      if(z.gesperrt) return { text:'Nicht vermerkt: '+z.hinweise[0]+'.', fehler:true, gesperrt:true };
      if(einsatz && z.einsatz!==einsatz){ einsatz=z.einsatz; }
      try{
        var e=g.schreiben('entscheidung', { text:'Freigabe erteilt: '+offen.aktion+(einsatz?' mit '+euro(einsatz)+' Euro':''), begruendung:'Ondo hat im Freigabe-Dialog "Ja" gesagt'+(offen.frage?(' (Frage: '+offen.frage+')'):''), freigabe:true, erteilt:true, aktion:offen.aktion, einsatz:einsatz||0 });
        return { text:'Vermerkt: Freigabe erteilt fuer "'+offen.aktion+'"'+(einsatz?' mit '+euro(einsatz)+' Euro':'')+(z.hinweise.length?' ('+z.hinweise[0]+')':'')+'. Ich fuehre sie nicht selbst aus; das machst du oder ein Modul, das du dafuer einschaltest.', erteilt:true, eintrag:e };
      }catch(err){ return { text:'Die Freigabe konnte nicht vermerkt werden: '+(err&&err.message||err)+'. Es hat sich nichts geaendert.', fehler:true }; }
    }
    try{
      var e2=g.schreiben('entscheidung', { text:'Freigabe abgelehnt: '+offen.aktion, begruendung:'Ondo hat im Freigabe-Dialog "Nein" gesagt'+(offen.frage?(' (Frage: '+offen.frage+')'):''), freigabe:true, erteilt:false, aktion:offen.aktion, einsatz:0 });
      return { text:'Vermerkt: keine Freigabe fuer "'+offen.aktion+'". Es passiert nichts.', erteilt:false, eintrag:e2 };
    }catch(err2){ return { text:'Die Ablehnung konnte nicht vermerkt werden: '+(err2&&err2.message||err2)+'. Es passiert trotzdem nichts.', fehler:true }; }
  }
  return { tagesStand:tagesStand, zaehlregeln:zaehlregeln, anfrage:anfrage, anfrageText:anfrageText, istJa:istJa, istNein:istNein, entscheiden:entscheiden };
});
