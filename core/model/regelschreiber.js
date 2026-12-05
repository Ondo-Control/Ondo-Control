/* ===================================================================================
   ONDO CORE - Regeln in freier Sprache schreiben (Architektur Abschnitt 5).
   Ondo schreibt eine Regel in normalen Worten. Eine KI (nur ueber askBrain) uebersetzt sie in EINE Zeile
   in einer Form, die der Core kennt (regeln.js: Aktion / Wort nie in Antwort / Hinweis an KI).
   Der Core liest die Zeile selbst nach, prueft sie gegen Ondos Text und beschreibt in eigenen Worten, was er tun wird.
   Erst nach Ondos Ja wird sie im Gedaechtnis gespeichert (nur anhaengen, mit Datum und Ondos Text) und gilt dann.
   Kein Netz, kein Schluessel hier: die KI-Kette wird uebergeben.
   =================================================================================== */
(function(wurzel, fabrik){
  if(typeof module==='object' && module.exports) module.exports=fabrik(require('./askbrain.js'), require('../regeln.js'));
  else wurzel.OndoRegelschreiber=fabrik(wurzel.OndoAskBrain, wurzel.OndoCoreRegeln);
})(this, function(AB, RG){
  function auftrag(frei){
    var namen=Object.keys(RG.eigeneStandard().aktionen).join(', ');
    return 'Du uebersetzt eine Regel in normaler Sprache in GENAU EINE Zeile in einer festen Form. Erlaubte Formen:\n'+
      '1) Aktion <Name>: frei   |   Aktion <Name>: mit Freigabe   |   Aktion <Name>: verboten   (<Name> genau einer aus: '+namen+'; fuer alle uebrigen Handlungen: sonst)\n'+
      '2) Wort nie in Antwort: <ein Wort>\n'+
      '3) Hinweis an KI: <kurzer Satz>   (nur wenn sich die Regel in 1) und 2) nicht fassen laesst)\n'+
      'Antworte nur mit der einen Zeile, ohne Erklaerung, ohne Anfuehrungszeichen. Erfinde nichts dazu.\nRegel von Ondo: '+String(frei).slice(0,500);
  }
  function zeileText(z){
    if(z.art==='aktion') return 'Aktion '+z.name+': '+z.stufe;
    if(z.art==='wort') return 'Wort nie in Antwort: '+z.wort;
    return 'Hinweis an KI: '+z.text;
  }
  /* Was der Core tun wird - vom Core selbst beschrieben, nicht von der KI */
  function erklaerung(z){
    if(z.art==='aktion'){
      var w=z.name==='sonst'?'alle anderen Handlungen':'die Handlung "'+z.name+'"';
      return z.stufe==='frei'?('Der Core darf '+w+' ohne Freigabe vorschlagen.'):z.stufe==='verboten'?('Der Core schlaegt '+w+' nie vor.'):('Der Core schlaegt '+w+' nur mit deiner Freigabe vor.');
    }
    if(z.art==='wort') return 'Eine Antwort mit dem Wort "'+z.wort+'" lehnt der Core ab und verlangt eine neue Formulierung.';
    return 'Die KI bekommt diesen Satz als Bitte. Der Core PRUEFT ihn nicht und kann ihn nicht erzwingen.';
  }
  /* Passt die uebersetzte Zeile zu Ondos Text? Rueckgabe null (passt) oder Grund. */
  function passt(z, frei){
    var n=RG.norm(frei);
    if(z.art==='wort') return n.indexOf(z.wort)>=0?null:'das Wort "'+z.wort+'" steht nicht in deinem Text';
    if(z.art==='aktion'){
      if(z.name!=='sonst' && !Object.prototype.hasOwnProperty.call(RG.eigeneStandard().aktionen, z.name)) return 'die Handlung "'+z.name+'" kenne ich nicht';
      var sigVerbot=/\b(kein|keine|keinen|keiner|nie|niemals|nicht|verbot|verboten|untersag|ausgeschlossen)/.test(n);
      var sigFrei=/\b(frei|darf|duerfen|erlaubt|ohne frage|ohne freigabe|ohne rueckfrage)/.test(n);
      var sigFrage=/(freigabe|frag|bestaetig|zustimm|erst ich)/.test(n);
      var ok=z.stufe==='verboten'?sigVerbot:z.stufe==='frei'?(sigFrei&&!sigVerbot&&!sigFrage):sigFrage;
      return ok?null:'die Stufe "'+z.stufe+'" passt nicht zu den Worten deines Textes';
    }
    return null;
  }
  async function vorschlagen(kette, frei, o){
    o=o||{}; var t=String(frei==null?'':frei).trim();
    if(t.length<4) return { ok:false, grund:'Die Regel ist zu kurz.' };
    if(t.length>500) return { ok:false, grund:'Die Regel ist zu lang (hoechstens 500 Zeichen).' };
    /* Schon in fester Form geschrieben: der Core liest sie selbst, ohne KI */
    var d=RG.eigeneZeile(t.replace(/^[-*]\s+/,''));
    if(d){
      if(d.fehler) return { ok:false, grund:'Die Zeile ist ungueltig: '+d.fehler, roh:t };
      return { ok:true, zeile:zeileText(d), art:d.art, geprueft:d.art!=='hinweis', erklaerung:erklaerung(d), von:'Core (ohne KI)', frei:t };
    }
    if(!kette||!kette.length) return { ok:false, grund:'Ohne KI kann ich eine Regel in freier Sprache nicht uebersetzen. Schreib sie in fester Form, zum Beispiel "Aktion strategie aendern: verboten".' };
    var r=await AB.aufgabe(kette, auftrag(t), function(roh0){
      var l0=zeileAus(roh0), z0=RG.eigeneZeile(l0);
      if(!z0) return { ok:false, fehlt:['keine Regel in einer Form, die der Core kennt (genau eine Zeile)'] };
      if(z0.fehler) return { ok:false, fehlt:['die Zeile ist ungueltig: '+z0.fehler] };
      var p0=passt(z0, t); return p0?{ ok:false, fehlt:['die Zeile passt nicht zu Ondos Text: '+p0] }:{ ok:true, wert:l0 };
    }, { ms:o.ms, bericht:o.bericht, pause:o.pause });
    if(!r.ok) return { ok:false, grund:r.gruende&&r.gruende.length&&/ausgefallen|keine KI/.test(r.gruende.join(' '))&&!/Form|Zeile|Regel/.test(r.gruende.join(' '))?'Keine KI hat geantwortet.':'Die KI hat keine brauchbare Regel geliefert: '+r.gruende.join(' | ') };
    var zeile=zeileAus(r.roh);
    var z=RG.eigeneZeile(zeile);
    if(!z) return { ok:false, grund:'Die KI hat keine Regel in einer Form geliefert, die der Core kennt.', roh:zeile };
    if(z.fehler) return { ok:false, grund:'Die Zeile ist ungueltig: '+z.fehler, roh:zeile };
    var p=passt(z, t); if(p) return { ok:false, grund:'Die Uebersetzung passt nicht zu deinem Text: '+p+'. Schreib die Zeile selbst oder formuliere um.', roh:zeile };
    return { ok:true, zeile:zeileText(z), art:z.art, geprueft:z.art!=='hinweis', erklaerung:erklaerung(z), von:r.name, frei:t };
  }
  function zeileAus(roh){
    var zeile=String(roh==null?'':roh).split(/\r?\n/).map(function(x){ return x.trim(); }).filter(Boolean)[0]||'';
    return zeile.replace(/^[`"'„“]+|[`"'“”]+$/g,'').trim().replace(/^[-*]\s+/,'').replace(/^[`"'„“]+|[`"'“”]+$/g,'').trim();
  }
  function pruefZeile(zeile){ var z=RG.eigeneZeile(zeile); if(!z) throw new Error('keine Regel in bekannter Form'); if(z.fehler) throw new Error(z.fehler); return z; }
  function kanonisch(zeile){ return zeileText(pruefZeile(String(zeile).replace(/^\s*[-*]\s+/,''))); }
  /* Nach Ondos Ja: im Gedaechtnis festhalten (nur anhaengen). */
  function uebernehmen(g, vorschlag){
    var z=pruefZeile(vorschlag.zeile), zeile=zeileText(z);
    return g.schreiben('entscheidung', { text:'Regel uebernommen: '+zeile, begruendung:'Ondo hat die Uebersetzung seines Textes bestaetigt: "'+String(vorschlag.frei||'').slice(0,500)+'"', regelzeile:zeile, status:'aktiv' });
  }
  function zurueckziehen(g, zeile, grund){
    var z=pruefZeile(zeile), t=zeileText(z);
    return g.schreiben('entscheidung', { text:'Regel zurueckgezogen: '+t, begruendung:grund||'Ondo hat die Regel zurueckgezogen', regelzeile:t, status:'aufgehoben' });
  }
  /* Zeilen, die jetzt gelten: je Zeile zaehlt der neueste Eintrag. */
  function aktiveZeilen(g){
    var letzte={}, reihe=[];
    g.lesen('entscheidung').forEach(function(e){
      var i=e.inhalt||{}; if(typeof i.regelzeile!=='string') return;
      var k=RG.norm(i.regelzeile); if(!(k in letzte)) reihe.push(k); letzte[k]={ zeile:i.regelzeile, status:i.status };
    });
    return reihe.filter(function(k){ return letzte[k].status==='aktiv'; }).map(function(k){ return letzte[k].zeile; });
  }
  /* Regeltext der Datei + bestaetigte eigene Zeilen -> { ok, werte, eigene, fehler } */
  function laden(basisText, g){ return RG.lesen(basisText, aktiveZeilen(g)); }

  return { auftrag:auftrag, vorschlagen:vorschlagen, uebernehmen:uebernehmen, zurueckziehen:zurueckziehen, aktiveZeilen:aktiveZeilen, laden:laden, zeileText:zeileText, kanonisch:kanonisch, erklaerung:erklaerung };
});
