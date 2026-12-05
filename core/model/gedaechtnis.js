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
  var TYPEN=['entscheidung','erfahrung','strategie','praeferenz'];
  var PFLICHT={ entscheidung:['text','begruendung'], erfahrung:['wette','ausgang','lehre'], strategie:['name','text'], praeferenz:['name','wert'] };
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

  function neu(adapter, uhr){
    adapter=adapter||speicherAdapter(); uhr=uhr||function(){ return new Date().toISOString(); };
    function lesenListe(){ var t=adapter.lesen('eintraege'); if(t==null) return []; try{ var a=JSON.parse(t); return Array.isArray(a)?a:[]; }catch(e){ throw new Error('Gedaechtnis beschaedigt: Eintraege nicht lesbar'); } }
    function speichern(a){
      var t=JSON.stringify(a); adapter.schreiben('eintraege', t);
      if(adapter.lesen('eintraege')!==t) throw new Error('Der Speicher hat den Eintrag nicht uebernommen');   /* nie "gespeichert" sagen, wenn es nicht zurueckgelesen werden kann */
    }
    /* Anhaengen. Rueckgabe der Eintrag mit id, zeit, version. Fehlende Pflichtfelder: Fehler, nichts wird gespeichert. */
    function schreiben(typ, inhalt){
      if(TYPEN.indexOf(typ)<0) throw new Error('unbekannter Typ "'+typ+'"');
      inhalt=inhalt||{};
      PFLICHT[typ].forEach(function(f){ if(inhalt[f]==null||String(inhalt[f]).trim()==='') throw new Error('Feld fehlt: '+f+' ('+typ+')'); });
      var a=lesenListe(), e={ id:a.length+1, typ:typ, zeit:uhr(), inhalt:JSON.parse(JSON.stringify(inhalt)) };
      if(typ==='strategie'||typ==='praeferenz'){
        var key=String(inhalt.name), vorher=a.filter(function(x){ return x.typ===typ && String(x.inhalt.name)===key; });
        e.version=vorher.length+1;
      }
      a.push(e); speichern(a); return e;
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
      var a=lesenListe(), neuAnz=0, bekannt={};
      a.forEach(function(e){ bekannt[e.zeit+'|'+e.typ+'|'+JSON.stringify(e.inhalt)]=1; });
      d.eintraege.forEach(function(e){
        if(!e||TYPEN.indexOf(e.typ)<0||!e.inhalt) return;
        var k=e.zeit+'|'+e.typ+'|'+JSON.stringify(e.inhalt); if(bekannt[k]) return;
        var x={ id:a.length+1, typ:e.typ, zeit:e.zeit, inhalt:e.inhalt };
        if(e.typ==='strategie'||e.typ==='praeferenz') x.version=a.filter(function(y){ return y.typ===e.typ&&String(y.inhalt.name)===String(e.inhalt.name); }).length+1;
        a.push(x); bekannt[k]=1; neuAnz++;
      });
      speichern(a); return { neu:neuAnz };
    }
    function art(){ return adapter.art||'unbekannt'; }
    return { art:art, schreiben:schreiben, lesen:lesen, aktuell:aktuell, auflisten:auflisten, exportieren:exportieren, importieren:importieren };
  }
  return { neu:neu, bestes:bestes, speicherAdapter:speicherAdapter, dateiAdapter:dateiAdapter, webAdapter:webAdapter, TYPEN:TYPEN };
});
