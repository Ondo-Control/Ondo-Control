/* ===================================================================================
   ONDO CORE - Memory-Schnittstelle (Architektur Abschnitt 4).
   Drei Operationen: lesen / schreiben / auflisten. Der Speicherort steckt hinter einem Adapter { lesen(schluessel), schreiben(schluessel, text), schluessel() }
   (Arbeitsspeicher, Datei in Node, im Browser localStorage oder IndexedDB).
   Inhaltstypen: entscheidung (Datum + Begruendung), erfahrung (Wette -> Ausgang -> Lehre), strategie (versioniert), praeferenz.
   Kontrolliertes Lernen, technisch erzwungen: Eintraege werden NUR angehaengt, nie ueberschrieben. Eine Strategie-Aenderung ist ein neuer Eintrag mit
   hoeherer Version; die Vorgaenger bleiben lesbar. Export/Import als Datei (Stufe 2) bringt Sicherung und Geraetewechsel.
   =================================================================================== */
(function(wurzel, fabrik){
  if(typeof module==='object' && module.exports) module.exports=fabrik();
  else wurzel.OndoGedaechtnis=fabrik();
})(this, function(){
  var TYPEN=['entscheidung','erfahrung','strategie','praeferenz','lehre'];
  var PFLICHT={ entscheidung:['text','begruendung'], erfahrung:['wette','ausgang','lehre'], strategie:['name','text'], praeferenz:['name','wert'], lehre:['fehler','ursache','lehre','verhalten'] };
  var SCHL='ondo-core-gedaechtnis-v1';

  function speicherAdapter(){ var m={}; return { art:'fluechtig', lesen:function(k){ return Object.prototype.hasOwnProperty.call(m,k)?m[k]:null; }, schreiben:function(k,t){ m[k]=t; }, schluessel:function(){ return Object.keys(m); } }; }
  /* Datei-Adapter fuer Node: ein JSON-Text je Schluessel in einer Datei. fs wird hineingereicht. */
  function dateiAdapter(fs, pfad){
    function alles(){ try{ return JSON.parse(fs.readFileSync(pfad,'utf8')); }catch(e){ return {}; } }
    return { art:'dauerhaft', lesen:function(k){ var a=alles(); return Object.prototype.hasOwnProperty.call(a,k)?a[k]:null; }, schreiben:function(k,t){ var a=alles(); a[k]=t; fs.writeFileSync(pfad, JSON.stringify(a)); }, schluessel:function(){ return Object.keys(alles()); } };
  }
  /* Browser: localStorage (oder ein Objekt mit getItem/setItem/key/length) */
  function webAdapter(ls){
    return { art:'dauerhaft', lesen:function(k){ return ls.getItem(SCHL+':'+k); }, schreiben:function(k,t){ ls.setItem(SCHL+':'+k, t); },
      schluessel:function(){ var o=[]; for(var i=0;i<ls.length;i++){ var k=ls.key(i); if(k&&k.indexOf(SCHL+':')===0) o.push(k.slice(SCHL.length+1)); } return o; } };
  }

  /* Browser: den besten Speicher waehlen UND ehrlich sagen, welcher es ist. Schreibprobe (nicht nur Lesen): ist localStorage gesperrt (privater Modus, Speicher voll,
     Einstellung), nimmt die Seite den Arbeitsspeicher; art() sagt dann 'fluechtig' (geht beim Schliessen der Seite verloren). */
  function bestes(ls){
    try{
      var p=SCHL+':__probe', z=String(Date.now()); ls.setItem(p,z); var ok=ls.getItem(p)===z; ls.removeItem(p);
      if(ok) return webAdapter(ls);
    }catch(e){}
    return speicherAdapter();
  }

  /* Pruefsumme (FNV-1a, zweimal mit verschiedenem Start): erkennt versehentliche oder nachtraegliche Aenderungen, KEINEN gezielten Betrug (keine Kryptografie, kein Geheimnis). */
  function summe(t){
    var h1=0x811c9dc5, h2=0x9747b28c, i, c;
    for(i=0;i<t.length;i++){ c=t.charCodeAt(i); h1^=c; h1=Math.imul(h1,0x01000193)>>>0; h2^=c; h2=Math.imul(h2,0x85ebca6b)>>>0; h2=(h2^(h2>>>13))>>>0; }
    return ('00000000'+h1.toString(16)).slice(-8)+('00000000'+h2.toString(16)).slice(-8);
  }
  /* Siegel eines Eintrags: haengt an dem des Vorgaengers (Kette). Wer einen Eintrag aendert, loescht oder einschiebt, bricht die Kette ab dieser Stelle. */
  function siegel(e, vorher){ return summe((vorher||'')+'|'+e.id+'|'+e.typ+'|'+e.zeit+'|'+(e.version||'')+'|'+JSON.stringify(e.inhalt)); }
  function neu(adapter, uhr){
    adapter=adapter||speicherAdapter(); uhr=uhr||function(){ return new Date().toISOString(); };
    function lesenListe(){ var t=adapter.lesen('eintraege'); if(t==null) return []; try{ var a=JSON.parse(t); return Array.isArray(a)?a:[]; }catch(e){ throw new Error('Gedaechtnis beschaedigt: Eintraege nicht lesbar'); } }
    function versiegeln(a, alt){   /* nur NEUE Eintraege (ab Index alt) werden versiegelt; aeltere ohne Siegel bleiben es und fallen bei der Pruefung auf, wenn sie nach geprueften stehen */
      var v=''; a.forEach(function(e, i){ if(e.pruef) v=e.pruef; else if(i>=alt){ e.pruef=siegel(e, v); v=e.pruef; } });
      return a;
    }
    function naechsteId(a){ var m=0; a.forEach(function(e){ if(e.id>m) m=e.id; }); return m+1; }
    function naechsteVersion(l){ var m=0; l.forEach(function(e){ if((e.version||0)>m) m=e.version; }); return m+1; }
    function speichern(a, alt){
      versiegeln(a, alt);
      var t=JSON.stringify(a); adapter.schreiben('eintraege', t);
      if(adapter.lesen('eintraege')!==t) throw new Error('Der Speicher hat den Eintrag nicht uebernommen');
      var l=a.length?a[a.length-1]:null; adapter.schreiben('stand', JSON.stringify({ anzahl:a.length, letzte:l&&l.pruef||null }));   /* nie "gespeichert" sagen, wenn es nicht zurueckgelesen werden kann */
    }
    /* Anhaengen. Rueckgabe der Eintrag mit id, zeit, version. Fehlende Pflichtfelder: Fehler, nichts wird gespeichert. */
    function schreiben(typ, inhalt){
      if(TYPEN.indexOf(typ)<0) throw new Error('unbekannter Typ "'+typ+'"');
      inhalt=inhalt||{};
      PFLICHT[typ].forEach(function(f){ if(inhalt[f]==null||String(inhalt[f]).trim()==='') throw new Error('Feld fehlt: '+f+' ('+typ+')'); });
      var a=lesenListe(), e={ id:naechsteId(a), typ:typ, zeit:uhr(), inhalt:JSON.parse(JSON.stringify(inhalt)) };
      if(typ==='strategie'||typ==='praeferenz'){
        var key=String(inhalt.name), vorher=a.filter(function(x){ return x.typ===typ && String(x.inhalt.name)===key; });
        e.version=naechsteVersion(vorher);
      }
      a.push(e); speichern(a, a.length-1); return e;
    }
    /* Lesen: ohne Argumente alles; mit typ gefiltert; mit name nur die Eintraege dieser Strategie/Praeferenz. Neueste Version der Strategie: aktuell(). */
    function lesen(typ, name){
      return lesenListe().filter(function(e){ return (!typ||e.typ===typ) && (name==null||String(e.inhalt.name)===String(name)); });
    }
    function aktuell(typ, name){ var l=lesen(typ, name); return l.length?l[l.length-1]:null; }
    function auflisten(){
      var z={}; TYPEN.forEach(function(t){ z[t]=0; }); lesenListe().forEach(function(e){ z[e.typ]++; });
      return { anzahl:lesenListe().length, nachTyp:z };
    }
    function exportieren(){ return JSON.stringify({ format:'ondo-core-gedaechtnis', version:1, eintraege:lesenListe() }); }
    /* Import haengt nur an: bereits vorhandene Eintraege bleiben, doppelte (gleiche Zeit, Typ, Inhalt) werden nicht noch einmal aufgenommen. */
    function importieren(text){
      var d; try{ d=JSON.parse(text); }catch(e){ throw new Error('Import: keine gueltige Datei'); }
      if(!d||d.format!=='ondo-core-gedaechtnis'||!Array.isArray(d.eintraege)) throw new Error('Import: falsches Format');
      var a=lesenListe(), alt=a.length, neuAnz=0, bekannt={};
      a.forEach(function(e){ bekannt[e.zeit+'|'+e.typ+'|'+JSON.stringify(e.inhalt)]=1; });
      d.eintraege.forEach(function(e){
        if(!e||TYPEN.indexOf(e.typ)<0||!e.inhalt) return;
        var k=e.zeit+'|'+e.typ+'|'+JSON.stringify(e.inhalt); if(bekannt[k]) return;
        var x={ id:naechsteId(a), typ:e.typ, zeit:e.zeit, inhalt:e.inhalt };
        if(e.typ==='strategie'||e.typ==='praeferenz') x.version=naechsteVersion(a.filter(function(y){ return y.typ===e.typ&&String(y.inhalt.name)===String(e.inhalt.name); }));
        a.push(x); bekannt[k]=1; neuAnz++;
      });
      speichern(a, alt); return { neu:neuAnz };
    }
    /* Zugriffspruefung (Ondo 6.12.): Hat sich etwas an dem geaendert, was gespeichert wurde? Rechnet die Kette nach und vergleicht mit dem Stand des letzten Schreibens.
       Rueckgabe { ok, geprueft, ohneSiegel, abweichend:[ids], fehlt:bool, gruende:[text] }. Eintraege aus der Zeit vor der Pruefsumme haben kein Siegel und zaehlen als "ohneSiegel". */
    function pruefen(){
      var a=lesenListe(), v='', abw=[], gepr=0, ohne=0, gruende=[], gesiegelt=false;
      a.forEach(function(e){
        if(!e.pruef){ if(gesiegelt){ abw.push(e.id); gruende.push('Nr. '+e.id+': ohne Pruefsumme nach geprueften Eintraegen (nachtraeglich eingefuegt?)'); } else ohne++; return; }
        gesiegelt=true;
        if(siegel(e, v)!==e.pruef){ abw.push(e.id); gruende.push('Nr. '+e.id+': Inhalt oder Reihenfolge stimmt nicht mehr mit der Pruefsumme ueberein'); }
        else gepr++;
        v=e.pruef;
      });
      var fehlt=false, st=null; try{ var t=adapter.lesen('stand'); st=t?JSON.parse(t):null; }catch(e){ st=null; }
      if(st && (a.length<st.anzahl)){ fehlt=true; gruende.push('Es fehlen Eintraege: beim letzten Schreiben waren es '+st.anzahl+', jetzt sind es '+a.length); }
      else if(st && a.length===st.anzahl && st.letzte && (a[a.length-1]||{}).pruef!==st.letzte){ if(abw.indexOf((a[a.length-1]||{}).id)<0) gruende.push('Der letzte Eintrag ist nicht mehr der vom letzten Schreiben'); fehlt=true; }
      return { ok:!abw.length && !fehlt, geprueft:gepr, ohneSiegel:ohne, abweichend:abw, fehlt:fehlt, gruende:gruende };
    }
    /* Eigenes Aendern/Loeschen durch Ondo. Nur wenn die Pruefung sauber ist (sonst wuerde eine fremde Aenderung still zugedeckt): erst bestaetigen().
       Die Kette wird ab der geaenderten Stelle neu gesiegelt; Nummern bleiben, wie sie sind (keine Neunummerierung). */
    function sauber(){ var p=pruefen(); if(!p.ok) throw new Error('Die Pruefung zeigt eine Abweichung ('+p.gruende.join('; ')+'). Erst bestaetigen, dass der jetzige Stand stimmt.'); }
    function neuSiegeln(a, ab){ for(var i=ab;i<a.length;i++) delete a[i].pruef; versiegeln(a, ab); }
    function loeschen(id){
      sauber(); var a=lesenListe(), i=-1; a.forEach(function(e,k){ if(e.id===Number(id)) i=k; });
      if(i<0) throw new Error('Nr. '+id+' gibt es nicht');
      var weg=a.splice(i,1)[0]; neuSiegeln(a, i); speichernNach(a); return weg;
    }
    function aendern(id, inhalt){
      sauber(); var a=lesenListe(), i=-1; a.forEach(function(e,k){ if(e.id===Number(id)) i=k; });
      if(i<0) throw new Error('Nr. '+id+' gibt es nicht');
      var e=a[i]; inhalt=inhalt||{};
      PFLICHT[e.typ].forEach(function(f){ if(inhalt[f]==null||String(inhalt[f]).trim()==='') throw new Error('Feld fehlt: '+f+' ('+e.typ+')'); });
      e.inhalt=JSON.parse(JSON.stringify(inhalt)); e.geaendert=uhr(); neuSiegeln(a, i); speichernNach(a); return e;
    }
    function speichernNach(a){ speichern(a, a.length); }   /* alle schon gesiegelt: nur schreiben + Stand */
    /* Ondo sagt: "So wie es jetzt ist, stimmt es." Siegelt alles neu und setzt den Stand. */
    function bestaetigen(){ var a=lesenListe(); neuSiegeln(a, 0); speichernNach(a); return { anzahl:a.length }; }
    function art(){ return adapter.art||'unbekannt'; }
    return { art:art, loeschen:loeschen, aendern:aendern, bestaetigen:bestaetigen, pruefen:pruefen, schreiben:schreiben, lesen:lesen, aktuell:aktuell, auflisten:auflisten, exportieren:exportieren, importieren:importieren };
  }
  return { neu:neu, bestes:bestes, speicherAdapter:speicherAdapter, dateiAdapter:dateiAdapter, webAdapter:webAdapter, TYPEN:TYPEN };
});
