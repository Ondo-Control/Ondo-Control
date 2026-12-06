/* ===================================================================================
   ONDO CORE - Regeln als Daten (Architektur Abschnitt 5, Backlog-Punkt 94).
   Liest core/REGELN.md: eine Textdatei, die Ondo selbst aendert. Jede Regel ist eine Zeile
   "- Text: Wert". Der Core kennt jede Regel mit Namen, Art und erlaubtem Bereich. Eine
   unbekannte, doppelte, fehlende oder ungueltige Zeile ist ein Fehler - der Lauf bricht dann
   sichtbar ab, statt still mit einem anderen Wert zu rechnen.
   Kein Netz, kein Schluessel. Laeuft in Node und im Browser.
   =================================================================================== */
(function(wurzel, fabrik){
  if(typeof module==='object' && module.exports) module.exports=fabrik();
  else wurzel.OndoCoreRegeln=fabrik();
})(this, function(){
  /* std = der am 14.11.2026 festgelegte Wert. pruefregel = Aendern nach dem Abschlusstest
     macht das Urteil zu einem nachtraeglich eingestellten Test (wird im Bericht vermerkt). */
  var REGELN=[
    { id:'echtesGeld', text:'Echtes Geld erlaubt', art:'janein', std:false },
    { id:'maxEinsatz', text:'Höchster Einsatz je Wette in Euro', art:'zahl', min:0, max:1000, std:20 },
    { id:'maxFreigabenTag', text:'Höchste Zahl Freigaben mit Einsatz je Tag (0 = keine Grenze)', art:'ganz', min:0, max:1000, std:0 },
    { id:'maxEinsatzTag', text:'Höchster Gesamteinsatz freigegebener Aktionen je Tag in Euro (0 = keine Grenze)', art:'zahl', min:0, max:100000, std:0 },
    { id:'mindestSpieleUrteil', text:'Mindestzahl Spiele für ein Urteil', art:'ganz', min:100, max:100000, std:1000, pruefregel:true },
    { id:'sicherheit', text:'Sicherheit für ein Urteil in Prozent', art:'wahl', werte:[90,95,99], std:95, pruefregel:true },
    { id:'mindestSpieleBelastbar', text:'Mindestzahl Spiele je Mannschaft für eine belastbare Einschätzung', art:'ganz', min:1, max:500, std:20 },
    { id:'mindestSpieleRunde', text:'Mindestzahl Spiele je Trainingsrunde', art:'ganz', min:50, max:5000, std:300 }
  ];

  /* Schreibweisen angleichen: Gross/Klein, Umlaute (ä = ae), mehrfache Leerzeichen. */
  function norm(s){
    return String(s).toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss')
      .replace(/\s+/g,' ').trim();
  }

  function wertLesen(r, roh){
    var t=String(roh).trim();
    if(r.art==='janein'){
      var j=norm(t);
      if(j==='ja') return { wert:true };
      if(j==='nein') return { wert:false };
      return { fehler:'erwartet "ja" oder "nein", gefunden "'+t+'"' };
    }
    var z=t.replace(/\s*(€|euro|%|prozent)\s*$/i,'').replace(',','.');
    if(!/^-?\d+(\.\d+)?$/.test(z)) return { fehler:'erwartet eine Zahl, gefunden "'+t+'"' };
    var n=Number(z);
    if(r.art==='ganz' && Math.floor(n)!==n) return { fehler:'erwartet eine ganze Zahl, gefunden "'+t+'"' };
    if(r.art==='wahl'){
      if(r.werte.indexOf(n)<0) return { fehler:'erlaubt sind '+r.werte.join(', ')+', gefunden "'+t+'"' };
      return { wert:n };
    }
    if(n<r.min || n>r.max) return { fehler:'erlaubt ist '+r.min+' bis '+r.max+', gefunden "'+t+'"' };
    return { wert:n };
  }

  /* ---------- Eigene Regeln (Bausteine, die der Core in Code durchsetzt) ----------
     "Aktion <Name>: frei | mit Freigabe | verboten"   -> was der Core vorschlagen darf
     "Wort nie in Antwort: <Wort>"                     -> Antwort mit dem Wort wird abgelehnt
     "Hinweis an KI: <Text>"                           -> nur eine Bitte an die KI, NICHT geprueft
     Ob der Core mit Geld handelt, entscheidet allein Ondo: jede Stufe ist auch bei Geld-Handlungen frei waehlbar. */
  var STUFEN_AKTION=['frei','mit freigabe','verboten'];
  var AKTIONEN_STD={ 'antworten':'frei', 'rechnen':'frei', 'nachschlagen':'frei', 'strategie aendern':'mit Freigabe',
    'wette platzieren':'mit Freigabe', 'einzahlen':'mit Freigabe', 'auszahlen':'mit Freigabe', 'echtes geld einsetzen':'mit Freigabe' };
  var SONST_STD='mit Freigabe';
  function stufeText(n){ return n==='frei'?'frei':(n==='verboten'?'verboten':'mit Freigabe'); }
  function eigeneStandard(){ var a={}; Object.keys(AKTIONEN_STD).forEach(function(k){ a[k]=AKTIONEN_STD[k]; }); return { aktionen:a, sonst:SONST_STD, woerter:[], hinweise:[] }; }

  /* Eine Zeile (ohne Spiegelstrich) als eigene Regel lesen. Rueckgabe null (keine eigene Regel), { fehler } oder { art, ... } */
  function eigeneZeile(inhalt){
    var t=String(inhalt).trim(), n=norm(t), pos=t.lastIndexOf(':'), name, wert;
    if(/^aktion\b/.test(n)){
      if(pos<0) return { fehler:'kein Doppelpunkt in "'+t+'"' };
      name=norm(t.slice(0,pos).replace(/^\s*aktion\s*/i,'')); wert=norm(t.slice(pos+1));
      if(!name) return { fehler:'bei "Aktion" fehlt der Name' };
      if(STUFEN_AKTION.indexOf(wert)<0) return { fehler:'Aktion "'+name+'": erlaubt sind frei, mit Freigabe, verboten - gefunden "'+t.slice(pos+1).trim()+'"' };
      var sonst=(name==='sonst'||name==='alle anderen'||name==='alles andere');
      return { art:'aktion', name:sonst?'sonst':name, stufe:stufeText(wert) };
    }
    if(/^wort nie in antwort\b/.test(n)){
      if(pos<0) return { fehler:'kein Doppelpunkt in "'+t+'"' };
      var w=norm(t.slice(pos+1)); if(w.length<2) return { fehler:'"Wort nie in Antwort": das Wort ist leer oder zu kurz' };
      if(w.length>60) return { fehler:'"Wort nie in Antwort": hoechstens 60 Zeichen' };
      return { art:'wort', wort:w };
    }
    if(/^hinweis an ki\b/.test(n)){
      if(pos<0) return { fehler:'kein Doppelpunkt in "'+t+'"' };
      var h=t.slice(pos+1).trim(); if(!h) return { fehler:'"Hinweis an KI" ist leer' };
      if(h.length>300) return { fehler:'"Hinweis an KI": hoechstens 300 Zeichen' };
      return { art:'hinweis', text:h };
    }
    return null;
  }
  function eigeneAnwenden(eg, z, ueberschreiben, fehler, wo){
    if(z.art==='aktion'){
      if(z.name==='sonst'){ eg.sonst=z.stufe; eg._sonstGesetzt=true; return; }
      if(!ueberschreiben && eg._gesetzt[z.name]){ fehler.push(wo+'Aktion "'+z.name+'" steht doppelt da'); return; }
      eg.aktionen[z.name]=z.stufe; eg._gesetzt[z.name]=true;
    } else if(z.art==='wort'){ if(eg.woerter.indexOf(z.wort)<0) eg.woerter.push(z.wort); }
    else if(z.art==='hinweis'){ if(eg.hinweise.indexOf(z.text)<0) eg.hinweise.push(z.text); if(eg.hinweise.length>20) fehler.push(wo+'hoechstens 20 Hinweise an die KI'); }
  }

  /* Text der Regeldatei -> { ok, werte, eigene, fehler[] }. Nur Zeilen mit Spiegelstrich zaehlen.
     zusatz = bestaetigte eigene Zeilen aus dem Gedaechtnis (ueberschreiben gleichnamige Aktionen der Datei). */
  function lesen(text, zusatz){
    var werte={}, fehler=[], nachText={}, eg=eigeneStandard(); eg._gesetzt={};
    REGELN.forEach(function(r){ nachText[norm(r.text)]=r; });
    String(text).split(/\r?\n/).forEach(function(zeile, i){
      var m=zeile.match(/^\s*[-*]\s+(.*)$/);
      if(!m) return;
      var ez=eigeneZeile(m[1]);
      if(ez){ if(ez.fehler) fehler.push('Zeile '+(i+1)+': '+ez.fehler); else eigeneAnwenden(eg, ez, false, fehler, 'Zeile '+(i+1)+': '); return; }
      var pos=m[1].lastIndexOf(':');
      if(pos<0){ fehler.push('Zeile '+(i+1)+': kein Doppelpunkt in "'+m[1].trim()+'"'); return; }
      var name=m[1].slice(0,pos), r=nachText[norm(name)];
      if(!r){ fehler.push('Zeile '+(i+1)+': unbekannte Regel "'+name.trim()+'"'); return; }
      if(Object.prototype.hasOwnProperty.call(werte, r.id)){ fehler.push('Zeile '+(i+1)+': Regel "'+r.text+'" steht doppelt da'); return; }
      var w=wertLesen(r, m[1].slice(pos+1));
      if(w.fehler){ fehler.push('Zeile '+(i+1)+': "'+r.text+'" - '+w.fehler); return; }
      werte[r.id]=w.wert;
    });
    REGELN.forEach(function(r){
      if(!Object.prototype.hasOwnProperty.call(werte, r.id)) fehler.push('Regel fehlt: "'+r.text+'"');
    });
    (zusatz||[]).forEach(function(zl){
      var z=eigeneZeile(String(zl).replace(/^\s*[-*]\s+/,''));
      if(!z) fehler.push('Gespeicherte Regel nicht verstanden: "'+zl+'"');
      else if(z.fehler) fehler.push('Gespeicherte Regel "'+zl+'": '+z.fehler);
      else eigeneAnwenden(eg, z, true, fehler, '');
    });
    delete eg._gesetzt; delete eg._sonstGesetzt;
    return { ok:fehler.length===0, werte:werte, eigene:eg, fehler:fehler };
  }

  function standard(){ var w={}; REGELN.forEach(function(r){ w[r.id]=r.std; }); return w; }

  /* Fuer den Bericht: jede Regel mit Text und Wert, dazu was vom festgelegten Wert abweicht. */
  function uebersicht(werte){
    var liste=REGELN.map(function(r){ return { id:r.id, text:r.text, wert:werte[r.id] }; });
    var geaendert=REGELN.filter(function(r){ return werte[r.id]!==r.std; }).map(function(r){
      return { id:r.id, text:r.text, festgelegt:r.std, jetzt:werte[r.id], pruefregel:!!r.pruefregel }; });
    var aus={ liste:liste, geaendert:geaendert };
    if(geaendert.some(function(g){ return g.pruefregel; }))
      aus.hinweis='Eine Pruefregel wurde nach dem Abschlusstest geaendert. Die Urteile folgen der neuen Regel und sind damit kein vorab festgelegter Test mehr.';
    return aus;
  }

  /* Die eine Stelle, an der ueber echtes Geld entschieden wird. Beide Bedingungen muessen
     gelten: Ondos Regel erlaubt es UND ein Vorteil gegen die Wettquote ist belegt. */
  function echtesGeldErlaubt(werte, urteilGegenMarkt){
    return werte.echtesGeld===true && urteilGegenMarkt==='belegt';
  }

  /* Einsatz nie ueber Ondos Grenze, nie unter 0. */
  function einsatzBegrenzen(werte, einsatz){
    var e=Number(einsatz);
    if(!(e>0)) return 0;
    return Math.min(e, werte.maxEinsatz);
  }

  /* Wie streng ist eine Aktion? Name wird wie in der Datei angeglichen; unbekannte Aktionen bekommen die Stufe "sonst". */
  function aktionStufe(eigene, name){
    var eg=eigene||eigeneStandard(), k=norm(name);
    return Object.prototype.hasOwnProperty.call(eg.aktionen,k)?eg.aktionen[k]:eg.sonst;
  }
  /* Enthaelt der Text ein verbotenes Wort? Rueckgabe die gefundenen Woerter. */
  function verboteneWoerter(eigene, text){
    var eg=eigene||eigeneStandard(), n=norm(text);
    return eg.woerter.filter(function(w){ return n.indexOf(w)>=0; });
  }

  return { REGELN:REGELN, lesen:lesen, standard:standard, uebersicht:uebersicht,
           eigeneZeile:eigeneZeile, eigeneStandard:eigeneStandard, aktionStufe:aktionStufe, verboteneWoerter:verboteneWoerter, norm:norm,
           echtesGeldErlaubt:echtesGeldErlaubt, einsatzBegrenzen:einsatzBegrenzen };
});
